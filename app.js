(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const printBtn = document.getElementById("print-btn");
  const sessionTabs = Array.from(document.querySelectorAll(".session-tab"));
  const sessionSections = Array.from(document.querySelectorAll(".session-section"));
  const tocList = document.getElementById("toc-list");
  const tocSidebar = document.getElementById("toc-sidebar");
  const mobileTocBtn = document.getElementById("mobile-toc-btn");

  // 1. Theme Persistence (Light default for editorial Squarespace feel, Dark toggle saved)
  const savedTheme = localStorage.getItem("blender-workshop-theme");
  if (savedTheme === "dark") {
    root.setAttribute("data-theme", "dark");
  }
  const syncThemeLabel = () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-pressed", String(isDark));
    themeBtn.querySelector(".btn-label").textContent = isDark ? "Light" : "Dark";
  };
  syncThemeLabel();

  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (next === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    localStorage.setItem("blender-workshop-theme", next);
    syncThemeLabel();
  });

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  if (mobileTocBtn) {
    mobileTocBtn.addEventListener("click", () => {
      const open = tocSidebar.classList.toggle("open");
      mobileTocBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // 2. Dynamic TOC + Scroll-Spy
  let observer = null;
  const buildToc = () => {
    tocList.innerHTML = "";
    const visibleSections = sessionSections.filter((s) => !s.classList.contains("hidden"));
    const headings = [];

    visibleSections.forEach((sec) => {
      const h2 = sec.querySelector(".session-title");
      if (h2 && h2.id) {
        headings.push({ id: h2.id, text: sec.dataset.shortTitle || h2.textContent, cls: "level-session" });
      }
      sec.querySelectorAll(".prose h3[id]").forEach((h3) => {
        headings.push({ id: h3.id, text: h3.textContent.trim(), cls: "level-h3" });
      });
    });

    const linkMap = new Map();
    headings.forEach((h) => {
      const li = document.createElement("li");
      li.className = `toc-item ${h.cls}`;
      const a = document.createElement("a");
      a.href = `#${h.id}`;
      a.textContent = h.text;
      a.addEventListener("click", () => {
        tocSidebar.classList.remove("open");
      });
      li.appendChild(a);
      tocList.appendChild(li);
      linkMap.set(h.id, a);
    });

    if (observer) observer.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            linkMap.forEach((el) => el.classList.remove("active"));
            const active = linkMap.get(entry.target.id);
            if (active) active.classList.add("active");
          }
        });
      },
      { rootMargin: "-90px 0px -70% 0px", threshold: 0.01 }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });
  };

  // 3. Session Switcher (All / Session 1 / Session 2 / Session 3) + URL Hash Support
  const setActiveSession = (target, shouldScroll = true) => {
    sessionTabs.forEach((tab) => {
      const isMatch = tab.dataset.session === target;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });

    sessionSections.forEach((sec) => {
      const show = target === "all" || sec.dataset.session === target;
      sec.classList.toggle("hidden", !show);
    });

    buildToc();
    refreshLightboxList();
    notifyParentHeight();

    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  sessionTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.session;
      history.replaceState(null, "", target === "all" ? "#all" : `#${target}`);
      setActiveSession(target, true);
    });
  });

  document.querySelectorAll("[data-jump-session]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.jumpSession;
      history.replaceState(null, "", `#${target}`);
      setActiveSession(target, true);
    });
  });

  // 4. Full-Screen Click-to-Zoom Lightbox (1x / 2x Zoom + Drag Pan + Arrow Navigation)
  const lightbox = document.getElementById("lightbox");
  const lbStage = document.getElementById("lb-stage");
  const lbImg = document.getElementById("lb-img");
  const lbCounter = document.getElementById("lb-counter");
  const lbCaption = document.getElementById("lb-caption");
  const lbZoomBtn = document.getElementById("lb-zoom");
  const lbCloseBtn = document.getElementById("lb-close");
  const lbPrevBtn = document.getElementById("lb-prev");
  const lbNextBtn = document.getElementById("lb-next");

  let visibleFigures = [];
  let currentIndex = 0;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;

  const applyTransform = () => {
    lbImg.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    lbStage.classList.toggle("zoomed", scale > 1);
    lbZoomBtn.textContent = scale > 1 ? "Reset Zoom (1x)" : "Zoom (2x)";
  };

  const resetZoom = () => {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform();
  };

  const renderLightboxSlide = () => {
    const item = visibleFigures[currentIndex];
    if (!item) return;
    resetZoom();
    lbImg.src = item.src;
    lbImg.alt = item.caption;
    lbCounter.textContent = `${item.badge} (${currentIndex + 1} / ${visibleFigures.length})`;
    lbCaption.textContent = item.caption;
  };

  const openLightbox = (figBtn) => {
    const idx = visibleFigures.findIndex((f) => f.el === figBtn);
    if (idx === -1) return;
    currentIndex = idx;
    renderLightboxSlide();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lbCloseBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    resetZoom();
  };

  const stepLightbox = (delta) => {
    if (!visibleFigures.length) return;
    currentIndex = (currentIndex + delta + visibleFigures.length) % visibleFigures.length;
    renderLightboxSlide();
  };

  const refreshLightboxList = () => {
    visibleFigures = Array.from(document.querySelectorAll(".session-section:not(.hidden) .figure-btn")).map((btn) => ({
      el: btn,
      src: btn.dataset.src,
      caption: btn.dataset.caption,
      badge: btn.dataset.badge,
    }));
  };

  document.querySelectorAll(".figure-btn").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(btn));
  });

  lbCloseBtn.addEventListener("click", closeLightbox);
  lbPrevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    stepLightbox(-1);
  });
  lbNextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    stepLightbox(1);
  });

  lbZoomBtn.addEventListener("click", () => {
    if (scale > 1) {
      resetZoom();
    } else {
      scale = 2.0;
      tx = 0;
      ty = 0;
      applyTransform();
    }
  });

  lbImg.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    if (scale > 1) {
      resetZoom();
    } else {
      scale = 2.0;
      tx = 0;
      ty = 0;
      applyTransform();
    }
  });

  lbStage.addEventListener("click", (e) => {
    if (e.target === lbStage) closeLightbox();
  });

  lbStage.addEventListener(
    "wheel",
    (e) => {
      if (!lightbox.classList.contains("open")) return;
      e.preventDefault();
      const next = Math.min(3.5, Math.max(1, scale + (e.deltaY < 0 ? 0.25 : -0.25)));
      scale = Number(next.toFixed(2));
      if (scale === 1) {
        tx = 0;
        ty = 0;
      }
      applyTransform();
    },
    { passive: false }
  );

  lbStage.addEventListener("mousedown", (e) => {
    if (scale <= 1 || e.target !== lbImg) return;
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX - tx;
    dragStartY = e.clientY - ty;
    lbStage.classList.add("dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    dragMoved = true;
    tx = e.clientX - dragStartX;
    ty = e.clientY - dragStartY;
    applyTransform();
  });

  window.addEventListener("mouseup", () => {
    if (!isDragging) return;
    isDragging = false;
    lbStage.classList.remove("dragging");
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") stepLightbox(1);
    else if (e.key === "ArrowLeft") stepLightbox(-1);
    else if (e.key === "+" || e.key === "=") {
      scale = Math.min(3.5, scale + 0.5);
      applyTransform();
    } else if (e.key === "-") {
      scale = Math.max(1, scale - 0.5);
      if (scale === 1) {
        tx = 0;
        ty = 0;
      }
      applyTransform();
    }
  });

  // 5. Optional Squarespace iframe auto-resize message
  const notifyParentHeight = () => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: "blender-workshop-height", height: document.documentElement.scrollHeight },
        "*"
      );
    }
  };
  window.addEventListener("load", notifyParentHeight);
  window.addEventListener("resize", notifyParentHeight);

  // Initialize from hash (#session-1, #session-2, #session-3, or #all)
  const initialHash = window.location.hash.replace("#", "");
  if (["session-1", "session-2", "session-3", "all"].includes(initialHash)) {
    setActiveSession(initialHash, false);
  } else {
    setActiveSession("all", false);
    if (initialHash) {
      const targetEl = document.getElementById(initialHash);
      if (targetEl) {
        setTimeout(() => targetEl.scrollIntoView(), 80);
      }
    }
  }
})();
