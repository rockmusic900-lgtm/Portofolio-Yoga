export type ShrineIconId =
  | "fountain"
  | "incident"
  | "iam"
  | "network"
  | "lippoland"
  | "portal";

export interface ArenaShrine {
  id: string;
  hotkey: "Q" | "W" | "E" | "R" | "D" | "F";
  shortLabel: string;
  title: string;
  subtitle: string;
  /** Crisp 1-line preview shown in the Dota 2 ability hover tooltip */
  hoverSummary: string;
  zone: string;
  statBadge: string;
  xpReward: string;
  icon: ShrineIconId;
  /** Path to painterly structure artwork in portfolio/public/game/ */
  imageUrl: string;
  accent: string;
  /** Position in arena percentage coordinates (0-100) aligned to battlefield-map.jpg landmarks */
  x: number;
  y: number;
  bullets: string[];
  tags: string[];
  period?: string;
  isContact?: boolean;
  isFeatured?: boolean;
}

export const GAME_ASSETS = {
  mapUrl: "/game/battlefield-map.jpg",
  heroPortraitUrl: "/game/hero-portrait.jpg",
} as const;

/** Lane connections between shrines (pairs of shrine IDs) */
export const ARENA_LANES: [string, string][] = [
  ["fountain", "incident"],
  ["fountain", "iam"],
  ["fountain", "network"],
  ["incident", "lippoland"],
  ["iam", "lippoland"],
  ["network", "portal"],
  ["lippoland", "portal"],
];

export const ARENA_SHRINES: ArenaShrine[] = [
  {
    id: "fountain",
    hotkey: "Q",
    shortLabel: "Hero Base",
    title: "Yoga Fadli Permana",
    subtitle: "Senior L1 IT Support & Onsite Lead",
    hoverSummary:
      "5+ years onsite IT Support at PT Lippo Karawaci Tbk · Guiding 10+ Lippo technicians · S.Kom. (UMT '22).",
    zone: "RADIANT FOUNTAIN · PROFILE",
    statBadge: "5+ YRS L1",
    xpReward: "+100 BASE XP",
    icon: "fountain",
    imageUrl: "/game/base-fountain.jpg",
    accent: "#10E5A0",
    x: 15,
    y: 78,
    period: "Jan 2021 – Present · Tangerang, Banten",
    bullets: [
      "Senior L1 IT Support & Onsite Lead at PT Visionet Data Internasional, assigned onsite at PT Lippo Karawaci Tbk (contract via PT Alfa Reka Usaha).",
      "Bachelor of Informatics Engineering (S.Kom.) — Universitas Muhammadiyah Tangerang (2022).",
      "Based in Tangerang, Banten · Indonesian (Native) & English (Working Proficiency).",
    ],
    tags: ["Senior L1 Support", "Onsite Lead", "Cisco CUCM", "Active Directory"],
  },
  {
    id: "incident",
    hotkey: "W",
    shortLabel: "L1 ITSM Ops",
    title: "L1 Frontline & Remote Support",
    subtitle: "SLA-Driven Daily Incident Resolution",
    hoverSummary:
      "150+ monthly L1 tickets resolved onsite & remotely via AnyDesk and Microsoft Teams.",
    zone: "TOP LANE TOWER · WORK HISTORY",
    statBadge: "150+ / MO",
    xpReward: "+150 SLA XP",
    icon: "incident",
    imageUrl: "/game/work-tower.jpg",
    accent: "#38BDF8",
    x: 16,
    y: 25,
    period: "Jan 2021 – Present · L1 Frontline",
    bullets: [
      "Resolved 150+ monthly L1 incidents through the ITSM ticketing portal with strict focus on fast SLA turnaround.",
      "Delivered live remote troubleshooting for users via AnyDesk and Microsoft Teams.",
      "Handled daily workstation, software, office printer, and peripheral troubleshooting across corporate divisions.",
    ],
    tags: ["L1 Diagnostics", "ITSM Ticketing", "AnyDesk", "Microsoft Teams", "Printers & PCs"],
  },
  {
    id: "iam",
    hotkey: "E",
    shortLabel: "Tech Lead",
    title: "Nationwide Technician Guidance",
    subtitle: "Supporting 10+ Onsite Techs Across Indonesia",
    hoverSummary:
      "Guiding 10+ Lippo project technicians across Indonesia via live WhatsApp troubleshooting & SOP guides to hit SLA.",
    zone: "MID BRIDGE VAULT · LEADERSHIP",
    statBadge: "10+ TECHS",
    xpReward: "+300 LEAD XP",
    icon: "iam",
    imageUrl: "/game/iam-vault.jpg",
    accent: "#A78BFA",
    x: 42,
    y: 44,
    period: "Onsite Lead · Indonesia Lippo Projects",
    bullets: [
      "Guide 10+ junior and field technicians across Lippo projects nationwide in Indonesia during live user visits.",
      "Provide rapid troubleshooting direction via private WhatsApp support so onsite technicians close cases faster and protect SLA.",
      "Turn recurring field issues into clear step-by-step guides so junior technicians solve repeat problems independently.",
    ],
    tags: ["10+ Technicians", "SLA Coaching", "Live WA Support", "Onboarding", "SOP Standardization"],
  },
  {
    id: "network",
    hotkey: "R",
    shortLabel: "AD & CUCM",
    title: "Cisco CUCM, AD Domain & Imaging",
    subtitle: "IP Telephony, Laptop Domain Join & Maintenance",
    hoverSummary:
      "Cisco CUCM IP phone config, Active Directory password reset & laptop domain join, LAN/VPN checks & Acronis imaging.",
    zone: "BOT LANE RELAY · TECHNICAL OPS",
    statBadge: "CUCM & AD",
    xpReward: "+200 TECH XP",
    icon: "network",
    imageUrl: "/game/network-relay.jpg",
    accent: "#F59E0B",
    x: 54,
    y: 80,
    period: "Jan 2021 – Present · Hardware & Voice",
    bullets: [
      "Configured enterprise IP phones and extensions via Cisco Unified Communications Manager (CUCM).",
      "Handled Active Directory password resets, domain joins, and AD user profile setup on employee laptops.",
      "Performed L1 LAN/VPN connectivity checks, preventive hardware maintenance, and Acronis OS imaging for faster PC rebuilds.",
    ],
    tags: ["Cisco CUCM", "AD Domain Join", "Password Reset", "Acronis Imaging", "LAN / VPN Checks"],
  },
  {
    id: "lippoland",
    hotkey: "D",
    shortLabel: "Lippoland KB",
    title: "IT Support Lippoland Hub",
    subtitle: "Troubleshooting Web Guide Built for 10+ Field Techs",
    hoverSummary:
      "Internal web portal built for 10+ Lippo technicians to look up verified fixes fast during user visits.",
    zone: "ANCIENT CITADEL · TEAM TOOLING",
    statBadge: "TEAM GUIDE",
    xpReward: "+500 BUILD XP",
    icon: "lippoland",
    imageUrl: "/game/ancient-core.jpg",
    accent: "#10E5A0",
    x: 78,
    y: 23,
    period: "Built for Lippo Project Technicians (2025 – 2026)",
    isFeatured: true,
    bullets: [
      "Built specifically so 10+ onsite technicians across Indonesia can read verified case solutions fast while visiting users.",
      "Centralized real Hardware, Software, Network, Printer & Telephony work instructions with instant Ctrl+K search and screenshot steps.",
      "Designed to reduce repeat WhatsApp escalations and help junior techs hit SLA faster with OTP-protected admin updates.",
    ],
    tags: ["Next.js 14", "TypeScript", "Supabase", "Team SOP Guide", "Ctrl+K Search"],
  },
  {
    id: "portal",
    hotkey: "F",
    shortLabel: "Contact",
    title: "Direct Contact & Recruitment",
    subtitle: "Fastest Channels to Reach Yoga",
    hoverSummary:
      "Direct LinkedIn, JobStreet, copy email & WhatsApp (+62 896-8915-4365) — finish 6/6 to unlock CV PDF.",
    zone: "RUNE PORTAL · CONNECT",
    statBadge: "DIRECT LINK",
    xpReward: "+MAX XP",
    icon: "portal",
    imageUrl: "/game/contact-portal.jpg",
    accent: "#FB7185",
    x: 86,
    y: 74,
    isContact: true,
    bullets: [
      "Open to Senior L1 IT Support, Onsite IT Lead, Service Desk Lead, and Enterprise Helpdesk roles.",
      "Available for Tangerang, Greater Jakarta (Jabodetabek), hybrid, or remote teams.",
    ],
    tags: ["Tangerang, Banten", "Jakarta Metro", "On-Site / Hybrid", "Remote Ready"],
  },
];
