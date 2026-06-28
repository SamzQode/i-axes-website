const SOLUTION_DETAIL_FIELDS = [
  "title",
  "summary",
  "meta",
  "p1",
  "p2",
  "p3",
  "capabilitiesTitle",
  "cap1",
  "cap2",
  "cap3",
  "cap4",
  "cta",
];

const SOLUTION_DETAIL_SERVICES = {
  cloud: {
    label: "Cloud & Infrastructure",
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
  ai: {
    label: "AI & Machine Learning",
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
  digital: {
    label: "Digital Strategy & Consulting",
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
  cybersecurity: {
    label: "Cybersecurity",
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
  analytics: {
    label: "Data Analytics & BI",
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
  "custom-software": {
    label: "Custom Software Development",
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
};

function buildSolutionDetailDefaults() {
  const defaults = {};
  Object.entries(SOLUTION_DETAIL_SERVICES).forEach(([id, service]) => {
    SOLUTION_DETAIL_FIELDS.forEach((field) => {
      defaults[`solutionDetail.${id}.${field}`] = service[field];
    });
  });
  return defaults;
}

function buildSolutionDetailGroups() {
  return Object.entries(SOLUTION_DETAIL_SERVICES).map(([id, service]) => ({
    id: `solution-detail-${id}`,
    label: `Learn More — ${service.label}`,
    keys: SOLUTION_DETAIL_FIELDS.map((field) => `solutionDetail.${id}.${field}`),
  }));
}

module.exports = {
  SOLUTION_DETAIL_SERVICES,
  buildSolutionDetailDefaults,
  buildSolutionDetailGroups,
};
