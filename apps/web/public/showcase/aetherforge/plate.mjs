// An original drawn plate. The aperture between the two valves encodes the current tell.
export function draw(canvas, open, wing, complete, large = false) {
  const W = 860,
    H = 660;
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  const css = getComputedStyle(canvas),
    color = (k) => css.getPropertyValue("--arc-" + k).trim();
  const dark = color("story-night"),
    paper = color("story-paper"),
    gold = color("gold-medium"),
    teal = color("brand-atlantean-teal");
  c.fillStyle = dark;
  c.fillRect(0, 0, W, H);
  function line(points, ink, alpha, width = 1) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = ink;
    c.globalAlpha = alpha;
    c.lineWidth = width;
    c.stroke();
    c.globalAlpha = 1;
  }
  for (let j = 0; j < 92; j++) {
    const y = 60 + j * 6.3,
      points = [];
    for (let x = -6; x <= W + 6; x += 5) {
      const f = Math.exp(-((x - 440) ** 2) / 93000);
      points.push([
        x,
        y +
          f *
            (27 * Math.sin(x * 0.01 + j * 0.06) +
              19 * Math.cos(j * 0.11 + x * 0.017)) +
          5 * Math.sin(x * 0.026 + j * 0.21),
      ]);
    }
    line(points, teal, 0.07 + 0.065 * (1 + Math.sin(j * 0.51)));
  }
  const cx = 440,
    cy = large ? 390 : 445,
    scale = (wing ? 0.83 : 1) * (large ? 1.18 : 1);
  function sample(a, r, side) {
    const t = (a * Math.PI) / 180,
      spread = (open ? 28 : 5) * side,
      flute = Math.pow(0.5 + 0.5 * Math.cos(a * (wing ? 0.51 : 0.72)), 2);
    const edge = (0.77 + 0.25 * Math.sin(t) + 0.042 * flute) * r;
    return [
      cx + spread + Math.cos(t) * edge * 287 * scale,
      cy - Math.sin(t) * edge * 310 + side * 10 * Math.cos(t) * r,
    ];
  }
  for (const side of [-1, 1]) {
    const from = side < 0 ? 91 : 17,
      to = side < 0 ? 165 : 89,
      points = [[cx + side * 3, cy]];
    for (let a = from; a <= to; a += 0.5) points.push(sample(a, 1, side));
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = dark;
    c.fill();
    for (let j = 1; j <= 88; j++) {
      const pts = [];
      for (let a = from; a <= to; a += 0.6) pts.push(sample(a, j / 88, side));
      line(
        pts,
        j % 7 === 0 ? gold : paper,
        j % 7 === 0 ? 0.67 : 0.19,
        j % 7 === 0 ? 1.65 : 0.85,
      );
    }
    for (let a = from; a <= to; a += 1.4) {
      const pts = [];
      for (let r = 0.04; r <= 1; r += 0.018) pts.push(sample(a, r, side));
      line(pts, gold, 0.18 + 0.19 * Math.cos(a * 0.7) ** 2, 0.8);
    }
  }
  if (large) {
    for (let i = -22; i <= 22; i++) {
      const pts = [];
      const length = 85 + 45 * Math.cos(i * 0.14);
      for (let n = 0; n <= 30; n++) {
        const t = n / 30;
        pts.push([
          cx + i * 6 + Math.sin(t * 6 + i * 0.25) * t * 15,
          cy - 17 + t * length,
        ]);
      }
      line(pts, i % 4 === 0 ? gold : paper, i % 4 === 0 ? 0.65 : 0.32);
    }
  }
  for (let n = 0; n < 8; n++) {
    const pts = [];
    for (let x = 145; x < 735; x += 4)
      pts.push([x, 478 + n * 3 + Math.sin(x * 0.021 + n * 0.35) * 4]);
    line(pts, paper, 0.14);
  }
  const x = open ? 445 : 433,
    y = open ? 256 : 280;
  line(
    [
      [x, y],
      [x + 85, y - 65],
      [725, y - 65],
    ],
    gold,
    0.77,
  );
  c.font = "17px monospace";
  c.fillStyle = paper;
  c.fillText(complete ? "PASSAGE" : open ? "OPEN" : "FOLDED", 635, y - 76);
}
