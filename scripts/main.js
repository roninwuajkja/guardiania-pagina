{
  const nav = document.querySelector(".tour-nav");
  if (nav) {
    const tabs = Array.from(nav.querySelectorAll("button"));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    function selectScene(index) {
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute("aria-selected", String(i === index));
        panels[i].setAttribute("aria-hidden", String(i !== index));
      });
    }

    nav.setAttribute("role", "tablist");
    tabs.forEach((tab, i) => {
      tab.setAttribute("role", "tab");
      panels[i].setAttribute("role", "tabpanel");
      panels[i].setAttribute("aria-labelledby", tab.id);
      tab.addEventListener("click", () => selectScene(i));
      tab.addEventListener("keydown", event => {
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const index = (next + tabs.length) % tabs.length;
        selectScene(index);
        tabs[index].focus();
      });
    });
    function syncTourLink() {
      const index = tabs.findIndex(tab => location.hash === "#" + tab.id);
      if (index >= 0) selectScene(index);
    }
    document.querySelectorAll(".promo__cta").forEach(link => {
      link.addEventListener("click", () => {
        const index = tabs.findIndex(tab => link.hash === "#" + tab.id);
        if (index >= 0) selectScene(index);
      });
    });
    window.addEventListener("hashchange", syncTourLink);
    selectScene(0);
    syncTourLink();
    nav.hidden = false;
  }
}

(() => {
  "use strict";

  const doc = document.documentElement;
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const stepValue = (value, start, end) => clamp((value - start) / (end - start), 0, 1);
  const easeOut = (value) => 1 - Math.pow(1 - value, 3);
  const motionEnabled = () => doc.dataset.motion !== "reduce";
  if (reduceQuery.matches) doc.dataset.motion = "reduce";

  const store = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        /* Storage can be unavailable in private contexts. */
      }
    },
    sessionSet(key, value) {
      try {
        window.sessionStorage.setItem(key, value);
      } catch (error) {
        /* Storage can be unavailable in private contexts. */
      }
    }
  };

  /* Show the intro once per session. */
  const loader = document.querySelector(".loader");
  let loaderStarted = performance.now();

  function finishLoader() {
    if (!loader || !doc.classList.contains("is-loading")) {
      doc.classList.add("is-ready");
      doc.classList.remove("is-loading");
      if (loader) loader.remove();
      return;
    }

    doc.classList.add("is-ready");
    loader.classList.add("is-leaving");
    store.sessionSet("ia-guardian-loader", "1");
    window.setTimeout(() => {
      if (loader.parentNode) loader.remove();
      doc.classList.remove("is-loading");
    }, 480);
  }

  if (loader && doc.classList.contains("is-loading") && motionEnabled()) {
    const minimum = new Promise((resolve) => {
      const elapsed = performance.now() - loaderStarted;
      window.setTimeout(resolve, Math.max(0, 360 - elapsed));
    });

    const loaded = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
        return;
      }
      window.addEventListener("load", resolve, { once: true });
      window.setTimeout(resolve, Math.max(0, 950 - (performance.now() - loaderStarted)));
    });

    Promise.all([minimum, loaded]).then(finishLoader);
  } else {
    finishLoader();
  }

  /* Navigation: compact state, download pill, scroll cue. */
  const nav = document.querySelector(".nav");
  const hero = document.querySelector(".hero");
  const tickerHeight = parseFloat(getComputedStyle(doc).getPropertyValue("--ticker-h")) || 42;
  const menuDialog = document.querySelector("#site-menu");
  const menuOpen = document.querySelector("[data-menu-open]");
  const menuClose = document.querySelector("[data-menu-close]");
  const menuFirstLink = menuDialog ? menuDialog.querySelector(".menu__item a") : null;
  let lastFocus = null;
  let menuClosing = false;

  function setScrolledState(y) {
    const threshold = window.innerHeight * 0.4;
    if (nav) {
      nav.classList.toggle("is-compact", y > threshold);
      nav.classList.toggle("is-cta-visible", y > threshold);
    }
    doc.classList.toggle("is-scrolled", y > tickerHeight);
  }

  function syncScrollLock() {
    const width = Math.max(0, window.innerWidth - doc.clientWidth);
    doc.style.setProperty("--scrollbar-w", `${width}px`);
    doc.classList.add("is-locked");
  }

  function releaseScrollLock() {
    doc.classList.remove("is-locked");
    doc.style.removeProperty("--scrollbar-w");
  }

  function openMenu() {
    if (!menuDialog || menuDialog.open) return;
    lastFocus = document.activeElement;
    menuClosing = false;
    syncScrollLock();
    menuDialog.classList.remove("is-closing", "is-open");
    menuDialog.showModal();
    if (menuOpen) menuOpen.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => menuDialog.classList.add("is-open"));
    });
    if (menuFirstLink) {
      window.requestAnimationFrame(() => menuFirstLink.focus({ preventScroll: true }));
    }
  }

  function closeMenu(immediate) {
    if (!menuDialog || !menuDialog.open || menuClosing) return;
    menuClosing = true;

    const finish = () => {
      if (menuDialog.open) menuDialog.close();
      menuDialog.classList.remove("is-open", "is-closing");
      if (menuOpen) menuOpen.setAttribute("aria-expanded", "false");
      releaseScrollLock();
      menuClosing = false;
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus({ preventScroll: true });
      }
    };

    if (immediate || !motionEnabled()) {
      finish();
      return;
    }

    menuDialog.classList.remove("is-open");
    menuDialog.classList.add("is-closing");
    window.setTimeout(finish, 430);
  }

  if (menuOpen) menuOpen.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", () => closeMenu(false));

  if (menuDialog) {
    menuDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeMenu(false);
    });

    menuDialog.addEventListener("click", (event) => {
      if (event.target === menuDialog) {
        closeMenu(false);
        return;
      }
      if (event.target.closest("a, button")) return;
      if (event.target.closest(".menu__panel--nav") && !event.target.closest(".menu__nav, .menu__foot")) {
        closeMenu(false);
      }
    });

    menuDialog.querySelectorAll(".menu__item a").forEach((link) => {
      link.addEventListener("click", (event) => {
        const target = link.hash ? document.querySelector(link.hash) : null;
        if (!target) {
          closeMenu(true);
          return;
        }

        event.preventDefault();
        closeMenu(true);
        target.focus({ preventScroll: true });
        const scrollPadding = parseFloat(getComputedStyle(doc).scrollPaddingTop) || 0;
        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - scrollPadding);
        window.scrollTo({ top, behavior: motionEnabled() ? "smooth" : "auto" });
      });
    });
  }

  /* Motion switch. */
  const motionToggle = document.querySelector("[data-motion-toggle]");
  const motionState = document.querySelector("[data-motion-state]");

  function syncMotionControl() {
    if (!motionToggle) return;
    const systemReduced = reduceQuery.matches;
    if (systemReduced) doc.dataset.motion = "reduce";
    const enabled = !systemReduced && motionEnabled();
    motionToggle.disabled = systemReduced;
    motionToggle.setAttribute("aria-pressed", String(enabled));
    if (motionState) {
      motionState.textContent = systemReduced
        ? "Reducido por el sistema"
        : enabled
          ? "Activado"
          : "Reducido";
    }
  }

  function setMotion(reduce, persist) {
    if (reduceQuery.matches) reduce = true;
    doc.dataset.motion = reduce ? "reduce" : "auto";
    if (persist && !reduceQuery.matches) store.set("ia-guardian-motion", reduce ? "reduce" : "full");
    syncMotionControl();

    if (reduce) {
      document.querySelectorAll(".will-reveal").forEach((element) => element.classList.add("is-in"));
      doc.classList.add("is-ready");
      if (loader && loader.parentNode) loader.remove();
      doc.classList.remove("is-loading");
    }

    measure();
    requestUpdate();
  }

  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      if (reduceQuery.matches) return;
      setMotion(motionEnabled(), true);
    });
  }
  syncMotionControl();

  reduceQuery.addEventListener("change", () => {
    const saved = store.get("ia-guardian-motion");
    setMotion(reduceQuery.matches || saved === "reduce", false);
  });

  /* Reveal and counter observers. */
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  const counters = Array.from(document.querySelectorAll("[data-count]")).filter(
    (element) => !element.closest(".statement")
  );

  function animateCounter(element) {
    const target = Number(element.dataset.count || 0);
    if (!Number.isFinite(target) || target === 0) {
      element.textContent = "0";
      return;
    }

    const duration = 1200;
    const start = performance.now();
    const easeOutExpo = (value) => (value === 1 ? 1 : 1 - Math.pow(2, -10 * value));

    const tick = (now) => {
      const progress = clamp((now - start) / duration, 0, 1);
      element.textContent = String(Math.round(target * easeOutExpo(progress)));
      if (progress < 1) window.requestAnimationFrame(tick);
      else element.textContent = String(target);
    };

    window.requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && motionEnabled()) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px 0px 0px" }
    );

    revealItems.forEach((element) => {
      element.classList.add("will-reveal");
      revealObserver.observe(element);
    });

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    revealItems.forEach((element) => element.classList.add("is-in"));
    counters.forEach((counter) => {
      counter.textContent = counter.dataset.count || "0";
    });
  }

  /* Accordion. */
  const faqItems = Array.from(document.querySelectorAll(".faq__item"));

  function setFaqState(item, open) {
    const trigger = item.querySelector(".faq__trigger");
    const panel = item.querySelector(".faq__panel");
    if (!trigger || !panel) return;
    item.classList.toggle("is-open", open);
    trigger.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.removeAttribute("inert");
    } else {
      panel.setAttribute("inert", "");
    }
  }

  faqItems.forEach((item) => {
    setFaqState(item, false);
    const trigger = item.querySelector(".faq__trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const willOpen = trigger.getAttribute("aria-expanded") !== "true";
      faqItems.forEach((other) => setFaqState(other, false));
      if (willOpen) setFaqState(item, true);
    });
  });

  /* Acompañar: one card at a time, advanced by the page scroll. */
  const stackSection = document.querySelector(".scroll-landscape");
  const stackDeck = stackSection ? stackSection.querySelector(".scroll-landscape__deck") : null;
  const stackTrack = stackSection ? stackSection.querySelector(".scroll-landscape__stack") : null;
  const stackCards = stackTrack ? Array.from(stackTrack.children) : [];
  const stackImages = stackCards.map((card) => card.querySelector("img"));
  const stackQuery = window.matchMedia("(min-height: 740px)");
  const stackThrow = 0.72;
  const stackTilt = 10;
  const stackBehindTilt = 6;
  const stackEase = 0.55;
  const stackLeadRatio = 0.72;
  let stackActive = false;
  let stackMetrics = null;
  let stackTravel = 0;
  let stackLastP = -1;
  let stackPrimed = false;

  function primeStackImages() {
    if (stackPrimed) return;
    stackPrimed = true;
    stackImages.forEach((img) => {
      if (img) img.loading = "eager";
    });
  }

  function setStackActive(active) {
    if (!stackSection) return;
    stackActive = active;
    stackSection.classList.toggle("is-stacked", active);

    if (active) {
      stackCards.forEach((card, index) => {
        card.style.setProperty("--stack-z", String(stackCards.length - index));
      });
      return;
    }

    stackSection.style.removeProperty("--stack-travel");
    stackSection.style.removeProperty("--stack-lead");
    stackSection.style.removeProperty("--stack-p");
    stackCards.forEach((card) => {
      ["--stack-x", "--stack-y", "--stack-scale", "--stack-opacity", "--stack-body", "--stack-z"].forEach((name) => {
        card.style.removeProperty(name);
      });
    });
    stackImages.forEach((img) => {
      if (!img) return;
      img.style.removeProperty("--stack-ry");
      img.style.removeProperty("--stack-zi");
    });
  }

  function measureStack() {
    if (!stackSection || !stackDeck || !stackTrack || stackCards.length < 2) return;

    const active = motionEnabled() && stackQuery.matches;
    setStackActive(active);
    stackMetrics = null;
    stackLastP = -1;

    if (!active) return;

    const stage = stackSection.querySelector(".scroll-landscape__stage");
    const stageHeight = stage ? stage.getBoundingClientRect().height : window.innerHeight;
    const stackLead = Math.max(0, Math.round(stageHeight * stackLeadRatio));
    stackTravel = Math.max(1, Math.round((stackCards.length - 1) * stageHeight));
    stackSection.style.setProperty("--stack-lead", `${stackLead}px`);
    stackSection.style.setProperty("--stack-travel", `${stackTravel}px`);
    stackSection.style.setProperty("--stack-p", "0");

    stackMetrics = {
      top: stackSection.getBoundingClientRect().top + window.scrollY,
      nav: parseFloat(window.getComputedStyle(doc).getPropertyValue("--nav-h")) || 0,
      cardWidth: stackCards[0] ? stackCards[0].offsetWidth : 0,
      lead: stackLead
    };

    syncStack(window.scrollY);
  }

  function syncStack(y) {
    if (!stackActive || !stackMetrics) return;

    const raw = y - (stackMetrics.top - stackMetrics.nav);
    const progress = clamp((raw - (stackMetrics.lead || 0)) / stackTravel, 0, 1);
    if (progress === stackLastP) return;
    stackLastP = progress;
    stackSection.style.setProperty("--stack-p", progress.toFixed(4));

    const steps = stackCards.length - 1;
    const t = progress * steps;
    const eased = t - (stackEase * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);
    const viewport = window.innerWidth;
    const throwDistance = Math.max(viewport * stackThrow, (stackMetrics.cardWidth || 0) + 32);

    stackCards.forEach((card, index) => {
      const offset = index - eased;
      let x = 0;
      let stackY = 0;
      let scale = 1;
      let opacity = 1;
      let tilt = 0;
      let depth = 0;

      if (offset >= 0) {
        const behind = Math.min(offset, 3);
        stackY = behind * 24;
        scale = 1 - behind * 0.025;
        opacity = 1 - stepValue(behind, 1, 3) * 0.48;
        tilt = -Math.min(behind, 1) * stackBehindTilt;
        depth = -Math.min(behind, 1) * 18;
      } else {
        const exit = Math.min(-offset, 1);
        x = (1 - Math.pow(1 - exit, 2)) * throwDistance;
        scale = 1 - exit * 0.03;
        opacity = 1 - stepValue(exit, 0.4, 0.95);
        tilt = exit * stackTilt;
        depth = -exit * 30;
      }

      card.style.setProperty("--stack-x", `${x.toFixed(1)}px`);
      card.style.setProperty("--stack-y", `${stackY.toFixed(1)}px`);
      card.style.setProperty("--stack-scale", scale.toFixed(3));
      const bodyOpacity = offset >= 0 ? 1 - stepValue(offset, 0.5, 1) : 1;
      card.style.setProperty("--stack-opacity", opacity.toFixed(3));
      card.style.setProperty("--stack-body", bodyOpacity.toFixed(3));

      const img = stackImages[index];
      if (!img) return;
      img.style.setProperty("--stack-ry", `${tilt.toFixed(2)}deg`);
      img.style.setProperty("--stack-zi", `${depth.toFixed(1)}px`);
    });
  }

  /* Scene progress, counters and promo parallax. */
  const scenes = Array.from(document.querySelectorAll("[data-scene]"));
  const statement = document.querySelector(".statement");
  const statementCounter38 = statement ? statement.querySelector('[data-count="38"]') : null;
  const statementCounter1 = statement ? statement.querySelector('[data-count="1"]') : null;
  const promos = Array.from(document.querySelectorAll(".promo"));
  const navLinks = Array.from(document.querySelectorAll("[data-navlink]"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  let sceneMetrics = [];
  let promoMetrics = [];
  let sectionMetrics = [];
  let activeNav = "";
  let frameRequest = 0;
  let resizeTimer = 0;
  let statementScrub = false;

  function syncStatement(progress) {
    if (!statement) return;
    const scrub = window.innerWidth >= 1024 && motionEnabled();

    if (!scrub) {
      if (!statementScrub) return;
      statementScrub = false;
      [
        "--sp-line-1",
        "--sp-line-2",
        "--sp-line-3",
        "--sp-rule",
        "--sp-lead",
        "--sp-figures",
        "--sp-orbit"
      ].forEach((name) => statement.style.removeProperty(name));
      if (statementCounter38) {
        statementCounter38.textContent = statementCounter38.dataset.count || "38";
      }
      if (statementCounter1) {
        statementCounter1.textContent = statementCounter1.dataset.count || "1";
      }
      return;
    }

    statementScrub = true;
    const p = clamp(progress, 0, 1);
    const set = (name, value) => statement.style.setProperty(name, value.toFixed(3));

    set("--sp-line-1", easeOut(stepValue(p, 0.04, 0.16)));
    set("--sp-line-2", easeOut(stepValue(p, 0.1, 0.22)));
    set("--sp-line-3", easeOut(stepValue(p, 0.16, 0.28)));
    set("--sp-rule", stepValue(p, 0.24, 0.36));
    set("--sp-lead", easeOut(stepValue(p, 0.34, 0.46)));
    set("--sp-figures", easeOut(stepValue(p, 0.46, 0.64)));
    set("--sp-orbit", stepValue(p, 0.6, 0.98));

    if (statementCounter38) {
      const value = String(Math.round(38 * stepValue(p, 0.46, 0.68)));
      if (statementCounter38.textContent !== value) statementCounter38.textContent = value;
    }
    if (statementCounter1) {
      const value = String(Math.round(stepValue(p, 0.52, 0.72)));
      if (statementCounter1.textContent !== value) statementCounter1.textContent = value;
    }
  }

  function measure() {
    measureStack();
    const y = window.scrollY;
    sceneMetrics = scenes.map((scene) => {
      const rect = scene.getBoundingClientRect();
      return { el: scene, top: rect.top + y, height: rect.height };
    });
    promoMetrics = promos.map((promo) => {
      const rect = promo.getBoundingClientRect();
      return { el: promo, top: rect.top + y, height: rect.height };
    });
    sectionMetrics = sections.map((section) => {
      const rect = section.getBoundingClientRect();
      return { id: section.id, top: rect.top + y };
    });
  }

  function updateActiveNav(y) {
    if (!sectionMetrics.length || !navLinks.length) return;
    const marker = y + window.innerHeight * 0.42;
    let current = sectionMetrics[0].id;
    sectionMetrics.forEach((section) => {
      if (section.top <= marker) current = section.id;
    });

    const alias = { idea: "inicio", panel: "producto" };
    const target = alias[current] || current;
    if (target === activeNav) return;
    activeNav = target;

    navLinks.forEach((link) => {
      const isCurrent = link.hash === `#${target}`;
      if (isCurrent) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function update() {
    const y = window.scrollY;
    const viewport = window.innerHeight;

    setScrolledState(y);
    syncStack(y);
    if (stackMetrics && !stackPrimed && y + viewport * 1.75 >= stackMetrics.top) {
      primeStackImages();
    }

    if (hero) {
      hero.style.setProperty("--hp", clamp(y / (viewport * 0.9), 0, 1).toFixed(3));
    }

    sceneMetrics.forEach((metric) => {
      const travel = Math.max(1, metric.height - viewport);
      const progress = clamp((y - metric.top) / travel, 0, 1);
      metric.el.style.setProperty("--p", progress.toFixed(3));
      if (metric.el === statement) syncStatement(progress);
    });

    if (window.innerWidth >= 1024 && motionEnabled()) {
      promoMetrics.forEach((metric) => {
        const total = metric.height + viewport;
        const progress = clamp((y + viewport - metric.top) / total, 0, 1);
        const offset = (0.5 - progress) * 20;
        metric.el.style.setProperty("--py", `${offset.toFixed(2)}px`);
      });
    }

    updateActiveNav(y);
    frameRequest = 0;
  }

  function requestUpdate() {
    if (frameRequest) return;
    frameRequest = window.requestAnimationFrame(update);
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      requestUpdate();
    }, 150);
  }

  if (scenes.length || promos.length) {
    measure();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("load", () => {
      measure();
      requestUpdate();
    }, { once: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measure();
        requestUpdate();
      });
    }
    requestUpdate();
  } else {
    setScrolledState(window.scrollY);
  }

  /* Magnetic buttons, desktop pointer only. */
  if (finePointer.matches && motionEnabled()) {
    document.querySelectorAll(".btn--magnetic").forEach((button) => {
      const reset = () => {
        button.style.removeProperty("--mx");
        button.style.removeProperty("--my");
      };

      button.addEventListener("pointermove", (event) => {
        if (!motionEnabled()) return;
        const rect = button.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
        button.style.setProperty("--mx", `${clamp(x, -5, 5).toFixed(2)}px`);
        button.style.setProperty("--my", `${clamp(y, -5, 5).toFixed(2)}px`);
      });

      button.addEventListener("pointerleave", reset);
      button.addEventListener("blur", reset);
    });
  }

  doc.classList.add("js-ok");
})();
