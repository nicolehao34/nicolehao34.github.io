"""Compare feedback strategies for bounded Python repair with Cerebras Inference."""

import argparse
import builtins
from collections import Counter
import json
import math
import os
import random
from statistics import median
from time import perf_counter
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from tasks import TASKS


MODES = ("one-shot", "full-feedback", "compact-feedback")
ENDPOINT = "https://api.cerebras.ai/v1/chat/completions"
BUILTINS = {name: getattr(builtins, name)
            for name in ("abs", "dict", "int", "len", "list", "max", "min", "reversed", "set", "sorted", "sum")}


def test_patch(task, expression, cases):
    """Evaluate only prewritten fixture expressions. Provider output is a lookup key."""
    code = compile(expression, task.slug, "eval")
    results = []
    for arguments, expected in cases:
        inputs = dict(zip(task.args.split(", "), arguments))
        try:
            actual = eval(code, {"__builtins__": BUILTINS}, inputs)
            passed = type(actual) is type(expected) and actual == expected
        except (IndexError, TypeError, ValueError, ZeroDivisionError) as exc:
            actual = type(exc).__name__
            passed = False
        results.append({"arguments": arguments, "expected": expected, "actual": actual, "passed": passed})
    return results


def make_prompt(task, options, retry=None):
    choices = "\n".join(f"{key}: return {expr}" for key, expr in options.items())
    prompt = f"Contract: {task.contract}\nBuggy function: def solve({task.args}): return {task.expressions[0]}\n"
    prompt += f"Choose one replacement:\n{choices}\nReply with the single letter A, B, or C."
    return prompt if retry is None else f"{prompt}\n\n{retry}"


def feedback(task, candidate, results, mode):
    failures = [result for result in results if not result["passed"]]
    lines = [
        f"Previous choice {candidate} failed.",
        *(f"solve{result['arguments']!r}: expected {result['expected']!r}, got {result['actual']!r}"
          for result in failures),
    ]
    if mode == "full-feedback":
        lines = [
            f"Test runner completed {len(results)} visible case(s) for {task.slug}.",
            f"Selected replacement: {candidate}.",
            *(f"Case {index}: {result!r}" for index, result in enumerate(results, 1)),
            *lines,
        ]
    return "\n".join(lines)


def cerebras_reply(prompt, args):
    body = {
        "model": args.model,
        "messages": [{"role": "user", "content": prompt}],
        "max_completion_tokens": 256,
        "temperature": args.temperature,
    }
    if args.reasoning_effort:
        body["reasoning_effort"] = args.reasoning_effort
    request = Request(ENDPOINT, data=json.dumps(body).encode(), headers={
        "Authorization": f"Bearer {os.environ['CEREBRAS_API_KEY']}",
        "Content-Type": "application/json",
    })
    try:
        with urlopen(request, timeout=20) as response:
            data = json.load(response)
        message = data["choices"][0]["message"].get("content") or ""
        usage = data.get("usage") or {}
        timing = data.get("time_info") or {}
        return message.strip(), usage.get("total_tokens"), timing.get("total_time"), None
    except HTTPError as exc:
        if exc.code in (400, 401, 403, 404):
            raise SystemExit(f"Cerebras returned HTTP {exc.code}. Check your API key, model ID, and model settings.") from None
        return "", None, None, f"http-{exc.code}"
    except (TimeoutError, URLError):
        return "", None, None, "request-error"
    except (KeyError, IndexError, TypeError, ValueError):
        return "", None, None, "invalid-api-response"


def replay_reply(task, options, attempt, ordinal):
    """Script decisions to exercise success, repair, and unsuccessful retry paths."""
    use_correct = ordinal % 5 == 0 or (attempt == 2 and ordinal % 4 != 0)
    expression = task.expressions[1 if use_correct else 0]
    choice = next(key for key, option in options.items() if option == expression)
    return choice, None, None, None


def run_task(task, mode, args, ordinal, repeat):
    start = perf_counter()
    options = task.options()
    prompt = make_prompt(task, options)
    requests = []
    retry_feedback = None
    initial_failures = []
    test_seconds = 0.0
    final_choice = ""
    failure = None
    expression = None
    max_attempts = 1 if mode == "one-shot" else 2
    for attempt in range(1, max_attempts + 1):
        call_start = perf_counter()
        response = (replay_reply(task, options, attempt, ordinal) if args.replay
                    else cerebras_reply(prompt, args))
        final_choice, tokens, server_time, failure = response
        requests.append({"choice": final_choice if final_choice in options else None,
                         "wall_s": perf_counter() - call_start, "tokens": tokens,
                         "server_s": server_time, "error": failure})
        expression = options.get(final_choice)
        if failure or expression is None:
            failure = failure or "invalid-choice"
            break
        if mode == "one-shot" or attempt == 2:
            break
        check_start = perf_counter()
        visible = test_patch(task, expression, task.visible)
        test_seconds += perf_counter() - check_start
        initial_failures = [case for case in visible if not case["passed"]]
        if not initial_failures:
            break
        retry_feedback = feedback(task, final_choice, visible, mode)
        prompt = make_prompt(task, options, retry_feedback)

    # The final evaluator is shared and outside the completion timer.
    elapsed = perf_counter() - start
    held_out_failures = 0
    if expression is not None and failure is None:
        visible = test_patch(task, expression, task.visible)
        held_out = test_patch(task, expression, task.held_out)
        held_out_failures = sum(not check["passed"] for check in held_out)
        if any(not check["passed"] for check in visible):
            failure = "visible-test-failure"
        elif held_out_failures:
            failure = "held-out-test-failure"
    model_seconds = sum(call["wall_s"] for call in requests)
    return {
        "task": task.slug, "mode": mode, "repeat": repeat, "ok": failure is None,
        "within_budget": failure is None and elapsed <= args.budget,
        "failure": failure, "held_out_failures": held_out_failures,
        "elapsed_s": elapsed, "model_wall_s": model_seconds, "tool_s": test_seconds,
        "orchestration_s": max(0.0, elapsed - model_seconds - test_seconds),
        "retry": len(requests) == 2, "initial_failures": initial_failures,
        "feedback_chars": len(retry_feedback) if retry_feedback else 0,
        "requests": requests,
    }


def summarize(records):
    summary = {}
    for mode in MODES:
        rows = [row for row in records if row["mode"] == mode]
        times = sorted(row["elapsed_s"] for row in rows)
        calls = [call for row in rows for call in row["requests"]]
        totals = [call["tokens"] for call in calls if call["tokens"] is not None]
        summary[mode] = {
            "runs": len(rows), "successes": sum(row["ok"] for row in rows),
            "correct_within_budget": sum(row["within_budget"] for row in rows),
            "median_s": median(times), "p95_s": times[math.ceil(.95 * len(times)) - 1],
            "model_wall_s_total": sum(row["model_wall_s"] for row in rows),
            "tool_s_total": sum(row["tool_s"] for row in rows),
            "orchestration_s_total": sum(row["orchestration_s"] for row in rows),
            "calls": len(calls), "reported_tokens": sum(totals) if totals else None,
            "calls_with_token_counts": len(totals),
            "retries": sum(row["retry"] for row in rows),
            "unsuccessful_retries": sum(row["retry"] and not row["ok"] for row in rows),
            "median_retry_feedback_chars": (median(row["feedback_chars"] for row in rows if row["retry"])
                                            if any(row["retry"] for row in rows) else None),
            "failures": dict(Counter(row["failure"] for row in rows if row["failure"])),
        }
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--replay", action="store_true", help="Exercise control flow locally with scripted choices.")
    mode.add_argument("--model", help="Cerebras model ID available to your account.")
    parser.add_argument("--temperature", type=float, default=0)
    parser.add_argument("--reasoning-effort")
    parser.add_argument("--budget", type=float, default=10, help="Completion budget in seconds, scored after each run.")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--repeats", type=int, default=1)
    parser.add_argument("--limit", type=int, default=len(TASKS))
    args = parser.parse_args()
    if not (1 <= args.limit <= len(TASKS) and args.repeats > 0 and math.isfinite(args.budget) and args.budget > 0):
        parser.error("Use a valid task limit, positive repeat count, and positive finite budget.")
    if args.model and not os.environ.get("CEREBRAS_API_KEY"):
        parser.error("Set CEREBRAS_API_KEY in your shell before running live.")
    jobs = [(task, mode, index, repeat) for repeat in range(1, args.repeats + 1)
            for index, task in enumerate(TASKS[:args.limit], 1) for mode in MODES]
    random.Random(args.seed).shuffle(jobs)
    records = [run_task(task, mode, args, ordinal, repeat) for task, mode, ordinal, repeat in jobs]
    print(json.dumps({
        "source": "scripted-replay" if args.replay else "cerebras-live",
        "settings": vars(args), "summary": summarize(records), "runs": records,
    }, indent=2))


if __name__ == "__main__":
    main()
