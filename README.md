# Yoga Fadli Permana — Interactive Dota 2 IT Operations Portfolio

Interactive 3D Dota 2–inspired portfolio built with **Next.js 14 (App Router)**, **TypeScript**, **Three.js (WebGL)**, **Tailwind CSS**, and **Motion**.

## Features

- **Playable 3D WebGL Battle-Mage Hero** (`src/components/Hero3D.tsx`): 360° turning, 3-joint biomechanical walking stride (`Hip → Knee → Ankle`), flowing split cloak, and glowing runeblade.
- **6 Animated 3D Arcane Monuments** (`src/lib/monuments3D.ts`, `src/components/ArenaStructures3D.tsx`): Radiant Fountain (`[Q]`), Guardian Tower (`[W]`), Violet Armillary IAM Vault (`[E]`), Tesla Storm Voice Relay (`[R]`), Radiant Ancient Citadel (`[D]` — **IT Support Lippoland Hub**), and Celestial Contact Stargate (`[F]`).
- **Living Battlefield Environment**: 22 swaying 3D dark-spruce forest trees with traveling wind-gust wave physics, animated flowing river channel passing beneath the stone bridge, and authentic Dota 2 converging-chevron move orders.
- **Recruiter-Ready UX**: 1-click **Quick Resume** summary, real downloadable ATS **CV PDF** (`public/Yoga_Fadli_Permana_CV.pdf`), `Q–F` ability hover tooltips with 1:1 3D monument icons, toggleable Web Audio SFX, and a dedicated mobile quest grid (`< 768px`).

## Quick Start

```bash
cd portfolio
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

## Deployment Notes

- Set **Root Directory** to `portfolio` and **Build Command** to `npm run build` on Vercel or Netlify.
- Set `NEXT_PUBLIC_SITE_URL=https://your-live-domain.com` in your host's environment variables so LinkedIn Open Graph previews resolve your map thumbnail automatically.
