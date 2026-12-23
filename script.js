const header = document.querySelector(".site-header");
const progressBar = document.querySelector(".scroll-progress");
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
