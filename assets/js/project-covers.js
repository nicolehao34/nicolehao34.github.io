(() => {
  'use strict';

  const palettes = {
    teal: ['#edf4f1', '#184b46', '#86b3a4', '#db8054'],
    blue: ['#edf2f7', '#254c77', '#87aece', '#c47164'],
    plum: ['#f3eff5', '#58436f', '#ae9dc3', '#ca8060'],
    umber: ['#f5f1e9', '#654b35', '#b9a081', '#b85e42'],
    green: ['#f0f3e9', '#36563e', '#a4b98d', '#bf7156'],
  };

  function draw(canvas, palette, composition) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const [paper, ink, tint, accent] = palettes[palette];
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    function line(points, color = ink, weight = 2) {
      ctx.beginPath();
      points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    function dot(x, y, radius = 4, fill = ink) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    }

    function block(x, y, width, height, fill = paper, edge = ink) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, width, height);
      if (edge) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = edge;
        ctx.strokeRect(x, y, width, height);
      }
    }

    function curve(fn, from, to, color = ink, weight = 2) {
      const points = Array.from({ length: 81 }, (_, index) => fn(from + (to - from) * index / 80));
      line(points, color, weight);
    }

    function grid(x, y, columns, rows, dx, dy, color = tint) {
      ctx.save();
      ctx.globalAlpha = 0.38;
      for (let n = 0; n <= columns; n++) line([[x + n * dx, y], [x + n * dx, y + rows * dy]], color, 1);
      for (let n = 0; n <= rows; n++) line([[x, y + n * dy], [x + columns * dx, y + n * dy]], color, 1);
      ctx.restore();
    }

    function matrix(x, y, columns, rows, size, shade) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const fill = shade(col, row);
          if (fill) block(x + col * size, y + row * size, size - 3, size - 3, fill, null);
        }
      }
    }

    function node(x, y, highlighted = false) {
      dot(x, y, 8, highlighted ? accent : ink);
      dot(x, y, 3, paper);
    }

    function arrow(x, y, direction = 1, color = ink) {
      line([[x - 9 * direction, y - 6], [x, y], [x - 9 * direction, y + 6]], color);
    }

    // A faint drafting frame ties the different illustrations together.
    grid(-318, -168, 12, 6, 53, 56);
    for (const x of [-318, 318]) {
      for (const y of [-168, 168]) {
        line([[x - 8, y], [x + 8, y]], tint);
        line([[x, y - 8], [x, y + 8]], tint);
      }
    }

    const drawings = {
      procurement() {
        for (const y of [-102, 28]) {
          block(-229, y, 122, 74, paper);
          block(-197, y + 15, 58, 44, tint);
          for (const x of [-184, -168, -152]) {
            line([[x, y + 7], [x, y + 15]], ink);
            line([[x, y + 59], [x, y + 67]], ink);
          }
          line([[-107, y + 37], [-55, y + 37], [-55, 0], [24, 0]], ink, 3);
        }
        node(-55, 0);
        arrow(24, 0);
        block(37, -95, 192, 190, paper);
        for (const y of [-49, 0, 49]) {
          block(58, y - 10, 20, 20, paper, y === 0 ? accent : tint);
          line([[99, y], [197, y]], y === 0 ? accent : ink, 3);
        }
      },
      repair() {
        line([[-214, 2], [214, 2]], tint, 3);
        for (const [index, x] of [-210, 0, 210].entries()) {
          block(x - 58, -44, 116, 92, paper, index === 2 ? accent : ink);
          if (index === 0) {
            line([[x - 10, -17], [x - 29, 2], [x - 10, 21]], ink, 3);
            line([[x + 10, -17], [x + 29, 2], [x + 10, 21]], ink, 3);
          } else if (index === 1) {
            line([[-30, -19], [30, -19]], ink, 3);
            line([[-30, 1], [18, 1]], tint, 3);
            line([[-30, 21], [5, 21]], tint, 3);
            dot(32, 21, 5, accent);
          } else {
            line([[183, 3], [201, 21], [238, -18]], accent, 5);
          }
        }
        line([[210, -44], [210, -99], [-210, -99], [-210, -44]], ink);
        arrow(-8, -99, -1);
        arrow(-89, 2);
        arrow(116, 2);
        for (const x of [-210, 0, 210]) line([[x, 52], [x, 96]], tint);
        line([[-210, 96], [210, 96]], tint);
      },
      tiles() {
        for (let index = 0; index < 5; index++) {
          const x = -265 + index * 109;
          block(x, -40, 92, 80, index === 4 ? tint : paper);
          matrix(x + 15, -24, 5, 4, 13, (col, row) => (col + row + index) % 5 === 0 ? accent : tint);
        }
        line([[-219, -47], [-219, -101], [217, -101], [217, -47]], ink);
        line([[217, 47], [217, 101], [-219, 101], [-219, 47]], ink);
        for (const x of [-110, 0, 110]) {
          arrow(x, -101);
          arrow(x, 101, -1, accent);
        }
      },
      rover() {
        grid(-208, -128, 13, 8, 32, 32);
        for (const [x, y, w, h] of [[-176, -96, 96, 64], [-48, -32, 64, 96], [80, -96, 64, 64], [112, 32, 64, 64]]) {
          block(x, y, w, h, tint, null);
          for (let i = 0; i < w; i += 16) line([[x + i, y], [x + i, y + h]], paper, 1);
        }
        const route = [[-176, 96], [-80, 96], [-80, -64], [48, -64], [48, 0], [176, 0], [176, -96]];
        line(route, ink, 5);
        route.forEach(([x, y]) => node(x, y, x === 176 && y < 0));
      },
      operators() {
        for (let index = 7; index >= 0; index--) {
          const offset = index * 16 - 48;
          curve(x => [x * 4.2 + offset * 1.15, offset - 64 * Math.sin(x / 22 + index / 5) * Math.exp(-Math.pow(x / 80, 2))],
            -50, 50, index === 3 ? accent : ink, index === 3 ? 4 : 2);
        }
        line([[-225, 101], [150, 101], [234, 19]], tint);
      },
      labeler() {
        for (const y of [-90, -28, 34]) {
          for (let col = 0; col < 7; col++) {
            const x = -247 + col * 72;
            block(x, y, 63, 42, paper, tint);
            block(x + 6, y + 8, 11 + (col * 13 + y + 90) % 37, 6, ink, null);
            block(x + 6, y + 23, 24 + (col * 11) % 24, 5, (col + y) % 3 ? tint : accent, null);
          }
        }
        block(-107, -96, 148, 55, paper, accent);
        line([[-88, -72], [17, -72]], accent, 3);
        line([[-245, 123], [245, 123]], tint);
        [-218, -146, -74, -2, 70, 142, 214].forEach(x => dot(x, 123, 4, ink));
      },
      symmetry() {
        for (let ring = 1; ring <= 4; ring++) {
          const radius = ring * 37;
          const vertices = Array.from({ length: 7 }, (_, index) => {
            const angle = index * Math.PI / 3 + ring * 0.26;
            return [radius * Math.cos(angle) * 1.18, radius * Math.sin(angle) * 0.85];
          });
          line(vertices, ring % 2 ? ink : tint, 3);
          vertices.slice(0, 6).forEach(([x, y], index) => {
            if (index % 2 === 0) line([[0, 0], [x, y]], tint);
            dot(x, y, 5, (ring + index) % 5 === 0 ? accent : ink);
          });
        }
        node(0, 0, true);
      },
      papers() {
        for (let index = 0; index < 4; index++) {
          const x = -201 + index * 97;
          const y = -84 + (index % 2) * 29;
          block(x, y, 108, 146, paper);
          block(x + 16, y + 18, 74, 9, index === 2 ? accent : ink, null);
          for (let row = 0; row < 5; row++) block(x + 16, y + 45 + row * 14, 51 + (index * 7 + row * 13) % 23, 3, tint, null);
        }
      },
      ink() {
        line([[-258, 0], [258, 0]], tint, 1);
        curve(x => [x, Math.sin(x * .19) * Math.sin(x * .071) * (12 + 42 * Math.pow(Math.cos(x / 92), 2))], -254, -29, ink, 3);
        block(-11, -53, 90, 106, paper);
        for (const [index, width] of [53, 39, 53, 29].entries()) block(7, -30 + index * 18, width, 4, index === 2 ? accent : tint, null);
        for (const [index, width] of [93, 117, 71].entries()) {
          block(113, -49 + index * 37, width, 17, index === 1 ? accent : tint, null);
        }
      },
      geometry() {
        const p = angle => [148 * Math.sin(3 * angle + 0.4), 116 * Math.sin(2 * angle)];
        curve(p, 0, Math.PI * 2, ink, 3);
        curve(angle => p(angle + 0.9).map((v, index) => v * (index === 0 ? .54 : .73)), 0, Math.PI * 2, tint, 2);
        for (const angle of [0.4, 1.13, 1.9, 3.3, 5.2]) dot(...p(angle), 6, accent);
      },
      roadmap() {
        const levels = [[0], [-110, 110], [-207, -70, 70, 207], [-230, -150, -77, 0, 77, 150, 230]];
        const y = level => -119 + level * 80;
        levels.forEach((positions, level) => positions.forEach((x, index) => {
          if (level) {
            const parents = levels[level - 1];
            const parent = parents[Math.floor(index * parents.length / positions.length)];
            line([[parent, y(level - 1)], [parent, y(level) - 36], [x, y(level) - 36], [x, y(level)]], tint, 2);
          }
        }));
        levels.forEach((positions, level) => positions.forEach((x, index) => node(x, y(level), (index + level) % 3 === 0)));
      },
      diffusion() {
        for (let stage = 0; stage < 4; stage++) {
          const x = -268 + stage * 141;
          matrix(x, -58, 9, 9, 13, (col, row) => {
            const detail = Math.abs(Math.hypot(col - 4, row - 4) - 2.65) < .7;
            const sample = (col * 19 + row * 13 + stage * 11) % 17;
            if (detail && sample < 4 + stage * 5) return stage === 3 ? ink : tint;
            return sample < 7 - stage * 2 ? tint : null;
          });
          if (stage < 3) arrow(x + 130, 0, 1, accent);
        }
      },
      gridSignals() {
        for (let channel = 0; channel < 4; channel++) {
          const offset = -103 + channel * 65;
          line([[-246, offset], [246, offset]], tint);
          curve(t => [t, offset + Math.sin(t / 13 + channel * .8)
              * (t < -70 ? 3 : 29 * Math.exp(-(t + 70) / 106))],
            -246, 246, channel === 1 ? accent : ink, 2.5);
        }
        line([[-70, -146], [-70, 145]], accent);
      },
      distillation() {
        const values = [34, 130, 85, 54, 23, 41];
        for (let group = 0; group < 2; group++) {
          const x = -240 + group * 279;
          line([[x - 10, 84], [x + 201, 84]], tint);
          values.forEach((value, index) => {
            const height = group ? value * .73 + 12 + Math.sin(index) * 8 : value;
            block(x + 32 * index, 84 - height, 20, height, index === 1 ? accent : ink, null);
          });
        }
        line([[-37, -9], [28, -9]], tint);
        arrow(28, -9, 1, tint);
      },
      compression() {
        matrix(-237, -100, 10, 10, 20, (col, row) => {
          if ((col * 13 + row * 9) % 11 < 4) return tint;
          return Math.abs(col - row) < 2 ? ink : null;
        });
        line([[-18, 0], [41, 0]], tint);
        arrow(41, 0, 1, accent);
        matrix(65, -100, 3, 10, 20, (col, row) => (col + row) % 3 ? ink : tint);
        matrix(139, -100, 5, 3, 20, (col, row) => (col + row) % 3 ? tint : accent);
      },
    };

    drawings[composition]();
  }

  const covers = {
    'gpu-inference-economics': ['green', 'procurement'],
    'cerebras-repair-lab': ['teal', 'repair'],
    'wafer-scale-softmax': ['blue', 'tiles'],
    'little-red-rover-beta-testing': ['umber', 'rover'],
    'operator-learning-sobolev-spaces': ['plum', 'operators'],
    'inksight-data-labeler': ['blue', 'labeler'],
    'o3-equivariant-networks': ['teal', 'symmetry'],
    'cs-applied-math-papers': ['umber', 'papers'],
    'inksight-ai': ['plum', 'ink'],
    'math-animations': ['green', 'geometry'],
    'deep-learning-roadmap': ['blue', 'roadmap'],
    'cold-diffusion': ['plum', 'diffusion'],
    'parallel-cnn-transient-stability': ['green', 'gridSignals'],
    'knowledge-distillation-alpha': ['umber', 'distillation'],
    'interpolative-decomposition-pruning': ['teal', 'compression'],
  };

  for (const canvas of document.querySelectorAll('[data-project-cover]')) {
    const [palette, composition] = covers[canvas.dataset.projectCover] || ['teal', 'geometry'];
    draw(canvas, palette, composition);
  }
})();
