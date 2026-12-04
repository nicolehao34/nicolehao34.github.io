---
title: "Which GPU Should an AI Startup Book for Inference?"
excerpt: "In progress. An independent buyer’s case study comparing inference cost, latency, and throughput for a hypothetical AI customer."
collection: portfolio
tags:
  - GPU Economics
  - Inference
  - Capacity Planning
---

**In progress.** This page outlines the benchmark and purchasing decision. Results and a recommendation are pending.

An AI startup is launching a B2B support copilot in a U.S. region in four weeks. It expects 10 requests per second at baseline and 35 during business-hour peaks. The buyer needs to decide what GPU capacity to book, how much to keep warm, and whether to book peak capacity in advance.

## Customer requirements

- **Responsiveness.** At peak load, p95 time to first token should stay within one second. The completion-time target will be set before benchmarking.
- **Reliability.** At least 99% of attempted requests should succeed at peak load.
- **Delivery.** Capacity must be available in the target region by launch.

The traffic profile and service targets are hypothetical. This is an independent exercise inspired by Andromeda’s workload-first sourcing process. [Andromeda’s buyer workflow](https://www.andromeda.ai/)

## Benchmark plan

Test an L40S and an H100 with the same 8B model and vLLM serving configuration. Hold precision and request lengths fixed for the first pass. Run the same steady and bursty traces, sweeping from baseline through peak and recording where each configuration starts missing the targets.

- **Latency.** Record p95 time to first token and p95 completion time.
- **Throughput.** Report output tokens per second and requests per second that both succeed and meet the latency targets.
- **Cost.** Estimate monthly spend and cost per 1,000 requests that meet the targets. Include billed idle time and minimum booking terms. Keep measured performance separate from quoted prices and modeled assumptions.

See the [vLLM benchmark guide](https://docs.vllm.ai/en/latest/benchmarking/cli/) for metric definitions and [Andromeda’s booking terms](https://www.andromeda.ai/terms) for the commercial context.

## What the recommendation will cover

The final buyer memo will recommend a GPU type, replica count, region, and booking strategy. It will show how the decision changes if peak demand rises or extra capacity takes longer to provision. I’ll publish the benchmark configuration, a results table, and a cost model alongside the memo so readers can check the assumptions.
