const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const playerScoreEl = document.getElementById('playerScore');
const aiScoreEl = document.getElementById('aiScore');
const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlayKicker');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 92;
const BALL_SIZE = 12;
const WINNING_SCORE = 5;
const keys = new Set();

let playerScore = 0;
let aiScore = 0;
let running = false;
let gameOver = false;
let lastTime = 0;
let aiTarget = HEIGHT / 2;

const player = { x: 30, y: HEIGHT / 2 - PADDLE_HEIGHT / 2, speed: 430 };
const ai = { x: WIDTH - 30 - PADDLE_WIDTH, y: HEIGHT / 2 - PADDLE_HEIGHT / 2, speed: 340 };
const ball = { x: WIDTH / 2, y: HEIGHT / 2, vx: 360, vy: 170 };

function resetBall(direction = Math.random() < 0.5 ? -1 : 1) {
  ball.x = WIDTH / 2;
  ball.y = HEIGHT / 2;
  const angle = (Math.random() * 0.7 - 0.35);
  const speed = 360;
  ball.vx = Math.cos(angle) * speed * direction;
  ball.vy = Math.sin(angle) * speed;
  aiTarget = HEIGHT / 2;
}

function updateScore() {
  playerScoreEl.textContent = playerScore;
  aiScoreEl.textContent = aiScore;
}

function showOverlay(kicker, title, message, buttonText) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = message;
  startButton.innerHTML = buttonText + ' <span>→</span>';
  overlay.classList.remove('hidden');
}

function startGame() {
  if (gameOver) {
    playerScore = 0;
    aiScore = 0;
    updateScore();
    gameOver = false;
    resetBall();
  }
  running = true;
  lastTime = 0;
  overlay.classList.add('hidden');
}

function pauseGame() {
  if (!running || gameOver) return;
  running = false;
  showOverlay('PAUSED', 'Take a breath.', 'Press the button or SPACE to continue.', 'Resume game');
}

function finishPoint(scorer) {
  if (scorer === 'player') playerScore++;
  else aiScore++;
  updateScore();

  if (playerScore >= WINNING_SCORE || aiScore >= WINNING_SCORE) {
    running = false;
    gameOver = true;
    const playerWon = playerScore > aiScore;
    showOverlay('MATCH COMPLETE', playerWon ? 'You win!' : 'Computer wins.',
      playerWon ? 'Nice rally. Ready for another round?' : 'The computer got this one. Try again?',
      'Play again');
    return;
  }
  resetBall(scorer === 'player' ? 1 : -1);
}

function movePaddles(dt) {
  if (keys.has('w') || keys.has('arrowup')) player.y -= player.speed * dt;
  if (keys.has('s') || keys.has('arrowdown')) player.y += player.speed * dt;
  player.y = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, player.y));

  // The AI tracks the ball with a small reaction offset and limited speed.
  if (ball.vx > 0) {
    const distance = (ai.x - ball.x) / Math.max(ball.vx, 1);
    aiTarget = ball.y + ball.vy * Math.max(0, distance);
  } else {
    aiTarget += (HEIGHT / 2 - aiTarget) * Math.min(1, dt * 1.5);
  }
  const targetY = aiTarget - PADDLE_HEIGHT / 2;
  const difference = targetY - ai.y;
  const step = ai.speed * dt;
  ai.y += Math.sign(difference) * Math.min(Math.abs(difference), step);
  ai.y = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, ai.y));
}

function updateBall(dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.y - BALL_SIZE / 2 <= 0 || ball.y + BALL_SIZE / 2 >= HEIGHT) {
    ball.vy *= -1;
    ball.y = Math.max(BALL_SIZE / 2, Math.min(HEIGHT - BALL_SIZE / 2, ball.y));
  }

  const hitPlayer = ball.vx < 0 &&
    ball.x - BALL_SIZE / 2 <= player.x + PADDLE_WIDTH &&
    ball.x > player.x &&
    ball.y >= player.y && ball.y <= player.y + PADDLE_HEIGHT;
  const hitAi = ball.vx > 0 &&
    ball.x + BALL_SIZE / 2 >= ai.x &&
    ball.x < ai.x + PADDLE_WIDTH &&
    ball.y >= ai.y && ball.y <= ai.y + PADDLE_HEIGHT;

  if (hitPlayer || hitAi) {
    const paddle = hitPlayer ? player : ai;
    const hitPosition = (ball.y - (paddle.y + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
    const direction = hitPlayer ? 1 : -1;
    const speed = Math.min(650, Math.hypot(ball.vx, ball.vy) * 1.045);
    const angle = hitPosition * (Math.PI / 3);
    ball.vx = Math.cos(angle) * speed * direction;
    ball.vy = Math.sin(angle) * speed;
    ball.x = hitPlayer ? player.x + PADDLE_WIDTH + BALL_SIZE / 2 : ai.x - BALL_SIZE / 2;
  }

  if (ball.x < -BALL_SIZE) finishPoint('ai');
  if (ball.x > WIDTH + BALL_SIZE) finishPoint('player');
}

function drawCourt() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#0b1422';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.setLineDash([9, 13]);
  ctx.strokeStyle = 'rgba(176, 198, 224, .22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, 20);
  ctx.lineTo(WIDTH / 2, HEIGHT - 20);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(176, 198, 224, .12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(12, 12, WIDTH - 24, HEIGHT - 24);

  ctx.fillStyle = '#a7f36b';
  ctx.shadowColor = '#a7f36b';
  ctx.shadowBlur = 15;
  ctx.fillRect(player.x, player.y, PADDLE_WIDTH, PADDLE_HEIGHT);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#d7e2f0';
  ctx.fillRect(ai.x, ai.y, PADDLE_WIDTH, PADDLE_HEIGHT);

  ctx.fillStyle = '#f4f7fb';
  ctx.shadowColor = '#f4f7fb';
  ctx.shadowBlur = 16;
  ctx.fillRect(ball.x - BALL_SIZE / 2, ball.y - BALL_SIZE / 2, BALL_SIZE, BALL_SIZE);
  ctx.shadowBlur = 0;
}

function frame(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.03) : 0;
  lastTime = timestamp;
  if (running) {
    movePaddles(dt);
    updateBall(dt);
  }
  drawCourt();
  requestAnimationFrame(frame);
}

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', () => {
  playerScore = 0;
  aiScore = 0;
  gameOver = false;
  running = false;
  updateScore();
  resetBall();
  showOverlay('MATCH READY', 'Fresh start.', 'First to 5 points wins the match.', 'Start game');
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  keys.add(key);
  if (key === ' ' && !event.repeat) {
    if (running) pauseGame();
    else if (!gameOver) startGame();
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

function movePlayerToPointer(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleY = HEIGHT / rect.height;
  player.y = (event.clientY - rect.top) * scaleY - PADDLE_HEIGHT / 2;
  player.y = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, player.y));
}
canvas.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse') {
    canvas.setPointerCapture(event.pointerId);
    movePlayerToPointer(event);
  }
});
canvas.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse' && canvas.hasPointerCapture(event.pointerId)) movePlayerToPointer(event);
});

resetBall();
drawCourt();
requestAnimationFrame(frame);
