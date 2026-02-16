const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const startBtn = document.getElementById("startBtn");

const W = canvas.width;
const H = canvas.height;

const bird = {
  x: 90,
  y: H / 2,
  radius: 16,
  velocityY: 0,
  gravity: 0.42,
  flapPower: -7.2
};

const game = {
  running: false,
  over: false,
  score: 0,
  pipeSpeed: 2.4,
  pipeWidth: 62,
  pipeGap: 160,
  spawnEveryMs: 1450,
  lastSpawnAt: 0,
  pipes: [],
  lastFrameAt: 0
};

function reset() {
  bird.y = H / 2;
  bird.velocityY = 0;
  game.running = true;
  game.over = false;
  game.score = 0;
  game.pipes = [];
  game.lastSpawnAt = 0;
  game.lastFrameAt = 0;
  scoreEl.textContent = "0";
}

function flap() {
  if (!game.running || game.over) return;
  bird.velocityY = bird.flapPower;
}

function spawnPipe(nowMs) {
  const margin = 90;
  const gapTop = margin + Math.random() * (H - margin * 2 - game.pipeGap);
  game.pipes.push({
    x: W + 10,
    gapTop,
    passed: false
  });
  game.lastSpawnAt = nowMs;
}

function circleRectHit(cx, cy, cr, rx, ry, rw, rh) {
  const nx = Math.max(rx, Math.min(cx, rx + rw));
  const ny = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy <= cr * cr;
}

function endGame() {
  game.over = true;
  game.running = false;
}

function update(nowMs, deltaFactor) {
  bird.velocityY += bird.gravity * deltaFactor;
  bird.y += bird.velocityY * deltaFactor;

  if (bird.y - bird.radius <= 0 || bird.y + bird.radius >= H) {
    endGame();
  }

  if (nowMs - game.lastSpawnAt > game.spawnEveryMs) {
    spawnPipe(nowMs);
  }

  for (const pipe of game.pipes) {
    pipe.x -= game.pipeSpeed * deltaFactor;

    const topPipe = { x: pipe.x, y: 0, w: game.pipeWidth, h: pipe.gapTop };
    const bottomPipe = {
      x: pipe.x,
      y: pipe.gapTop + game.pipeGap,
      w: game.pipeWidth,
      h: H - (pipe.gapTop + game.pipeGap)
    };

    if (
      circleRectHit(bird.x, bird.y, bird.radius, topPipe.x, topPipe.y, topPipe.w, topPipe.h) ||
      circleRectHit(
        bird.x,
        bird.y,
        bird.radius,
        bottomPipe.x,
        bottomPipe.y,
        bottomPipe.w,
        bottomPipe.h
      )
    ) {
      endGame();
    }

    if (!pipe.passed && pipe.x + game.pipeWidth < bird.x) {
      pipe.passed = true;
      game.score += 1;
      scoreEl.textContent = String(game.score);
    }
  }

  game.pipes = game.pipes.filter((p) => p.x + game.pipeWidth > -10);
}

function drawBackground() {
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = "#90d7f4";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#5cc67c";
  ctx.fillRect(0, H - 40, W, 40);
}

function drawBird() {
  ctx.beginPath();
  ctx.fillStyle = "#ffd447";
  ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1f1f1f";
  ctx.beginPath();
  ctx.arc(bird.x + 5, bird.y - 4, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipes() {
  ctx.fillStyle = "#2f9e44";
  for (const pipe of game.pipes) {
    ctx.fillRect(pipe.x, 0, game.pipeWidth, pipe.gapTop);
    ctx.fillRect(pipe.x, pipe.gapTop + game.pipeGap, game.pipeWidth, H);
  }
}

function drawOverlay() {
  if (game.running) return;

  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Trebuchet MS";
  ctx.fillText(game.over ? "Game Over" : "Flappy Burd", W / 2, H / 2 - 18);
  ctx.font = "20px Trebuchet MS";
  ctx.fillText("Press Start to play", W / 2, H / 2 + 18);
}

function frame(nowMs) {
  if (!game.lastFrameAt) game.lastFrameAt = nowMs;
  const deltaMs = nowMs - game.lastFrameAt;
  game.lastFrameAt = nowMs;
  const deltaFactor = Math.min(deltaMs / 16.67, 2);

  if (game.running) {
    update(nowMs, deltaFactor);
  }

  drawBackground();
  drawPipes();
  drawBird();
  drawOverlay();

  requestAnimationFrame(frame);
}

startBtn.addEventListener("click", reset);
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (!game.running && !game.over) {
      reset();
    } else {
      flap();
    }
  }
});
canvas.addEventListener("pointerdown", () => {
  if (!game.running && !game.over) {
    reset();
  } else {
    flap();
  }
});

requestAnimationFrame(frame);
