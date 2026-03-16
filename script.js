const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const endScreen = document.getElementById("end-screen");

const startBtn = document.getElementById("start-btn");
const playAgainBtn = document.getElementById("play-again");
const difficultySelect = document.getElementById("difficulty");

const questionEl = document.getElementById("question");
const answerInput = document.getElementById("answer");
const answerForm = document.getElementById("answer-form");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const finalScoreEl = document.getElementById("final-score");
const timerEl = document.getElementById("timer");
const progressBar = document.getElementById("progress-bar");

const confettiCanvas = document.getElementById("confetti");
const confettiCtx = confettiCanvas.getContext("2d");

let score = 0;
let questionCount = 0;
let currentAnswer = 0;
let timer = null;
let timeLeft = 10;
let particles = [];
let animatingConfetti = false;

function setScreen(screenToShow) {
  [startScreen, quizScreen, endScreen].forEach((screen) => {
    screen.classList.add("hidden");
  });
  screenToShow.classList.remove("hidden");
}

function difficultyRange(level) {
  if (level === "easy") return { min: 1, max: 10 };
  if (level === "hard") return { min: 10, max: 30 };
  return { min: 5, max: 20 };
}

function pickOperation() {
  const ops = ["+", "-", "×", "÷"];
  return ops[Math.floor(Math.random() * ops.length)];
}

function generateQuestion() {
  const level = difficultySelect.value;
  const { min, max } = difficultyRange(level);
  const op = pickOperation();

  let a = randomInt(min, max);
  let b = randomInt(min, max);

  if (op === "-" && b > a) {
    [a, b] = [b, a];
  }

  if (op === "÷") {
    b = randomInt(1, max);
    const result = randomInt(min, max);
    a = b * result;
    currentAnswer = result;
  } else if (op === "+") {
    currentAnswer = a + b;
  } else if (op === "-") {
    currentAnswer = a - b;
  } else {
    currentAnswer = a * b;
  }

  questionEl.textContent = `What is ${a} ${op} ${b} ?`;
  answerInput.value = "";
  answerInput.focus();
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startGame() {
  score = 0;
  questionCount = 0;
  scoreEl.textContent = "0";
  feedbackEl.textContent = "Let's go!";
  progressBar.style.width = "0%";
  setScreen(quizScreen);
  nextQuestion();
}

function nextQuestion() {
  if (questionCount >= 10) {
    endGame();
    return;
  }
  questionCount += 1;
  updateProgress();
  resetTimer();
  generateQuestion();
}

function updateProgress() {
  const percent = (questionCount - 1) / 10 * 100;
  progressBar.style.width = `${percent}%`;
}

function resetTimer() {
  clearInterval(timer);
  timeLeft = 10;
  timerEl.textContent = `${timeLeft}s`;
  timerEl.classList.remove("danger");

  timer = setInterval(() => {
    timeLeft -= 1;
    timerEl.textContent = `${timeLeft}s`;

    if (timeLeft <= 3) {
      timerEl.classList.add("danger");
    }

    if (timeLeft <= 0) {
      clearInterval(timer);
      feedbackEl.textContent = "❌ Time's up!";
      nextQuestion();
    }
  }, 1000);
}

function submitAnswer(event) {
  event.preventDefault();
  const userAnswer = Number(answerInput.value);

  if (Number.isNaN(userAnswer)) {
    feedbackEl.textContent = "Type a number!";
    return;
  }

  if (userAnswer === currentAnswer) {
    score += 1;
    scoreEl.textContent = score;
    feedbackEl.textContent = "✅ Correct!";
    playCorrectSound();
    launchConfetti();
    clearInterval(timer);
    setTimeout(nextQuestion, 600);
  } else {
    feedbackEl.textContent = "❌ Try Again!";
  }
}

function endGame() {
  clearInterval(timer);
  finalScoreEl.textContent = score;
  progressBar.style.width = "100%";
  setScreen(endScreen);
}

function playCorrectSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.value = 660;
    gainNode.gain.value = 0.1;

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.2);
  } catch (error) {
    // Audio is optional; ignore errors.
  }
}

function launchConfetti() {
  resizeConfetti();
  particles = Array.from({ length: 120 }, () => createParticle());
  if (!animatingConfetti) {
    animatingConfetti = true;
    requestAnimationFrame(updateConfetti);
  }
}

function createParticle() {
  const colors = ["#ff6b35", "#ffd93d", "#6bcBef", "#7bd389", "#f94144"];
  return {
    x: Math.random() * confettiCanvas.width,
    y: -20,
    size: randomInt(6, 12),
    color: colors[Math.floor(Math.random() * colors.length)],
    speedY: Math.random() * 4 + 2,
    speedX: Math.random() * 4 - 2,
    rotation: Math.random() * Math.PI,
  };
}

function updateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles.forEach((p) => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += 0.1;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rotation);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    confettiCtx.restore();
  });

  particles = particles.filter((p) => p.y < confettiCanvas.height + 20);

  if (particles.length > 0) {
    requestAnimationFrame(updateConfetti);
  } else {
    animatingConfetti = false;
  }
}

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

startBtn.addEventListener("click", startGame);
playAgainBtn.addEventListener("click", () => {
  setScreen(startScreen);
});
answerForm.addEventListener("submit", submitAnswer);
window.addEventListener("resize", resizeConfetti);

resizeConfetti();
setScreen(startScreen);
