const SOLUTION_SERVICES = {
  cloud: {
    mediaKey: "service-cloud",
    imageFallback: "assets/services/service-cloud.png",
    defaults: {
      title: "Cloud & Infrastructure",
      summary:
        "Robust enterprise solutions tailored for high-growth environments and legacy migration.",
      meta: "Cloud and infrastructure services by innovative axes — migration, modernization, and scalable architecture.",
      p1:
        "We help organizations move beyond lift-and-shift to truly cloud-native operations. Our teams assess your current estate, define a pragmatic migration roadmap, and implement architectures that balance performance, resilience, and cost control.",
      p2:
        "From hybrid environments to multi-cloud strategies, we design landing zones, container platforms, and observability stacks that give your engineers confidence to ship faster. Every engagement includes security baselines, automation, and FinOps practices from day one.",
      p3:
        "Whether you are modernizing legacy workloads or scaling a product for global demand, we deliver infrastructure that grows with your business — without sacrificing reliability or governance.",
      capabilitiesTitle: "What We Deliver",
      cap1: "Cloud migration and legacy modernization",
      cap2: "Kubernetes, containers, and serverless platforms",
      cap3: "Multi-cloud and hybrid architecture design",
      cap4: "FinOps, monitoring, and 24/7 operational readiness",
      cta: "Discuss Cloud Strategy",
    },
  },
  ai: {
    mediaKey: "service-ai",
    imageFallback: "assets/services/service-ai.png",
    defaults: {
      title: "AI & Machine Learning",
      summary:
        "Leverage modern machine learning to automate complex workflows and gain predictive business insights.",
      meta: "AI and machine learning solutions by innovative axes — automation, predictive analytics, and intelligent systems.",
      p1:
        "Artificial intelligence is only valuable when it solves real business problems. We work with your teams to identify high-impact use cases, prepare data pipelines, and deploy models that integrate cleanly into existing products and operations.",
      p2:
        "Our practice spans intelligent automation, natural language interfaces, computer vision, and predictive analytics. We prioritize explainability, governance, and measurable ROI so AI investments translate into operational advantage — not experiments that stall in production.",
      p3:
        "From proof-of-concept to enterprise-scale MLOps, we build the full stack: data engineering, model training, deployment pipelines, and continuous monitoring that keeps performance reliable over time.",
      capabilitiesTitle: "What We Deliver",
      cap1: "Workflow automation and intelligent agents",
      cap2: "Predictive analytics and forecasting models",
      cap3: "MLOps pipelines and model governance",
      cap4: "AI strategy, readiness assessments, and training",
      cta: "Explore AI Solutions",
    },
  },
  digital: {
    mediaKey: "service-digital",
    imageFallback: "assets/services/service-digital.png",
    defaults: {
      title: "Digital Strategy & Consulting",
      summary:
        "Expert consultants design the roadmap for your digital journey, ensuring alignment with business goals.",
      meta: "Digital strategy and consulting by innovative axes — transformation roadmaps aligned to business outcomes.",
      p1:
        "Transformation starts with clarity. We partner with leadership teams to assess current capabilities, define target operating models, and build roadmaps that connect technology investments to revenue, efficiency, and customer experience goals.",
      p2:
        "Our consultants bring deep experience across regulated industries, high-growth startups, and global enterprises. We facilitate workshops, benchmark maturity, and produce actionable plans your teams can execute — not shelf-ware strategy documents.",
      p3:
        "We stay engaged through implementation, ensuring priorities shift when markets change and that every initiative delivers measurable progress toward your north-star metrics.",
      capabilitiesTitle: "What We Deliver",
      cap1: "Digital maturity assessments and benchmarking",
      cap2: "Transformation roadmaps and business case development",
      cap3: "Operating model and organizational design",
      cap4: "Program governance and executive steering support",
      cta: "Plan Your Transformation",
    },
  },
  cybersecurity: {
    mediaKey: "service-cybersecurity",
    imageFallback: "assets/services/service-cybersecurity.png",
    defaults: {
      title: "Cybersecurity",
      summary:
        "Protect your digital assets with enterprise-grade security architecture, compliance, and continuous monitoring.",
      meta: "Cybersecurity services by innovative axes — zero-trust architecture, compliance, and threat resilience.",
      p1:
        "Security cannot be bolted on after the fact. We embed protection into every layer of your technology stack — identity, network, application, and data — using zero-trust principles and industry best practices tailored to your risk profile.",
      p2:
        "Our teams conduct assessments, penetration testing, and compliance gap analysis against frameworks including ISO 27001, SOC 2, and regional regulations. We then implement remediation programs that prioritize the vulnerabilities that matter most to your business.",
      p3:
        "Beyond initial hardening, we help you build security operations that detect, respond, and recover from incidents quickly — minimizing downtime and protecting customer trust.",
      capabilitiesTitle: "What We Deliver",
      cap1: "Security assessments and penetration testing",
      cap2: "Zero-trust architecture and IAM modernization",
      cap3: "Compliance readiness (SOC 2, ISO, GDPR)",
      cap4: "SIEM, incident response, and security training",
      cta: "Strengthen Your Security",
    },
  },
  analytics: {
    mediaKey: "service-analytics",
    imageFallback: "assets/services/service-analytics.png",
    defaults: {
      title: "Data Analytics & BI",
      summary:
        "Turn raw data into actionable intelligence with modern analytics platforms and executive dashboards.",
      meta: "Data analytics and business intelligence by innovative axes — dashboards, data platforms, and insights.",
      p1:
        "Data is your competitive edge when it is accessible, trusted, and timely. We design modern data platforms that consolidate siloed sources, establish governance, and deliver self-service analytics to the teams who need answers fastest.",
      p2:
        "From warehouse and lakehouse architecture to real-time streaming pipelines, we build the foundation. On top, we create executive dashboards, operational reports, and embedded analytics that drive decisions at every level of the organization.",
      p3:
        "Our approach emphasizes data quality, lineage, and privacy — so insights remain accurate as your business scales and regulations evolve.",
      capabilitiesTitle: "What We Deliver",
      cap1: "Data warehouse and lakehouse implementation",
      cap2: "Executive dashboards and self-service BI",
      cap3: "Real-time analytics and streaming pipelines",
      cap4: "Data governance, quality, and privacy programs",
      cta: "Unlock Your Data",
    },
  },
  "custom-software": {
    mediaKey: "service-custom-software",
    imageFallback: "assets/services/service-custom-software.png",
    defaults: {
      title: "Custom Software Development",
      summary:
        "Bespoke applications engineered for performance, maintainability, and long-term product success.",
      meta: "Custom software development by innovative axes — web, mobile, and enterprise applications.",
      p1:
        "Off-the-shelf tools rarely fit unique workflows. We build custom software that matches how your business actually operates — from customer-facing products to internal platforms that eliminate manual work and unlock new revenue streams.",
      p2:
        "Our engineering teams follow agile delivery with strong DevOps practices: automated testing, CI/CD pipelines, and clean architecture that makes future enhancements straightforward. We choose technologies based on your constraints, not our preferences.",
      p3:
        "Whether you need a greenfield product, a legacy rewrite, or integration layers between critical systems, we deliver software that is secure, scalable, and built to last.",
      capabilitiesTitle: "What We Deliver",
      cap1: "Web and mobile application development",
      cap2: "API design and system integration",
      cap3: "Legacy modernization and re-platforming",
      cap4: "DevOps, QA automation, and ongoing support",
      cta: "Build With Us",
    },
  },
};

function getServiceId() {
  const params = new URLSearchParams(window.location.search);
  return String(params.get("service") || "").trim().toLowerCase();
}

function contentKey(serviceId, field) {
  return `solutionDetail.${serviceId}.${field}`;
}

function pick(content, serviceId, field, fallback) {
  const key = contentKey(serviceId, field);
  const value = content?.[key];
  return value != null && String(value).trim() !== "" ? value : fallback;
}

async function loadSolutionDetail() {
  const serviceId = getServiceId();
  const config = SOLUTION_SERVICES[serviceId];
  const locale = window.iAxesI18n?.getLocale?.() || "en";
  const solutionsPath = locale === "ar" ? "/ar/solutions.html" : "/solutions.html";

  if (!config) {
    window.location.replace(solutionsPath);
    return;
  }

  let content = {};
  let mediaSlots = {};

  if (window.__LOCALE_CONTENT__?.[locale]) {
    content = { ...window.__LOCALE_CONTENT__[locale] };
  }

  try {
    const [contentResponse, mediaResponse] = await Promise.all([
      Object.keys(content).length ? Promise.resolve(null) : fetch(`/api/content?locale=${locale}`),
      fetch("/api/media"),
    ]);
    if (contentResponse?.ok) {
      const data = await contentResponse.json();
      content = data.content || {};
    } else if (!Object.keys(content).length && locale === "ar") {
      const fallback = await fetch("/locales/ar.json");
      if (fallback.ok) content = await fallback.json();
    }
    if (mediaResponse.ok) {
      const data = await mediaResponse.json();
      mediaSlots = data.slots || {};
    }
  } catch (error) {
    console.warn("Could not load solution detail content:", error);
  }

  const d = config.defaults;
  const title = pick(content, serviceId, "title", d.title);
  const summary = pick(content, serviceId, "summary", d.summary);
  const meta = pick(content, serviceId, "meta", d.meta);
  const p1 = pick(content, serviceId, "p1", d.p1);
  const p2 = pick(content, serviceId, "p2", d.p2);
  const p3 = pick(content, serviceId, "p3", d.p3);
  const capabilitiesTitle = pick(content, serviceId, "capabilitiesTitle", d.capabilitiesTitle);
  const cap1 = pick(content, serviceId, "cap1", d.cap1);
  const cap2 = pick(content, serviceId, "cap2", d.cap2);
  const cap3 = pick(content, serviceId, "cap3", d.cap3);
  const cap4 = pick(content, serviceId, "cap4", d.cap4);
  const cta = pick(content, serviceId, "cta", d.cta);

  document.title = `${title} | innovative axes`;

  const metaEl = document.querySelector("[data-solution-meta]");
  if (metaEl) metaEl.content = meta;

  const ogTitle = document.querySelector("[data-og-title]");
  const ogDescription = document.querySelector("[data-og-description]");
  const twitterTitle = document.querySelector("[data-twitter-title]");
  const twitterDescription = document.querySelector("[data-twitter-description]");
  const pageTitle = `${title} | innovative axes`;

  if (ogTitle) ogTitle.content = pageTitle;
  if (ogDescription) ogDescription.content = summary;
  if (twitterTitle) twitterTitle.content = pageTitle;
  if (twitterDescription) twitterDescription.content = summary;

  const setText = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = value;
  };

  setText("[data-solution-breadcrumb]", title);
  setText("[data-solution-title]", title);
  setText("[data-solution-summary]", summary);
  setText("[data-solution-p1]", p1);
  setText("[data-solution-p2]", p2);
  setText("[data-solution-p3]", p3);
  setText("[data-solution-capabilities-title]", capabilitiesTitle);
  setText("[data-solution-cap1]", cap1);
  setText("[data-solution-cap2]", cap2);
  setText("[data-solution-cap3]", cap3);
  setText("[data-solution-cap4]", cap4);
  setText("[data-solution-cta]", cta);

  setText("[data-ui-breadcrumb-solutions]", content["ui.breadcrumb.solutions"] || "Solutions");
  setText("[data-ui-all-solutions]", content["ui.allSolutions"] || "← All Solutions");

  const breadcrumbLink = document.querySelector("[data-solution-breadcrumb-link]");
  if (breadcrumbLink) breadcrumbLink.href = solutionsPath;
  const allSolutionsLink = document.querySelector("[data-ui-all-solutions-link]");
  if (allSolutionsLink) allSolutionsLink.href = solutionsPath;

  const img = document.querySelector("[data-solution-image]");
  if (img) {
    const slot = mediaSlots[config.mediaKey];
    img.src = slot?.url || config.imageFallback;
    img.alt = slot?.alt || title;
    img.dataset.mediaKey = config.mediaKey;
  }
}

document.addEventListener("DOMContentLoaded", loadSolutionDetail);
