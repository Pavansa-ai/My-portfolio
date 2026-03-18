const body = document.body;
const themeToggle = document.getElementById("theme-toggle");
const cursor = document.querySelector(".cursor");
const cursorRing = document.querySelector(".cursor-ring");
const progressBar = document.querySelector(".progress-bar");
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");
const interactiveElements = document.querySelectorAll("a, button, .content-card, .metric");

const projects = {
  jade: {
    name: "JADE",
    title: "Real-time control over JavaScript, before it controls the user.",
    category: "Cybersecurity",
    focus: "Policy-Driven Runtime Defense",
    metrics: {
      scope: "Browser extension architecture",
      priority: "Preventive script control",
      lens: "Security + usability"
    },
    overview: [
      "JADE is a cybersecurity-focused browser extension designed to monitor, analyze, and selectively rewrite JavaScript in real time.",
      "The project came from a practical concern: users usually detect malicious script behavior only after impact.",
      "I built JADE to move protection directly into the browsing flow, where decisions happen before execution, not after compromise."
    ],
    problem: [
      "Web pages rely heavily on third-party JavaScript with little visibility for end users.",
      "Security tooling is often either too technical for everyday use or too broad to give meaningful control.",
      "Teams need to answer what a script attempted, why it was risky, and whether it should run at all."
    ],
    solution: [
      "JADE uses policy-driven logic to evaluate script behavior against context such as source, action type, and trust level.",
      "Instead of binary blocking, the extension can allow, deny, or rewrite targeted operations to preserve site usability.",
      "This approach makes security decisions explainable and tunable rather than opaque."
    ],
    features: [
      "Real-time JavaScript execution monitoring",
      "Policy-based allow, block, and rewrite decisions",
      "Context-aware analysis of script origin and behavior",
      "Targeted runtime rewriting for risky operations",
      "Transparent action logs for audit and tuning"
    ],
    workflow: [
      "Capture script activity through extension runtime hooks.",
      "Map each script action to trust policies and behavior rules.",
      "Classify action as allow, block, or rewrite.",
      "Apply safe transformation when rewrite is selected.",
      "Log outcomes for policy refinement and incident visibility."
    ],
    challenges: [
      "Aggressive blocking degraded legitimate site behavior, requiring fine-grained policy thresholds.",
      "Policy design needed sensible defaults to stay manageable at scale.",
      "Safe rewriting had to avoid side effects and preserve application flow."
    ],
    impact: [
      "JADE shows how browser security can be proactive, explainable, and user-controllable.",
      "It creates a path for policy-first defense models useful in privacy-centric browsing, education, and endpoint hardening."
    ]
  },
  civicflo: {
    name: "CIVICFLO",
    title: "Turning civic complaints into accountable public workflows.",
    category: "Civic-Tech",
    focus: "Transparency and service response",
    metrics: {
      scope: "Public issue lifecycle platform",
      priority: "Status clarity and trust",
      lens: "Accessibility + governance"
    },
    overview: [
      "CIVICFLO is a civic reporting and tracking platform that connects citizens with authorities through a shared workflow.",
      "It was built to solve a recurring failure in civic systems: people submit issues, then disappear into silence.",
      "The product focuses on accountability by making progress visible and structured for everyone involved."
    ],
    problem: [
      "Issue reporting is fragmented across channels with inconsistent data quality.",
      "Citizens rarely get clear updates, which lowers trust in public systems.",
      "Authorities often receive incomplete context, slowing triage and resolution."
    ],
    solution: [
      "CIVICFLO combines guided reporting with a transparent status pipeline from submission to closure.",
      "The citizen experience is simple, while the authority view is structured for practical triage.",
      "Each stage is explicit, reducing ambiguity and improving confidence in response quality."
    ],
    features: [
      "Guided issue submission with structured fields",
      "Clear status lifecycle and timeline tracking",
      "Department-ready data formatting for fast triage",
      "Public-facing progress visibility",
      "Accessibility-minded language and interaction flow"
    ],
    workflow: [
      "User submits issue with category, location, and supporting evidence.",
      "Platform validates input and normalizes issue metadata.",
      "Issue enters workflow stages such as received, review, in progress, resolved.",
      "Authorities update state through defined transitions.",
      "Citizens track real-time progress through a visible timeline."
    ],
    challenges: [
      "Different user groups required role-specific UX without duplicating core data models.",
      "Too many status labels confused users, so the lifecycle was simplified.",
      "Balancing submission depth with speed required progressive input design."
    ],
    impact: [
      "CIVICFLO strengthens citizen trust by replacing black-box complaint handling with visible process.",
      "The platform can improve service accountability in municipalities, campuses, and local governance initiatives."
    ]
  },
  sahayak: {
    name: "SAHAYAK",
    title: "A safety net for gig workers, designed around daily uncertainty.",
    category: "Social Impact",
    focus: "Financial resilience for variable earners",
    metrics: {
      scope: "Worker protection ecosystem",
      priority: "Risk prevention and recovery",
      lens: "AI + FinTech + community"
    },
    overview: [
      "SAHAYAK is a gig worker protection platform with AI income prediction, micro-insurance access, fraud detection, and community support.",
      "The idea came from observing how workers manage high volatility with almost no integrated protection tools.",
      "The product is built to make resilience actionable through one cohesive, worker-first flow."
    ],
    problem: [
      "Gig income is irregular, making planning and emergency readiness difficult.",
      "Flexible insurance options are limited or hard to access.",
      "Fraud and payment disputes create sudden financial stress.",
      "Most financial products are optimized for salaried users, not dynamic earners."
    ],
    solution: [
      "SAHAYAK combines prediction, protection, and support in a single experience rather than separate products.",
      "Risk is surfaced early through AI-driven income forecasting and anomaly detection.",
      "Users receive practical next actions, from protection options to trusted support pathways."
    ],
    features: [
      "AI-based income trend and shortfall prediction",
      "Contextual micro-insurance recommendations",
      "Fraud signal detection for suspicious activity",
      "Emergency-oriented support guidance",
      "Community-based assistance channels"
    ],
    workflow: [
      "User connects earning history to establish a baseline profile.",
      "Prediction engine estimates upcoming income range and volatility risk.",
      "High-risk periods trigger prevention suggestions and coverage options.",
      "Fraud checks monitor anomalies and surface timely alerts.",
      "User activates support pathways tailored to current risk context."
    ],
    challenges: [
      "Predictive output needed clear framing to avoid alarm-driven UX.",
      "Trust depended on explainable recommendations rather than opaque scoring.",
      "Designing for users under stress required ultra-clear next-step interactions."
    ],
    impact: [
      "SAHAYAK can improve financial inclusion for workers in high-uncertainty environments.",
      "It reframes protection as a continuous support system, not a reactive emergency tool."
    ]
  }
};

const queryParams = new URLSearchParams(window.location.search);
const projectKey = queryParams.get("project");
const content = projects[projectKey] || projects.jade;

if (localStorage.getItem("theme") === "light") {
  body.classList.add("light");
}

themeToggle.addEventListener("click", () => {
  body.classList.toggle("light");
  localStorage.setItem("theme", body.classList.contains("light") ? "light" : "dark");
});

function fillParagraphBlock(targetId, values) {
  const container = document.getElementById(targetId);
  container.innerHTML = values.map((value) => `<p>${value}</p>`).join("");
}

function fillList(targetId, values) {
  const list = document.getElementById(targetId);
  list.innerHTML = values.map((value) => `<li>${value}</li>`).join("");
}

document.title = `${content.name} | Case Study`;
document.getElementById("project-name").textContent = content.name;
document.getElementById("tagline").textContent = content.title;
document.getElementById("category").textContent = content.category;
document.getElementById("focus").textContent = content.focus;
document.getElementById("metric-scope").textContent = content.metrics.scope;
document.getElementById("metric-priority").textContent = content.metrics.priority;
document.getElementById("metric-lens").textContent = content.metrics.lens;

fillParagraphBlock("overview", content.overview);
fillList("problem-list", content.problem);
fillParagraphBlock("solution", content.solution);
fillList("features-list", content.features);
fillList("workflow-list", content.workflow);
fillList("challenges-list", content.challenges);
fillParagraphBlock("impact", content.impact);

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
  });
  element.addEventListener("mouseleave", () => {
    cursorRing.classList.remove("active");
  });
});

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (scrollTop / scrollHeight) * 100;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
});

gsap.registerPlugin(ScrollTrigger);
gsap.from(".hero > *", {
  y: 26,
  opacity: 0,
  duration: 0.8,
  stagger: 0.1,
  ease: "power3.out"
});

gsap.utils.toArray(".reveal").forEach((block) => {
  gsap.to(block, {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: "power3.out",
    scrollTrigger: {
      trigger: block,
      start: "top 86%",
      once: true
    }
  });
});

gsap.utils.toArray(".metric, .content-card").forEach((card) => {
  card.addEventListener("mousemove", (event) => {
    const rect = card.getBoundingClientRect();
    const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 4;
    const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -4;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

const particles = [];
const particleCount = 48;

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
      size: Math.random() * 2.3 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
    if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(185, 212, 255, 0.52)";
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}

window.addEventListener("resize", () => {
  resizeCanvas();
  createParticles();
});

resizeCanvas();
createParticles();
animateParticles();
