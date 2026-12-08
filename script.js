"use strict";

const $ = (selector) => document.querySelector(selector);

const intro = $("#intro");
const beginBtn = $("#beginBtn");
const experience = $("#letterExperience");
const envelope = $("#envelope");
const waxSeal = $("#waxSeal");
const envelopeHint = $("#envelopeHint");
const nextLineBtn = $("#nextLineBtn");
const tapHint = $("#tapHint");
const letterLines = [...document.querySelectorAll(".letter-line")];
const lineCounter = $("#lineCounter");
const progressFill = $("#progressFill");

const memoriesSection = $("#memoriesSection");
const finalSection = $("#finalSection");
const readAgainBtn = $("#readAgainBtn");

const demoBtn = $("#demoBtn");
const demoModal = $("#demoModal");
const closeDemo = $("#closeDemo");

const settingsBtn = $("#settingsBtn");
const settingsModal = $("#settingsModal");
const closeSettings = $("#closeSettings");
const languageBtn = $("#languageBtn");
const settingsLanguageBtn = $("#settingsLanguageBtn");
const themeBtn = $("#themeBtn");

const paperParticles = $("#paperParticles");
const roseParticles = $("#roseParticles");

const music = $("#loveMusic");
const musicControl = $("#musicControl");
const musicToggle = $("#musicToggle");

let currentLanguage = "ar";
let envelopeOpened = false;
let visibleLines = 0;
let endingShown = false;
let previousFocus = null;

const translations = {
  ar: {
    envelopeHint: "اضغط على ختم القلب عشان تفتح الجواب",
    nextButton: "اقرأ السطر اللي بعده",
    themeLight: "الوضع الفاتح",
    themeDark: "الوضع الداكن"
  },
  en: {
    envelopeHint: "Tap the heart seal to open the letter",
    nextButton: "REVEAL THE NEXT LINE",
    themeLight: "Light mode",
    themeDark: "Dark mode"
  }
};

function t(key) {
  return translations[currentLanguage]?.[key] || translations.en[key] || key;
}

/* Theme */
function applyTheme(light) {
  document.body.classList.toggle("light-mode", light);
  if (themeBtn) {
    themeBtn.textContent = light ? t("themeDark") : t("themeLight");
  }
  try {
    localStorage.setItem("4u-theme", light ? "light" : "dark");
  } catch (error) {
    console.warn("Could not save theme:", error);
  }
}

function loadTheme() {
  try {
    applyTheme(localStorage.getItem("4u-theme") === "light");
  } catch {
    applyTheme(false);
  }
}

themeBtn?.addEventListener("click", () => {
  applyTheme(!document.body.classList.contains("light-mode"));
});

/* Intro */
if (beginBtn && intro && experience) {
  beginBtn.addEventListener("click", () => {
    intro.hidden = true;
    experience.hidden = false;

    requestAnimationFrame(() => {
      experience.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });

    createFloatingParticles();
  });
}

/* Open envelope */
waxSeal?.addEventListener("click", async () => {
  if (envelopeOpened) return;

  envelopeOpened = true;
  envelope.classList.add("opened");
  waxSeal.disabled = true;
  if (envelopeHint) {
    envelopeHint.textContent = currentLanguage === "ar"
      ? "الجواب اتفتح .. دوس عشان تقرأ أول سطر"
      : "The letter is open. Tap to read the first line.";
  }

  if (nextLineBtn) nextLineBtn.hidden = false;
  if (tapHint) tapHint.hidden = false;

  await startMusic();

  window.setTimeout(() => {
    revealNextLine();
  }, 750);
});

/* Reveal one line per click */
function revealNextLine() {
  if (!envelopeOpened || visibleLines >= letterLines.length) return;

  const line = letterLines[visibleLines];
  line.classList.add("visible");
  visibleLines++;

  updateCounter();

  if (visibleLines === letterLines.length) {
    revealSignoff();
    if (nextLineBtn) nextLineBtn.hidden = true;
    if (tapHint) tapHint.hidden = true;

    window.setTimeout(showEnding, 1000);
    return;
  }

  if (nextLineBtn) {
    nextLineBtn.hidden = false;
    const label = nextLineBtn.querySelector("[data-i18n]");
    if (label) {
      label.textContent = currentLanguage === "ar"
        ? "اقرأ السطر اللي بعده ♡"
        : "REVEAL THE NEXT LINE ♡";
    }
  }
}

function revealSignoff() {
  const signoff = $(".letter-signoff");
  const signature = $(".letter-signature");
  if (signoff) signoff.style.opacity = "1";
  if (signature) signature.style.opacity = "1";
}

nextLineBtn?.addEventListener("click", revealNextLine);

function updateCounter() {
  if (lineCounter) lineCounter.textContent = `${visibleLines} / ${letterLines.length}`;
  if (progressFill) progressFill.style.width = `${(visibleLines / letterLines.length) * 100}%`;
}

/* Show memories and final message */
function showEnding() {
  if (endingShown) return;
  endingShown = true;

  if (memoriesSection) memoriesSection.hidden = false;
  if (finalSection) finalSection.hidden = false;

  launchPaperConfetti();

  memoriesSection?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

/* Reset for rereading */
readAgainBtn?.addEventListener("click", () => {
  endingShown = false;
  envelopeOpened = false;
  visibleLines = 0;

  letterLines.forEach((line) => line.classList.remove("visible"));

  const signoff = $(".letter-signoff");
  const signature = $(".letter-signature");
  if (signoff) signoff.style.opacity = "0";
  if (signature) signature.style.opacity = "0";

  envelope?.classList.remove("opened");
  if (waxSeal) waxSeal.disabled = false;
  if (nextLineBtn) nextLineBtn.hidden = true;
  if (tapHint) tapHint.hidden = true;
  if (memoriesSection) memoriesSection.hidden = true;
  if (finalSection) finalSection.hidden = true;

  if (envelopeHint) envelopeHint.textContent = t("envelopeHint");
  if (progressFill) progressFill.style.width = "0%";
  updateCounter();

  experience?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

/* Floating decorations */
let particlesStarted = false;

function createFloatingParticles() {
  if (particlesStarted) return;
  particlesStarted = true;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  setInterval(() => {
    if (document.hidden || !paperParticles) return;

    const piece = document.createElement("span");
    piece.className = "paper-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--drift", `${Math.round(Math.random() * 100 - 50)}px`);
    piece.style.animationDuration = `${8 + Math.random() * 6}s`;

    paperParticles.appendChild(piece);
    window.setTimeout(() => piece.remove(), 15000);
  }, 850);

  setInterval(() => {
    if (document.hidden || !roseParticles) return;

    const rose = document.createElement("span");
    rose.className = "floating-rose";
    rose.textContent = Math.random() > 0.5 ? "✿" : "♡";
    rose.style.left = `${Math.random() * 100}%`;
    rose.style.setProperty("--drift", `${Math.round(Math.random() * 90 - 45)}px`);
    rose.style.animationDuration = `${11 + Math.random() * 6}s`;

    roseParticles.appendChild(rose);
    window.setTimeout(() => rose.remove(), 19000);
  }, 1900);
}

function launchPaperConfetti() {
  if (!paperParticles) return;
  for (let i = 0; i < 25; i++) {
    const piece = document.createElement("span");
    piece.className = "paper-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 1.5}s`;
    piece.style.animationDuration = `${5 + Math.random() * 3}s`;
    piece.style.setProperty("--drift", `${Math.round(Math.random() * 150 - 75)}px`);

    paperParticles.appendChild(piece);
    window.setTimeout(() => piece.remove(), 10000);
  }
}

/* Music: starts only after user interaction */
async function startMusic() {
  if (!music) return false;

  music.volume = 0.45;

  try {
    await music.play();
    if (musicControl) musicControl.hidden = false;
    musicToggle?.setAttribute("aria-label", "إيقاف الموسيقى");
    return true;
  } catch (error) {
    console.warn("Music could not start:", error);
    if (musicControl) musicControl.hidden = false;
    return false;
  }
}

musicToggle?.addEventListener("click", async () => {
  if (!music) return;
  if (music.paused) {
    await startMusic();
  } else {
    music.pause();
    musicToggle.setAttribute("aria-label", "تشغيل الموسيقى");
  }
});

music?.addEventListener("error", () => {
  console.warn("Could not load love.mp3. Check the file name and upload.");
});

/* Modals */
function openModal(modal) {
  if (!modal) return;
  previousFocus = document.activeElement;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".modal-close")?.focus();
}

function closeModal(modal) {
  if (!modal) return;
  modal.hidden = true;

  if ((!demoModal || demoModal.hidden) && (!settingsModal || settingsModal.hidden)) {
    document.body.classList.remove("modal-open");
  }

  if (previousFocus && typeof previousFocus.focus === "function") {
    previousFocus.focus();
  }
}

demoBtn?.addEventListener("click", () => openModal(demoModal));
closeDemo?.addEventListener("click", () => closeModal(demoModal));

settingsBtn?.addEventListener("click", () => openModal(settingsModal));
closeSettings?.addEventListener("click", () => closeModal(settingsModal));

[demoModal, settingsModal].filter(Boolean).forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal(modal);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (demoModal && !demoModal.hidden) closeModal(demoModal);
  if (settingsModal && !settingsModal.hidden) closeModal(settingsModal);
});

/* Initialize */
loadTheme();
updateCounter();