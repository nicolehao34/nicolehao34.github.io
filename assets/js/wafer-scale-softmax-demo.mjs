import { compareSoftmax } from './wafer-scale-softmax.mjs';

const inputs = {
  mixed: [-4, 0, 1, 3, -1, 2, 4, -2, 2.5],
  extreme: [1000, 996, 1003, 998, 1001, 999, 1002, 995, 997],
  equal: Array(9).fill(3),
};

const form = document.getElementById('softmax-lab');
const summary = document.getElementById('softmax-input-summary');
const status = document.getElementById('softmax-result');
const table = document.getElementById('softmax-results');

function render() {
  const settings = new FormData(form);
  const values = inputs[settings.get('input')];
  const tileCount = Number(settings.get('tiles'));
  const { tiles, schedules } = compareSoftmax(values, tileCount);

  const tileScores = tiles.map((tile, index) => `Tile ${index + 1}: [${tile.join(', ')}]`);
  summary.textContent = tileScores.join(' · ');
  table.replaceChildren();
  for (const schedule of schedules) {
    const row = table.insertRow();
    for (const value of [schedule.name, schedule.traversals, schedule.scalarHops, schedule.error.toExponential(2)]) {
      row.insertCell().textContent = value;
    }
  }
  const matches = schedules.every(schedule => schedule.error < 1e-12);
  const probabilities = schedules[1].output.map(value => value.toFixed(4)).join(', ');
  status.textContent = `${matches ? 'Both schedules match the reference within 1e-12.' : 'A schedule exceeds the reference tolerance.'} Output probabilities: [${probabilities}].`;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  render();
});
render();
