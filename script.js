/* =========================================================
   FRIENDSHIP ARCHIVE — scroll-led recap interaction
   Image names and asset paths are intentionally unchanged.
   ========================================================= */

(() => {
  "use strict";

  const body = document.body;
  const welcome = document.getElementById("welcome");
  const foodForm = document.getElementById("food-form");
  const foodInput = document.getElementById("food-answer");
  const foodError = document.getElementById("food-error");
  const soundButton = document.getElementById("sound-toggle");
  const bgMusic = document.getElementById("bg-music");
  const progressFill = document.getElementById("scroll-progress-fill");

  /* The 50 original captions stay paired with memory-01.jpeg ... memory-50.jpeg. */
  const captions = [
    "the beginning",
    "a day to remember",
    "laughing too hard",
    "little adventures",
    "the usual chaos",
    "one for the camera",
    "our kind of fun",
    "a random afternoon",
    "core memory",
    "the best company",
    "tiny celebrations",
    "the silly ones",
    "a favourite day",
    "just being us",
    "out and about",
    "the candid moments",
    "another chapter",
    "the comfort people",
    "more stories",
    "always these people",
    "the unexpected plan",
    "sunny little days",
    "late-night laughs",
    "the group chaos",
    "a perfect blur",
    "the best view",
    "our favourite corner",
    "nothing fancy, just us",
    "a day worth keeping",
    "the happiest accident",
    "the long conversations",
    "a little celebration",
    "the inside jokes",
    "the sweetest chaos",
    "a familiar feeling",
    "one more adventure",
    "the random clicks",
    "the best kind of noise",
    "a moment in time",
    "all of us together",
    "the days flew by",
    "a forever favourite",
    "the unfiltered us",
    "the tiny details",
    "a story to retell",
    "the happy place",
    "another core memory",
    "the people who get it",
    "more life with you",
    "until the next one"
  ];

  const grid = document.getElementById("photo-grid");
  const mediumCards = new Set([2, 11, 20, 32, 43]);
  const wideCards = new Set([5, 17, 30, 44]);
  const fullCards = new Set([9, 25, 39, 48]);

  if (grid) {
    captions.forEach((caption, index) => {
      const number = String(index + 1).padStart(2, "0");
      const figure = document.createElement("figure");
      const image = document.createElement("img");
      const figcaption = document.createElement("figcaption");

      figure.className = "memory-card";
      if (mediumCards.has(index + 1)) figure.classList.add("is-medium");
      if (wideCards.has(index + 1)) figure.classList.add("is-wide");
      if (fullCards.has(index + 1)) figure.classList.add("is-full");

      image.src = `assets/memories/memory-${number}.jpeg`;
      image.alt = `Memory ${index + 1}`;
      image.loading = "lazy";
      image.decoding = "async";
      figcaption.textContent = caption;

      figure.append(image, figcaption);
      grid.append(figure);
    });
  }

  /* Unlock the long-form recap only after the original answer is correct. */
  function unlockArchive() {
    body.classList.add("archive-open");
    const firstChapter = document.getElementById("triptych");
    if (firstChapter) {
      window.setTimeout(() => {
        firstChapter.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }

  if (foodForm) {
    foodForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const answer = (foodInput?.value || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z]/g, "");

      if (answer === "panipuri") {
        if (foodError) foodError.textContent = "";
        unlockArchive();
      } else {
        if (foodError) foodError.textContent = "Hmm... not quite! Try once more ♡";
        foodInput?.focus();
      }
    });
  }

  /* Background music remains user-controlled and loops across the whole story. */
  let musicOn = false;
  let musicStarted = false;
  if (bgMusic) bgMusic.volume = 0.45;

  function updateSoundButton() {
    if (!soundButton) return;
    soundButton.textContent = musicOn ? "♫ Music on" : "♫ Music off";
    soundButton.setAttribute("aria-pressed", String(musicOn));
  }

  async function startMusic() {
    if (!bgMusic || musicOn) return;
    try {
      await bgMusic.play();
      musicOn = true;
      musicStarted = true;
      updateSoundButton();
    } catch (error) {
      // Browsers may require a fresh user tap before audio can play.
      console.info("Music is waiting for user permission.", error);
      updateSoundButton();
    }
  }

  function stopMusic() {
    if (!bgMusic) return;
    bgMusic.pause();
    musicOn = false;
    updateSoundButton();
  }

  function tryMusicOnFirstGesture() {
    if (!musicStarted) startMusic();
  }

  document.addEventListener("pointerdown", tryMusicOnFirstGesture, { once: true, passive: true });
  document.addEventListener("keydown", tryMusicOnFirstGesture, { once: true });

  if (soundButton) {
    soundButton.addEventListener("click", () => {
      if (musicOn) stopMusic();
      else startMusic();
    });
  }
  updateSoundButton();

  /* Scroll progress: lightweight and passive, with no scroll-jacking or video. */
  let progressTicking = false;
  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressFill) progressFill.style.width = `${Math.min(100, Math.max(0, amount))}%`;
    progressTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!progressTicking) {
      window.requestAnimationFrame(updateProgress);
      progressTicking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  /* Reveal moments as they enter view; no auto-playing or timed slide changes. */
  const revealTargets = document.querySelectorAll(
    ".tall-photo, .side-snapshot, .story-card, .memory-card, .time-copy, .stamp-paper, .announcement-card, .final-words, .final-photo"
  );
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });

    revealTargets.forEach((element) => {
      element.classList.add("js-reveal");
      revealObserver.observe(element);
    });
  }

  /* Preserve the original gentle missing-photo placeholder behavior. */
  document.addEventListener("error", (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;

    image.style.opacity = "0";
    image.style.background = "linear-gradient(135deg,#eadbc9,#f4e8dc)";
    const holder = image.parentElement;
    if (holder && !holder.querySelector(".empty-photo-label") && !holder.querySelector("span")) {
      const label = document.createElement("span");
      label.className = "empty-photo-label";
      label.textContent = "add your photo here ♡";
      holder.append(label);
    }
  }, true);

  // Keep the initial gate visible on fresh load.
  if (welcome && !body.classList.contains("archive-open")) {
    welcome.classList.add("active");
  }
})();
