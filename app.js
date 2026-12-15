// 1. Tab Switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    btn.classList.add('active');
  });
});

// 2. Conservation Checklist (Local Storage)
const boxes = document.querySelectorAll('.hc-box');

function updateChecklist() {
  let checked = 0;
  const saved = {};
  boxes.forEach(box => {
    if (box.checked) checked++;
    saved[box.dataset.id] = box.checked;
  });
  localStorage.setItem('cybercacti_checklist', JSON.stringify(saved));
  const pct = Math.round((checked / boxes.length) * 100);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressText').textContent = `${checked} of ${boxes.length} completed (${pct}%)`;
}

const stored = JSON.parse(localStorage.getItem('cybercacti_checklist') || '{}');
boxes.forEach(box => {
  if (stored[box.dataset.id]) box.checked = true;
  box.addEventListener('change', updateChecklist);
});
updateChecklist();

// 3. Hedgehog Dash Mini-Game
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let gameRunning = false;
let score = 0;
let highScore = Number(localStorage.getItem('hedgehog_high') || 0);
let hedgehog = { x: 70, y: 155, w: 34, h: 28, vy: 0, grounded: true };
let obstacles = [];
let frame = 0;

function updateScoreText() {
  document.getElementById('scoreDisplay').textContent = `Score: ${score} | High Score: ${highScore}`;
}
updateScoreText();

function jump() {
  if (!gameRunning) {
    startGame();
    return;
  }
  if (hedgehog.grounded) {
    hedgehog.vy = -11.5;
    hedgehog.grounded = false;
  }
}

document.addEventListener('keydown', e => {
  if ((e.code === 'Space' || e.code === 'ArrowUp') && document.getElementById('tab-game').classList.contains('active')) {
    e.preventDefault();
    jump();
  }
});
canvas.addEventListener('pointerdown', jump);
document.getElementById('startBtn').addEventListener('click', startGame);

function startGame() {
  score = 0;
  obstacles = [];
  frame = 0;
  hedgehog.y = 155;
  hedgehog.vy = 0;
  hedgehog.grounded = true;
  gameRunning = true;
  updateScoreText();
  requestAnimationFrame(loop);
}

function drawHedgehog(x, y) {
  ctx.fillStyle = '#8d6e63';
  ctx.beginPath();
  ctx.arc(x + 16, y + 16, 15, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#d7ccc8';
  ctx.beginPath();
  ctx.arc(x + 28, y + 18, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f1714';
  ctx.fillRect(x + 34, y + 16, 3, 3);
  ctx.fillRect(x + 27, y + 14, 2.5, 2.5);
}

function loop() {
  if (!gameRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#3ddc84';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 185);
  ctx.lineTo(canvas.width, 185);
  ctx.stroke();

  hedgehog.vy += 0.6;
  hedgehog.y += hedgehog.vy;
  if (hedgehog.y >= 155) {
    hedgehog.y = 155;
    hedgehog.vy = 0;
    hedgehog.grounded = true;
  }
  drawHedgehog(hedgehog.x, hedgehog.y);

  frame++;
  if (frame % 85 === 0) {
    const h = 24 + Math.random() * 18;
    obstacles.push({ x: canvas.width, y: 185 - h, w: 18, h: h });
  }

  const speed = 5 + Math.min(4, Math.floor(score / 10));
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    o.x -= speed;
    ctx.fillStyle = '#e57373';
    ctx.fillRect(o.x, o.y, o.w, o.h);

    if (
      hedgehog.x + 28 > o.x &&
      hedgehog.x + 4 < o.x + o.w &&
      hedgehog.y + 26 > o.y
    ) {
      gameRunning = false;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem('hedgehog_high', highScore);
      }
      updateScoreText();
      ctx.fillStyle = '#eef5f0';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Ouch! Click Start or press Space to try again.', 165, 100);
      return;
    }

    if (o.x + o.w < 0) {
      obstacles.splice(i, 1);
      score++;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem('hedgehog_high', highScore);
      }
      updateScoreText();
    }
  }

  requestAnimationFrame(loop);
}

ctx.fillStyle = '#a3b8ac';
ctx.font = '16px sans-serif';
ctx.fillText('Click "Start / Restart Game" or tap here to play Hedgehog Dash!', 145, 110);
