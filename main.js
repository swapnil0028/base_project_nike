/**
 * VOLT — Kinetic Sneaker Showcase
 * Driven by GSAP + ScrollTrigger + Lenis
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  // --------------------------------------------------------------------------
  // 1. Image Fallback Handler (CSS Gradient fallback if any Unsplash URL fails)
  // --------------------------------------------------------------------------
  const fallbackImgs = document.querySelectorAll("[data-fallback-img]");
  fallbackImgs.forEach((img) => {
    const activateFallback = () => {
      img.classList.add("is-broken");
      if (img.parentElement) {
        img.parentElement.classList.add("is-fallback");
      }
    };

    if (img.complete && img.naturalWidth === 0) {
      activateFallback();
    } else {
      img.addEventListener("error", activateFallback, { once: true });
    }
  });

  // --------------------------------------------------------------------------
  // 2. Theme System (Dark / Light / Neon) persisted in localStorage
  // --------------------------------------------------------------------------
  const THEMES = ["dark", "light", "neon"];
  const THEME_LABELS = { dark: "Dark", light: "Light", neon: "Neon" };
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeLabelEl = document.getElementById("theme-label");

  const applyTheme = (themeName) => {
    const validTheme = THEMES.includes(themeName) ? themeName : "dark";
    document.documentElement.setAttribute("data-theme", validTheme);
    if (themeLabelEl) {
      themeLabelEl.textContent = THEME_LABELS[validTheme];
    }
    try {
      localStorage.setItem("volt-theme", validTheme);
    } catch (_) {
      // Ignore storage quota / privacy mode errors
    }
  };

  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("volt-theme") || "dark";
  } catch (_) {
    savedTheme = "dark";
  }
  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
      applyTheme(next);
    });
  }

  // --------------------------------------------------------------------------
  // 3. Mobile Hamburger Menu
  // --------------------------------------------------------------------------
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  const setMobileMenuOpen = (isOpen) => {
    if (!hamburgerBtn || !mobileMenu) return;
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    mobileMenu.classList.toggle("is-open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const expanded = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!expanded);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Lenis Smooth Scroll + Top Progress Bar + ScrollTrigger Sync
  // --------------------------------------------------------------------------
  let lenis = null;
  const scrollProgressEl = document.getElementById("scroll-progress");

  const updateScrollProgress = () => {
    if (!scrollProgressEl) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    scrollProgressEl.style.transform = `scaleX(${ratio})`;
  };

  if (!prefersReducedMotion && typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", () => {
      updateScrollProgress();
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.update();
      }
    });

    if (typeof gsap !== "undefined") {
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else {
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
  }
  updateScrollProgress();

  // Smooth scroll triggers for Navbar links, CTAs, and Side Scroll Dots
  const scrollTriggers = document.querySelectorAll("[data-scroll-to]");
  scrollTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      const targetSelector = trigger.getAttribute("data-scroll-to");
      const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
      if (!targetEl) return;

      event.preventDefault();
      setMobileMenuOpen(false);

      if (lenis) {
        const scrollNode =
          targetEl.parentElement && targetEl.parentElement.classList.contains("pin-spacer")
            ? targetEl.parentElement
            : targetEl;
        lenis.scrollTo(scrollNode, { offset: -72 });
      } else {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  });

  // --------------------------------------------------------------------------
  // 5. Magic Cursor (GSAP quickTo, mix-blend-mode: difference, desktop only)
  // --------------------------------------------------------------------------
  const cursorDot = document.getElementById("cursor-dot");
  const cursorRing = document.getElementById("cursor-ring");

  if (!isTouchDevice && !prefersReducedMotion && cursorDot && cursorRing && typeof gsap !== "undefined") {
    document.body.classList.add("has-magic-cursor");

    const dotX = gsap.quickTo(cursorDot, "left", { duration: 0.12, ease: "power3" });
    const dotY = gsap.quickTo(cursorDot, "top", { duration: 0.12, ease: "power3" });
    const ringX = gsap.quickTo(cursorRing, "left", { duration: 0.42, ease: "power3" });
    const ringY = gsap.quickTo(cursorRing, "top", { duration: 0.42, ease: "power3" });

    window.addEventListener("pointermove", (event) => {
      document.body.classList.add("is-cursor-active");
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    });

    document.addEventListener("mouseleave", () => {
      document.body.classList.remove("is-cursor-active");
    });

    // Grow ring on interactive links/buttons; show "VIEW" on product cards
    document.querySelectorAll("a, button, input").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        if (!el.closest("[data-cursor='view']")) {
          cursorRing.classList.add("is-expanded");
        }
      });
      el.addEventListener("mouseleave", () => {
        cursorRing.classList.remove("is-expanded");
      });
    });

    document.querySelectorAll("[data-cursor='view']").forEach((card) => {
      card.addEventListener("mouseenter", () => {
        cursorRing.classList.remove("is-expanded");
        cursorRing.classList.add("is-view");
      });
      card.addEventListener("mouseleave", () => {
        cursorRing.classList.remove("is-view");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 6. Active Section Tracking (Dot Nav, Navbar Link Highlight & BG Color Shift)
  // --------------------------------------------------------------------------
  const sections = document.querySelectorAll("[data-section]");
  const navLinks = document.querySelectorAll(".nav-link");
  const dotButtons = document.querySelectorAll(".scroll-dot");

  const setActiveSection = (sectionId) => {
    document.body.setAttribute("data-active-section", sectionId);

    navLinks.forEach((link) => {
      const target = link.getAttribute("data-scroll-to");
      link.classList.toggle("is-active", target === `#${sectionId}`);
    });

    dotButtons.forEach((dot) => {
      const target = dot.getAttribute("data-scroll-to");
      dot.classList.toggle("is-active", target === `#${sectionId}`);
    });
  };

  if (typeof ScrollTrigger !== "undefined") {
    sections.forEach((section) => {
      const id = section.getAttribute("data-section");
      ScrollTrigger.create({
        trigger: section,
        start: "top 48%",
        end: "bottom 48%",
        onEnter: () => setActiveSection(id),
        onEnterBack: () => setActiveSection(id),
      });
    });
  }

  // --------------------------------------------------------------------------
  // 7. Split Text Preparation (wraps .split-line contents for mask reveal)
  // --------------------------------------------------------------------------
  document.querySelectorAll("[data-split] .split-line").forEach((line) => {
    const inner = document.createElement("span");
    inner.className = "split-line__inner";
    inner.innerHTML = line.innerHTML;
    line.innerHTML = "";
    line.appendChild(inner);
  });

  // --------------------------------------------------------------------------
  // 8. Animations (Skipped gracefully when prefers-reduced-motion is enabled)
  // --------------------------------------------------------------------------
  if (!prefersReducedMotion && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    // 8a. Hero Load Reveal + Subtle Float
    const loadLineInners = document.querySelectorAll('[data-split="load"] .split-line__inner');
    gsap.from(loadLineInners, {
      yPercent: 115,
      duration: 0.95,
      stagger: 0.11,
      ease: "power4.out",
      clearProps: "transform",
    });

    gsap.from(".hero-stagger", {
      y: 26,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      delay: 0.25,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });

    gsap.from(".hero-stage", {
      scale: 0.94,
      opacity: 0,
      duration: 1,
      delay: 0.2,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });

    // Subtle Hero Shoe Float
    gsap.to("#hero-shoe", {
      y: -14,
      rotation: -1.4,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    // 8b. Scroll-Triggered Split-Line Text Reveals
    document.querySelectorAll('[data-split="scroll"]').forEach((heading) => {
      const inners = heading.querySelectorAll(".split-line__inner");
      gsap.from(inners, {
        yPercent: 115,
        duration: 0.85,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 86%",
          once: true,
        },
      });
    });

    // 8c. Marquee Infinite Loop (Pause on Hover + Reverse on Scroll Direction)
    const marqueeTrack = document.getElementById("marquee-track");
    if (marqueeTrack) {
      let currentMarqueeDir = 1;
      const marqueeTween = gsap.to(marqueeTrack, {
        xPercent: -50,
        duration: 24,
        ease: "none",
        repeat: -1,
      });
      // Advance 100 cycles so reversing direction near page load loops cleanly backwards
      marqueeTween.totalTime(24 * 100);

      marqueeTrack.addEventListener("mouseenter", () => {
        gsap.to(marqueeTween, { timeScale: 0, duration: 0.35, ease: "power2.out", overwrite: true });
      });

      marqueeTrack.addEventListener("mouseleave", () => {
        gsap.to(marqueeTween, { timeScale: currentMarqueeDir, duration: 0.35, ease: "power2.out", overwrite: true });
      });

      ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const dir = self.direction === -1 ? -1 : 1;
          if (dir !== currentMarqueeDir) {
            currentMarqueeDir = dir;
            if (!marqueeTrack.matches(":hover")) {
              gsap.to(marqueeTween, { timeScale: dir, duration: 0.4, ease: "power2.out", overwrite: true });
            }
          }
        },
      });
    }

    // 8d. Collection Staggered Entrance + Image Clip-Path Reveal + Parallax
    gsap.from(".product-card", {
      y: 44,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "opacity",
      scrollTrigger: {
        trigger: "#product-grid",
        start: "top 82%",
        once: true,
      },
    });

    document.querySelectorAll(".media-reveal").forEach((media) => {
      gsap.fromTo(
        media,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: media,
            start: "top 88%",
            once: true,
          },
        }
      );
    });

    document.querySelectorAll(".parallax-img").forEach((img) => {
      gsap.to(img, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: img.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    // 8e. 3D Tilt on Product Cards (Desktop fine pointer)
    if (!isTouchDevice) {
      document.querySelectorAll(".product-card").forEach((card) => {
        card.addEventListener("pointermove", (event) => {
          const rect = card.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const px = x / rect.width - 0.5;
          const py = y / rect.height - 0.5;

          card.style.setProperty("--glare-x", `${(x / rect.width) * 100}%`);
          card.style.setProperty("--glare-y", `${(y / rect.height) * 100}%`);

          gsap.to(card, {
            rotateY: px * 12,
            rotateX: -py * 12,
            duration: 0.35,
            ease: "power2.out",
            transformPerspective: 1000,
          });
        });

        card.addEventListener("pointerleave", () => {
          gsap.to(card, {
            rotateY: 0,
            rotateX: 0,
            duration: 0.5,
            ease: "power3.out",
          });
        });
      });
    }

    // 8f. Tech Pinned Horizontal Scroll (4 Panels)
    const techSection = document.getElementById("tech");
    const techTrack = document.getElementById("tech-track");
    const techProgress = document.getElementById("tech-progress");

    if (techSection && techTrack) {
      const getScrollAmount = () => Math.max(0, techTrack.scrollWidth - window.innerWidth);

      gsap.to(techTrack, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: techSection,
          pin: true,
          scrub: 1,
          start: "top top",
          end: () => `+=${getScrollAmount()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (techProgress) {
              techProgress.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });
    }

    // 8g. Stats Animated Counters
    document.querySelectorAll(".counter").forEach((counterEl) => {
      const target = parseFloat(counterEl.getAttribute("data-target") || "0");
      const decimals = parseInt(counterEl.getAttribute("data-decimals") || "0", 10);
      const suffix = counterEl.getAttribute("data-suffix") || "";
      const state = { value: 0 };

      ScrollTrigger.create({
        trigger: counterEl,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(state, {
            value: target,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
              counterEl.textContent = `${state.value.toFixed(decimals)}${suffix}`;
            },
          });
        },
      });
    });
    // Refresh ScrollTrigger after pinned spacer and async fonts/images settle
    ScrollTrigger.refresh();
    window.addEventListener("load", () => {
      ScrollTrigger.refresh();
    });
  }

  // --------------------------------------------------------------------------
  // 9. Newsletter Form Handling
  // --------------------------------------------------------------------------
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterEmail = document.getElementById("newsletter-email");
  const newsletterMsg = document.getElementById("newsletter-msg");

  if (newsletterForm && newsletterEmail && newsletterMsg) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = newsletterEmail.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        newsletterMsg.textContent = "Enter a valid email address to unlock Drop 05 access.";
        newsletterEmail.focus();
        return;
      }

      newsletterMsg.textContent = `Confirmed — ${email} is locked in for VOLT Lab Priority.`;
      newsletterForm.reset();
    });
  }
});
