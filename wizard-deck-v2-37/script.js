(() => {
  "use strict";

  // Every fresh visit begins on the Wizard cover, even when the browser
  // restores an old scroll position or the shared URL contains another hash.
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  const mobileEntry = window.matchMedia("(max-width: 820px)");
  const replaceEntryHash = () => {
    if (window.history?.replaceState) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#cover`,
      );
    } else {
      window.location.hash = "cover";
    }
  };
  const resetMobileEntry = () => {
    if (!mobileEntry.matches) return;
    replaceEntryHash();
    document.body?.classList.add("is-cover");
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
    window.setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }, 160);
  };

  replaceEntryHash();
  resetMobileEntry();
  window.addEventListener("pageshow", resetMobileEntry);
  window.addEventListener("load", resetMobileEntry, { once: true });

  const DATA = window.WIZARD_DATA;
  if (!DATA) return;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const twoDigits = (value) => String(value).padStart(2, "0");
  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  function initTubesHero() {
    const canvases = $$('[data-tubes-background]');
    if (!canvases.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const moduleUrl = './assets/vendor/tubes1.min.js';
    const palettes = [
      {
        tubes: ['#39ff14', '#38c6f4', '#304ffe'],
        lights: ['#39ff14', '#38c6f4', '#7c66ff', '#e7e9ef'],
      },
      {
        tubes: ['#38c6f4', '#e7e9ef', '#39ff14'],
        lights: ['#38c6f4', '#39ff14', '#8aa5ff', '#ffffff'],
      },
      {
        tubes: ['#39ff14', '#3159ff', '#9b7bff'],
        lights: ['#39ff14', '#38c6f4', '#7057ff', '#dce8ff'],
      },
    ];
    let modulePromise = null;

    const supportsWebGL = () => {
      try {
        const probe = document.createElement('canvas');
        return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
      } catch {
        return false;
      }
    };

    canvases.forEach((canvas, fieldIndex) => {
      const stage = canvas.closest('[data-tubes-stage]') || canvas.closest('.chapter') || canvas.parentElement;
      if (!stage) return;

      const isClosingField = canvas.dataset.tubesVariant === 'closing';
      let app = null;
      let stageVisible = !('IntersectionObserver' in window);
      let isMounting = false;
      let paletteIndex = Number(canvas.dataset.palette || fieldIndex) % palettes.length;
      let resizeFrame = 0;

      const setState = (state) => {
        canvas.dataset.tubesState = state;
      };

      const tuneRenderer = () => {
        const renderer = app?.three;
        if (!renderer) return;
        renderer.minPixelRatio = 1;
        renderer.maxPixelRatio = window.innerWidth < 640
          ? (isClosingField ? 1 : 1.2)
          : (isClosingField ? 1.32 : 1.55);
        renderer.resize?.();
      };

      const dispose = (state = 'paused') => {
        app?.dispose?.();
        app = null;
        isMounting = false;
        setState(state);
      };

      const mount = async () => {
        if (app) {
          setState(stageVisible && !document.hidden ? 'running' : 'paused');
          return;
        }
        if (isMounting || !stageVisible || document.hidden) return;
        if (reducedMotion.matches) {
          dispose('reduced');
          return;
        }
        if (!supportsWebGL()) {
          setState('fallback');
          return;
        }

        isMounting = true;
        setState('loading');

        try {
          modulePromise ||= import(moduleUrl);
          const { default: TubesCursor } = await modulePromise;
          if (!stageVisible || document.hidden || reducedMotion.matches) {
            isMounting = false;
            setState(reducedMotion.matches ? 'reduced' : 'paused');
            return;
          }

          const palette = palettes[paletteIndex];
          app = TubesCursor(canvas, {
            tubes: {
              colors: palette.tubes,
              lights: {
                intensity: isClosingField ? 150 : 180,
                colors: palette.lights,
              },
            },
            bloom: {
              threshold: isClosingField ? 0.1 : 0.06,
              strength: isClosingField ? 1.05 : 1.24,
              radius: isClosingField ? 0.36 : 0.42,
            },
            sleepRadiusX: isClosingField ? 330 : 250,
            sleepRadiusY: isClosingField ? 150 : 125,
            sleepTimeScale1: isClosingField ? 0.55 : 0.72,
            sleepTimeScale2: isClosingField ? 0.92 : 1.18,
          });
          isMounting = false;
          tuneRenderer();
          setState('running');
        } catch {
          app?.dispose?.();
          app = null;
          isMounting = false;
          setState('fallback');
        }
      };

      const cyclePalette = (event) => {
        if (event.target.closest('button, a, input, textarea, select, label')) return;
        if (!app || reducedMotion.matches) return;
        paletteIndex = (paletteIndex + 1) % palettes.length;
        const palette = palettes[paletteIndex];
        app.tubes?.setColors?.(palette.tubes);
        app.tubes?.setLightsColors?.(palette.lights);
        canvas.dataset.palette = String(paletteIndex + 1);
      };

      stage.addEventListener('pointerdown', cyclePalette, { passive: true });

      if ('IntersectionObserver' in window) {
        const visibilityObserver = new IntersectionObserver(([entry]) => {
          stageVisible = entry.isIntersecting;
          if (stageVisible) mount();
          else setState('paused');
        }, { threshold: 0.01 });
        visibilityObserver.observe(stage);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) setState('paused');
        else mount();
      });

      reducedMotion.addEventListener?.('change', () => {
        if (reducedMotion.matches) dispose('reduced');
        else mount();
      });

      window.addEventListener('resize', () => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(tuneRenderer);
      }, { passive: true });

      setState(reducedMotion.matches ? 'reduced' : 'loading');
      mount();
    });
  }

  function initCoverVideo() {
    const video = $('[data-cover-video]');
    const stage = video?.closest('.chapter--cover');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;
    let reelOpen = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      video.controls = reducedMotion.matches;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (reelOpen) {
        pause('reel-open');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);
    window.addEventListener('wizard:cover-reel', (event) => {
      reelOpen = Boolean(event.detail?.open);
      sync();
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        sync();
      }, { threshold: [0, 0.45] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initCoverReel() {
    const dialog = $('[data-cover-reel-dialog]');
    const openButton = $('[data-cover-reel-open]');
    const closeButton = $('[data-cover-reel-close]', dialog || document);
    const video = $('[data-cover-reel-video]', dialog || document);
    const status = $('[data-cover-reel-status]', dialog || document);
    if (!dialog || !openButton || !video || typeof dialog.showModal !== 'function') return;

    let returnFocus = openButton;

    const announce = (message, state) => {
      if (status) status.textContent = message;
      dialog.dataset.playbackState = state;
    };

    const dispatchState = (open) => {
      window.dispatchEvent(new CustomEvent('wizard:cover-reel', {
        detail: { open },
      }));
    };

    const closeDialog = () => {
      if (dialog.open) dialog.close();
    };

    openButton.addEventListener('click', () => {
      returnFocus = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : openButton;

      dialog.showModal();
      video.muted = false;
      video.defaultMuted = false;
      video.volume = 1;
      video.currentTime = 0;
      dispatchState(true);
      announce('Sonido activado · usa los controles del reproductor', 'opening');

      const play = video.play();
      if (play?.catch) {
        play.catch(() => {
          announce('Reel listo · presiona reproducir para escucharlo', 'ready');
        });
      }
    });

    closeButton?.addEventListener('click', closeDialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeDialog();
    });
    dialog.addEventListener('close', () => {
      video.pause();
      video.currentTime = 0;
      announce('Sonido activado · usa los controles del reproductor', 'closed');
      dispatchState(false);
      returnFocus?.focus?.();
    });
    video.addEventListener('playing', () => announce('Reproduciendo con sonido', 'playing'));
    video.addEventListener('pause', () => {
      if (dialog.open && !video.ended) announce('Reel en pausa', 'paused');
    });
    video.addEventListener('ended', () => announce('Reel terminado · puedes volver a reproducirlo', 'ended'));
    window.addEventListener('pagehide', () => video.pause(), { once: true });
  }

  function initReveal() {
    const items = $$('[data-reveal]');
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!items.length || reduced || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10%", threshold: 0.12 },
    );

    items.forEach((item) => observer.observe(item));
    document.documentElement.classList.add("motion-ready");
  }

  function initRevolutionVideo() {
    const video = $('[data-revolution-video]');
    const stage = video?.closest('.revolution-editorial');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        sync();
      }, { threshold: [0, 0.5] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initWizardVideo() {
    const video = $('[data-wizard-video]');
    const stage = video?.closest('.chapter--wizard');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        sync();
      }, { threshold: [0, 0.45] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initCapabilitiesVideo() {
    const video = $('[data-capabilities-video]');
    const stage = video?.closest('.chapter--capabilities');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        sync();
      }, { threshold: [0, 0.45] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initApplicationsVideo() {
    const video = $('[data-applications-video]');
    const stage = video?.closest('.chapter--applications');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        sync();
      }, { threshold: [0, 0.45] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initProcessVideo() {
    const video = $('[data-process-video]');
    const stage = video?.closest('.chapter--map');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        sync();
      }, { threshold: [0, 0.45] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initEpilogueVideo() {
    const video = $('[data-epilogue-video]');
    const stage = video?.closest('.chapter--epilogue');
    if (!video || !stage) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;

    const pause = (state) => {
      video.pause();
      stage.dataset.videoState = state;
    };

    const sync = () => {
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        pause('reduced');
        return;
      }

      if (!stageVisible || document.hidden) {
        pause('paused');
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    video.addEventListener('loadedmetadata', sync);
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener?.('change', sync);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        sync();
      }, { threshold: [0, 0.45] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      sync();
    }

    stage.dataset.videoState = 'loading';
    sync();
  }

  function initChapterNavigation() {
    const chapters = $$('[data-chapter]:not([data-deck-hidden="true"])');
    const navLinks = $$('[data-nav]');
    const activeNumber = $('[data-active-number]');
    const activeLabel = $('[data-active-label]');
    const headerTracker = $('[data-header-tracker]');
    const visible = new Map();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let currentNumber = null;
    let sceneTimer = 0;

    const setActive = (number) => {
      const index = chapters.findIndex((chapter) => chapter.dataset.chapter === number);
      if (index < 0) return;

      if (currentNumber !== null && currentNumber !== number && !reducedMotion.matches) {
        window.clearTimeout(sceneTimer);
        document.body.classList.remove('is-scene-changing');
        void document.body.offsetWidth;
        document.body.classList.add('is-scene-changing');
        sceneTimer = window.setTimeout(() => {
          document.body.classList.remove('is-scene-changing');
        }, 760);
      }

      currentNumber = number;
      const visibleNumber = twoDigits(index);
      document.body.dataset.activeChapter = number;
      chapters.forEach((chapter) => {
        chapter.classList.toggle('is-current', chapter.dataset.chapter === number);
      });

      navLinks.forEach((link) => {
        const active = link.dataset.nav === number;
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });

      if (activeNumber) activeNumber.textContent = visibleNumber;
      if (activeLabel) {
        activeLabel.textContent = chapters[index].dataset.headerLabel || "Wizard";
      }
      if (headerTracker) {
        const finalChapter = String(Math.max(0, chapters.length - 1)).padStart(2, "0");
        headerTracker.setAttribute("aria-valuenow", String(index));
        headerTracker.setAttribute(
          "aria-valuetext",
          index === 0
            ? "Portada"
            : `${visibleNumber} de ${finalChapter} · ${chapters[index].dataset.headerLabel || "Wizard"}`,
        );
      }
      document.documentElement.style.setProperty(
        "--chapter-progress",
        String((index + 1) / Math.max(1, chapters.length)),
      );

    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) visible.set(entry.target, entry.intersectionRatio);
            else visible.delete(entry.target);
          });

          const current = [...visible.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
          if (current) setActive(current.dataset.chapter);
        },
        { rootMargin: "-20% 0px -48%", threshold: [0, 0.15, 0.35, 0.6] },
      );
      chapters.forEach((chapter) => observer.observe(chapter));
    }

    setActive("00");
  }

  function initPresentationNavigation() {
    const anchors = $$('[data-present-step]:not([data-deck-hidden="true"])');
    const previous = $('[data-prev]');
    const next = $('[data-next]');
    const current = $('[data-present-current]');
    const total = $('[data-present-total]');
    const header = $('[data-header]');
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!anchors.length || !previous || !next) return;

    let stops = [];
    let activeIndex = 0;
    let scrollFrame = 0;
    let resizeFrame = 0;
    let navigationLockUntil = 0;
    let navigationTimer = 0;

    const documentTop = (element) => window.scrollY + element.getBoundingClientRect().top;
    const clampScroll = (value) =>
      Math.max(0, Math.min(Math.max(0, document.documentElement.scrollHeight - window.innerHeight), value));
    const buildStops = () => {
      const headerHeight = header?.offsetHeight || 0;
      stops = anchors.map((anchor, index) => {
        const chapter = anchor.closest('[data-chapter]');
        return {
          chapter,
          id: anchor.id,
          label: anchor.dataset.presentLabel || `Momento ${index + 1}`,
          semantic: true,
          top: clampScroll(documentTop(anchor) - headerHeight),
        };
      }).sort((a, b) => a.top - b.top);
      if (total) total.textContent = twoDigits(Math.max(0, stops.length - 1));
    };

    const stepLabel = (index) => stops[index]?.label || `Momento ${index + 1}`;

    const setDisabled = (control, disabled) => {
      control.setAttribute("aria-disabled", String(disabled));
      control.tabIndex = disabled ? -1 : 0;
    };

    const updateControls = (index) => {
      activeIndex = Math.max(0, Math.min(stops.length - 1, index));
      const previousIndex = Math.max(0, activeIndex - 1);
      const nextIndex = Math.min(stops.length - 1, activeIndex + 1);
      const onCover = stops[activeIndex]?.chapter?.id === "cover";

      previous.href = `#${stops[previousIndex].id}`;
      next.href = `#${stops[nextIndex].id}`;
      previous.setAttribute(
        "aria-label",
        activeIndex === 0 ? "Inicio de la presentación" : `Anterior: ${stepLabel(previousIndex)}`,
      );
      next.setAttribute(
        "aria-label",
        activeIndex === stops.length - 1
          ? "Final de la presentación"
          : `Siguiente: ${stepLabel(nextIndex)}`,
      );
      setDisabled(previous, activeIndex === 0);
      setDisabled(next, activeIndex === stops.length - 1);
      if (current) current.textContent = twoDigits(activeIndex);
      document.body.classList.toggle("is-cover", onCover);
    };

    const findActiveIndex = () => {
      const navigationLine = window.scrollY + 32;
      let index = 0;
      stops.forEach((stop, stopIndex) => {
        if (stop.top <= navigationLine) index = stopIndex;
      });
      return index;
    };

    const syncFromScroll = () => {
      if (Date.now() < navigationLockUntil) return;
      updateControls(findActiveIndex());
    };

    const navigateTo = (index) => {
      const nextIndex = Math.max(0, Math.min(stops.length - 1, index));
      const stop = stops[nextIndex];

      clearTimeout(navigationTimer);
      navigationLockUntil = reducedMotion.matches ? 0 : Date.now() + 850;
      updateControls(nextIndex);
      window.scrollTo({ top: stop.top, behavior: reducedMotion.matches ? "auto" : "smooth" });
      if (stop.chapter?.id && window.history?.replaceState) {
        window.history.replaceState(null, "", `#${stop.chapter.id}`);
      }

      navigationTimer = window.setTimeout(() => {
        navigationLockUntil = 0;
        syncFromScroll();
      }, reducedMotion.matches ? 0 : 900);
    };

    const navigateRelative = (direction) => {
      const baseIndex = Date.now() < navigationLockUntil ? activeIndex : findActiveIndex();
      navigateTo(baseIndex + direction);
    };

    const alignInitialHash = () => {
      const targetId = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (!targetId) return false;
      const targetIndex = stops.findIndex((stop) => stop.semantic && stop.id === targetId);
      if (targetIndex < 0) return false;

      navigationLockUntil = Date.now() + 720;
      updateControls(targetIndex);
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo({ top: stops[targetIndex].top, behavior: "auto" });
      requestAnimationFrame(() => {
        document.documentElement.style.scrollBehavior = previousScrollBehavior;
      });
      return true;
    };

    previous.addEventListener("click", (event) => {
      event.preventDefault();
      if (activeIndex === 0 && findActiveIndex() === 0) return;
      navigateRelative(-1);
    });

    next.addEventListener("click", (event) => {
      event.preventDefault();
      if (activeIndex === stops.length - 1 && findActiveIndex() === stops.length - 1) return;
      navigateRelative(1);
    });

    $$('[data-nav], .brand, .direct-nav a').forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href")?.slice(1);
        const targetIndex = stops.findIndex((stop) => stop.semantic && stop.id === targetId);
        if (targetIndex < 0) return;
        event.preventDefault();
        navigateTo(targetIndex);
      });
    });

    window.addEventListener(
      "scroll",
      () => {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = requestAnimationFrame(syncFromScroll);
      },
      { passive: true },
    );
    window.addEventListener(
      "resize",
      () => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => {
          buildStops();
          syncFromScroll();
        });
      },
      { passive: true },
    );
    window.addEventListener("scrollend", () => {
      navigationLockUntil = 0;
      syncFromScroll();
    });
    window.addEventListener("load", () => {
      buildStops();
      if (!alignInitialHash()) syncFromScroll();
      window.setTimeout(() => {
        buildStops();
        if (!alignInitialHash()) syncFromScroll();
      }, 520);
    });
    buildStops();
    requestAnimationFrame(() => {
      if (!alignInitialHash()) syncFromScroll();
      window.setTimeout(() => {
        buildStops();
        if (!alignInitialHash()) syncFromScroll();
      }, 140);
    });
  }

  function initIndustries() {
    const root = $('[data-industry-ui]');
    if (!root) return;

    const stage = root.closest('.industry-board');
    const video = $('[data-industry-video]', stage || document);
    const list = $('[data-industry-list]', root);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stageVisible = false;
    let activeStep = 4;
    let pulseTimer = 0;

    // Visual reading order for the nine-cell field. The centre sector is
    // stored last in the data set so the established outer layout stays stable.
    const pulseOrder = [0, 1, 2, 3, 8, 4, 5, 7, 6];

    const syncVideo = () => {
      if (!video) return;
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        video.pause();
        stage.dataset.videoState = 'reduced';
        return;
      }

      if (!stageVisible || document.hidden) {
        video.pause();
        stage.dataset.videoState = 'paused';
        return;
      }

      const play = video.play();
      if (play?.then) {
        play
          .then(() => { stage.dataset.videoState = 'playing'; })
          .catch(() => { stage.dataset.videoState = 'blocked'; });
      }
    };

    DATA.industries.forEach((industry) => {
      const tile = document.createElement("li");
      tile.dataset.code = industry.code;
      tile.textContent = industry.name;
      list.append(tile);
    });

    const tiles = $$('li', list);

    const setActiveIndustry = (step) => {
      activeStep = (step + pulseOrder.length) % pulseOrder.length;
      const activeTileIndex = pulseOrder[activeStep];
      tiles.forEach((tile, index) => {
        tile.classList.toggle('is-active', index === activeTileIndex);
      });
    };

    const stopPulse = () => {
      window.clearInterval(pulseTimer);
      pulseTimer = 0;
    };

    const syncPulse = () => {
      stopPulse();
      setActiveIndustry(activeStep);

      if (!stageVisible || document.hidden || reducedMotion.matches) return;

      pulseTimer = window.setInterval(() => {
        setActiveIndustry(activeStep + 1);
      }, 1350);
    };

    video?.addEventListener('loadedmetadata', syncVideo);
    document.addEventListener('visibilitychange', () => {
      syncVideo();
      syncPulse();
    });
    reducedMotion.addEventListener?.('change', () => {
      syncVideo();
      syncPulse();
    });

    if ('IntersectionObserver' in window && stage) {
      const observer = new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        syncVideo();
        syncPulse();
      }, { threshold: [0, 0.35] });
      observer.observe(stage);
    } else {
      stageVisible = true;
      syncVideo();
      syncPulse();
    }

    if (stage) stage.dataset.videoState = 'loading';
    syncVideo();
    setActiveIndustry(activeStep);
  }

  function initCarousel() {
    const root = $('[data-carousel]');
    if (!root) return;

    const viewport = $(".carousel__viewport", root);
    const track = $('[data-carousel-track]', root);
    const current = $('[data-carousel-current]', root);
    const total = $('[data-carousel-total]', root);
    const progress = $('[data-carousel-progress]', root);
    const previous = $('[data-carousel-prev]', root);
    const next = $('[data-carousel-next]', root);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const autoplayDelay = 5000;
    let activeIndex = 0;
    let scrollFrame = 0;
    let scrollIdleTimer = 0;
    let autoplayTimer = 0;
    let carouselVisible = false;
    let pointerInside = false;
    let pointerActive = false;
    let focusInside = false;

    DATA.applications.forEach((application, index) => {
      const card = document.createElement("article");
      card.className = "application-card";
      card.setAttribute("role", "group");
      card.setAttribute("aria-roledescription", "diapositiva");
      card.setAttribute(
        "aria-label",
        `${index + 1} de ${DATA.applications.length}: ${application.name}. ${application.text}`,
      );
      card.innerHTML = `
        <p class="application-card__number">APLICACIÓN / ${twoDigits(index + 1)}</p>
        <h3>${escapeHtml(application.name)}</h3>
      `;
      track.append(card);
    });

    const cards = $$(".application-card", track);
    if (total) total.textContent = twoDigits(cards.length);
    const updateMeta = () => {
      current.textContent = twoDigits(activeIndex + 1);
      progress.style.transform = `scaleX(${(activeIndex + 1) / cards.length})`;
      cards.forEach((card, index) => {
        card.classList.toggle('is-current', index === activeIndex);
      });
    };

    const autoplayState = () => {
      if (reducedMotion.matches) return 'reduced';
      if (document.hidden) return 'hidden';
      if (!carouselVisible) return 'offscreen';
      if (pointerInside || pointerActive || focusInside) return 'paused';
      return 'ready';
    };

    const clearAutoplay = () => {
      window.clearTimeout(autoplayTimer);
      autoplayTimer = 0;
    };

    const canAutoplay = () => autoplayState() === 'ready' && cards.length > 1;

    const scheduleAutoplay = () => {
      clearAutoplay();
      const state = autoplayState();
      root.dataset.autoplay = state;
      if (!canAutoplay()) return;

      root.dataset.autoplay = 'scheduled';
      autoplayTimer = window.setTimeout(() => {
        if (!canAutoplay()) {
          scheduleAutoplay();
          return;
        }
        const nextIndex = activeIndex === cards.length - 1 ? 0 : activeIndex + 1;
        goTo(nextIndex);
      }, autoplayDelay);
    };

    const goTo = (index) => {
      activeIndex = Math.max(0, Math.min(cards.length - 1, index));
      viewport.scrollTo({
        left: cards[activeIndex].offsetLeft,
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      });
      updateMeta();
      scheduleAutoplay();
    };

    previous.addEventListener("click", () => goTo(activeIndex - 1));
    next.addEventListener("click", () => goTo(activeIndex + 1));
    viewport.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(activeIndex - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
    });
    viewport.addEventListener(
      "scroll",
      () => {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = requestAnimationFrame(() => {
          const closest = cards.reduce(
            (result, card, index) => {
              const distance = Math.abs(card.offsetLeft - viewport.scrollLeft);
              return distance < result.distance ? { index, distance } : result;
            },
            { index: 0, distance: Number.POSITIVE_INFINITY },
          );
          if (closest.index !== activeIndex) {
            activeIndex = closest.index;
            updateMeta();
          }
          window.clearTimeout(scrollIdleTimer);
          scrollIdleTimer = window.setTimeout(scheduleAutoplay, 180);
        });
      },
      { passive: true },
    );

    if (canHover) {
      root.addEventListener('pointerenter', () => {
        pointerInside = true;
        scheduleAutoplay();
      });
      root.addEventListener('pointerleave', () => {
        pointerInside = false;
        scheduleAutoplay();
      });
    }

    root.addEventListener('pointerdown', () => {
      pointerActive = true;
      scheduleAutoplay();
    }, { passive: true });

    ['pointerup', 'pointercancel'].forEach((eventName) => {
      root.addEventListener(eventName, () => {
        pointerActive = false;
        scheduleAutoplay();
      }, { passive: true });
    });

    root.addEventListener('focusin', () => {
      focusInside = true;
      scheduleAutoplay();
    });

    root.addEventListener('focusout', () => {
      window.setTimeout(() => {
        focusInside = root.contains(document.activeElement);
        scheduleAutoplay();
      }, 0);
    });

    document.addEventListener('visibilitychange', scheduleAutoplay);
    reducedMotion.addEventListener?.('change', scheduleAutoplay);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        carouselVisible = entry.isIntersecting && entry.intersectionRatio >= 0.45;
        scheduleAutoplay();
      }, { threshold: [0, 0.45, 0.75] });
      observer.observe(root);
    } else {
      carouselVisible = true;
    }

    updateMeta();
    scheduleAutoplay();
  }

  function initMap() {
    const shell = $('[data-map-shell]');
    if (!shell) return;

    const grid = $('[data-map-grid]', shell);
    const detail = $('[data-map-detail]', shell);
    const toggles = $$('[data-map-view]', shell);
    let view = "capabilities";
    let selected = { row: "generation", moment: "acquisition" };

    const productById = new Map(DATA.products.map((product) => [product.id, product]));
    const serviceById = new Map(DATA.services.map((service) => [service.id, service]));

    const getRows = () => (view === "capabilities" ? DATA.capabilities : DATA.products);
    const getRelation = (row, momentId) => row.relations[momentId];
    const entityName = (id) => {
      if (id.startsWith("service:")) return serviceById.get(id.split(":")[1])?.name || id;
      return productById.get(id)?.name || id;
    };

    const renderDetail = () => {
      const row = getRows().find((item) => item.id === selected.row);
      const moment = DATA.moments.find((item) => item.id === selected.moment);
      const relation = getRelation(row, selected.moment);

      if (view === "capabilities") {
        detail.innerHTML = `
          <p class="map-detail__coords">${escapeHtml(row.name)} × ${escapeHtml(moment.kicker)}</p>
          <h3>${escapeHtml(relation.opportunity)}</h3>
          <p class="map-detail__description">${escapeHtml(row.description)}</p>
          <p class="map-detail__label">Máquinas o servicios pertinentes</p>
          <ul class="entity-list">
            ${relation.entities.map((id) => `<li>${escapeHtml(entityName(id))}</li>`).join("")}
          </ul>
          <p class="map-detail__config">Configuración e integración según el proceso real.</p>
        `;
      } else {
        detail.innerHTML = `
          <p class="map-detail__coords">${escapeHtml(row.name)} × ${escapeHtml(moment.kicker)}</p>
          <h3>${escapeHtml(relation)}</h3>
          <p class="map-detail__description">${escapeHtml(row.description)}</p>
          <p class="map-detail__label">Máquina relacionada</p>
          <ul class="entity-list"><li>${escapeHtml(row.name)}</li></ul>
          <p class="map-detail__config">La relación muestra una aplicación posible; no una función incluida automáticamente.</p>
        `;
      }
    };

    const applySelection = () => {
      $$('[data-map-row]', grid).forEach((element) => {
        element.classList.toggle("is-active", element.dataset.mapRow === selected.row);
      });
      $$('[data-map-moment]', grid).forEach((element) => {
        element.classList.toggle("is-active", element.dataset.mapMoment === selected.moment);
      });
      $$('[data-map-cell]', grid).forEach((cell) => {
        const sameRow = cell.dataset.mapRow === selected.row;
        const sameMoment = cell.dataset.mapMoment === selected.moment;
        cell.classList.toggle("is-row", sameRow);
        cell.classList.toggle("is-col", sameMoment);
        cell.classList.toggle("is-selected", sameRow && sameMoment);
        if (cell.matches("button")) cell.setAttribute("aria-pressed", String(sameRow && sameMoment));
      });
      renderDetail();
    };

    const selectCell = (rowId, momentId) => {
      selected = { row: rowId, moment: momentId };
      applySelection();
    };

    const render = () => {
      const rows = getRows();
      grid.replaceChildren();

      const corner = document.createElement("div");
      corner.className = "map-corner";
      corner.textContent = view === "capabilities" ? "Capacidad / momento" : "Máquina / momento";
      grid.append(corner);

      DATA.moments.forEach((moment) => {
        const heading = document.createElement("div");
        heading.className = "map-column";
        heading.dataset.mapMoment = moment.id;
        heading.innerHTML = `<span>${escapeHtml(moment.kicker)}</span><strong>${escapeHtml(moment.label)}</strong>`;
        grid.append(heading);
      });

      rows.forEach((row) => {
        const rowLabel = document.createElement("div");
        rowLabel.className = "map-row-label";
        rowLabel.dataset.mapRow = row.id;
        rowLabel.textContent = row.name;
        grid.append(rowLabel);

        DATA.moments.forEach((moment) => {
          const relation = getRelation(row, moment.id);
          const cell = document.createElement(relation ? "button" : "div");
          cell.className = `map-cell${relation ? "" : " is-empty"}`;
          cell.dataset.mapCell = "";
          cell.dataset.mapRow = row.id;
          cell.dataset.mapMoment = moment.id;
          if (relation) {
            cell.type = "button";
            cell.setAttribute("aria-pressed", "false");
            cell.setAttribute("aria-label", `${row.name} en ${moment.label}`);
            cell.addEventListener("click", () => selectCell(row.id, moment.id));
          } else {
            cell.setAttribute("aria-hidden", "true");
          }
          cell.innerHTML = '<span class="map-cell__node" aria-hidden="true"></span>';
          grid.append(cell);
        });
      });

      applySelection();
    };

    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        view = toggle.dataset.mapView;
        toggles.forEach((button) =>
          button.setAttribute("aria-pressed", String(button === toggle)),
        );
        selected =
          view === "capabilities"
            ? { row: "generation", moment: "acquisition" }
            : { row: "core", moment: "acquisition" };
        render();
      });
    });

    render();
  }

  function initMachines() {
    const catalog = $('[data-machine-catalog]');
    if (!catalog) return;

    const list = $('[data-machine-list]', catalog);
    const panel = $('[data-machine-panel]', catalog);
    const chapter = catalog.closest('.chapter');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const videoByProductId = new Map(
      (DATA.productVideos || []).map((video) => [video.productId, video]),
    );
    const familyById = new Map(
      (DATA.productFamilies || []).map((family) => [family.id, family]),
    );
    const routeItems = $$('.machine-catalog__route [data-moment]', catalog);
    let activeIndex = 0;
    let catalogVisible = false;
    const desktopMachineLayout = window.matchMedia('(min-width: 821px)');

    const syncPanelLayout = () => {
      const media = $('.machine-panel__media', panel);
      const video = $('video[data-machine-product-video]', panel);
      if (!media || !desktopMachineLayout.matches) {
        panel.style.removeProperty('--product-media-width');
        panel.dataset.layoutState = 'stacked';
        return;
      }

      const panelWidth = panel.clientWidth;
      const panelHeight = panel.clientHeight;
      if (!panelWidth || !panelHeight) return;

      const videoAspect = video?.videoWidth && video?.videoHeight
        ? video.videoWidth / video.videoHeight
        : 16 / 9;
      const minimumCopyWidth = Math.min(300, panelWidth);
      const mediaWidth = Math.max(
        0,
        Math.min(panelHeight * videoAspect, panelWidth - minimumCopyWidth),
      );

      panel.style.setProperty('--product-media-width', `${mediaWidth.toFixed(2)}px`);
      panel.dataset.layoutState = 'synced';
    };

    if ('ResizeObserver' in window) {
      const panelResizeObserver = new ResizeObserver(syncPanelLayout);
      panelResizeObserver.observe(panel);
    } else {
      window.addEventListener('resize', syncPanelLayout, { passive: true });
    }
    desktopMachineLayout.addEventListener?.('change', syncPanelLayout);

    const syncPanelVideo = () => {
      const video = $('video[data-machine-product-video]', panel);
      if (!video) return;

      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      video.controls = reducedMotion.matches;

      if (reducedMotion.matches) {
        if (video.readyState >= 1) video.currentTime = 0;
        video.pause();
        panel.dataset.videoState = 'reduced';
        return;
      }

      if (!catalogVisible || document.hidden) {
        video.pause();
        panel.dataset.videoState = 'paused';
        return;
      }

      const play = video.play();
      if (play && typeof play.catch === 'function') {
        play.then(() => {
          panel.dataset.videoState = 'playing';
        }).catch(() => {
          panel.dataset.videoState = 'paused';
        });
      }
    };

    DATA.products.forEach((product, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "machine-tab";
      button.id = `machine-tab-${product.id}`;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(index === 0));
      button.setAttribute("aria-controls", "machine-panel");
      button.setAttribute(
        "aria-label",
        `${product.name}: ${product.tagline || product.description}`,
      );
      button.dataset.moment = product.primaryMoment;
      button.title = `${product.name} · ${product.tagline || product.description}`;
      button.tabIndex = index === 0 ? 0 : -1;
      button.innerHTML = `
        <span>${twoDigits(index + 1)}</span>
        <span class="machine-tab__copy">
          <strong>${escapeHtml(product.name)}</strong>
          <small>${escapeHtml(product.tagline || product.description)}</small>
        </span>
        <i aria-hidden="true"></i>
      `;
      button.addEventListener("click", () => activate(index));
      list.append(button);
    });

    const buttons = $$('.machine-tab', list);
    panel.id = "machine-panel";
    panel.setAttribute("role", "tabpanel");

    const activate = (index, moveFocus = false) => {
      activeIndex = (index + DATA.products.length) % DATA.products.length;
      const product = DATA.products[activeIndex];
      const family = familyById.get(product.primaryMoment) || {
        number: twoDigits(activeIndex + 1),
        name: product.primaryMoment,
        description: "",
      };

      buttons.forEach((button, buttonIndex) => {
        const isActive = buttonIndex === activeIndex;
        button.setAttribute("aria-selected", String(isActive));
        button.tabIndex = isActive ? 0 : -1;
      });

      routeItems.forEach((item) => {
        const isActive = item.dataset.moment === product.primaryMoment;
        item.classList.toggle('is-active', isActive);
        if (isActive) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });

      const videoMeta = videoByProductId.get(product.id);
      const videoLabel = videoMeta?.label || product.name;
      const demoLink = product.demoUrl
        ? `<a
            class="machine-panel__demo machine-panel__demo--orb"
            href="${escapeHtml(product.demoUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir ${escapeHtml(product.demoName || product.name)} en una nueva pestaña"
          >
            <span class="machine-panel__orb" aria-hidden="true"><i></i></span>
            <span class="machine-panel__demo-copy">
              <small>${escapeHtml(product.demoLabel || "Demo interactivo")}</small>
              <strong>${escapeHtml(product.demoName || product.name)}</strong>
            </span>
            <span class="machine-panel__demo-arrow" aria-hidden="true">↗</span>
          </a>`
        : "";
      const previousVideo = $('video[data-machine-product-video]', panel);
      previousVideo?.pause();

      panel.setAttribute("aria-labelledby", `machine-tab-${product.id}`);
      panel.dataset.moment = product.primaryMoment;
      panel.dataset.product = product.id;
      panel.dataset.productStage = "true";
      panel.dataset.hasVideo = String(Boolean(videoMeta?.src));
      const media = videoMeta?.src
        ? `<video
            data-machine-product-video
            muted
            loop
            playsinline
            preload="none"
            aria-hidden="true"
            tabindex="-1"
          >
            <source src="${escapeHtml(videoMeta.src)}" type="video/mp4" />
          </video>`
        : `<div class="machine-panel__media-placeholder" aria-hidden="true">
            <span>DEMO EN PREPARACIÓN / ${escapeHtml(videoLabel)}</span>
            <i></i><i></i><i></i>
          </div>`;

      panel.innerHTML = `
        <div class="machine-panel__media" aria-hidden="true">
          ${media}
          <div class="machine-panel__veil"></div>
        </div>
        <div class="machine-panel__copy">
          <p class="machine-panel__index"><span>${escapeHtml(family.number)} / ${escapeHtml(family.name)}</span>${videoMeta?.src ? '' : '<span>Video en preparación</span>'}</p>
          <h3>${escapeHtml(product.name)}</h3>
          <p class="machine-panel__role">${escapeHtml(product.tagline)}</p>
          <p>${escapeHtml(product.description)}</p>
          ${demoLink}
          <div class="machine-panel__family" aria-label="Propósito de ${escapeHtml(family.name)}">
            <span>${escapeHtml(family.name)}</span>
            <p>${escapeHtml(family.description)}</p>
          </div>
        </div>
      `;

      const activeVideo = $('video[data-machine-product-video]', panel);
      panel.dataset.videoState = activeVideo ? 'loading' : 'pending';
      activeVideo?.addEventListener('loadedmetadata', syncPanelLayout, { once: true });
      syncPanelLayout();
      requestAnimationFrame(syncPanelLayout);
      syncPanelVideo();
      buttons[activeIndex].scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      if (moveFocus) buttons[activeIndex].focus();
    };

    list.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Home") activate(0, true);
      else if (event.key === "End") activate(DATA.products.length - 1, true);
      else if (["ArrowDown", "ArrowRight"].includes(event.key)) activate(activeIndex + 1, true);
      else activate(activeIndex - 1, true);
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        catalogVisible = entry.isIntersecting;
        syncPanelVideo();
      }, { threshold: 0.16 });
      observer.observe(chapter || catalog);
    } else {
      catalogVisible = true;
    }

    document.addEventListener('visibilitychange', syncPanelVideo);
    reducedMotion.addEventListener?.('change', syncPanelVideo);
    activate(0);
  }

  function initCaseExperience() {
    const chapter = $('.chapter--cases');
    const original = $('[data-case-original]', chapter || document);
    const achievements = $('[data-case-achievements]', chapter || document);
    const territories = $('[data-case-territories]', chapter || document);
    if (!chapter || !original || !achievements || !territories) return;

    const recoveryVersion = new URLSearchParams(window.location.search).get('cases');
    const requestedVersion = ['original', 'achievements', 'territories'].includes(recoveryVersion)
      ? recoveryVersion
      : DATA.caseExperience?.activeVersion;
    const activeVersion = ['original', 'achievements', 'territories'].includes(requestedVersion)
      ? requestedVersion
      : 'territories';
    const showAchievements = activeVersion === 'achievements';
    const showOriginal = activeVersion === 'original';
    const showTerritories = activeVersion === 'territories';

    original.hidden = !showOriginal;
    achievements.hidden = !showAchievements;
    territories.hidden = !showTerritories;
    original.setAttribute('aria-hidden', String(!showOriginal));
    achievements.setAttribute('aria-hidden', String(!showAchievements));
    territories.setAttribute('aria-hidden', String(!showTerritories));
    chapter.dataset.caseExperience = activeVersion;
  }

  function initValueTerritories() {
    const root = $('[data-case-territories]');
    const map = $('[data-value-territory-map]', root || document);
    const clientRail = $('[data-value-client-rail]', root || document);
    const territories = (DATA.caseValueTerritories || [])
      .filter((item) => item.visible)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!root || !map || !territories.length) return;

    const publicMetrics = (item) => (item.metrics || [])
      .filter((metric) => metric.validationStatus === 'verified');
    const uniqueBrands = [];
    const seenBrandSources = new Set();
    territories.flatMap((item) => item.brands || []).forEach((brand) => {
      if (!brand?.src || seenBrandSources.has(brand.src)) return;
      seenBrandSources.add(brand.src);
      uniqueBrands.push(brand);
    });
    const brandMarkup = (brands) => brands.map((brand) => `
      <li title="${escapeHtml(brand.name)}">
        <img
          src="${escapeHtml(brand.src)}"
          alt="${escapeHtml(brand.name)}"
          class="${escapeHtml(brand.className || '')}"
          loading="eager"
          decoding="async"
        >
      </li>
    `).join('');

    if (clientRail) {
      clientRail.innerHTML = brandMarkup(uniqueBrands);
      clientRail.setAttribute('aria-label', `Clientes de Wizard: ${uniqueBrands.map((brand) => brand.name).join(', ')}`);
    }

    map.innerHTML = territories.map((item, index) => {
      const metrics = publicMetrics(item);
      const familyLabel = item.category === 'growth' ? 'CRECIMIENTO' : 'CAPACIDAD';
      return `
        <article
          class="value-territory value-territory--${escapeHtml(item.id)}"
          data-value-territory="${escapeHtml(item.id)}"
          data-value-family="${escapeHtml(item.category)}"
          style="--territory-color: ${escapeHtml(item.color)}; --territory-delay: ${index * 70}ms"
          aria-labelledby="value-territory-title-${escapeHtml(item.id)}"
        >
          <header class="value-territory__head">
            <span>${twoDigits(index + 1)}</span>
            <i></i>
            <strong>${familyLabel}</strong>
          </header>
          <div class="value-territory__promise">
            <h3 id="value-territory-title-${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </div>
          <ul class="value-territory__highlights" aria-label="Impacto que Wizard habilita">
            ${(item.highlights || []).slice(0, 4).map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join('')}
          </ul>
          ${metrics.length ? `
            <ul class="value-territory__metrics" aria-label="Resultados verificados">
              ${metrics.map((metric) => `<li><strong>${escapeHtml(metric.value)}</strong><span>${escapeHtml(metric.label)}</span></li>`).join('')}
            </ul>
          ` : ''}
        </article>
      `;
    }).join('');

    const activate = () => root.classList.add('is-ready');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        activate();
        observer.disconnect();
      }, { threshold: 0.28 });
      observer.observe(root);
    } else {
      activate();
    }
  }

  function initCaseAchievements() {
    const chapter = $('.chapter--cases');
    const territoryHub = chapter?.dataset.caseExperience === 'territories';
    const root = territoryHub
      ? $('[data-case-territories]', chapter || document)
      : $('[data-case-achievements]', chapter || document);
    const filtersRoot = territoryHub
      ? $('[data-territory-filters]', root || document)
      : $('[data-achievement-filters]', root || document);
    const grid = territoryHub
      ? $('[data-territory-achievement-grid]', root || document)
      : $('[data-achievement-grid]', root || document);
    const territoryMap = territoryHub ? $('[data-value-territory-map]', root || document) : null;
    const count = territoryHub
      ? $('[data-territory-achievement-count]', root || document)
      : $('[data-achievement-count]', root || document);
    const modeLabel = territoryHub
      ? $('[data-territory-mode-label]', root || document)
      : $('[data-achievement-mode-label]', root || document);
    const filters = DATA.caseAchievementFilters || [];
    const allowedStates = new Set(DATA.caseExperience?.publicValidationStates || ['verified']);
    const achievements = (DATA.caseAchievements || [])
      .filter((item) => item.visible && allowedStates.has(item.validationState))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const recapItems = (DATA.caseAchievementRecap || [])
      .filter((item) => Array.isArray(item.kpis) && item.kpis.length)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    if (!root || !filtersRoot || !grid || !filters.length || !achievements.length || !recapItems.length) return;

    const accents = {
      acquisition: '#39ff14',
      conversion: '#38c6f4',
      operation: '#7aa7ff',
      retention: '#8c78ff',
      creativity: '#ff62d4',
    };
    const casesById = new Map((DATA.cases || []).map((item) => [item.id, item]));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let chapterVisible = true;
    let activeFilter = 'all';

    const logoMarkup = (item) => {
      const logos = item.logos?.length
        ? item.logos
        : item.logo
          ? [{ src: item.logo, label: item.client, className: item.logoClass || '' }]
          : [];
      if (!logos.length) return `<span class="achievement-card__monogram">${escapeHtml(item.client.slice(0, 2).toUpperCase())}</span>`;
      return `<span class="achievement-card__logos${logos.length > 1 ? ' is-multiple' : ''}${item.kpis ? ' is-recap' : ''}">
        ${logos.map((logo) => `<img src="${escapeHtml(logo.src)}" alt="" class="${escapeHtml(logo.className || '')}" loading="eager" decoding="async">`).join('')}
      </span>`;
    };

    const recapKpisMarkup = (item) => `
      <ul class="achievement-card__kpis" aria-label="Indicadores de impacto reportados para ${escapeHtml(item.mainValue)}">
        ${item.kpis.map((kpi) => `
          <li>
            <strong>${escapeHtml(kpi.value)}</strong>
            <span>${escapeHtml(kpi.label)}</span>
            ${kpi.detail ? `<small>${escapeHtml(kpi.detail)}</small>` : ''}
          </li>
        `).join('')}
      </ul>
    `;

    const proofMarkup = (item) => {
      const point = (item.proofPoints || [])[0];
      if (!point?.value || !point?.label) return '';
      return `
        <div
          class="achievement-card__proof"
          role="note"
          aria-label="Dato verificable: ${escapeHtml(`${point.value} ${point.label}`)}"
        >
          <strong>${escapeHtml(point.value)}</strong>
          <span>${escapeHtml(point.label)}</span>
        </div>
      `;
    };

    const resolveCase = (item) => {
      const reference = item.evidenceReference || '';
      if (!reference.startsWith('cases:')) return null;
      return casesById.get(reference.slice('cases:'.length)) || null;
    };

    const mediaMarkup = (item) => {
      const caseRecord = resolveCase(item);
      const media = item.media || caseRecord?.media;
      const evidenceReference = item.evidenceReference || '';
      if (media?.type === 'image' && media.src) {
        return `
          <figure
            class="achievement-card__media is-ready"
            data-achievement-media-frame
            data-media-state="ready"
            data-evidence-reference="${escapeHtml(evidenceReference)}"
            style="--achievement-media-position: ${escapeHtml(media.objectPosition || '50% 50%')}; --achievement-media-fit: ${escapeHtml(media.fit || 'cover')}"
          >
            <img src="${escapeHtml(media.src)}" alt="${escapeHtml(media.alt || `Evidencia visual de ${item.client}`)}" loading="eager" decoding="async">
            <figcaption><span>EVIDENCIA VISUAL</span><strong>${escapeHtml(item.client)}</strong></figcaption>
          </figure>
        `;
      }
      if (media?.type === 'video' && media.src) {
        return `
          <figure
            class="achievement-card__media is-ready"
            data-achievement-media-frame
            data-media-state="ready"
            data-evidence-reference="${escapeHtml(evidenceReference)}"
            style="--achievement-media-position: ${escapeHtml(media.objectPosition || '50% 50%')}; --achievement-media-fit: ${escapeHtml(media.fit || 'cover')}"
          >
            <video
              src="${escapeHtml(media.src)}"
              ${media.poster ? `poster="${escapeHtml(media.poster)}"` : ''}
              muted
              loop
              playsinline
              preload="none"
              data-achievement-media
              aria-label="${escapeHtml(media.alt || `Evidencia audiovisual de ${item.client}`)}"
            ></video>
            <figcaption><span>RECORRIDO / VIDEO</span><strong>${escapeHtml(item.client)}</strong></figcaption>
          </figure>
        `;
      }
      return `
        <figure
          class="achievement-card__media is-pending"
          data-achievement-media-frame
          data-media-state="pending"
          data-evidence-reference="${escapeHtml(evidenceReference)}"
          aria-label="Evidencia visual de ${escapeHtml(item.client)} pendiente de material aprobado"
        >
          <div class="achievement-card__media-placeholder">
            ${logoMarkup(item)}
            <span>VISOR 16:9 PREPARADO</span>
            <strong>[PENDIENTE] FOTO O VIDEO</strong>
          </div>
          <figcaption><span>EVIDENCIA VISUAL</span><strong>${escapeHtml(item.client)}</strong></figcaption>
        </figure>
      `;
    };

    const syncAchievementMedia = () => {
      $$('[data-achievement-media]', grid).forEach((video) => {
        const shouldPlay = chapterVisible && !document.hidden && !reducedMotion.matches;
        video.controls = reducedMotion.matches;
        if (shouldPlay) {
          video.play().catch(() => {
            video.controls = true;
          });
        } else {
          video.pause();
          if (reducedMotion.matches) video.currentTime = 0;
        }
      });
    };

    const renderCards = () => {
      if (territoryHub && activeFilter === 'all') {
        $$('[data-achievement-media]', grid).forEach((video) => video.pause());
        grid.classList.remove('is-ready');
        grid.innerHTML = '';
        grid.hidden = true;
        territoryMap.hidden = false;
        territoryMap.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        if (count) count.textContent = '05 TERRITORIOS · RECAP DE VALOR';
        if (modeLabel) modeLabel.textContent = 'FILTRA PARA VER CASOS Y VIDEOS';
        return;
      }

      const selected = activeFilter === 'all'
        ? recapItems
        : achievements.filter((item) => item.category === activeFilter);
      const isRecap = activeFilter === 'all';

      if (territoryHub) {
        territoryMap.hidden = true;
        grid.hidden = false;
      }
      grid.classList.remove('is-ready');
      grid.dataset.density = selected.length > 3 ? 'double' : 'single';
      grid.dataset.category = activeFilter;
      grid.dataset.view = isRecap ? 'recap' : 'detail';
      grid.innerHTML = selected.map((item, index) => {
        const accent = accents[item.category] || '#39ff14';
        if (!isRecap) {
          const caseRecord = resolveCase(item);
          const scope = (caseRecord?.scope || []).slice(0, 3);
          return `
            <article
              class="achievement-card achievement-card--detail"
              data-achievement-id="${escapeHtml(item.id)}"
              data-achievement-category="${escapeHtml(item.category)}"
              tabindex="0"
              aria-label="${escapeHtml(`${item.client}: ${item.mainValue}. ${item.expandedDescription}`)}"
              style="--achievement-accent: ${accent}; --achievement-delay: ${index * 42}ms"
            >
              <header class="achievement-card__head">
                <span>${twoDigits(index + 1)}</span>
                <strong>${escapeHtml(item.categoryLabel)}</strong>
              </header>
              ${mediaMarkup(item)}
              <div class="achievement-card__detail-copy">
                <div class="achievement-card__value">
                  <strong>${escapeHtml(item.mainValue)}</strong>
                  <span>${escapeHtml(item.unit)}</span>
                  ${proofMarkup(item)}
                </div>
                <div class="achievement-card__detail-narrative">
                  <p>${escapeHtml(item.expandedDescription)}</p>
                  ${scope.length ? `
                    <div class="achievement-card__scope">
                      <span>COMPONENTES DEL CASO /</span>
                      <ul aria-label="Componentes instalados para ${escapeHtml(item.client)}">
                        ${scope.map((entry) => `<li>${escapeHtml(entry)}</li>`).join('')}
                      </ul>
                    </div>
                  ` : ''}
                </div>
              </div>
              <footer class="achievement-card__detail-footer">
                <strong>${escapeHtml(item.client)}</strong>
              </footer>
            </article>
          `;
        }
        const recapTone = ['acquire', 'operate', 'retain'].includes(item.recapTone)
          ? item.recapTone
          : 'acquire';
        return `
          <article
            class="achievement-card achievement-card--recap achievement-card--recap-${recapTone}"
            data-achievement-id="${escapeHtml(item.id)}"
            data-achievement-category="${escapeHtml(item.category)}"
            data-recap-tone="${escapeHtml(recapTone)}"
            tabindex="0"
            aria-label="${escapeHtml(`${item.mainValue}. ${item.statusLabel}. ${item.kpis.map((kpi) => `${kpi.value} ${kpi.label}`).join('. ')}. Marcas: ${item.brandLabel}`)}"
            style="--achievement-accent: ${accent}; --achievement-delay: ${index * 42}ms"
          >
            <header class="achievement-card__head">
              <span>${twoDigits(index + 1)}</span>
              <strong>${escapeHtml(item.categoryLabel)}</strong>
            </header>
            <div class="achievement-card__recap-heading">
              <strong>${escapeHtml(item.mainValue)}</strong>
              <span>${escapeHtml(item.statusLabel)}</span>
            </div>
            ${recapKpisMarkup(item)}
            <footer class="achievement-card__recap-brands" aria-label="Marcas vinculadas: ${escapeHtml(item.brandLabel)}">
              <span>Marcas vinculadas</span>
              ${logoMarkup(item)}
            </footer>
          </article>
        `;
      }).join('');

      if (count) count.textContent = isRecap
        ? `${twoDigits(selected.length)} SOLUCIONES · RECAP DE VALOR`
        : `${twoDigits(selected.length)} EXPEDIENTES · ${filters.find((filter) => filter.id === activeFilter)?.label.toUpperCase() || ''}`;
      if (modeLabel) modeLabel.textContent = isRecap
        ? 'SOLUCIÓN → IMPACTO REPORTADO → MARCAS'
        : 'CONTEXTO → EVIDENCIA → CAPACIDAD INSTALADA';
      grid.scrollTo({ left: 0, behavior: 'auto' });
      requestAnimationFrame(() => {
        grid.classList.add('is-ready');
        syncAchievementMedia();
      });
    };

    const activateFilter = (filterId, moveFocus = false) => {
      activeFilter = filters.some((filter) => filter.id === filterId) ? filterId : 'all';
      const buttons = $$('[data-achievement-filter]', filtersRoot);
      buttons.forEach((button) => {
        const isActive = button.dataset.achievementFilter === activeFilter;
        button.setAttribute('aria-selected', String(isActive));
        button.tabIndex = isActive ? 0 : -1;
      });
      filtersRoot.dataset.activeFilter = activeFilter;
      root.dataset.activeCaseFilter = activeFilter;
      renderCards();
      if (moveFocus) buttons.find((button) => button.dataset.achievementFilter === activeFilter)?.focus();
    };

    filtersRoot.innerHTML = filters.map((filter, index) => `
      <button
        type="button"
        role="tab"
        class="achievement-filter"
        data-achievement-filter="${escapeHtml(filter.id)}"
        style="--filter-accent: ${escapeHtml(accents[filter.id] || '#39ff14')}"
        aria-selected="${index === 0}"
        tabindex="${index === 0 ? 0 : -1}"
      >
        <span>${twoDigits(index)}</span>
        <strong>${escapeHtml(filter.label)}</strong>
      </button>
    `).join('');

    const filterButtons = $$('[data-achievement-filter]', filtersRoot);
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => activateFilter(button.dataset.achievementFilter));
    });
    filtersRoot.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const currentIndex = Math.max(0, filterButtons.findIndex((button) => button.dataset.achievementFilter === activeFilter));
      const nextIndex = event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? filterButtons.length - 1
          : event.key === 'ArrowRight'
            ? (currentIndex + 1) % filterButtons.length
            : (currentIndex - 1 + filterButtons.length) % filterButtons.length;
      activateFilter(filterButtons[nextIndex].dataset.achievementFilter, true);
    });

    if ('IntersectionObserver' in window && chapter) {
      const observer = new IntersectionObserver(([entry]) => {
        chapterVisible = entry.isIntersecting && entry.intersectionRatio > 0.16;
        syncAchievementMedia();
      }, { threshold: [0, 0.16, 0.5] });
      observer.observe(chapter);
    }
    document.addEventListener('visibilitychange', syncAchievementMedia);
    reducedMotion.addEventListener?.('change', syncAchievementMedia);

    const requestedFilter = new URLSearchParams(window.location.search).get('caseFilter');
    activateFilter(filters.some((filter) => filter.id === requestedFilter) ? requestedFilter : 'all');
  }

  function initCases() {
    const showcase = $('[data-case-showcase]');
    const cases = DATA.cases || [];
    if (!showcase || !cases.length) return;

    const list = $('[data-case-list]', showcase);
    const panel = $('[data-case-panel]', showcase);
    const chapter = showcase.closest('.chapter--cases');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeIndex = Math.max(0, cases.findIndex((item) => item.id === 'within'));
    let showcaseVisible = true;
    let activeCaseVideo = null;

    function syncCaseVideo() {
      if (!activeCaseVideo) return;
      const shouldPlay = showcaseVisible && !document.hidden && !reducedMotion.matches;
      activeCaseVideo.controls = reducedMotion.matches;
      if (shouldPlay) {
        activeCaseVideo.play().catch(() => {
          activeCaseVideo.controls = true;
        });
      } else {
        activeCaseVideo.pause();
      }
    }

    function applyCaseTheme(element, item) {
      const theme = item.theme || {};
      const tokens = [
        ['--case-accent', theme.accent],
        ['--case-accent-alt', theme.accentAlt],
        ['--case-accent-ink', theme.ink],
      ];
      tokens.forEach(([property, value]) => {
        if (value && CSS.supports('color', value)) element.style.setProperty(property, value);
      });
    }

    cases.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'case-selector__item';
      button.id = `case-tab-${item.id}`;
      button.dataset.family = item.family;
      button.dataset.caseId = item.id;
      applyCaseTheme(button, item);
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'case-panel');
      button.setAttribute('aria-selected', String(index === activeIndex));
      button.tabIndex = index === activeIndex ? 0 : -1;
      button.innerHTML = `
        <span>${twoDigits(index + 1)}</span>
        <strong>${escapeHtml(item.client)}</strong>
        <small>${escapeHtml(item.familyLabel)}</small>
      `;
      button.addEventListener('click', () => activate(index));
      list.append(button);
    });

    const buttons = $$('.case-selector__item', list);
    panel.id = 'case-panel';
    panel.setAttribute('role', 'tabpanel');

    function activate(index, moveFocus = false) {
      activeIndex = (index + cases.length) % cases.length;
      const item = cases[activeIndex];

      activeCaseVideo?.pause();
      activeCaseVideo = null;

      buttons.forEach((button, buttonIndex) => {
        const isActive = buttonIndex === activeIndex;
        button.setAttribute('aria-selected', String(isActive));
        button.tabIndex = isActive ? 0 : -1;
      });

      panel.classList.add('is-switching');
      panel.dataset.family = item.family;
      panel.dataset.caseId = item.id;
      applyCaseTheme(panel, item);
      if (chapter) {
        chapter.dataset.activeCase = item.id;
        applyCaseTheme(chapter, item);
      }
      panel.setAttribute('aria-labelledby', `case-tab-${item.id}`);
      const moments = item.moments?.length
        ? item.moments
        : [{ id: item.family, label: item.familyLabel }];
      const enablement = item.enablement?.length
        ? item.enablement
        : item.scope;
      const logoItems = item.logos?.length
        ? item.logos
        : item.logo
          ? [{ src: item.logo, className: item.logoClass || '', label: item.client }]
          : [];
      const logoMarkup = logoItems.length
        ? `<div class="case-viewer__logos${logoItems.length > 1 ? ' is-multiple' : ''}">
            ${logoItems.map((logo) => `<span class="case-viewer__logo-tile" data-logo-label="${escapeHtml(logo.label || item.client)}">
              <img class="case-viewer__logo ${escapeHtml(logo.className || '')}" data-case-logo src="${escapeHtml(logo.src)}" alt="" loading="eager" decoding="async">
            </span>`).join('')}
          </div>`
        : `<span class="case-viewer__monogram">${escapeHtml(item.code)}</span>`;
      const media = item.media && ['image', 'video'].includes(item.media.type) && item.media.src
        ? item.media
        : null;
      const mediaKind = media?.type === 'video' ? 'VIDEO' : media?.type === 'image' ? 'IMAGEN' : 'IDENTIDAD';
      const mediaMarkup = media?.type === 'video'
        ? `<video class="case-viewer__media" data-case-media="video" src="${escapeHtml(media.src)}" ${media.poster ? `poster="${escapeHtml(media.poster)}"` : ''} muted loop playsinline preload="none" aria-label="${escapeHtml(media.alt || `Video del trabajo realizado para ${item.client}`)}"></video>`
        : media?.type === 'image'
          ? `<img class="case-viewer__media" data-case-media="image" src="${escapeHtml(media.src)}" alt="${escapeHtml(media.alt || `Trabajo realizado para ${item.client}`)}" loading="eager" decoding="async">`
          : `<div class="case-viewer__fallback" data-case-media-fallback>
              <span>VISOR PREPARADO</span>
              ${logoMarkup}
              <small>Imagen o video del trabajo</small>
            </div>`;
      panel.innerHTML = `
        <div class="case-panel__copy">
          <p class="case-panel__meta"><span>CASO / ${escapeHtml(item.code)}</span><strong>${escapeHtml(item.client)}</strong></p>
          <div class="case-panel__moments" aria-label="Momentos del negocio">
            ${moments.map((moment) => `<span data-moment="${escapeHtml(moment.id)}">${escapeHtml(moment.label)}</span>`).join('')}
          </div>
          <div class="case-panel__narrative">
            <section class="case-info-block case-info-block--challenge">
              <p class="case-panel__kicker" data-case-index-step="challenge">01 / El reto</p>
              <h3>${escapeHtml(item.challenge || item.headline)}</h3>
              <p class="case-panel__summary">${escapeHtml(item.summary)}</p>
            </section>
            <section class="case-info-block case-info-block--solution">
              <p class="case-panel__kicker" data-case-index-step="solution">02 / La solución Wizard</p>
              <h4>${escapeHtml(item.evidenceTitle || item.headline)}</h4>
              <p class="case-panel__modules-label">Lo que instalamos</p>
              <ol class="case-panel__modules">
                ${item.scope.map((scope, scopeIndex) => `<li><span>0${scopeIndex + 1}</span><strong>${escapeHtml(scope)}</strong></li>`).join('')}
              </ol>
            </section>
            <section class="case-info-block case-info-block--benefits">
              <header>
                <p class="case-panel__kicker" data-case-index-step="benefits">03 / Beneficios para el negocio</p>
                <small>Capacidad instalada · no resultado medido</small>
              </header>
              <ol class="case-panel__benefits">
                ${enablement.map((benefit, benefitIndex) => `<li><span>0${benefitIndex + 1}</span><strong>${escapeHtml(benefit)}</strong></li>`).join('')}
              </ol>
            </section>
          </div>
        </div>
        <figure class="case-viewer" data-case-viewer data-media-kind="${media?.type || 'fallback'}">
          <div class="case-viewer__head">
            <span>WORK_VIEWER / ${escapeHtml(item.code)}</span>
            <i></i>
            <small>${media ? 'TRABAJO APLICADO' : 'LISTO PARA MATERIAL'}</small>
          </div>
          <div class="case-viewer__screen">
            ${mediaMarkup}
          </div>
          <figcaption class="case-viewer__foot"><span>${mediaKind} / ${escapeHtml(item.client)}</span><strong>${twoDigits(activeIndex + 1)} / ${twoDigits(cases.length)}</strong></figcaption>
        </figure>
      `;

      const mediaElement = $('[data-case-media]', panel);
      if (mediaElement && media?.objectPosition) mediaElement.style.objectPosition = media.objectPosition;
      activeCaseVideo = mediaElement?.tagName === 'VIDEO' ? mediaElement : null;
      syncCaseVideo();

      requestAnimationFrame(() => panel.classList.remove('is-switching'));
      buttons[activeIndex].scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      if (moveFocus) buttons[activeIndex].focus();
    }

    list.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') activate(0, true);
      else if (event.key === 'End') activate(cases.length - 1, true);
      else if (['ArrowRight', 'ArrowDown'].includes(event.key)) activate(activeIndex + 1, true);
      else activate(activeIndex - 1, true);
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        showcaseVisible = entry.isIntersecting;
        syncCaseVideo();
      }, { threshold: 0.16 });
      observer.observe(chapter || showcase);
    }

    document.addEventListener('visibilitychange', syncCaseVideo);
    reducedMotion.addEventListener?.('change', syncCaseVideo);

    activate(activeIndex);
  }

  function initContact() {
    const link = $('[data-contact-link]');
    if (link) link.href = DATA.contactUrl;
  }

  function initDiscoveryBrief() {
    const brief = $('[data-discovery-brief]');
    if (!brief) return;

    const groups = $$('[data-brief-group]', brief);
    const clear = $('[data-brief-clear]', brief);
    const metadata = $$('[data-brief-meta]', brief);
    const openInputs = $$('[data-brief-open]', brief);
    const summary = $('.discovery-summary', brief);
    const copyButton = $('[data-brief-copy]', brief);
    const status = $('[data-brief-status]', brief);
    const dateInput = $('[data-brief-meta="date"]', brief);
    const emailInput = $('[data-brief-meta="email"]', brief);
    const fixedRecipient = $('[data-default-recipient]', brief);
    const defaultRecipient =
      fixedRecipient?.dataset.defaultRecipient?.trim() || "team@wizard-ai.mx";
    let summaryPulseFrame = 0;
    let summaryPulseTimer = 0;
    let copyFeedbackTimer = 0;

    const pulseSummary = () => {
      if (!summary) return;
      window.clearTimeout(summaryPulseTimer);
      window.cancelAnimationFrame(summaryPulseFrame);
      summary.classList.remove('is-updating');
      summaryPulseFrame = window.requestAnimationFrame(() => {
        summary.classList.add('is-updating');
        summaryPulseTimer = window.setTimeout(() => {
          summary.classList.remove('is-updating');
        }, 360);
      });
    };

    const setToday = () => {
      if (!dateInput || dateInput.value) return;
      const now = new Date();
      const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
      dateInput.value = localDate;
    };

    const selectedValues = (key) => {
      const group = groups.find((item) => item.dataset.briefGroup === key);
      if (!group) return [];
      return $$('[data-brief-option][aria-pressed="true"]', group).map(
        (button) => button.dataset.briefOption,
      );
    };

    const valueFor = (key) =>
      metadata.find((input) => input.dataset.briefMeta === key)?.value.trim() || "";

    const openValueFor = (key) =>
      openInputs.find((input) => input.dataset.briefOpen === key)?.value.trim() || "";

    const emailRecipients = () => {
      const candidates = valueFor("email")
        .replace(/[\r\n]/g, "")
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean);
      const seen = new Set();

      return [defaultRecipient, ...candidates].filter((email) => {
        const key = email.toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    const buildBriefText = () => {
      const recipients = emailRecipients();
      const brand = valueFor("brand") || "Nuevo prospecto";
      const contact = valueFor("contact") || "Sin registrar";
      const date = valueFor("date") || "Sin registrar";
      const line = (label, values) => `${label}: ${values.length ? values.join(" · ") : "Sin elegir"}`;

      return [
        "MINI BRIEF / WIZARD",
        "",
        `Marca / empresa: ${brand}`,
        `Contacto: ${contact}`,
        `Fecha: ${date}`,
        `Correos de seguimiento: ${recipients.length ? recipients.join(" · ") : "Sin registrar"}`,
        line("Momento(s)", selectedValues("stage")),
        `Otro momento o área: ${openValueFor("stage") || "Sin nota abierta"}`,
        line("Dolor(es)", selectedValues("pain")),
        `Otro painpoint: ${openValueFor("pain") || "Sin nota abierta"}`,
        line("Producto(s) de interés", selectedValues("product")),
        `Otra idea o producto: ${openValueFor("product") || "Sin nota abierta"}`,
        "",
        "Siguiente paso sugerido: preparar una propuesta v1 del proceso.",
      ].join("\n");
    };

    const hasBriefContent = () =>
      Boolean(
        valueFor("brand") ||
          valueFor("contact") ||
          valueFor("email") ||
          openInputs.some((input) => input.value.trim()) ||
          groups.some((group) =>
            group.querySelector('[data-brief-option][aria-pressed="true"]'),
          ),
      );

    const setCopyReadyState = () => {
      if (!copyButton) return;
      window.clearTimeout(copyFeedbackTimer);
      copyButton.dataset.copyState = "idle";
      const label = $("span", copyButton);
      if (label) label.textContent = "Copiar brief";
      const ready = hasBriefContent();
      copyButton.disabled = !ready;
      copyButton.setAttribute("aria-disabled", String(!ready));
      if (status) {
        status.textContent = ready
          ? "Brief listo. Cópialo y pégalo en WhatsApp cuando tú decidas."
          : "Todo permanece local. Completa el brief para copiarlo sin salir del deck.";
      }
    };

    const copyText = async (text) => {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) {
          // Continue with the legacy fallback when clipboard permission is unavailable.
        }
      }

      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.inset = "0 auto auto -9999px";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
      textarea.remove();
      return copied;
    };

    const updateSummary = () => {
      groups.forEach((group) => {
        const key = group.dataset.briefGroup;
        const output = $(`[data-brief-summary="${key}"]`, brief);
        if (!output) return;
        const values = $$('[data-brief-option][aria-pressed="true"]', group).map(
          (button) => button.dataset.briefOption,
        );
        output.textContent = values.length ? values.join(" · ") : "Sin elegir";
      });

      $$('[data-brief-summary-meta]', brief).forEach((output) => {
        const key = output.dataset.briefSummaryMeta;
        if (key === "email") {
          output.textContent = emailRecipients().join(" · ");
          return;
        }
        const value = valueFor(key);
        output.textContent = value || "Sin registrar";
      });

      $$('[data-brief-summary-open]', brief).forEach((output) => {
        output.textContent = openValueFor(output.dataset.briefSummaryOpen) || "Sin nota";
      });

      setCopyReadyState();
      pulseSummary();
    };

    groups.forEach((group) => {
      const single = group.dataset.selection === "single";
      $$('[data-brief-option]', group).forEach((button) => {
        button.addEventListener("click", () => {
          const nextState = button.getAttribute("aria-pressed") !== "true";
          if (single) {
            $$('[data-brief-option]', group).forEach((option) =>
              option.setAttribute("aria-pressed", "false"),
            );
          }
          button.setAttribute("aria-pressed", String(nextState));
          updateSummary();
        });
      });
    });

    metadata.forEach((input) => input.addEventListener("input", updateSummary));
    openInputs.forEach((input) => input.addEventListener("input", updateSummary));
    emailInput?.addEventListener("blur", () => {
      emailInput.value = emailRecipients()
        .filter((email) => email.toLowerCase() !== defaultRecipient.toLowerCase())
        .join(", ");
      updateSummary();
    });

    copyButton?.addEventListener("click", async () => {
      if (copyButton.disabled) return;
      const copied = await copyText(buildBriefText());
      const label = $("span", copyButton);
      if (!copied) {
        if (status) status.textContent = "No se pudo copiar. Revisa el permiso del portapapeles e inténtalo de nuevo.";
        return;
      }
      copyButton.dataset.copyState = "copied";
      if (label) label.textContent = "Brief copiado";
      if (status) status.textContent = "Listo: el brief está en tu portapapeles y el deck sigue abierto.";
      copyFeedbackTimer = window.setTimeout(() => {
        copyButton.dataset.copyState = "idle";
        if (label) label.textContent = "Copiar brief";
      }, 2600);
    });

    clear?.addEventListener("click", () => {
      brief.reset();
      $$('[data-brief-option]', brief).forEach((button) =>
        button.setAttribute("aria-pressed", "false"),
      );
      setToday();
      updateSummary();
    });

    setToday();
    updateSummary();
  }

  function initFounderBio() {
    const dialog = $('[data-founder-bio]');
    const openButton = $('[data-founder-bio-open]');
    const closeButton = $('[data-founder-bio-close]', dialog || document);
    if (!dialog || !openButton || typeof dialog.showModal !== 'function') return;

    let returnFocus = openButton;

    const closeDialog = () => {
      if (!dialog.open) return;
      dialog.close();
    };

    openButton.addEventListener('click', () => {
      returnFocus = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : openButton;
      dialog.showModal();
      closeButton?.focus();
    });

    closeButton?.addEventListener('click', closeDialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener('close', () => returnFocus?.focus?.());
  }

  function initSparklesText() {
    const fields = $$('[data-sparkles-text]');
    if (!fields.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const starPath = 'M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z';
    const lifecycles = [];

    const randomBetween = (minimum, maximum) => minimum + Math.random() * (maximum - minimum);

    const configureStar = (star, colors) => {
      const x = `${randomBetween(0, 100).toFixed(2)}%`;
      const y = `${randomBetween(0, 100).toFixed(2)}%`;
      const color = Math.random() > 0.5 ? colors.first : colors.second;
      const delay = `${randomBetween(0, 2).toFixed(2)}s`;
      const scale = randomBetween(0.3, 1.3).toFixed(2);

      star.style.setProperty('--sparkle-x', x);
      star.style.setProperty('--sparkle-y', y);
      star.style.setProperty('--sparkle-color', color);
      star.style.setProperty('--sparkle-delay', delay);
      star.style.setProperty('--sparkle-scale', scale);
      star.dataset.expiresAt = String(Date.now() + randomBetween(5000, 15000));
    };

    const createStar = (colors) => {
      const star = document.createElementNS(svgNamespace, 'svg');
      const path = document.createElementNS(svgNamespace, 'path');
      star.classList.add('wizard-sparkles-text__star');
      star.setAttribute('aria-hidden', 'true');
      star.setAttribute('focusable', 'false');
      star.setAttribute('viewBox', '0 0 21 21');
      path.setAttribute('d', starPath);
      path.setAttribute('fill', 'currentColor');
      star.append(path);
      configureStar(star, colors);
      return star;
    };

    const mountField = (field) => {
      const count = Math.min(24, Math.max(1, Number(field.dataset.sparklesCount) || 10));
      const colors = {
        first: field.dataset.sparklesFirst || '#9E7AFF',
        second: field.dataset.sparklesSecond || '#FE8BBB',
      };
      field.style.setProperty('--sparkles-first-color', colors.first);
      field.style.setProperty('--sparkles-second-color', colors.second);

      const clear = () => {
        lifecycles
          .filter((lifecycle) => lifecycle.field === field)
          .forEach((lifecycle) => window.clearInterval(lifecycle.timer));
        field.querySelectorAll('.wizard-sparkles-text__star').forEach((star) => star.remove());
      };

      const mount = () => {
        clear();
        if (reducedMotion.matches) {
          field.dataset.sparklesState = 'reduced';
          return;
        }

        const fragment = document.createDocumentFragment();
        for (let index = 0; index < count; index += 1) fragment.append(createStar(colors));
        field.prepend(fragment);
        field.dataset.sparklesState = 'ready';

        const chapter = field.closest('.chapter');
        const timer = window.setInterval(() => {
          if (document.hidden || !chapter?.classList.contains('is-current')) return;
          const now = Date.now();
          field.querySelectorAll('.wizard-sparkles-text__star').forEach((star) => {
            if (Number(star.dataset.expiresAt) <= now) configureStar(star, colors);
          });
        }, 100);
        lifecycles.push({ field, timer });
      };

      mount();
      reducedMotion.addEventListener?.('change', mount);
    };

    fields.forEach(mountField);
    window.addEventListener('pagehide', () => {
      lifecycles.forEach(({ timer }) => window.clearInterval(timer));
    }, { once: true });
  }

  initTubesHero();
  initCoverVideo();
  initCoverReel();
  initRevolutionVideo();
  initWizardVideo();
  initCapabilitiesVideo();
  initApplicationsVideo();
  initProcessVideo();
  initEpilogueVideo();
  initChapterNavigation();
  initIndustries();
  initCarousel();
  initMap();
  initMachines();
  initCaseExperience();
  initCases();
  initCaseAchievements();
  initValueTerritories();
  initContact();
  initDiscoveryBrief();
  initFounderBio();
  initSparklesText();
  initPresentationNavigation();
  initReveal();
})();
