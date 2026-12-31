
"use strict";

// ==========================================
// 1. SCREEN NAVIGATION
// ==========================================

const screens = document.querySelectorAll(".screen");

function showScreen(screenId) {
  screens.forEach(screen => {
    screen.classList.remove("active");
  });

  const target = document.getElementById(screenId);
  target.classList.add("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


// ==========================================
// 2. BUTTON INTERACTIONS
// ==========================================

document.getElementById("openBtn").addEventListener("click", () => {
  showScreen("celebration");
  startFireworks(12);
});

document.getElementById("messageBtn").addEventListener("click", () => {
  showScreen("letter");
});

document.getElementById("funBtn").addEventListener("click", () => {
  showScreen("fun");
});

document.getElementById("secretBtn").addEventListener("click", () => {
  showScreen("final");
  startFireworks(10);
});

document.getElementById("replayBtn").addEventListener("click", () => {
  showScreen("intro");
});


// ==========================================
// 3. CHOCOLATE SURPRISE
// ==========================================

const chocolateBtn = document.getElementById("chocolateBtn");
const chocolateMessage = document.getElementById("chocolateMessage");

chocolateBtn.addEventListener("click", () => {
  chocolateMessage.classList.toggle("show");

  chocolateBtn.textContent =
    chocolateMessage.classList.contains("show")
      ? "Hide chocolate gift 🍫"
      : "A chocolate gift for you 🍫";
});


// ==========================================
// 4. RAGEBAIT EXPERIMENT
// ==========================================

const rageBtn = document.getElementById("rageBtn");
const rageMessage = document.getElementById("rageMessage");

const rageTexts = [
  "Wait... you call HIM topper? Interesting. 🤨",
  "I think your sleep schedule is a myth.",
  "Chocolate fudge is overrated. Don't kill me.",
  "You're definitely the CEO of unnecessary arguments.",
  "Breaking news: Pecha has been caught ragebaiting again.",
  "Fine, you win. Happy now? 😂"
];

let rageIndex = 0;

rageBtn.addEventListener("click", () => {
  rageMessage.textContent = rageTexts[rageIndex];

  rageIndex = (rageIndex + 1) % rageTexts.length;
});


// ==========================================
// 5. NEW YEAR COUNTDOWN
// BANGLADESH TIME: UTC+6
// ==========================================

const newYear = new Date(
  "2027-01-01T00:00:00+06:00"
).getTime();

let midnightCelebrated = false;

function updateCountdown() {
  const now = Date.now();
  const difference = newYear - now;

  const label = document.getElementById("countdownLabel");

  if (difference <= 0) {
    label.textContent = "Welcome to 2027! 🎉";

    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";

    if (!midnightCelebrated) {
      midnightCelebrated = true;
      startFireworks(15);
    }

    return;
  }

  const days = Math.floor(
    difference / (1000 * 60 * 60 * 24)
  );

  const hours = Math.floor(
    (difference / (1000 * 60 * 60)) % 24
  );

  const minutes = Math.floor(
    (difference / (1000 * 60)) % 60
  );

  const seconds = Math.floor(
    (difference / 1000) % 60
  );

  document.getElementById("days").textContent =
    String(days).padStart(2, "0");

  document.getElementById("hours").textContent =
    String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent =
    String(minutes).padStart(2, "0");

  document.getElementById("seconds").textContent =
    String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


// ==========================================
// 6. FIREWORKS ENGINE
// ==========================================

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let particles = [];
let rockets = [];

let fireworksRunning = false;
let animationFrame = null;

let launchTimer = null;
let fireworkEndTimer = null;
let cleanupTimer = null;

const colors = [
  "#a3e6bd",
  "#c5a3ff",
  "#f5d79b",
  "#ffffff",
  "#70d9b0",
  "#e7a8ff"
];


// Canvas sizing

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);


// ==========================================
// 7. ROCKET CLASS
// ==========================================

class Rocket {
  constructor() {
    this.x = Math.random() * window.innerWidth;

    this.y = window.innerHeight + 10;

    this.targetY =
      Math.random() * window.innerHeight * 0.45 + 50;

    this.speed = Math.random() * 4 + 7;

    this.color =
      colors[Math.floor(Math.random() * colors.length)];

    this.trail = [];
  }

  update() {
    this.trail.push({
      x: this.x,
      y: this.y
    });

    if (this.trail.length > 8) {
      this.trail.shift();
    }

    this.y -= this.speed;

    if (this.y <= this.targetY) {
      explode(this.x, this.y, this.color);
      return false;
    }

    return true;
  }

  draw() {
    ctx.beginPath();

    this.trail.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });

    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();

    ctx.arc(
      this.x,
      this.y,
      3,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }
}


// ==========================================
// 8. PARTICLE CLASS
// ==========================================

class Particle {
  constructor(x, y, color, angle, speed) {
    this.x = x;
    this.y = y;

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.alpha = 1;
    this.color = color;

    this.gravity = 0.045;
    this.friction = 0.985;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    this.vx *= this.friction;
    this.vy *= this.friction;

    this.vy += this.gravity;

    this.alpha -= 0.012;
  }

  draw() {
    ctx.globalAlpha = Math.max(0, this.alpha);

    ctx.beginPath();

    ctx.arc(
      this.x,
      this.y,
      2,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = this.color;
    ctx.fill();

    ctx.globalAlpha = 1;
  }
}


// ==========================================
// 9. CREATE EXPLOSION
// ==========================================

function explode(x, y, mainColor) {
  const total = 90;

  for (let i = 0; i < total; i++) {
    const angle =
      (Math.PI * 2 * i) / total;

    const speed =
      Math.random() * 4 + 1.5;

    const color =
      Math.random() > 0.35
        ? mainColor
        : colors[Math.floor(Math.random() * colors.length)];

    particles.push(
      new Particle(x, y, color, angle, speed)
    );
  }
}


// ==========================================
// 10. FIREWORKS ANIMATION LOOP
// ==========================================

function animateFireworks() {
  if (!fireworksRunning) return;

  ctx.clearRect(
    0,
    0,
    window.innerWidth,
    window.innerHeight
  );

  rockets = rockets.filter(rocket => {
    const alive = rocket.update();
    rocket.draw();
    return alive;
  });

  particles = particles.filter(particle => {
    particle.update();
    particle.draw();

    return particle.alpha > 0;
  });

  animationFrame = requestAnimationFrame(
    animateFireworks
  );
}


// ==========================================
// 11. START FIREWORKS
// ==========================================

function startFireworks(duration = 10) {

  // Clear previous timers

  if (launchTimer) {
    clearInterval(launchTimer);
    launchTimer = null;
  }

  if (fireworkEndTimer) {
    clearTimeout(fireworkEndTimer);
    fireworkEndTimer = null;
  }

  if (cleanupTimer) {
    clearTimeout(cleanupTimer);
    cleanupTimer = null;
  }

  // Start only one animation loop

  if (!fireworksRunning) {
    fireworksRunning = true;
    animateFireworks();
  }

  // Initial rockets

  for (let i = 0; i < 3; i++) {
    rockets.push(new Rocket());
  }

  // Continuous launches

  launchTimer = setInterval(() => {
    rockets.push(new Rocket());
  }, 650);

  // Stop launching after requested duration

  fireworkEndTimer = setTimeout(() => {

    clearInterval(launchTimer);
    launchTimer = null;

    // Allow existing rockets and particles to finish

    cleanupTimer = setTimeout(() => {

      fireworksRunning = false;

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }

      rockets = [];
      particles = [];

      ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
      );

    }, 5000);

  }, duration * 1000);
}


// ==========================================
// 12. INITIAL MESSAGE
// ==========================================

console.log(
  "Welcome to Pecha's little universe 💚"
);
