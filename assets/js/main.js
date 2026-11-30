(function () {
  const root = document.documentElement;

  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") {
      root.dataset.theme = saved;
    }
  } catch (err) {
    /* storage unavailable, keep default */
  }

  const themeBtn = document.getElementById("theme-toggle");
  themeBtn &&
    themeBtn.addEventListener("click", function () {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch (err) {
        /* storage unavailable */
      }
    });

  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* 头部影像轮播 */
  const reel = document.querySelector(".hero-reel");
  if (reel) {
    const slides = Array.prototype.slice.call(reel.querySelectorAll(".reel-slide"));
    const dots = Array.prototype.slice.call(reel.querySelectorAll(".reel-dot"));
    const prevBtn = reel.querySelector(".reel-prev");
    const nextBtn = reel.querySelector(".reel-next");
    const toggleBtn = reel.querySelector(".reel-toggle");
    const timerFill = reel.querySelector(".reel-timer span");
    const interval = parseInt(reel.dataset.interval, 10) || 5200;

    let index = 0;
    let timer = 0;
    let userPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hovered = false;
    let focused = false;
    let inView = true;
    let touchStart = null;

    reel.style.setProperty("--reel-duration", interval + "ms");

    function resetTimerBar() {
      if (!timerFill) return;
      timerFill.style.animation = "none";
      void timerFill.offsetWidth;
      timerFill.style.animation = "";
    }

    function activate(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, n) {
        const active = n === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach(function (dot, n) {
        if (n === index) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
      resetTimerBar();
    }

    function isPlaying() {
      return !userPaused && !hovered && !focused && inView && !document.hidden;
    }

    function sync() {
      const playing = isPlaying();
      reel.classList.toggle("is-paused", !playing);
      reel.classList.toggle("is-user-paused", userPaused);
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-label", userPaused ? "开始自动播放" : "暂停自动播放");
      }
      window.clearInterval(timer);
      timer = 0;
      if (playing) {
        resetTimerBar();
        timer = window.setInterval(function () {
          activate(index + 1);
        }, interval);
      }
    }

    function go(next) {
      activate(next);
      sync();
    }

    prevBtn && prevBtn.addEventListener("click", function () {
      go(index - 1);
    });
    nextBtn && nextBtn.addEventListener("click", function () {
      go(index + 1);
    });
    dots.forEach(function (dot, n) {
      dot.addEventListener("click", function () {
        go(n);
      });
    });
    toggleBtn &&
      toggleBtn.addEventListener("click", function () {
        userPaused = !userPaused;
        sync();
      });

    reel.addEventListener("mouseenter", function () {
      hovered = true;
      sync();
    });
    reel.addEventListener("mouseleave", function () {
      hovered = false;
      sync();
    });
    reel.addEventListener("focusin", function () {
      focused = true;
      sync();
    });
    reel.addEventListener("focusout", function (event) {
      if (reel.contains(event.relatedTarget)) return;
      focused = false;
      sync();
    });

    reel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(index + 1);
      }
    });

    reel.addEventListener(
      "touchstart",
      function (event) {
        const touch = event.changedTouches[0];
        touchStart = { x: touch.clientX, y: touch.clientY };
      },
      { passive: true }
    );
    reel.addEventListener(
      "touchend",
      function (event) {
        if (!touchStart) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - touchStart.x;
        const dy = touch.clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          go(index + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          inView = entries[0].isIntersecting;
          sync();
        },
        { threshold: 0.25 }
      ).observe(reel);
    }

    document.addEventListener("visibilitychange", sync);
    sync();
  }

  const bar = document.querySelector(".progress-bar");
  if (bar) {
    const update = function () {
      const max = root.scrollHeight - root.clientHeight;
      const ratio = max > 0 ? root.scrollTop / max : 0;
      bar.style.width = ratio * 100 + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }
  const musicScript = document.currentScript;
  const musicBase = musicScript && musicScript.src
    ? musicScript.src.replace(/\/js\/main\.js[^/]*$/, "")
    : "assets/";

  const audio = document.createElement("audio");
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.4;
  audio.src = musicBase + "audio/background-music.mp3";

  const musicBtn = document.createElement("button");
  musicBtn.type = "button";
  musicBtn.className = "music-btn";
  musicBtn.title = "播放背景音乐";
  musicBtn.setAttribute("aria-label", "播放背景音乐");
  musicBtn.setAttribute("aria-pressed", "false");
  musicBtn.innerHTML =
    '<svg class="music-icon icon-play" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"></path></svg>' +
    '<svg class="music-icon icon-pause" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z"></path></svg>';

  let musicOn = true;
  try {
    musicOn = localStorage.getItem("musicOn") !== "0";
  } catch (err) {
    /* storage unavailable, keep music on */
  }

  function setMusicState(playing) {
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtn.setAttribute("aria-label", playing ? "暂停背景音乐" : "播放背景音乐");
    musicBtn.title = playing ? "暂停背景音乐" : "播放背景音乐";
  }

  function startMusic() {
    const p = audio.play();
    if (p && p.catch) {
      p.catch(function () { });
    }
  }

  musicBtn.addEventListener("click", function () {
    if (audio.paused) {
      startMusic();
      musicOn = true;
    } else {
      audio.pause();
      musicOn = false;
    }
    try {
      localStorage.setItem("musicOn", musicOn ? "1" : "0");
    } catch (err) {
      /* storage unavailable */
    }
  });

  audio.addEventListener("play", function () {
    setMusicState(true);
  });
  audio.addEventListener("pause", function () {
    setMusicState(false);
  });

  function tryAutoplay() {
    if (musicOn && audio.paused) {
      startMusic();
    }
  }

  if (audio.readyState >= 3) {
    tryAutoplay();
  } else {
    audio.addEventListener("loadeddata", tryAutoplay, { once: true });
  }

  ["pointerdown", "keydown", "touchstart"].forEach(function (type) {
    window.addEventListener(type, tryAutoplay, { passive: true });
  });

  document.body.appendChild(audio);
  document.body.appendChild(musicBtn);




})();
