/* =========================================================
   Hazera Akter Ritu — Portfolio scripts
   ---------------------------------------------------------
   1. Theme toggle (light / dark, remembered)
   2. Mobile menu
   3. Header shadow, scroll progress, back-to-top
   4. Active nav link while scrolling
   5. Typing animation
   6. Project filter
   7. Scroll reveal + stat counters
   8. Copy email
   ========================================================= */

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Theme toggle ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const currentTheme = () =>
    root.getAttribute("data-theme") || (systemDark.matches ? "dark" : "light");

  themeToggle?.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });

  /* ---------- 2. Mobile menu ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");

  const setMenu = (open) => {
    navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  menuBtn?.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  navLinks?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- 3. Header, progress bar, back-to-top ---------- */
  const header = document.getElementById("header");
  const progress = document.getElementById("progress");
  const toTop = document.getElementById("toTop");

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 8);
    progress.style.width = max > 0 ? `${(y / max) * 100}%` : "0";
    toTop.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- 4. Active nav link ---------- */
  const links = [...document.querySelectorAll(".nav-links a")];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- 5. Typing animation ---------- */
  const typingEl = document.getElementById("typing");
  const roles = [
    "Software Engineer",
    "Full-Stack Developer",
    "ML Researcher",
    "Competitive Programmer",
    "Problem Solver",
  ];

  if (typingEl && !reduceMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;
    typingEl.textContent = roles[0];

    const tick = () => {
      const word = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      typingEl.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 85;
      if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 1600;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 350;
      }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 1800);
  }

  /* ---------- 6. Project filter ---------- */
  const chips = document.querySelectorAll(".filters .chip");
  const projects = document.querySelectorAll("#projectGrid .project");

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.classList.toggle("active", c === chip));
      projects.forEach((p) => {
        const show = filter === "all" || p.dataset.cat === filter || p.dataset.cat === "all";
        p.classList.toggle("hide", !show);
      });
    });
  });

  /* ---------- 7. Scroll reveal + counters ---------- */
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals) + (t === 1 ? suffix : "");
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        // clear the stagger so hover effects aren't delayed afterwards
        setTimeout(() => (entry.target.style.transitionDelay = ""), 900);
        const counter = entry.target.querySelector("[data-count]");
        if (counter && !reduceMotion) animateCount(counter);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el, i) => {
    // small stagger for items that appear together
    el.style.transitionDelay = `${(i % 4) * 60}ms`;
    revealObserver.observe(el);
  });

  /* ---------- 8. Copy email ---------- */
  const toast = document.getElementById("toast");
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
  };

  document.getElementById("copyEmail")?.addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email copied to clipboard");
    } catch {
      showToast(email);
    }
  });

  /* Footer year */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
