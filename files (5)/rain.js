(() => {
  const canvas = document.getElementById("rain");
  const ctx = canvas.getContext("2d");

  const CELL_SIZE = 18;       // px per grid cell — bump up/down to change density
  const FPS_CAP = 30;
  const FRAME_INTERVAL = 1000 / FPS_CAP;

  const RAIN_CHARS = "0123456789アカサタナハマヤラワ$%&#*+=<>";

  // --- Timing for the rain -> assemble -> hold -> release cycle ---
  const DURATIONS = { rain: 8000, assemble: 600, hold: 2000, release: 600 };

  // --- 5x7 bitmap font for digits and colon, used to build the time "mask" ---
  const FONT = {
    "0": ["01110","10001","10011","10101","11001","10001","01110"],
    "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"],
    "3": ["11111","00010","00100","00010","00001","10001","01110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"],
    "5": ["11111","10000","11110","00001","00001","10001","01110"],
    "6": ["00110","01000","10000","11110","10001","10001","01110"],
    "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"],
    "9": ["01110","10001","10001","01111","00001","00010","01100"],
    ":": ["00000","00100","00100","00000","00100","00100","00000"]
  };
  const GLYPH_W = 5;
  const GLYPH_H = 7;
  const GLYPH_SPACING = 1;

  let cols, rows;
  let drops = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cols = Math.floor(canvas.width / CELL_SIZE);
    rows = Math.floor(canvas.height / CELL_SIZE);
    drops = Array.from({ length: cols }, () => ({
      y: Math.random() * -rows,
      speed: 4 + Math.random() * 6 // rows per second
    }));
  }
  window.addEventListener("resize", resize);
  resize();

  function getTimeString() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function buildTimeMask(timeStr) {
    const totalWidth = timeStr.length * GLYPH_W + (timeStr.length - 1) * GLYPH_SPACING;
    const startCol = Math.floor((cols - totalWidth) / 2);
    const startRow = Math.floor((rows - GLYPH_H) / 2);
    const mask = new Set();

    let curCol = startCol;
    for (const ch of timeStr) {
      const glyph = FONT[ch];
      if (glyph) {
        for (let r = 0; r < GLYPH_H; r++) {
          for (let c = 0; c < GLYPH_W; c++) {
            if (glyph[r][c] === "1") {
              const col = curCol + c;
              const row = startRow + r;
              if (col >= 0 && col < cols && row >= 0 && row < rows) {
                mask.add(`${col},${row}`);
              }
            }
          }
        }
      }
      curCol += GLYPH_W + GLYPH_SPACING;
    }
    return mask;
  }

  // --- State machine for the reveal cycle ---
  let phase = "rain";
  let phaseStart = performance.now();
  let mask = null;

  function updatePhase(now) {
    const elapsed = now - phaseStart;
    if (elapsed < DURATIONS[phase]) return;

    phaseStart = now;
    if (phase === "rain") {
      phase = "assemble";
      mask = buildTimeMask(getTimeString());
    } else if (phase === "assemble") {
      phase = "hold";
    } else if (phase === "hold") {
      phase = "release";
    } else {
      phase = "rain";
      mask = null;
    }
  }

  function maskAlpha(now) {
    if (!mask) return 0;
    const elapsed = now - phaseStart;
    if (phase === "assemble") return Math.min(1, elapsed / DURATIONS.assemble);
    if (phase === "hold") return 1;
    if (phase === "release") return Math.max(0, 1 - elapsed / DURATIONS.release);
    return 0;
  }

  let lastFrame = 0;

  function draw(now) {
    requestAnimationFrame(draw);
    if (now - lastFrame < FRAME_INTERVAL) return;
    const dt = (now - lastFrame) / 1000;
    lastFrame = now;

    updatePhase(now);

    // Fade trail
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${CELL_SIZE}px monospace`;
    ctx.textBaseline = "top";

    // Normal falling rain
    for (let col = 0; col < cols; col++) {
      const drop = drops[col];
      const row = Math.floor(drop.y);
      if (row >= 0 && row < rows) {
        const char = RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)];
        ctx.fillStyle = "rgba(140, 255, 170, 0.85)";
        ctx.fillText(char, col * CELL_SIZE, row * CELL_SIZE);
      }

      drop.y += drop.speed * dt;
      if (drop.y > rows + Math.random() * 10) {
        drop.y = -Math.random() * rows * 0.5;
        drop.speed = 4 + Math.random() * 6;
      }
    }

    // Overlay: cells currently assembling into / holding / releasing the time
    const alpha = maskAlpha(now);
    if (mask && alpha > 0) {
      ctx.fillStyle = `rgba(220, 255, 230, ${alpha})`;
      mask.forEach((key) => {
        const [col, row] = key.split(",").map(Number);
        ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE - 2, CELL_SIZE - 2);
      });
    }
  }

  requestAnimationFrame(draw);
})();
