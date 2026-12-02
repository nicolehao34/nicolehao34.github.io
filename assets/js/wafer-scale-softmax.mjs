const sum = values => values.reduce((total, value) => total + value, 0);

function shiftedSum(values, max) {
  return sum(values.map(value => Math.exp(value - max)));
}

function mergeNormalizers(left, right) {
  const max = Math.max(left.max, right.max);
  return {
    max,
    denominator: left.denominator * Math.exp(left.max - max)
      + right.denominator * Math.exp(right.max - max),
  };
}

function normalize(values, max, denominator) {
  return values.map(value => Math.exp(value - max) / denominator);
}

export function compareSoftmax(values, tileCount) {
  if (!Number.isInteger(tileCount) || tileCount < 1 || tileCount > values.length
      || !values.every(Number.isFinite)) {
    throw new RangeError('Use finite scores and at least one score per tile.');
  }

  const tiles = Array.from({ length: tileCount }, (_, index) => {
    const start = Math.floor(index * values.length / tileCount);
    const end = Math.floor((index + 1) * values.length / tileCount);
    return values.slice(start, end);
  });
  const tileMaxima = tiles.map(tile => Math.max(...tile));
  const referenceMax = Math.max(...values);
  const reference = normalize(values, referenceMax, shiftedSum(values, referenceMax));

  const globalMax = tileMaxima.reduce((runningMax, localMax) => Math.max(runningMax, localMax));
  const denominator = sum(tiles.map(tile => shiftedSum(tile, globalMax)));
  const separate = tiles.flatMap(tile => normalize(tile, globalMax, denominator));

  const normalizers = tiles.map((tile, index) => ({
    max: tileMaxima[index],
    denominator: shiftedSum(tile, tileMaxima[index]),
  }));
  const mergedTotal = normalizers.reduce(mergeNormalizers);
  const merged = tiles.flatMap(tile => normalize(tile, mergedTotal.max, mergedTotal.denominator));

  function result(name, output, phases, scalarsPerPhase) {
    const traversals = tileCount > 1 ? phases : 0;
    return {
      name,
      output,
      traversals,
      scalarHops: traversals * scalarsPerPhase * (tileCount - 1),
      error: Math.max(...output.map((value, index) => Math.abs(value - reference[index]))),
    };
  }

  return {
    tiles,
    reference,
    schedules: [
      result('Separate max and sum', separate, 4, 1),
      result('Merged max and sum', merged, 2, 2),
    ],
  };
}
