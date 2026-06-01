const screens = Array.from(document.querySelectorAll(".screen"));
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreText = document.getElementById("scoreText");
const timeText = document.getElementById("timeText");
const comboText = document.getElementById("comboText");
const gameTip = document.getElementById("gameTip");
const finalScore = document.getElementById("finalScore");
const resultTitle = document.getElementById("resultTitle");
const resultLine = document.getElementById("resultLine");
const resultBottle = document.getElementById("resultBottle");
const endingNote = document.getElementById("endingNote");
const toast = document.getElementById("toast");
const loadingFill = document.getElementById("loadingFill");
const loadingPercent = document.getElementById("loadingPercent");
const shareBottle = document.getElementById("shareBottle");
const shareScore = document.getElementById("shareScore");
const shareCopy = document.getElementById("shareCopy");
const selectFeedback = document.getElementById("selectFeedback");
const countdownOverlay = document.getElementById("countdownOverlay");
const countdownNumber = document.getElementById("countdownNumber");
const hitFeedback = document.getElementById("hitFeedback");
const soundToggle = document.getElementById("soundToggle");
const bgmToggle = document.getElementById("bgmToggle");
const h5 = document.querySelector(".h5");
const bgmAudio = new Audio("assets/bgm-upbeat.mp3");
bgmAudio.loop = true;
bgmAudio.preload = "auto";
bgmAudio.volume = .76;

const flavors = {
  original: {
    label: "原味记忆",
    image: "assets/fast/ad-original-new.webp",
    primary: "#006f38",
    secondary: "#ed1b2f",
    route: "童年资产唤醒",
    line: "用经典小白瓶唤醒老朋友，把童年记忆转成今天的社交暗号。"
  },
  strawberry: {
    label: "草莓酸甜",
    image: "assets/fast/ad-strawberry-new.webp",
    primary: "#ee4a86",
    secondary: "#ed1b2f",
    route: "颜值口味分享",
    line: "草莓味负责高颜值出片，把酸甜情绪做成可转发的年轻内容。"
  },
  peach: {
    label: "蜜桃可爱",
    image: "assets/fast/ad-peach-new.webp",
    primary: "#ff8b68",
    secondary: "#d7a22b",
    route: "萌感社交场景",
    line: "蜜桃味放大可爱感，让AD钙奶进入宿舍、合照、通勤等轻社交场景。"
  },
  collagen: {
    label: "胶原蛋白",
    image: "assets/fast/ad-collagen.webp",
    primary: "#ee8baa",
    secondary: "#d7a22b",
    route: "轻养新生代",
    line: "胶原蛋白款承接年轻人轻养需求，把AD钙奶从童年饮品拓展成日常状态补给。"
  },
  probiotic: {
    label: "乳酸菌",
    image: "assets/fast/ad-probiotic.webp",
    primary: "#35bfc2",
    secondary: "#d7a22b",
    route: "活力陪伴场景",
    line: "乳酸菌款连接运动、课间和出游，把品牌陪伴感延伸到更多高频生活触点。"
  },
  strawberryClassic: {
    label: "草莓大瓶",
    image: "assets/fast/ad-strawberry-classic.webp",
    primary: "#ed1b2f",
    secondary: "#ee4a86",
    route: "分享装破圈",
    line: "草莓大瓶适合朋友共饮，把单人快乐升级成群体分享和线下打卡。"
  }
};

const state = {
  flavor: "original",
  score: 0,
  combo: 0,
  bestCombo: 0,
  timeLeft: 30,
  running: false,
  over: false,
  width: 0,
  height: 0,
  dpr: 1,
  playerX: 0,
  targetX: 0,
  lastTime: 0,
  elapsed: 0,
  spawnClock: 0,
  items: [],
  particles: [],
  loadedImages: {}
};

let loadingValue = 0;
let loadedCount = 0;
let countdownTimer = null;
let hitFeedbackTimer = null;
let toastTimer = null;
let audioContext = null;
let soundEnabled = true;

const criticalAssets = [
  "assets/fast/wahaha-logo.webp",
  "assets/fast/wahaha-logo-red.webp",
  "assets/fast/ad-original-new.webp",
  "assets/fast/ad-strawberry-new.webp",
  "assets/fast/ad-peach-new.webp",
  "assets/fast/ad-collagen.webp",
  "assets/fast/ad-probiotic.webp",
  "assets/fast/ad-strawberry-classic.webp",
  "assets/fast/comic-01-sleep.webp",
  "assets/fast/comic-02-message.webp",
  "assets/fast/comic-03-pressure.webp",
  "assets/fast/comic-04-supply.webp"
];

const goodItems = [
  { label: "A", value: 12, color: "#ed1b2f" },
  { label: "D", value: 12, color: "#006f38" },
  { label: "钙", value: 16, color: "#d7a22b" },
  { label: "口味", value: 12, color: "#ed1b2f" },
  { label: "IP", value: 14, color: "#006f38" },
  { label: "校园", value: 16, color: "#35bfc2" },
  { label: "社交", value: 18, color: "#ee4a86" },
  { label: "共创", value: 20, color: "#ff8b68" },
  { label: "30th", value: 24, color: "#d7a22b" }
];

const badItems = [
  { label: "同质", value: -16, color: "#39443f" },
  { label: "低互动", value: -14, color: "#39443f" },
  { label: "弱记忆", value: -18, color: "#39443f" }
];

const insightCopy = {
  flavor: "口味矩阵：用原味、草莓、蜜桃等多口味承接不同情绪，让AD钙奶更容易出片和分享。",
  campus: "校园社交：把宿舍、合照、课间、快闪变成高频触点，让年轻人自然参与。",
  ip: "IP共创：让小梨和AD钙奶一起形成可持续角色记忆，方便做系列内容。",
  youth: "年轻触点：把童年记忆翻译成年轻人的暗号，巩固老用户，也靠近新生代。",
  memory: "童年记忆：经典小白瓶负责唤醒熟悉感，是30周年沟通的情感底座。",
  share: "社媒挑战：用轻任务、合照姿势和口味选择降低参与门槛，放大二次传播。"
};

const feedbackLabels = {
  A: "健康值",
  D: "活力值",
  "钙": "成长值",
  "口味": "口味记忆",
  IP: "IP能量",
  "校园": "校园触点",
  "社交": "互动性",
  "共创": "共创力",
  "30th": "周年记忆",
  "同质": "新鲜感",
  "低互动": "互动性",
  "弱记忆": "记忆点"
};

function preloadImages() {
  Object.values(flavors).forEach((flavor) => {
    const img = new Image();
    img.src = flavor.image;
    state.loadedImages[flavor.image] = img;
  });
}

function showScreen(name) {
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.dataset.screen === name);
  });
  if (name !== "game") {
    clearCountdown();
    state.running = false;
  }
}

function showGlobalToast(text) {
  if (!h5) return;
  let bubble = h5.querySelector(".global-toast");
  if (!bubble) {
    bubble = document.createElement("div");
    bubble.className = "global-toast";
    bubble.setAttribute("role", "status");
    h5.appendChild(bubble);
  }
  bubble.textContent = text;
  bubble.classList.remove("show");
  void bubble.offsetWidth;
  bubble.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => bubble.classList.remove("show"), 1800);
}

function showInsight(key, target) {
  const copy = insightCopy[key];
  if (!copy) return;

  if (selectFeedback && document.querySelector(".screen.active")?.dataset.screen === "select") {
    selectFeedback.textContent = copy;
  } else {
    showGlobalToast(copy);
  }

  if (toast) toast.textContent = copy;
  if (target) {
    target.classList.remove("insight-pop");
    void target.offsetWidth;
    target.classList.add("insight-pop");
  }
}

function ensureAudio() {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioContext) audioContext = new AudioCtor();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(freq, duration = .1, type = "sine", volume = .08, delay = 0) {
  if (!soundEnabled) return;
  const ac = ensureAudio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + .018);
  gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + .04);
}

function playCatchSound() {
  playTone(784, .08, "triangle", .1);
  playTone(1175, .11, "triangle", .08, .045);
}

function playBadSound() {
  playTone(160, .14, "sawtooth", .05);
  playTone(110, .16, "sawtooth", .04, .06);
}

function playCountdownSound(finalStep = false) {
  playTone(finalStep ? 1047 : 659, finalStep ? .18 : .1, "triangle", finalStep ? .12 : .08);
}

function startMusic() {
  if (!soundEnabled) return;
  bgmAudio.play().catch(() => {
    showGlobalToast("点一下音乐按钮，就能开启背景音乐");
  });
}

function stopMusic() {
  bgmAudio.pause();
}

function updateSoundButton() {
  [soundToggle, bgmToggle].forEach((button) => {
    if (!button) return;
    button.textContent = soundEnabled ? "♪" : "×";
    button.classList.toggle("muted", !soundEnabled);
    button.setAttribute("aria-pressed", String(soundEnabled));
    button.setAttribute("aria-label", soundEnabled ? "关闭背景音乐" : "打开背景音乐");
  });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  updateSoundButton();
  if (soundEnabled) {
    ensureAudio();
    bgmAudio.currentTime = bgmAudio.currentTime || 0;
    playTone(880, .1, "triangle", .09);
    playTone(1175, .12, "triangle", .07, .06);
    startMusic();
  } else {
    stopMusic();
  }
}

function setLoadingProgress(value) {
  const shown = Math.max(0, Math.min(100, Math.round(value)));
  if (loadingFill) loadingFill.style.width = `${shown}%`;
  if (loadingPercent) loadingPercent.textContent = `${shown}%`;
}

function loadAsset(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ src, ok: true });
    img.onerror = () => resolve({ src, ok: false });
    img.src = src;
  });
}

function startLoading() {
  const minimumTime = new Promise((resolve) => window.setTimeout(resolve, 900));
  const assetLoads = criticalAssets.map((src) => loadAsset(src).then((result) => {
    loadedCount += 1;
    loadingValue = 12 + (loadedCount / criticalAssets.length) * 88;
    setLoadingProgress(loadingValue);
    return result;
  }));

  setLoadingProgress(8);

  Promise.all([minimumTime, Promise.all(assetLoads)]).then(() => {
    setLoadingProgress(100);
    window.setTimeout(() => showScreen("home"), 180);
  });
}

function setFlavor(name) {
  state.flavor = name;
  document.querySelectorAll(".flavor-card").forEach((card) => {
    card.classList.toggle("selected", card.dataset.flavor === name);
  });
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.width = Math.max(1, rect.width);
  state.height = Math.max(1, rect.height);
  canvas.width = Math.floor(state.width * state.dpr);
  canvas.height = Math.floor(state.height * state.dpr);
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  if (!state.playerX) {
    state.playerX = state.width / 2;
    state.targetX = state.playerX;
  }
}

function resetGame(startNow = true) {
  resizeCanvas();
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.timeLeft = 30;
  state.running = false;
  state.over = false;
  state.elapsed = 0;
  state.spawnClock = 0;
  state.items = [];
  state.particles = [];
  state.playerX = state.width / 2;
  state.targetX = state.playerX;
  state.lastTime = performance.now();
  updateHud();
  if (hitFeedback) hitFeedback.classList.remove("show");
  gameTip.textContent = "目标：拖动小瓶接住 A、D、钙和创意词，避开灰色干扰词。";
  draw();
  if (startNow) beginGame();
}

function beginGame() {
  state.running = true;
  state.over = false;
  state.lastTime = performance.now();
  gameTip.textContent = "开始收集：健康值、互动性、记忆点都会影响最后提案。";
  startMusic();
  requestAnimationFrame(loop);
}

function clearCountdown() {
  if (countdownTimer) {
    window.clearTimeout(countdownTimer);
    countdownTimer = null;
  }
  if (countdownOverlay) countdownOverlay.classList.remove("active");
}

function startGameCountdown() {
  clearCountdown();
  resetGame(false);
  if (!countdownOverlay || !countdownNumber) {
    beginGame();
    return;
  }

  const steps = ["3", "2", "1", "GO"];
  let index = 0;
  countdownOverlay.classList.add("active");

  const tick = () => {
    countdownNumber.textContent = steps[index];
    playCountdownSound(index === steps.length - 1);
    index += 1;
    if (index < steps.length) {
      countdownTimer = window.setTimeout(tick, 720);
    } else {
      countdownTimer = window.setTimeout(() => {
        clearCountdown();
        beginGame();
      }, 520);
    }
  };

  tick();
}

function updateHud() {
  scoreText.textContent = Math.max(0, Math.round(state.score));
  timeText.textContent = Math.max(0, Math.ceil(state.timeLeft));
  comboText.textContent = state.combo;
}

function spawnItem() {
  const isBad = Math.random() < 0.22;
  const pool = isBad ? badItems : goodItems;
  const base = pool[Math.floor(Math.random() * pool.length)];
  const size = isBad ? 44 : 46 + Math.random() * 10;
  state.items.push({
    ...base,
    bad: isBad,
    x: 28 + Math.random() * (state.width - 56),
    y: -40,
    size,
    speed: (isBad ? 170 : 135) + Math.random() * 80 + state.elapsed * 1.7,
    wobble: Math.random() * Math.PI * 2,
    rotate: (Math.random() - .5) * .04
  });
}

function addParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x,
      y,
      vx: (Math.random() - .5) * 180,
      vy: -60 - Math.random() * 140,
      life: .5 + Math.random() * .35,
      color,
      r: 3 + Math.random() * 4
    });
  }
}

function showHitFeedback(item, amount) {
  if (!hitFeedback) return;
  const label = feedbackLabels[item.label] || item.label;
  const sign = amount > 0 ? "+" : "";
  hitFeedback.textContent = `${label} ${sign}${amount}`;
  hitFeedback.classList.toggle("bad", amount < 0);
  hitFeedback.classList.remove("show");
  void hitFeedback.offsetWidth;
  hitFeedback.classList.add("show");
  window.clearTimeout(hitFeedbackTimer);
  hitFeedbackTimer = window.setTimeout(() => hitFeedback.classList.remove("show"), 680);
}

function loop(now) {
  if (!state.running) return;

  const dt = Math.min((now - state.lastTime) / 1000, .034);
  state.lastTime = now;
  state.elapsed += dt;
  state.timeLeft -= dt;
  state.spawnClock -= dt;

  if (state.spawnClock <= 0) {
    spawnItem();
    state.spawnClock = Math.max(.38, .82 - state.elapsed * .01);
  }

  update(dt);
  draw();
  updateHud();

  if (state.timeLeft <= 0) {
    finishGame();
    return;
  }

  requestAnimationFrame(loop);
}

function update(dt) {
  state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 12);
  const player = getPlayerBox();

  state.items.forEach((item) => {
    item.y += item.speed * dt;
    item.wobble += dt * 3.2;
    item.x += Math.sin(item.wobble) * 24 * dt;

    const dx = item.x - player.x;
    const dy = item.y - player.y;
    const hitRadius = item.size * .45 + player.w * .28;
    if (!item.hit && Math.hypot(dx, dy) < hitRadius && item.y > player.y - player.h * .55) {
      item.hit = true;
      if (item.bad) {
        state.score = Math.max(0, state.score + item.value);
        state.combo = 0;
        gameTip.textContent = "创意被打断了，避开低互动和同质化";
        showHitFeedback(item, item.value);
        playBadSound();
        canvas.classList.remove("shake");
        void canvas.offsetWidth;
        canvas.classList.add("shake");
        addParticles(item.x, item.y, "#39443f", 5);
      } else {
        const bonus = Math.min(18, state.combo * 2);
        const gained = item.value + bonus;
        state.score += gained;
        state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        gameTip.textContent = state.combo >= 6 ? "A/D/钙与创意连击满格，品牌IP能量上涨中" : "推广创意收集成功";
        showHitFeedback(item, gained);
        playCatchSound();
        addParticles(item.x, item.y, item.color, 10);
      }
    }
  });

  state.items = state.items.filter((item) => !item.hit && item.y < state.height + 70);

  state.particles.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  });
  state.particles = state.particles.filter((p) => p.life > 0);
}

function getPlayerBox() {
  const w = Math.min(92, state.width * .22);
  const h = w * 2.08;
  return {
    x: state.playerX,
    y: state.height - h * .42 - 150,
    w,
    h
  };
}

function draw() {
  const w = state.width;
  const h = state.height;
  const flavor = flavors[state.flavor];

  ctx.clearRect(0, 0, w, h);
  drawBackground(w, h, flavor);
  drawItems();
  drawPlayer(flavor);
  drawParticles();
}

function drawBackground(w, h, flavor) {
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#eafff4");
  gradient.addColorStop(.38, "#fff8ea");
  gradient.addColorStop(1, "#ffeef4");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = .88;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(0, h * .18);
  ctx.bezierCurveTo(w * .28, h * .13, w * .62, h * .25, w, h * .17);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = .9;
  ctx.fillStyle = flavor.primary;
  ctx.beginPath();
  ctx.moveTo(0, h * .76);
  ctx.bezierCurveTo(w * .22, h * .7, w * .38, h * .85, w * .58, h * .78);
  ctx.bezierCurveTo(w * .76, h * .72, w * .86, h * .76, w, h * .7);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = .18;
  ctx.strokeStyle = flavor.secondary;
  ctx.lineWidth = 5;
  for (let i = 0; i < 5; i += 1) {
    const y = h * .28 + i * 78;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.bezierCurveTo(w * .26, y - 34, w * .56, y + 38, w + 20, y - 18);
    ctx.stroke();
  }
  ctx.restore();
}

function drawItems() {
  state.items.forEach((item) => {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.rotate * item.y);
    if (item.bad) {
      ctx.fillStyle = "rgba(57, 68, 63, .88)";
      roundRect(-item.size * .56, -item.size * .4, item.size * 1.12, item.size * .8, 8);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "900 14px Microsoft YaHei, Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.label, 0, 0);
    } else {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(0, 0, item.size * .5, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = item.label.length > 1 ? "900 15px Microsoft YaHei, Arial" : "950 24px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.label, 0, 1);
    }
    ctx.restore();
  });
}

function drawPlayer(flavor) {
  const box = getPlayerBox();
  const img = state.loadedImages[flavor.image];

  ctx.save();
  ctx.globalAlpha = .28;
  ctx.fillStyle = "#003c22";
  ctx.beginPath();
  ctx.ellipse(box.x, state.height - 44, box.w * .62, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (img && img.complete) {
    ctx.drawImage(img, box.x - box.w / 2, box.y - box.h / 2, box.w, box.h);
  } else {
    ctx.fillStyle = "#fff";
    roundRect(box.x - box.w / 2, box.y - box.h / 2, box.w, box.h, 8);
    ctx.fill();
    ctx.fillStyle = flavor.primary;
    ctx.font = "900 18px Microsoft YaHei, Arial";
    ctx.textAlign = "center";
    ctx.fillText("AD", box.x, box.y);
  }
  ctx.restore();
}

function drawParticles() {
  state.particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life * 1.7);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function roundRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function setPointer(clientX) {
  const rect = canvas.getBoundingClientRect();
  state.targetX = Math.min(state.width - 40, Math.max(40, clientX - rect.left));
}

function finishGame() {
  if (state.over) return;
  clearCountdown();
  stopMusic();
  state.running = false;
  state.over = true;
  const rounded = Math.max(0, Math.round(state.score));
  finalScore.textContent = rounded;
  resultBottle.src = flavors[state.flavor].image;

  let title = "年轻化创意补给官";
  let line = "口味矩阵、校园社交和IP共创已收齐，小梨把30周年方案点亮了。";
  let note = `路线：${flavors[state.flavor].route}。${flavors[state.flavor].line}`;
  if (rounded < 160) {
    title = "灵感刚发芽的策划人";
    line = "小梨找到了口味线索，但年轻化触点还可以继续补强。";
    note = `先从${flavors[state.flavor].label}切入，补齐校园社交、内容共创和IP记忆点。`;
  } else if (rounded < 280) {
    title = "酸甜社交提案官";
    line = "小梨把口味卖点和年轻场景连起来了，30周年有了可传播的记忆点。";
    note = `${flavors[state.flavor].line} 最佳创意连击 ${state.bestCombo} 次。`;
  } else if (rounded >= 420) {
    title = "AD钙奶IP共创主理人";
    line = "小梨把经典消费群体、新生代年轻人和品牌IP串成了一张30周年海报。";
    note = `创意值爆表，最佳连击 ${state.bestCombo} 次，适合做成校园快闪、社媒挑战和口味共创活动。`;
  }

  resultTitle.textContent = title;
  resultLine.textContent = line;
  endingNote.textContent = note;
  if (shareBottle) shareBottle.src = flavors[state.flavor].image;
  if (shareScore) shareScore.textContent = rounded;
  if (shareCopy) shareCopy.textContent = `${title}：${line}`;
  startMusic();
  showScreen("result");
}

async function copyShareText() {
  const text = `我帮小梨在娃哈哈AD钙奶30周年《酸甜创意补给站》收集了${finalScore.textContent}创意值，解锁“${resultTitle.textContent}”。用口味矩阵、校园社交和IP共创，陪你酸酸甜甜，懂你可可爱爱。`;
  try {
    await navigator.clipboard.writeText(text);
    if (toast) toast.textContent = "分享文案已复制";
    showGlobalToast("分享文案已复制");
  } catch (error) {
    if (toast) toast.textContent = text;
    showGlobalToast(text);
  }
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;
  if (action === "start-story") {
    ensureAudio();
    startMusic();
    showScreen("story");
  }
  if (action === "back-home") showScreen("home");
  if (action === "comic-next") showScreen("select");
  if (action === "back-story") showScreen("story");
  if (action === "play-game") {
    ensureAudio();
    startMusic();
    showScreen("game");
    startGameCountdown();
  }
  if (action === "finish-now") finishGame();
  if (action === "poster") showScreen("share");
  if (action === "back-result") showScreen("result");
  if (action === "restart") {
    showScreen("select");
    if (toast) toast.textContent = "";
  }
  if (action === "insight") showInsight(target.dataset.insight, target);
  if (action === "toggle-sound") toggleSound();
  if (action === "copy") copyShareText();
});

document.querySelectorAll(".flavor-card").forEach((card) => {
  card.addEventListener("click", () => setFlavor(card.dataset.flavor));
});

canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId);
  setPointer(event.clientX);
});

canvas.addEventListener("pointermove", (event) => {
  if (state.running) setPointer(event.clientX);
});

window.addEventListener("keydown", (event) => {
  if (!state.running) return;
  if (event.key === "ArrowLeft") state.targetX -= 36;
  if (event.key === "ArrowRight") state.targetX += 36;
  state.targetX = Math.min(state.width - 40, Math.max(40, state.targetX));
});

window.addEventListener("resize", resizeCanvas);

preloadImages();
resizeCanvas();
draw();
updateSoundButton();
startLoading();
