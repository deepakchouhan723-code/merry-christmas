/* =====================================================================
   MERRY CHRISTMAS — Interactive Holiday Experience
   ===================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    ornaments: "noel_hearth_ornaments_v1",
    gifts: "noel_hearth_gifts_v1",
    wishes: "noel_hearth_wishes_v1",
  };

  /* -------------------------------------------------------------------
     1. HEADER, MOBILE NAV & SCROLL REVEAL
     ------------------------------------------------------------------- */
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  const updateHeaderState = () => {
    header.classList.toggle("scrolled", window.scrollY > 36);
  };
  window.addEventListener("scroll", updateHeaderState, { passive: true });
  updateHeaderState();

  menuToggle.addEventListener("click", () => {
    const isOpen = !mobileNav.hidden;
    mobileNav.hidden = isOpen;
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Reveal elements as they enter viewport
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* -------------------------------------------------------------------
     2. TWINKLING FAIRY LIGHTS GARLAND
     ------------------------------------------------------------------- */
  const garlandEl = document.getElementById("garland");
  function buildGarland() {
    if (!garlandEl) return;
    const count = Math.max(10, Math.min(30, Math.floor(window.innerWidth / 58)));
    const tones = ["warm", "gold", "warm", "ruby", "warm", "gold"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = `fairy-bulb ${tones[i % tones.length]}`;
      bulb.style.animationDelay = `${(i * 0.27) % 3.2}s`;
      bulb.style.animationDuration = `${2.5 + (i % 4) * 0.45}s`;
      frag.appendChild(bulb);
    }
    garlandEl.innerHTML = "";
    garlandEl.appendChild(frag);
  }
  buildGarland();
  let garlandTimer;
  window.addEventListener("resize", () => {
    clearTimeout(garlandTimer);
    garlandTimer = setTimeout(buildGarland, 220);
  });

  /* -------------------------------------------------------------------
     3. SNOWFALL & SPARKLE BURST CANVASES
     ------------------------------------------------------------------- */
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  const sparkleCanvas = document.getElementById("sparkle-canvas");
  const sparkleCtx = sparkleCanvas.getContext("2d");
  const toggleSnowBtn = document.getElementById("toggle-snow");

  let snowEnabled = true;
  let width = 0;
  let height = 0;
  let flakes = [];
  let sparkles = [];
  let snowBoost = 0;

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    [snowCanvas, sparkleCanvas].forEach((c) => {
      c.width = width * dpr;
      c.height = height * dpr;
      c.style.width = `${width}px`;
      c.style.height = `${height}px`;
      const ctx = c.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    const targetCount = Math.min(130, Math.max(46, Math.floor(width / 13)));
    flakes = Array.from({ length: targetCount }, () => createFlake(true));
  }

  function createFlake(randomY = false) {
    const radius = 0.9 + Math.random() * 2.8;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10 - Math.random() * 40,
      r: radius,
      speedY: 0.45 + radius * 0.42 + Math.random() * 0.3,
      drift: (Math.random() - 0.5) * 0.45,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      alpha: 0.3 + Math.random() * 0.58,
    };
  }

  function spawnSparkles(clientX, clientY, colors = ["#f6e4b5", "#d4af63", "#ffffff", "#e06d7d"], count = 20) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 4.4;
      sparkles.push({
        x: clientX,
        y: clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        size: 2 + Math.random() * 3.5,
        alpha: 1,
        decay: 0.018 + Math.random() * 0.018,
        color: colors[i % colors.length],
      });
    }
  }

  function triggerSnowBurst() {
    snowBoost = 2.6;
    if (!snowEnabled) {
      snowEnabled = true;
      snowCanvas.classList.remove("hidden");
      toggleSnowBtn.classList.add("active");
      toggleSnowBtn.setAttribute("aria-pressed", "true");
    }
    for (let i = 0; i < 36; i++) {
      flakes.push(createFlake(false));
    }
    if (flakes.length > 220) flakes.splice(0, flakes.length - 220);
  }

  function animateEffects() {
    // Snow
    snowCtx.clearRect(0, 0, width, height);
    if (snowEnabled) {
      if (snowBoost > 0) snowBoost = Math.max(0, snowBoost - 0.015);
      const speedMult = 1 + snowBoost;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.wobble += f.wobbleSpeed;
        f.y += f.speedY * speedMult;
        f.x += f.drift + Math.sin(f.wobble) * 0.35;

        if (f.y > height + 12) {
          flakes[i] = createFlake(false);
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        snowCtx.beginPath();
        snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        snowCtx.fillStyle = `rgba(255, 250, 240, ${f.alpha})`;
        snowCtx.fill();
      }
    }

    // Sparkles
    sparkleCtx.clearRect(0, 0, width, height);
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.08;
      s.alpha -= s.decay;
      if (s.alpha <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      sparkleCtx.save();
      sparkleCtx.globalAlpha = Math.max(0, s.alpha);
      sparkleCtx.translate(s.x, s.y);
      sparkleCtx.fillStyle = s.color;
      sparkleCtx.beginPath();
      sparkleCtx.moveTo(0, -s.size);
      sparkleCtx.lineTo(s.size * 0.35, -s.size * 0.35);
      sparkleCtx.lineTo(s.size, 0);
      sparkleCtx.lineTo(s.size * 0.35, s.size * 0.35);
      sparkleCtx.lineTo(0, s.size);
      sparkleCtx.lineTo(-s.size * 0.35, s.size * 0.35);
      sparkleCtx.lineTo(-s.size, 0);
      sparkleCtx.lineTo(-s.size * 0.35, -s.size * 0.35);
      sparkleCtx.closePath();
      sparkleCtx.fill();
      sparkleCtx.restore();
    }

    requestAnimationFrame(animateEffects);
  }

  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);
  requestAnimationFrame(animateEffects);

  toggleSnowBtn.addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    snowCanvas.classList.toggle("hidden", !snowEnabled);
    toggleSnowBtn.classList.toggle("active", snowEnabled);
    toggleSnowBtn.setAttribute("aria-pressed", String(snowEnabled));
  });

  /* -------------------------------------------------------------------
     4. GENTLE WEB AUDIO MUSIC BOX ("We Wish You a Merry Christmas")
     ------------------------------------------------------------------- */
  const toggleMusicBtn = document.getElementById("toggle-music");
  let audioCtx = null;
  let musicPlaying = false;
  let musicTimer = null;
  let noteIndex = 0;

  // Melody notes in Hz & duration beats (delicate music box arrangement)
  const melody = [
    [392.0, 1], // G4
    [523.25, 1], // C5
    [523.25, 0.5], [587.33, 0.5], [523.25, 0.5], [493.88, 0.5],
    [440.0, 1], [440.0, 1], [440.0, 1],
    [587.33, 1],
    [587.33, 0.5], [659.25, 0.5], [587.33, 0.5], [523.25, 0.5],
    [493.88, 1], [392.0, 1], [392.0, 1],
    [659.25, 1],
    [659.25, 0.5], [698.46, 0.5], [659.25, 0.5], [587.33, 0.5],
    [523.25, 1], [440.0, 1], [392.0, 0.5], [392.0, 0.5],
    [440.0, 1], [587.33, 1], [493.88, 1],
    [523.25, 2.5], [0, 1],
  ];

  function playChimeNote(freq, durSec) {
    if (!audioCtx || freq === 0) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const overGain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 1.1);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(0.014, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 0.65);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durSec + 1.2);
    overtone.stop(now + durSec + 1.2);
  }

  function scheduleNextNote() {
    if (!musicPlaying) return;
    const [freq, beats] = melody[noteIndex % melody.length];
    const beatMs = 420;
    const durMs = beats * beatMs;
    playChimeNote(freq, durMs / 1000);
    noteIndex = (noteIndex + 1) % melody.length;
    musicTimer = setTimeout(scheduleNextNote, durMs);
  }

  toggleMusicBtn.addEventListener("click", async () => {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }
    musicPlaying = !musicPlaying;
    toggleMusicBtn.classList.toggle("active", musicPlaying);
    toggleMusicBtn.setAttribute("aria-pressed", String(musicPlaying));
    if (musicPlaying) {
      scheduleNextNote();
    } else {
      clearTimeout(musicTimer);
    }
  });

  /* -------------------------------------------------------------------
     5. LIVE CHRISTMAS COUNTDOWN
     ------------------------------------------------------------------- */
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");
  const cdLabel = document.getElementById("countdown-label");
  const cdGrid = document.getElementById("countdown-grid");
  const cdCelebration = document.getElementById("countdown-celebration");

  function pad2(n) {
    return String(Math.floor(n)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;

    if (isChristmasDay) {
      cdLabel.textContent = `Christmas Day ${year}`;
      cdGrid.hidden = true;
      cdCelebration.hidden = false;
      return;
    }

    cdGrid.hidden = false;
    cdCelebration.hidden = true;

    let target = new Date(year, 11, 25, 0, 0, 0);
    if (now > target) {
      target = new Date(year + 1, 11, 25, 0, 0, 0);
    }
    cdLabel.textContent = `Countdown to Christmas Day ${target.getFullYear()}`;

    const diff = Math.max(0, target - now);
    const days = diff / 86400000;
    const hours = (diff % 86400000) / 3600000;
    const mins = (diff % 3600000) / 60000;
    const secs = (diff % 60000) / 1000;

    cdDays.textContent = pad2(days);
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(mins);
    cdSeconds.textContent = pad2(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* -------------------------------------------------------------------
     6. INTERACTIVE GREETING CARD MAKER & PNG EXPORT
     ------------------------------------------------------------------- */
  const cardPreview = document.getElementById("greeting-card-preview");
  const previewEmblem = document.getElementById("preview-emblem");
  const previewTo = document.getElementById("preview-to");
  const previewFrom = document.getElementById("preview-from");
  const previewMessage = document.getElementById("preview-message");
  const inputTo = document.getElementById("card-to");
  const inputFrom = document.getElementById("card-from");
  const inputMessage = document.getElementById("card-message");
  const cardFeedback = document.getElementById("card-feedback");
  const downloadBtn = document.getElementById("download-card");
  const copyBtn = document.getElementById("copy-card-text");

  const EMBLEM_SVGS = {
    star: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M24 4L28.5 17.5L43 18.5L31.8 27.2L35.4 41L24 33L12.6 41L16.2 27.2L5 18.5L19.5 17.5L24 4Z" fill="currentColor" fill-opacity="0.18"/></svg>`,
    tree: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 6L33 19H28L37 31H11L20 19H15L24 6Z" fill="currentColor" fill-opacity="0.16"/><path d="M24 31V41M18 41H30"/><circle cx="24" cy="4.5" r="1.8" fill="currentColor"/></svg>`,
    wreath: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="24" cy="24" r="14" stroke-dasharray="4 3"/><circle cx="24" cy="24" r="10" stroke-opacity="0.6"/><path d="M24 10C19 6 15 9 20 13M24 10C29 6 33 9 28 13" stroke-linecap="round"/><circle cx="14" cy="26" r="1.6" fill="currentColor"/><circle cx="34" cy="26" r="1.6" fill="currentColor"/><circle cx="24" cy="38" r="1.6" fill="currentColor"/></svg>`,
    snowflake: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M24 5V43M5 24H43M10.5 10.5L37.5 37.5M37.5 10.5L10.5 37.5"/><path d="M24 11L20 7M24 11L28 7M24 37L20 41M24 37L28 41M11 24L7 20M11 24L7 28M37 24L41 20M37 24L41 28"/></svg>`,
    bell: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M24 8C17.5 8 13 13 13 20C13 27 9.5 31 8 33H40C38.5 31 35 27 35 20C35 13 30.5 8 24 8Z" fill="currentColor" fill-opacity="0.16"/><path d="M20 35C20.6 38 22.1 40 24 40C25.9 40 27.4 38 28 35M24 8V5"/></svg>`,
  };

  const MESSAGE_PRESETS = {
    classic: "May your home be filled with the warmth of candlelight, the joy of good company, and every blessing of this magical Christmas season.",
    cozy: "Wishing you mugs of spiced cocoa, twinkling lights on quiet evenings, and a Christmas wrapped in laughter and peace.",
    newyear: "Sending warmest wishes for a joyful Christmas and a bright, hopeful 2027 filled with health, kindness, and adventure.",
    short: "Merry Christmas! May your days be merry, your nights be bright, and your heart feel right at home.",
  };

  const CARD_THEMES = {
    pine: { bg1: "#1a4734", bg2: "#081811", accent: "#e5c375", text: "#fffdf8", sub: "#e8e0cf", border: "rgba(229,195,117,0.72)" },
    crimson: { bg1: "#9f2538", bg2: "#4d0d17", accent: "#f0d594", text: "#fffdf8", sub: "#f6e5dc", border: "rgba(240,213,148,0.74)" },
    midnight: { bg1: "#21375a", bg2: "#0a1424", accent: "#e8cf90", text: "#fffdf8", sub: "#dce5f2", border: "rgba(232,207,144,0.72)" },
    ivory: { bg1: "#fffdf9", bg2: "#e9dac0", accent: "#9c2436", text: "#162e23", sub: "#36453c", border: "rgba(184,145,67,0.82)" },
  };

  let currentCardTheme = "pine";
  let currentEmblem = "star";

  function updateCardPreview() {
    cardPreview.className = `greeting-card theme-${currentCardTheme}`;
    previewEmblem.innerHTML = EMBLEM_SVGS[currentEmblem];
    const toVal = inputTo.value.trim() || "Dearest Friend";
    const fromVal = inputFrom.value.trim() || "With love";
    const msgVal = inputMessage.value.trim() || MESSAGE_PRESETS.classic;
    previewTo.textContent = `To: ${toVal}`;
    previewFrom.textContent = fromVal;
    previewMessage.textContent = msgVal;
  }

  document.querySelectorAll(".theme-swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".theme-swatch").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-checked", "true");
      currentCardTheme = btn.dataset.theme;
      updateCardPreview();
    });
  });

  document.querySelectorAll(".emblem-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".emblem-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-checked", "true");
      currentEmblem = btn.dataset.emblem;
      updateCardPreview();
    });
  });

  document.querySelectorAll(".chip[data-preset]").forEach((chip) => {
    chip.addEventListener("click", () => {
      inputMessage.value = MESSAGE_PRESETS[chip.dataset.preset] || "";
      updateCardPreview();
    });
  });

  [inputTo, inputFrom, inputMessage].forEach((el) => {
    el.addEventListener("input", updateCardPreview);
  });

  // 3D tilt shimmer on preview card
  cardPreview.addEventListener("mousemove", (e) => {
    const rect = cardPreview.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 11;
    const rotX = (0.5 - py) * 9;
    cardPreview.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    cardPreview.style.setProperty("--gx", `${px * 100}%`);
    cardPreview.style.setProperty("--gy", `${py * 100}%`);
  });

  cardPreview.addEventListener("mouseleave", () => {
    cardPreview.style.transform = "rotateX(0deg) rotateY(0deg)";
  });

  updateCardPreview();

  function showCardFeedback(msg) {
    cardFeedback.textContent = msg;
    setTimeout(() => {
      if (cardFeedback.textContent === msg) cardFeedback.textContent = "";
    }, 3200);
  }

  // Copy greeting text
  copyBtn.addEventListener("click", async () => {
    const toVal = inputTo.value.trim() || "Dearest Friend";
    const fromVal = inputFrom.value.trim() || "With love";
    const msgVal = inputMessage.value.trim() || MESSAGE_PRESETS.classic;
    const formatted = `Merry Christmas!\n\nTo: ${toVal}\n${msgVal}\n\n— ${fromVal}`;
    try {
      await navigator.clipboard.writeText(formatted);
      showCardFeedback("Greeting copied — ready to paste & share.");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = formatted;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showCardFeedback("Greeting copied to clipboard.");
    }
  });

  // Canvas helper to wrap text lines
  function wrapCanvasText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";
    words.forEach((word) => {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function drawCanvasEmblem(ctx, emblem, cx, cy, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.4;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (emblem === "star") {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 38 : 16;
        const a = (Math.PI * i) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.22;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
    } else if (emblem === "tree") {
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.lineTo(22, -6);
      ctx.lineTo(10, -6);
      ctx.lineTo(30, 22);
      ctx.lineTo(-30, 22);
      ctx.lineTo(-10, -6);
      ctx.lineTo(-22, -6);
      ctx.closePath();
      ctx.globalAlpha = 0.2;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, 38);
      ctx.moveTo(-12, 38);
      ctx.lineTo(12, 38);
      ctx.stroke();
    } else if (emblem === "wreath") {
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      [[-28, 6], [28, 6], [0, 30]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (emblem === "snowflake") {
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.beginPath();
        ctx.moveTo(0, -36);
        ctx.lineTo(0, 36);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.beginPath();
        ctx.moveTo(-8, -28);
        ctx.lineTo(0, -20);
        ctx.lineTo(8, -28);
        ctx.stroke();
        ctx.restore();
      }
    } else if (emblem === "bell") {
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.bezierCurveTo(-18, -28, -24, -12, -24, 2);
      ctx.bezierCurveTo(-24, 14, -30, 22, -34, 26);
      ctx.lineTo(34, 26);
      ctx.bezierCurveTo(30, 22, 24, 14, 24, 2);
      ctx.bezierCurveTo(24, -12, 18, -28, 0, -28);
      ctx.closePath();
      ctx.globalAlpha = 0.2;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 29, 6, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  downloadBtn.addEventListener("click", () => {
    const theme = CARD_THEMES[currentCardTheme] || CARD_THEMES.pine;
    const toVal = inputTo.value.trim() || "Dearest Friend";
    const fromVal = inputFrom.value.trim() || "With love";
    const msgVal = inputMessage.value.trim() || MESSAGE_PRESETS.classic;

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext("2d");

    // Rich diagonal background
    const grad = ctx.createLinearGradient(0, 0, 1200, 840);
    grad.addColorStop(0, theme.bg1);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 840);

    // Subtle soft glow behind center
    const glow = ctx.createRadialGradient(600, 320, 40, 600, 420, 520);
    glow.addColorStop(0, currentCardTheme === "ivory" ? "rgba(184,145,67,0.12)" : "rgba(246,228,181,0.12)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 840);

    // Double gold foil borders
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, 1116, 756);
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 60, 1080, 720);

    // Corner L-accents
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    const cLen = 34;
    const corners = [
      [82, 82, 1, 1],
      [1118, 82, -1, 1],
      [82, 758, 1, -1],
      [1118, 758, -1, -1],
    ];
    corners.forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * cLen, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * cLen);
      ctx.stroke();
    });

    // Edition line
    ctx.textAlign = "center";
    ctx.fillStyle = theme.accent;
    ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("SEASON'S GREETINGS  ·  2026", 600, 152);

    // Emblem
    drawCanvasEmblem(ctx, currentEmblem, 600, 232, theme.accent);

    // Headline
    ctx.fillStyle = theme.accent;
    ctx.font = "96px 'Great Vibes', Georgia, cursive";
    ctx.fillText("Merry Christmas", 600, 368);

    // Recipient
    ctx.fillStyle = theme.text;
    ctx.font = "italic 600 34px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(`To: ${toVal}`, 600, 444);

    // Wrapped message
    ctx.fillStyle = theme.sub;
    ctx.font = "400 29px 'Cormorant Garamond', Georgia, serif";
    const lines = wrapCanvasText(ctx, msgVal, 820).slice(0, 4);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 600, 508 + idx * 44);
    });

    // Divider line
    const divY = 508 + lines.length * 44 + 28;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(465, divY);
    ctx.lineTo(575, divY);
    ctx.moveTo(625, divY);
    ctx.lineTo(735, divY);
    ctx.stroke();
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(600, divY - 9);
    ctx.lineTo(606, divY);
    ctx.lineTo(600, divY + 9);
    ctx.lineTo(594, divY);
    ctx.closePath();
    ctx.fill();

    // Sender
    ctx.fillStyle = theme.text;
    ctx.font = "600 30px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(fromVal, 600, divY + 56);

    const link = document.createElement("a");
    link.download = `merry-christmas-${currentCardTheme}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    const rect = downloadBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
    showCardFeedback("Card downloaded as a high-resolution PNG.");
  });

  /* -------------------------------------------------------------------
     7. INTERACTIVE CHRISTMAS TREE DECORATOR
     ------------------------------------------------------------------- */
  const treeSvg = document.getElementById("christmas-tree");
  const treeFoliage = document.getElementById("tree-foliage");
  const treeLightsGroup = document.getElementById("tree-lights");
  const treeOrnamentsGroup = document.getElementById("tree-ornaments");
  const treeStar = document.getElementById("tree-star");
  const ornamentCountEl = document.getElementById("ornament-count");
  const toggleLightsBtn = document.getElementById("toggle-tree-lights");
  const autoDecorateBtn = document.getElementById("auto-decorate");
  const undoOrnamentBtn = document.getElementById("undo-ornament");
  const shakeSnowBtn = document.getElementById("shake-snow");
  const resetTreeBtn = document.getElementById("reset-tree");

  const SVG_NS = "http://www.w3.org/2000/svg";
  let selectedOrnament = "gold";
  let lightsOn = true;
  let placedOrnaments = [];

  const CURATED_ORNAMENTS = [
    { type: "gold", x: 215, y: 145 },
    { type: "crimson", x: 248, y: 158 },
    { type: "pearl", x: 224, y: 196 },
    { type: "bow", x: 184, y: 228 },
    { type: "gold", x: 274, y: 226 },
    { type: "star", x: 230, y: 246 },
    { type: "crimson", x: 162, y: 288 },
    { type: "pearl", x: 210, y: 298 },
    { type: "candy", x: 266, y: 294 },
    { type: "gold", x: 306, y: 312 },
    { type: "crimson", x: 132, y: 368 },
    { type: "star", x: 190, y: 374 },
    { type: "bow", x: 244, y: 368 },
    { type: "pearl", x: 292, y: 382 },
    { type: "gold", x: 336, y: 392 },
    { type: "candy", x: 156, y: 416 },
    { type: "crimson", x: 268, y: 418 },
  ];

  // Populate fairy bulbs along the 4 curved garlands
  function buildTreeLights() {
    const curves = [
      { p0: [174, 166], p1: [230, 196], p2: [286, 164], n: 5 },
      { p0: [142, 238], p1: [230, 278], p2: [318, 234], n: 7 },
      { p0: [114, 318], p1: [230, 366], p2: [346, 314], n: 9 },
      { p0: [88, 400], p1: [230, 450], p2: [372, 396], n: 11 },
    ];
    const colors = ["#ffeaad", "#f5c767", "#ff9ea8", "#fff5d6"];
    let idx = 0;
    curves.forEach(({ p0, p1, p2, n }) => {
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
        const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
        const bulb = document.createElementNS(SVG_NS, "circle");
        bulb.setAttribute("cx", x.toFixed(1));
        bulb.setAttribute("cy", y.toFixed(1));
        bulb.setAttribute("r", "4");
        bulb.setAttribute("fill", colors[idx % colors.length]);
        bulb.classList.add("tree-bulb");
        bulb.style.animationDelay = `${(idx * 0.23) % 2.8}s`;
        treeLightsGroup.appendChild(bulb);
        idx++;
      }
    });
  }

  function createOrnamentSvg(item, index) {
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("transform", `translate(${item.x} ${item.y})`);
    g.classList.add("placed-ornament");
    g.dataset.index = String(index);

    // Small gold hanging cap/string
    const hook = document.createElementNS(SVG_NS, "line");
    hook.setAttribute("x1", "0");
    hook.setAttribute("y1", "-14");
    hook.setAttribute("x2", "0");
    hook.setAttribute("y2", "-8");
    hook.setAttribute("stroke", "#d4af63");
    hook.setAttribute("stroke-width", "1.4");
    g.appendChild(hook);

    if (item.type === "gold" || item.type === "crimson" || item.type === "pearl") {
      const cap = document.createElementNS(SVG_NS, "rect");
      cap.setAttribute("x", "-3.5");
      cap.setAttribute("y", "-11");
      cap.setAttribute("width", "7");
      cap.setAttribute("height", "4");
      cap.setAttribute("rx", "1");
      cap.setAttribute("fill", "#d8b263");
      g.appendChild(cap);

      const ball = document.createElementNS(SVG_NS, "circle");
      ball.setAttribute("cx", "0");
      ball.setAttribute("cy", "2");
      ball.setAttribute("r", "10.5");
      const fills = { gold: "#d9ae55", crimson: "#b4283c", pearl: "#ece5d8" };
      ball.setAttribute("fill", fills[item.type]);
      ball.setAttribute("stroke", "rgba(255,255,255,0.28)");
      ball.setAttribute("stroke-width", "0.8");
      g.appendChild(ball);

      const shine = document.createElementNS(SVG_NS, "circle");
      shine.setAttribute("cx", "-3.5");
      shine.setAttribute("cy", "-2");
      shine.setAttribute("r", "3");
      shine.setAttribute("fill", "#ffffff");
      shine.setAttribute("opacity", item.type === "pearl" ? "0.7" : "0.45");
      g.appendChild(shine);
    } else if (item.type === "star") {
      const star = document.createElementNS(SVG_NS, "path");
      star.setAttribute("d", "M0 -11 L3.2 -3.4 L11.5 -3 L5 2.2 L7 10.2 L0 5.8 L-7 10.2 L-5 2.2 L-11.5 -3 L-3.2 -3.4 Z");
      star.setAttribute("fill", "#f3d280");
      star.setAttribute("stroke", "#a37c2b");
      star.setAttribute("stroke-width", "0.8");
      g.appendChild(star);
    } else if (item.type === "candy") {
      const cane = document.createElementNS(SVG_NS, "path");
      cane.setAttribute("d", "M3 -2 C3 -10 -7 -10 -7 -2 L-7 12");
      cane.setAttribute("fill", "none");
      cane.setAttribute("stroke", "#fff8ee");
      cane.setAttribute("stroke-width", "5");
      cane.setAttribute("stroke-linecap", "round");
      g.appendChild(cane);

      const stripes = document.createElementNS(SVG_NS, "path");
      stripes.setAttribute("d", "M3 -2 C3 -10 -7 -10 -7 -2 L-7 12");
      stripes.setAttribute("fill", "none");
      stripes.setAttribute("stroke", "#b82a3f");
      stripes.setAttribute("stroke-width", "5");
      stripes.setAttribute("stroke-dasharray", "3 4");
      stripes.setAttribute("stroke-linecap", "round");
      g.appendChild(stripes);
    } else if (item.type === "bow") {
      const left = document.createElementNS(SVG_NS, "path");
      left.setAttribute("d", "M0 0 C-9 -9 -14 2 -11 7 C-8 10 -2 4 0 0 Z");
      left.setAttribute("fill", "#bf2e42");
      const right = document.createElementNS(SVG_NS, "path");
      right.setAttribute("d", "M0 0 C9 -9 14 2 11 7 C8 10 2 4 0 0 Z");
      right.setAttribute("fill", "#9f2032");
      const tailL = document.createElementNS(SVG_NS, "path");
      tailL.setAttribute("d", "M-1 2 L-7 14");
      tailL.setAttribute("stroke", "#bf2e42");
      tailL.setAttribute("stroke-width", "3.4");
      tailL.setAttribute("stroke-linecap", "round");
      const tailR = document.createElementNS(SVG_NS, "path");
      tailR.setAttribute("d", "M1 2 L7 14");
      tailR.setAttribute("stroke", "#9f2032");
      tailR.setAttribute("stroke-width", "3.4");
      tailR.setAttribute("stroke-linecap", "round");
      const knot = document.createElementNS(SVG_NS, "circle");
      knot.setAttribute("cx", "0");
      knot.setAttribute("cy", "1");
      knot.setAttribute("r", "3.5");
      knot.setAttribute("fill", "#f0d594");
      g.append(tailL, tailR, left, right, knot);
    }

    g.addEventListener("click", (ev) => {
      ev.stopPropagation();
      placedOrnaments.splice(index, 1);
      saveOrnaments();
      renderOrnaments();
      spawnSparkles(ev.clientX, ev.clientY, ["#f6e4b5", "#ffffff"], 10);
    });

    return g;
  }

  function renderOrnaments() {
    treeOrnamentsGroup.innerHTML = "";
    placedOrnaments.forEach((item, idx) => {
      treeOrnamentsGroup.appendChild(createOrnamentSvg(item, idx));
    });
    const label = placedOrnaments.length === 1 ? "1 placed" : `${placedOrnaments.length} placed`;
    ornamentCountEl.textContent = label;
  }

  function saveOrnaments() {
    try {
      localStorage.setItem(STORAGE_KEYS.ornaments, JSON.stringify(placedOrnaments));
    } catch {
      /* ignore storage errors */
    }
  }

  function loadOrnaments() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ornaments);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          placedOrnaments = parsed;
          return;
        }
      }
    } catch {
      /* ignore */
    }
    // Start with a tasteful starter set so the tree looks inviting immediately
    placedOrnaments = CURATED_ORNAMENTS.slice(0, 8).map((o) => ({ ...o }));
  }

  document.querySelectorAll(".orn-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".orn-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-checked", "true");
      selectedOrnament = btn.dataset.orn;
    });
  });

  treeFoliage.addEventListener("click", (ev) => {
    const pt = treeSvg.createSVGPoint();
    pt.x = ev.clientX;
    pt.y = ev.clientY;
    const svgP = pt.matrixTransform(treeSvg.getScreenCTM().inverse());
    placedOrnaments.push({
      type: selectedOrnament,
      x: Math.round(svgP.x),
      y: Math.round(svgP.y),
    });
    saveOrnaments();
    renderOrnaments();
    spawnSparkles(ev.clientX, ev.clientY, ["#f6e4b5", "#d4af63", "#ffffff"], 12);
  });

  function toggleStarTopper() {
    treeStar.classList.toggle("lit");
    const rect = treeStar.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, ["#fff2c6", "#d4af63"], 14);
  }
  treeStar.addEventListener("click", toggleStarTopper);
  treeStar.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleStarTopper();
    }
  });

  toggleLightsBtn.addEventListener("click", () => {
    lightsOn = !lightsOn;
    treeSvg.classList.toggle("lights-on", lightsOn);
    toggleLightsBtn.querySelector("span").textContent = lightsOn ? "Lights: On" : "Lights: Off";
  });

  autoDecorateBtn.addEventListener("click", () => {
    placedOrnaments = CURATED_ORNAMENTS.map((o) => ({ ...o }));
    saveOrnaments();
    renderOrnaments();
    const rect = treeSvg.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height * 0.42, ["#f6e4b5", "#d4af63", "#e06d7d", "#ffffff"], 26);
  });

  undoOrnamentBtn.addEventListener("click", () => {
    if (placedOrnaments.length === 0) return;
    placedOrnaments.pop();
    saveOrnaments();
    renderOrnaments();
  });

  shakeSnowBtn.addEventListener("click", () => {
    triggerSnowBurst();
    const rect = treeSvg.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height * 0.3, ["#ffffff", "#f6e4b5"], 20);
  });

  resetTreeBtn.addEventListener("click", () => {
    placedOrnaments = [];
    saveOrnaments();
    renderOrnaments();
  });

  buildTreeLights();
  loadOrnaments();
  renderOrnaments();

  /* -------------------------------------------------------------------
     8. TWELVE SMALL HOLIDAY WISHES (INTERACTIVE GIFT GRID)
     ------------------------------------------------------------------- */
  const giftsGrid = document.getElementById("gifts-grid");
  const giftsProgress = document.getElementById("gifts-progress");
  const unwrapAllBtn = document.getElementById("unwrap-all");
  const rewrapAllBtn = document.getElementById("rewrap-all");

  const TWELVE_WISHES = [
    { day: 1, tone: "crimson", tag: "Warmth", title: "Spiced Cocoa", text: "Simmer milk with dark chocolate, a pinch of cinnamon, and a vanilla bean." },
    { day: 2, tone: "pine", tag: "Kindness", title: "A Handwritten Note", text: "Mail or text one unexpected thank-you to someone who shaped your year." },
    { day: 3, tone: "gold", tag: "Atmosphere", title: "Candlelight Hour", text: "Turn off overhead lights for one evening and read or talk by soft glow." },
    { day: 4, tone: "pine", tag: "Tradition", title: "Stargazing Walk", text: "Bundle up, step outside after dusk, and look up at the winter sky." },
    { day: 5, tone: "crimson", tag: "Scent", title: "Orange & Clove", text: "Simmer sliced orange peel, rosemary, and cloves to fill the house with holiday warmth." },
    { day: 6, tone: "gold", tag: "Music", title: "Slow Carols", text: "Put on a favorite instrumental winter playlist while making breakfast." },
    { day: 7, tone: "crimson", tag: "Peace", title: "Quiet Morning", text: "Claim twenty unhurried minutes with a warm mug before the day begins." },
    { day: 8, tone: "pine", tag: "Joy", title: "Paper Snowflakes", text: "Fold crisp white paper into six-pointed stars and tape them to a window." },
    { day: 9, tone: "gold", tag: "Memory", title: "Year in Photos", text: "Scroll back through twelve months and pick three favorite small moments." },
    { day: 10, tone: "pine", tag: "Generosity", title: "Pass It Along", text: "Leave a generous tip, donate a warm coat, or surprise a neighbor with treats." },
    { day: 11, tone: "crimson", tag: "Comfort", title: "Gingerbread Night", text: "Bake something fragrant and let the kitchen stay cozy long after dinner." },
    { day: 12, tone: "gold", tag: "Blessing", title: "Bright New Year", text: "May 2027 meet you with steady courage, deep laughter, and open doors." },
  ];

  let openedGifts = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.gifts) || "[]");
    if (Array.isArray(saved)) openedGifts = new Set(saved);
  } catch {
    /* ignore */
  }

  function saveGifts() {
    try {
      localStorage.setItem(STORAGE_KEYS.gifts, JSON.stringify([...openedGifts]));
    } catch {
      /* ignore */
    }
  }

  function updateGiftsProgress() {
    giftsProgress.textContent = `${openedGifts.size} / ${TWELVE_WISHES.length} unwrapped`;
  }

  function renderGifts() {
    giftsGrid.innerHTML = "";
    TWELVE_WISHES.forEach((gift) => {
      const tile = document.createElement("div");
      tile.className = `gift-tile tone-${gift.tone}`;
      const isOpen = openedGifts.has(gift.day);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `gift-card-btn${isOpen ? " opened" : ""}`;
      btn.setAttribute("aria-expanded", String(isOpen));
      btn.setAttribute("aria-label", `Gift ${gift.day}: ${isOpen ? gift.title : "Click to unwrap"}`);

      btn.innerHTML = `
        <span class="gift-face gift-front">
          <span class="gift-badge">${gift.day}</span>
          <span class="gift-tap">Tap to unwrap</span>
        </span>
        <span class="gift-face gift-back">
          <span class="gift-back-tag">${gift.tag}</span>
          <h3>${gift.title}</h3>
          <p>${gift.text}</p>
        </span>
      `;

      btn.addEventListener("click", () => {
        const willOpen = !openedGifts.has(gift.day);
        if (willOpen) {
          openedGifts.add(gift.day);
          const rect = btn.getBoundingClientRect();
          spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, ["#f6e4b5", "#d4af63", "#c9384a", "#ffffff"], 18);
        } else {
          openedGifts.delete(gift.day);
        }
        btn.classList.toggle("opened", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
        btn.setAttribute("aria-label", `Gift ${gift.day}: ${willOpen ? gift.title : "Click to unwrap"}`);
        saveGifts();
        updateGiftsProgress();
      });

      tile.appendChild(btn);
      giftsGrid.appendChild(tile);
    });
    updateGiftsProgress();
  }

  unwrapAllBtn.addEventListener("click", () => {
    TWELVE_WISHES.forEach((g) => openedGifts.add(g.day));
    saveGifts();
    renderGifts();
  });

  rewrapAllBtn.addEventListener("click", () => {
    openedGifts.clear();
    saveGifts();
    renderGifts();
  });

  renderGifts();

  /* -------------------------------------------------------------------
     9. HOLIDAY WISH WALL (PERSISTED IN LOCALSTORAGE)
     ------------------------------------------------------------------- */
  const wishForm = document.getElementById("wish-form");
  const wishAuthorInput = document.getElementById("wish-author");
  const wishTextInput = document.getElementById("wish-text");
  const wishFeedback = document.getElementById("wish-feedback");
  const wishesGrid = document.getElementById("wishes-grid");

  const DEFAULT_WISHES = [
    {
      author: "Priya & Rohan",
      text: "Wishing everyone warm kitchens, full tables, and a quiet snowfall on Christmas morning.",
      seal: "crimson",
      date: "Dec 23, 2026",
    },
    {
      author: "Ananya",
      text: "May this season bring gentle rest to tired hearts and bright hope for the year ahead.",
      seal: "gold",
      date: "Dec 22, 2026",
    },
    {
      author: "Arjun",
      text: "Grateful for good books, strong coffee, and friends who always feel like home.",
      seal: "pine",
      date: "Dec 21, 2026",
    },
    {
      author: "Kavya",
      text: "Sending love across the miles to family we can't hug this Christmas. Counting down to spring!",
      seal: "crimson",
      date: "Dec 20, 2026",
    },
    {
      author: "Vikram",
      text: "Here's to fairy lights that stay up just a little too long into January.",
      seal: "gold",
      date: "Dec 19, 2026",
    },
    {
      author: "Meera",
      text: "May kindness be the easiest gift we give and peace be what stays behind.",
      seal: "pine",
      date: "Dec 18, 2026",
    },
  ];

  const LEGACY_NAME_MAP = {
    "Clara & Leo": "Priya & Rohan",
    Maya: "Ananya",
    Arthur: "Arjun",
    Hannah: "Kavya",
    Daniel: "Vikram",
    Nora: "Meera",
    Elena: "Neha",
  };

  let selectedSeal = "crimson";
  let wishes = [];

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.wishes) || "null");
    if (Array.isArray(saved) && saved.length) {
      wishes = saved.map((w) => ({
        ...w,
        author: LEGACY_NAME_MAP[w.author] || w.author,
      }));
      localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(wishes));
    } else {
      wishes = [...DEFAULT_WISHES];
    }
  } catch {
    wishes = [...DEFAULT_WISHES];
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function renderWishes() {
    wishesGrid.innerHTML = "";
    wishes.forEach((w) => {
      const card = document.createElement("article");
      card.className = "wish-card";
      card.innerHTML = `
        <span class="wish-seal ${escapeHtml(w.seal || "crimson")}" aria-hidden="true"></span>
        <p class="wish-quote">&ldquo;${escapeHtml(w.text)}&rdquo;</p>
        <div class="wish-meta">
          <span class="wish-author">${escapeHtml(w.author)}</span>
          <span>${escapeHtml(w.date || "Dec 2026")}</span>
        </div>
      `;
      wishesGrid.appendChild(card);
    });
  }

  document.querySelectorAll(".seal-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      document.querySelectorAll(".seal-dot").forEach((d) => {
        d.classList.remove("active");
        d.setAttribute("aria-checked", "false");
      });
      dot.classList.add("active");
      dot.setAttribute("aria-checked", "true");
      selectedSeal = dot.dataset.seal;
    });
  });

  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const author = wishAuthorInput.value.trim();
    const text = wishTextInput.value.trim();
    if (!author || !text) return;

    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    wishes.unshift({
      author,
      text,
      seal: selectedSeal,
      date: formattedDate,
    });

    try {
      localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(wishes.slice(0, 24)));
    } catch {
      /* ignore */
    }

    renderWishes();
    wishForm.reset();
    const submitBtn = wishForm.querySelector('button[type="submit"]');
    const rect = submitBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, ["#f6e4b5", "#d4af63", "#ffffff"], 18);

    wishFeedback.textContent = "Your wish is pinned to the wall!";
    setTimeout(() => {
      wishFeedback.textContent = "";
    }, 3200);
  });

  renderWishes();

  /* -------------------------------------------------------------------
     10. SANTA ANIMATIONS — Flying Sleigh, Stardust Trail & Peeking Santa
     ------------------------------------------------------------------- */
  const callSantaBtn = document.getElementById("call-santa");
  const santaSleigh = document.getElementById("santa-sleigh");
  const peekingSanta = document.getElementById("peeking-santa");
  const santaPeekBtn = document.getElementById("santa-peek-btn");
  const santaBubble = document.getElementById("santa-bubble");
  const santaDismissBtn = document.getElementById("santa-dismiss");
  const santaToast = document.getElementById("santa-toast");

  const SANTA_GREETINGS = [
    "Ho! Ho! Ho! Merry Christmas!",
    "Rudolph says hello!",
    "May your wishes come true!",
    "Peace, joy & cozy cocoa!",
  ];

  let santaToastTimer = null;
  let santaBubbleTimer = null;
  let sleighTrailRaf = null;
  let sleighFlying = false;
  let greetingIdx = 0;

  function showSantaToast(message) {
    if (!santaToast) return;
    santaToast.textContent = message;
    santaToast.classList.add("show");
    clearTimeout(santaToastTimer);
    santaToastTimer = setTimeout(() => {
      santaToast.classList.remove("show");
    }, 3200);
  }

  // Synthesized metallic sleigh bells shimmer via Web Audio API
  function playSleighBells() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    const base = audioCtx.currentTime;
    const bellFreqs = [2093, 2637, 3136, 2794, 3520, 3951];
    bellFreqs.forEach((f, i) => {
      const start = base + i * 0.065;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.032, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  function emitSleighTrail() {
    if (!sleighFlying || !santaSleigh) return;
    const rect = santaSleigh.getBoundingClientRect();
    if (rect.right > 0 && rect.left < window.innerWidth) {
      if (Math.random() < 0.55) {
        sparkles.push({
          x: rect.left + rect.width * 0.22 + (Math.random() - 0.5) * 18,
          y: rect.top + rect.height * 0.72 + (Math.random() - 0.5) * 14,
          vx: -0.6 - Math.random() * 1.1,
          vy: (Math.random() - 0.35) * 0.8,
          size: 1.8 + Math.random() * 3.2,
          alpha: 0.95,
          decay: 0.016 + Math.random() * 0.014,
          color: Math.random() > 0.35 ? "#f6e4b5" : "#ffd27d",
        });
      }
    }
    sleighTrailRaf = requestAnimationFrame(emitSleighTrail);
  }

  function launchSleigh(withToast = false) {
    if (!santaSleigh || sleighFlying) return;
    sleighFlying = true;
    santaSleigh.classList.remove("flying");
    void santaSleigh.offsetWidth; // trigger reflow to restart animation
    santaSleigh.classList.add("flying");
    if (withToast) {
      showSantaToast("Ho! Ho! Ho! Santa is flying overhead!");
      playSleighBells();
    }
    emitSleighTrail();
  }

  if (santaSleigh) {
    santaSleigh.addEventListener("animationend", () => {
      sleighFlying = false;
      santaSleigh.classList.remove("flying");
      cancelAnimationFrame(sleighTrailRaf);
    });

    santaSleigh.addEventListener("click", (e) => {
      playSleighBells();
      spawnSparkles(e.clientX, e.clientY, ["#fff2c6", "#d4af63", "#ff6b7a", "#ffffff"], 28);
      showSantaToast(SANTA_GREETINGS[greetingIdx % SANTA_GREETINGS.length]);
      greetingIdx++;
    });
  }

  if (callSantaBtn) {
    callSantaBtn.addEventListener("click", () => {
      if (sleighFlying) {
        const rect = santaSleigh.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, ["#fff2c6", "#d4af63", "#ff6b7a"], 24);
        playSleighBells();
        showSantaToast("Ho! Ho! Ho! Santa hears you!");
      } else {
        launchSleigh(true);
      }
      if (peekingSanta && !peekingSanta.dataset.dismissed) {
        peekingSanta.classList.add("visible");
      }
    });
  }

  // First gentle Santa flyby shortly after load, then every 30s
  setTimeout(() => launchSleigh(false), 1800);
  setInterval(() => {
    if (!document.hidden && !sleighFlying) launchSleigh(false);
  }, 30000);

  // Peeking waving Santa behavior
  function triggerSantaGreeting(playSound = true) {
    if (!peekingSanta || !santaBubble) return;
    if (playSound) playSleighBells();
    santaBubble.innerHTML = greetingIdx % 2 === 0 ? "Ho! Ho! Ho!<br />Merry Christmas!" : "Wishing you joy<br />&amp; warm cheer!";
    santaBubble.hidden = false;
    greetingIdx++;
    peekingSanta.classList.remove("cheer");
    void peekingSanta.offsetWidth;
    peekingSanta.classList.add("cheer");
    const rect = santaPeekBtn.getBoundingClientRect();
    spawnSparkles(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35, ["#fff2c6", "#d4af63", "#e06d7d", "#ffffff"], 20);
    clearTimeout(santaBubbleTimer);
    santaBubbleTimer = setTimeout(() => {
      santaBubble.hidden = true;
    }, 3600);
  }

  if (peekingSanta && santaPeekBtn && santaDismissBtn) {
    setTimeout(() => {
      if (!peekingSanta.dataset.dismissed) {
        peekingSanta.classList.add("visible");
      }
    }, 3400);

    santaPeekBtn.addEventListener("click", () => {
      triggerSantaGreeting(true);
    });

    santaDismissBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      peekingSanta.dataset.dismissed = "true";
      peekingSanta.classList.remove("visible");
      santaBubble.hidden = true;
    });
  }

  /* -------------------------------------------------------------------
     11. HERO BACKGROUND SWITCHER (Animated Santa GIF / Cabin Photo)
     ------------------------------------------------------------------- */
  const heroBgImg = document.getElementById("hero-bg-img");
  const bgButtons = document.querySelectorAll(".bg-switch-btn");

  if (heroBgImg && bgButtons.length) {
    bgButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.bg;
        bgButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (mode === "gif") {
          heroBgImg.src = "assets/santa-bg.gif";
          heroBgImg.alt = "Animated moonlit winter forest with Santa Claus flying across the sky in his reindeer sleigh";
          heroBgImg.classList.add("hero-gif");
        } else {
          heroBgImg.src = "assets/hero-christmas.jpg";
          heroBgImg.alt = "Cozy snowy twilight scene with a glowing Christmas tree and golden lights";
          heroBgImg.classList.remove("hero-gif");
        }
      });
    });
  }
})();
