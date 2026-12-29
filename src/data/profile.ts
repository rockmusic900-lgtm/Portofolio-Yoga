export interface MetricItem {
  value: number;
  prefix?: string;
  suffix: string;
  label: string;
  detail: string;
}

export interface ExperiencePillar {
  code: string;
  title: string;
  metric: string;
  summary: string;
  tags: string[];
}

export interface CaseStudy {
  id: string;
  index: string;
  category: string;
  year: string;
  title: string;
  subtitle: string;
  impact: string;
  description: string;
  challenge: string;
  architecture: string[];
  outcomes: string[];
  stack: string[];
  featured?: boolean;
}

export interface SkillGroup {
  id: string;
  label: string;
  eyebrow: string;
  description: string;
  items: {
    name: string;
    context: string;
  }[];
}

export const PROFILE = {
  name: "Yoga Fadli Permana",
  firstName: "Yoga",
  lastName: "Fadli Permana",
  initials: "YFP",
  role: "Senior L1 IT Support & Onsite Lead",
  specialization: "Onsite IT Support · 10+ Techs Guided",
  location: "Tangerang, Banten, Indonesia",
  timezone: "Asia/Jakarta",
  availability: "Open to Senior L1 IT Support & Onsite Lead Roles",
  // Real photo shown on battlefield hero unit, bottom Dota HUD portrait, Hero Base [Q], and Quick Resume
  avatarUrl: "/game/real-avatar.jpg" as string | null,
  realPhotoUrl: "/game/real-avatar.jpg",
  summary:
    "Senior L1 IT Support & Onsite Lead with 5+ years of enterprise field support at PT Visionet Data Internasional (assigned onsite at PT Lippo Karawaci Tbk). Resolves 150+ monthly L1 tickets, configures Cisco CUCM IP phones, handles Active Directory domain join & password resets, and guides 10+ onsite technicians across Lippo projects in Indonesia via live WhatsApp troubleshooting and an internal SOP web portal.",
  contact: {
    email: "embobyoga48@gmail.com",
    phoneDisplay: "+62 896-8915-4365",
    phoneHref: "tel:+6289689154365",
    whatsappHref: "https://wa.me/6289689154365",
    linkedinDisplay: "linkedin.com/in/yoga-fadli-permana",
    linkedinHref: "https://www.linkedin.com/in/yoga-fadli-permana",
    jobstreetDisplay: "id.jobstreet.com/id/profiles/yogafadli-permana-grrncmktlw",
    jobstreetHref: "https://id.jobstreet.com/id/profiles/yogafadli-permana-grrncmktlw",
  },
  metrics: [
    {
      value: 5,
      suffix: "+",
      label: "Years Onsite IT",
      detail: "Continuous frontline IT support at PT Lippo Karawaci Tbk via PT Visionet",
    },
    {
      value: 150,
      suffix: "+",
      label: "Monthly L1 Tickets",
      detail: "Frontline ITSM diagnostics across laptops, printers & remote sessions",
    },
    {
      value: 10,
      suffix: "+",
      label: "Techs Guided (ID)",
      detail: "Supporting 10+ field technicians across Indonesia Lippo projects via WA & SOP web",
    },
    {
      value: 1,
      prefix: "L",
      suffix: " Lead",
      label: "SLA-Driven Support",
      detail: "Fast onsite resolution, Cisco CUCM config, AD domain join & Acronis imaging",
    },
  ] as MetricItem[],
  experience: {
    role: "Customer Support Engineer",
    company: "PT Visionet Data Internasional",
    onsiteClient: "PT Lippo Karawaci Tbk",
    contract: "Onsite at PT Lippo Karawaci Tbk · Contract via PT Alfa Reka Usaha",
    period: "January 2021 — Present",
    location: "Tangerang, Banten · Onsite Multi-Site",
    pillars: [
      {
        code: "01",
        title: "Enterprise Incident & Remote Support",
        metric: "150+ tickets/mo · 95%+ SLA",
        summary:
          "Resolved 150+ monthly incidents via the ITSM ticketing portal at a 95%+ first-contact SLA rate using AnyDesk and Microsoft Teams, handling Tier-1 and Tier-2 diagnostics for workstations, peripherals, and office printers.",
        tags: ["ITSM Ticketing", "Tier-1 / Tier-2", "AnyDesk", "Microsoft Teams", "SLA Governance"],
      },
      {
        code: "02",
        title: "Identity & Access Management (IAM)",
        metric: "300+ enterprise accounts",
        summary:
          "Administered Active Directory accounts, security groups, and permission policies for 300+ employees across divisions, governing end-to-end onboarding, offboarding, and role-based access provisioning.",
        tags: ["Active Directory", "IAM", "RBAC Provisioning", "Security Groups", "Lifecycle Ops"],
      },
      {
        code: "03",
        title: "Preventive Maintenance & OS Deployment",
        metric: "-20% hardware downtime",
        summary:
          "Executed scheduled preventive maintenance, Acronis OS imaging, and system updates across workstations, office printers, and peripherals, measurably reducing unexpected hardware downtime by 20%.",
        tags: ["Acronis OS Imaging", "Endpoint Lifecycle", "Patch Management", "Fleet Health"],
      },
      {
        code: "04",
        title: "Network & IP Telephony Operations",
        metric: "Branch ↔ Data Center",
        summary:
          "Diagnosed daily LAN/WAN and VPN connectivity between branch offices and data centers, and configured enterprise IP phones via Cisco Unified Communications Manager (CUCM) to ensure reliable voice routing.",
        tags: ["Cisco CUCM", "LAN / WAN", "VPN Diagnostics", "TCP/IP", "VoIP Routing"],
      },
    ] as ExperiencePillar[],
  },
  education: {
    degree: "Bachelor of Informatics Engineering (S.Kom.)",
    institution: "Universitas Muhammadiyah Tangerang (UMT)",
    year: "Graduated 2022",
    focus: "Systems architecture, computer networking, software engineering & IT operations fundamentals.",
  },
  languages: [
    { name: "Indonesian", level: "Native Proficiency", code: "ID" },
    { name: "English", level: "Working Proficiency", code: "EN" },
  ],
  caseStudies: [
    {
      id: "it-support-lippoland",
      index: "01",
      category: "Internal IT Platform · Full-Stack",
      year: "2025 — 2026",
      title: "IT Support Lippoland",
      subtitle: "Internal Knowledge Base, SOP Hub & Troubleshooting Engine",
      impact: "Unified SOPs, troubleshooting playbooks & ticketing workflows",
      description:
        "Designed and built a dedicated web platform for enterprise IT support teams to standardize Work Instructions (SOP), document verified Tier-1/Tier-2 error fixes with screenshot galleries, and accelerate incident triage.",
      challenge:
        "Recurring workstation, printer, network, and telephony fixes were scattered across chat logs and personal notes, slowing down technician onboarding and first-contact resolution.",
      architecture: [
        "Built with Next.js 14 App Router, TypeScript, Tailwind CSS, and Supabase persistence.",
        "Instant global keyboard search (Ctrl+K / /) across error codes, SOP steps, and device categories.",
        "Role-gated Admin Panel with OTP-verified authentication, 1-click JSON database backup, and single-entry PDF export.",
        "Full-screen screenshot lightbox gallery for visual step-by-step technician verification.",
      ],
      outcomes: [
        "Centralized verified resolution steps across Hardware, Software, Network, Printer, and Telephony.",
        "Enabled rapid self-service lookup for support engineers during live remote sessions.",
        "Zero-friction read-only viewer mode for staff paired with audited admin editing.",
      ],
      stack: ["Next.js 14", "TypeScript", "Tailwind CSS", "Supabase", "GSAP", "Motion"],
      featured: true,
    },
    {
      id: "enterprise-iam-ad",
      index: "02",
      category: "Identity & Security Operations",
      year: "2021 — Present",
      title: "Active Directory & RBAC Governance",
      subtitle: "Multi-Division Identity Lifecycle for 300+ Employees",
      impact: "300+ accounts governed with zero-drift role provisioning",
      description:
        "End-to-end operational ownership of Active Directory user accounts, organizational units, security groups, and least-privilege access policies across corporate divisions.",
      challenge:
        "Frequent cross-division transfers, new-hire onboarding bursts, and timely offboarding revocations demanded repeatable, auditable identity controls.",
      architecture: [
        "Standardized role-based access provisioning templates mapped to departmental security groups.",
        "Coordinated HR-triggered onboarding and immediate offboarding credential revocation.",
        "Structured GPO and permission hygiene to keep shared resources strictly scoped.",
      ],
      outcomes: [
        "Consistent access readiness from day one for new hires across divisions.",
        "Reduced privilege creep through structured group membership reviews.",
        "Seamless alignment with corporate ITSM approval workflows.",
      ],
      stack: ["Active Directory", "IAM", "RBAC", "ITSM", "Group Policy"],
    },
    {
      id: "acronis-fleet-ops",
      index: "03",
      category: "Endpoint Engineering",
      year: "2021 — Present",
      title: "Preventive Maintenance & OS Imaging",
      subtitle: "Standardized Acronis Deployment & Hardware Reliability",
      impact: "20% reduction in unexpected workstation & peripheral downtime",
      description:
        "Proactive endpoint maintenance program combining scheduled hardware inspections, firmware/OS patching, and Acronis golden-image deployment.",
      challenge:
        "Unplanned workstation failures and slow manual OS rebuilds disrupted branch productivity and inflated Tier-2 ticket backlogs.",
      architecture: [
        "Maintained standardized Acronis OS images pre-configured with enterprise agents and drivers.",
        "Scheduled recurring preventive maintenance audits for workstations, printers, and peripherals.",
        "Tracked recurring hardware failure signatures to replace aging components proactively.",
      ],
      outcomes: [
        "Cut unexpected hardware downtime by 20% across supported operational units.",
        "Compressed workstation reprovisioning turnaround from hours to a predictable rapid cycle.",
        "Improved fleet consistency and lowered repeat ticket volume.",
      ],
      stack: ["Acronis OS Imaging", "Windows Enterprise", "Patch Management", "Endpoint Ops"],
    },
    {
      id: "cucm-network-voice",
      index: "04",
      category: "Network & Voice Infrastructure",
      year: "2021 — Present",
      title: "Multi-Site Network & Cisco CUCM",
      subtitle: "Branch-to-Data-Center Connectivity & IP Telephony",
      impact: "High-availability voice routing & rapid multi-site fault isolation",
      description:
        "Daily diagnostic operations for branch-to-data-center LAN/WAN links, VPN tunnels, and enterprise IP telephony provisioning via Cisco Unified Communications Manager.",
      challenge:
        "Multi-site business operations depend on uninterrupted voice routing and resilient VPN/LAN connectivity between branch offices and core data centers.",
      architecture: [
        "Provisioned, registered, and troubleshot enterprise Cisco IP phones via CUCM.",
        "Executed Layer-1 through Layer-3 TCP/IP diagnostics for branch LAN/WAN and VPN outages.",
        "Coordinated escalation telemetry with core infrastructure teams for rapid root-cause isolation.",
      ],
      outcomes: [
        "Sustained reliable voice call routing across corporate divisions.",
        "Accelerated mean-time-to-isolate (MTTI) for branch network and VPN incidents.",
        "Documented repeatable network and telephony troubleshooting playbooks.",
      ],
      stack: ["Cisco CUCM", "LAN / WAN", "VPN", "TCP/IP", "VoIP"],
    },
  ] as CaseStudy[],
  skillGroups: [
    {
      id: "operations",
      label: "IT Operations",
      eyebrow: "01 / SERVICE DELIVERY",
      description:
        "High-velocity enterprise incident response, SLA discipline, and multi-site hardware reliability.",
      items: [
        { name: "Enterprise Technical Support", context: "Tier-1 & Tier-2 multi-site diagnostics" },
        { name: "ITSM Ticketing Systems", context: "150+ monthly incidents tracked to closure" },
        { name: "SLA Management", context: "Sustained 95%+ first-contact resolution rate" },
        { name: "Printer & Peripheral Ops", context: "Fleet upkeep, drivers, and network spooling" },
        { name: "Preventive Maintenance", context: "Scheduled audits reducing downtime by 20%" },
      ],
    },
    {
      id: "iam-systems",
      label: "IAM & Systems",
      eyebrow: "02 / IDENTITY & ENDPOINTS",
      description:
        "Structured access control, endpoint imaging, and responsive remote intervention tooling.",
      items: [
        { name: "Active Directory", context: "300+ user accounts, OUs & security groups" },
        { name: "Identity & Access Management", context: "Onboarding, offboarding & permission policies" },
        { name: "Role-Based Provisioning", context: "Least-privilege RBAC across corporate divisions" },
        { name: "Acronis OS Imaging", context: "Golden image capture & rapid workstation deployment" },
        { name: "AnyDesk & Microsoft Teams", context: "Secure remote triage and live user resolution" },
      ],
    },
    {
      id: "network-voice",
      label: "Network & Voice",
      eyebrow: "03 / INFRASTRUCTURE",
      description:
        "Branch-to-data-center connectivity diagnostics and enterprise Cisco IP voice administration.",
      items: [
        { name: "Cisco CUCM", context: "IP phone provisioning, extensions & voice routing" },
        { name: "LAN / WAN Diagnostics", context: "Daily branch-to-DC connectivity health checks" },
        { name: "VPN Configuration", context: "Secure remote & site-to-site tunnel troubleshooting" },
        { name: "TCP/IP & DNS / DHCP", context: "Packet-level fault isolation & IP allocation" },
      ],
    },
    {
      id: "tooling",
      label: "Internal Tooling",
      eyebrow: "04 / AUTOMATION & WEB",
      description:
        "Translating Informatics Engineering foundations into practical internal web tools for IT teams.",
      items: [
        { name: "Next.js & TypeScript", context: "Built IT Support Lippoland SOP & KB platform" },
        { name: "Tailwind CSS & UI Systems", context: "Fast, keyboard-first operator interfaces" },
        { name: "Supabase & JSON Backups", context: "Structured operational data & snapshot recovery" },
        { name: "Technical Documentation", context: "Visual SOPs, flowcharts & PDF playbooks" },
      ],
    },
  ] as SkillGroup[],
  marqueeTerms: [
    "ENTERPRISE IT OPERATIONS",
    "ACTIVE DIRECTORY & IAM",
    "CISCO CUCM TELEPHONY",
    "95%+ FIRST-CONTACT SLA",
    "ACRONIS OS DEPLOYMENT",
    "ITSM INCIDENT RESPONSE",
    "INTERNAL IT TOOLING",
  ],
} as const;
