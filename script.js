const body = document.body;
const loader = document.getElementById("loader");
const cursor = document.querySelector(".cursor");
const cursorRing = document.querySelector(".cursor-ring");
const themeToggle = document.getElementById("theme-toggle");
const cards = document.querySelectorAll(".project-card");
const interactiveElements = document.querySelectorAll("a, button, .project-card, .tags span, input, textarea");
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");
const contactForm = document.querySelector(".contact-form");
const formStatus = document.getElementById("form-status");
const progressBar = document.querySelector(".scroll-progress");
const navLinks = document.querySelectorAll("nav a");
const sections = document.querySelectorAll("main section[id]");
const magneticElements = document.querySelectorAll(".btn, #theme-toggle");
const submissionCooldownMs = 15000;
let lastSubmissionTime = 0;

const themePreference = localStorage.getItem("theme");
if (themePreference === "light") {
  body.classList.add("light");
}

let audioContext = null;
let audioEnabled = false;

function startAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  audioEnabled = true;
}

function playTick(frequency = 420, duration = 0.05, gainValue = 0.015) {
  if (!audioEnabled || !audioContext) {
    return;
  }
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.value = gainValue;
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
  oscillator.stop(audioContext.currentTime + duration);
}

window.addEventListener("pointerdown", startAudio, { once: true });

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hide");
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-content > *", {
      y: 26,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: "power3.out"
    });
    gsap.from(".orb", {
      scale: 0.8,
      opacity: 0,
      duration: 1.1,
      stagger: 0.16,
      ease: "power2.out"
    });
    gsap.utils.toArray(".reveal").forEach((section) => {
      gsap.to(section, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 84%",
          once: true
        }
      });
    });
  }, 850);
});

window.addEventListener("mousemove", (event) => {
  const { clientX, clientY } = event;
  cursor.style.left = `${clientX}px`;
  cursor.style.top = `${clientY}px`;
  cursorRing.style.left = `${clientX}px`;
  cursorRing.style.top = `${clientY}px`;
});

interactiveElements.forEach((element) => {
  element.addEventListener("mouseenter", () => {
    cursorRing.classList.add("active");
    playTick(500, 0.04, 0.012);
  });
  element.addEventListener("mouseleave", () => {
    cursorRing.classList.remove("active");
  });
});

cards.forEach((card) => {
  card.addEventListener("click", () => {
    const targetLink = card.dataset.link;
    playTick(380, 0.07, 0.02);
    if (targetLink) {
      window.location.href = targetLink;
    }
  });
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty("--mx", `${(x / rect.width) * 100}%`);
    card.style.setProperty("--my", `${(y / rect.height) * 100}%`);
    const rotateY = ((x / rect.width) - 0.5) * 7;
    const rotateX = ((y / rect.height) - 0.5) * -7;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

themeToggle.addEventListener("click", () => {
  body.classList.toggle("light");
  const nextTheme = body.classList.contains("light") ? "light" : "dark";
  localStorage.setItem("theme", nextTheme);
  playTick(300, 0.08, 0.02);
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const now = Date.now();
  if (now - lastSubmissionTime < submissionCooldownMs) {
    if (formStatus) {
      formStatus.textContent = "Please wait a few seconds before sending another message.";
    }
    return;
  }
  const contactEmail = contactForm.dataset.contactEmail || "pavans01@gmail.com";
  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (company) {
    if (formStatus) {
      formStatus.textContent = "Message blocked.";
    }
    return;
  }
  if (!name || !emailPattern.test(email) || message.length < 8) {
    if (formStatus) {
      formStatus.textContent = "Please provide a valid name, email, and message.";
    }
    return;
  }
  const subject = encodeURIComponent(`Portfolio message from ${name || "Visitor"}`);
  const messageBody = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
  const encodedMessageBody = encodeURIComponent(messageBody);
  const mailtoLink = `mailto:${contactEmail}?subject=${subject}&body=${encodedMessageBody}`;
  const button = contactForm.querySelector("button");
  button.textContent = "Opening Mail";
  button.disabled = true;
  if (formStatus) {
    formStatus.textContent = "Opening your email app with a pre-filled message.";
  }
  playTick(600, 0.08, 0.02);
  gsap.fromTo(button, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: "back.out(2)" });
  window.location.href = mailtoLink;
  lastSubmissionTime = now;
  window.setTimeout(() => {
    button.textContent = "Send Message";
    button.disabled = false;
  }, 1600);
});

const particles = [];
const particleCount = 54;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createParticles() {
  particles.length = 0;
  for (let i = 0; i < particleCount; i += 1) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.6,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34
    });
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(185, 212, 255, 0.58)";
    ctx.fill();
    for (let j = i + 1; j < particles.length; j += 1) {
      const q = particles[j];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 120) {
        ctx.strokeStyle = `rgba(147, 195, 255, ${0.12 - distance / 1200})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawParticles);
}

window.addEventListener("resize", () => {
  resizeCanvas();
  createParticles();
});

window.addEventListener("mousemove", (event) => {
  const xRatio = event.clientX / window.innerWidth - 0.5;
  const yRatio = event.clientY / window.innerHeight - 0.5;
  gsap.to(".hero-orbs", {
    x: xRatio * 26,
    y: yRatio * 20,
    duration: 0.5,
    ease: "power2.out"
  });
  gsap.to(".skills-wrap .tags span", {
    x: xRatio * 10,
    y: yRatio * 7,
    stagger: 0.01,
    duration: 0.45,
    ease: "power2.out"
  });
});

magneticElements.forEach((element) => {
  element.addEventListener("mousemove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    gsap.to(element, {
      x: x * 0.18,
      y: y * 0.18,
      duration: 0.25,
      ease: "power2.out"
    });
  });
  element.addEventListener("mouseleave", () => {
    gsap.to(element, {
      x: 0,
      y: 0,
      duration: 0.35,
      ease: "power2.out"
    });
  });
});

if (progressBar) {
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  });
}

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) {
      return;
    }
    const activeId = entry.target.id;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });
  });
}, { threshold: 0.52 });

sections.forEach((section) => sectionObserver.observe(section));

resizeCanvas();
createParticles();
drawParticles();
