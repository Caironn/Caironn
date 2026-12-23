const header = document.querySelector(".site-header");
const progressBar = document.querySelector(".scroll-progress");
const wordmark = document.querySelector(".wordmark");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const printButtons = document.querySelectorAll("[data-print]");
const copyButtons = document.querySelectorAll("[data-copy]");
const vcardButtons = document.querySelectorAll("[data-vcard]");
const sectionLinks = [...document.querySelectorAll(".nav-links a")];
const sections = [...document.querySelectorAll("main section[id]")];
const toast = document.querySelector(".toast");

document.querySelector("[data-year]").textContent = new Date().getFullYear();

let toastTimer;
const showToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
};

// Always scroll smoothly to the very top when clicking the AR wordmark
if (wordmark) {
  wordmark.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.location.hash !== "#top") {
      history.replaceState(null, "", "#top");
    }
    if (navLinks.classList.contains("is-open")) {
      navToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    }
  });
}

// Mobile nav toggle
navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navLinks.classList.toggle("is-open", !isOpen);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
  }
});

// Close mobile menu on Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
    navToggle.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("is-open");
    navToggle.focus();
  }
});

// Export CV as PDF with clean filename and guaranteed visibility
const originalTitle = document.title;
const cvTitle = "Axel-Ronnberg-CV";

const ensureAllRevealed = () => {
  document.querySelectorAll(".reveal").forEach((el) => {
    el.classList.add("is-visible");
  });
};

window.addEventListener("beforeprint", () => {
  ensureAllRevealed();
  document.title = cvTitle;
});

window.addEventListener("afterprint", () => {
  document.title = originalTitle;
});

printButtons.forEach((button) => {
  button.addEventListener("click", () => {
    ensureAllRevealed();
    document.title = cvTitle;
    showToast("Choose 'Save as PDF' in the print dialog");
    setTimeout(() => {
      window.print();
    }, 120);
  });
});

// One-click copy to clipboard (email / phone)
const fallbackCopy = (text) => {
  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(input);
  return ok;
};

copyButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.getAttribute("data-copy");
    const label = button.getAttribute("data-copy-label") || "Copied to clipboard";
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        fallbackCopy(value);
      }
      showToast(label);
      if (button.classList.contains("copy-btn")) {
        const prev = button.textContent;
        button.textContent = "Copied!";
        setTimeout(() => {
          button.textContent = prev;
        }, 1600);
      }
    } catch {
      showToast(`Copy: ${value}`);
    }
  });
});

// Download vCard (.vcf) for easy mobile/desktop saving
const downloadVCard = () => {
  const vcard = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Rönnberg;Axel;;;",
    "FN:Axel Rönnberg",
    "ORG:Swedbank",
    "TITLE:Lead Data Scientist",
    "TEL;TYPE=CELL:+46739234769",
    "EMAIL;TYPE=INTERNET,PREF:axel@ronnberg.eu",
    "EMAIL;TYPE=INTERNET:axel.ronnberg@hotmail.com",
    "ADR;TYPE=HOME:;;Stockholm;;;Sweden",
    "URL:https://caironn.github.io/Caironn/",
    "URL;TYPE=LINKEDIN:https://www.linkedin.com/in/axelronnberg/",
    "URL;TYPE=GITHUB:https://github.com/Caironn/",
    "NOTE:Lead Data Scientist at Swedbank. Applied AI, agentic automation, and production ML for financial-crime prevention.",
    "END:VCARD",
  ].join("\r\n");

  const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Axel-Ronnberg.vcf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Contact card saved (Axel-Ronnberg.vcf)");
};

vcardButtons.forEach((button) => {
  button.addEventListener("click", downloadVCard);
});

// Header state & scroll progress bar
const updateScroll = () => {
  const scrollTop = window.scrollY;
  header.classList.toggle("is-scrolled", scrollTop > 12);
  if (progressBar) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }
};

updateScroll();
window.addEventListener("scroll", updateScroll, { passive: true });

// Scroll reveal animation
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 60}ms`;
  revealObserver.observe(element);
});

// Active section link highlight
const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    sectionLinks.forEach((link) => {
      link.classList.toggle(
        "is-active",
        link.getAttribute("href") === `#${visible.target.id}`
      );
    });
  },
  { rootMargin: "-20% 0px -65%", threshold: [0.1, 0.25, 0.5] }
);

sections.forEach((section) => sectionObserver.observe(section));

// Subtle animated neural/data mesh background
const canvas = document.getElementById("neural-bg");
if (canvas && canvas.getContext) {
  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -9999, y: -9999, active: false };
  let width = 0;
  let height = 0;
  let nodes = [];
  let rafId = null;

  const createNodes = () => {
    const area = width * height;
    const count = Math.min(Math.max(Math.round(area / 26000), 28), 68);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.4 + 1.0,
      tint: Math.random() > 0.35 ? "45, 212, 191" : "56, 189, 248",
    }));
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createNodes();
  };

  const drawFrame = () => {
    ctx.clearRect(0, 0, width, height);
    const maxDist = 148;
    const pointerDist = 190;

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < -10) a.x = width + 10;
        if (a.x > width + 10) a.x = -10;
        if (a.y < -10) a.y = height + 10;
        if (a.y > height + 10) a.y = -10;
      }

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.14;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(45, 212, 191, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Subtle glow link to pointer
      if (pointer.active) {
        const pdx = a.x - pointer.x;
        const pdy = a.y - pointer.y;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist < pointerDist) {
          const pAlpha = (1 - pdist / pointerDist) * 0.3;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${pAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Draw node
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${a.tint}, 0.55)`;
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  window.addEventListener("mousemove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  window.addEventListener("resize", () => {
    resize();
    if (prefersReducedMotion) drawFrame();
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !prefersReducedMotion && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  resize();
  drawFrame();
}
