const FOCUS_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;
const RING_CIRCUMFERENCE = 754;

let totalTime = FOCUS_TIME;
let timeLeft = FOCUS_TIME;
let timerInterval = null;
let isRunning = false;
let currentMode = "focus";
let sessionsCompleted = 0;

const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const sessionLabel = document.getElementById("session-label");
const sessionCount = document.getElementById("session-count");
const btnPlay = document.getElementById("btn-play");
const btnReset = document.getElementById("btn-reset");
const btnSkip = document.getElementById("btn-skip");
const iconPlay = document.getElementById("icon-play");
const iconPause = document.getElementById("icon-pause");
const ringProgress = document.querySelector(".ring-progress");
const colon = document.querySelector(".colon");
const tabs = document.querySelectorAll(".tab");

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return { m: String(m).padStart(2, "0"), s: String(s).padStart(2, "0") };
}

function updateDisplay() {
  const { m, s } = formatTime(timeLeft);
  minutesEl.textContent = m;
  secondsEl.textContent = s;

  const progress = 1 - timeLeft / totalTime;
  const offset = progress * RING_CIRCUMFERENCE;
  ringProgress.style.strokeDashoffset = offset;

  document.title = `${m}:${s} — ${currentMode === "focus" ? "Focus" : "Break"}`;
}

function setMode(mode) {
  currentMode = mode;
  const root = document.documentElement;

  if (mode === "focus") {
    totalTime = FOCUS_TIME;
    root.style.setProperty("--accent", "var(--focus-accent)");
    root.style.setProperty("--glow", "var(--focus-glow)");
    sessionLabel.textContent = "Time to focus";
  } else {
    totalTime = BREAK_TIME;
    root.style.setProperty("--accent", "var(--break-accent)");
    root.style.setProperty("--glow", "var(--break-glow)");
    sessionLabel.textContent = "Take a break";
  }

  timeLeft = totalTime;

  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mode === mode);
  });

  stopTimer();
  updateDisplay();
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;

  iconPlay.style.display = "none";
  iconPause.style.display = "block";
  colon.classList.add("blink");

  timerInterval = setInterval(() => {
    timeLeft--;

    if (timeLeft < 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      isRunning = false;
      playAlertSound();
      onSessionEnd();
      return;
    }

    updateDisplay();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  isRunning = false;

  iconPlay.style.display = "block";
  iconPause.style.display = "none";
  colon.classList.remove("blink");
}

function resetTimer() {
  stopTimer();
  timeLeft = totalTime;
  updateDisplay();
}

function onSessionEnd() {
  if (currentMode === "focus") {
    sessionsCompleted++;
    sessionCount.textContent = sessionsCompleted;
    setMode("break");
  } else {
    setMode("focus");
  }
}

function skipSession() {
  stopTimer();
  if (currentMode === "focus") {
    setMode("break");
  } else {
    setMode("focus");
  }
}

function playAlertSound() {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523.25, 659.25, 783.99];

  notes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.2);

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime + i * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.2 + 0.5);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(audioCtx.currentTime + i * 0.2);
    osc.stop(audioCtx.currentTime + i * 0.2 + 0.5);
  });
}

btnPlay.addEventListener("click", () => {
  if (isRunning) {
    stopTimer();
  } else {
    startTimer();
  }
});

btnReset.addEventListener("click", resetTimer);
btnSkip.addEventListener("click", skipSession);

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setMode(tab.dataset.mode);
  });
});

updateDisplay();
