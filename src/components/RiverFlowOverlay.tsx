"use client";

export default function RiverFlowOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1000 562"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          {/* Soft glow filter so water currents blend seamlessly into the painted river */}
          <filter id="riverBlurSoft" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
          <filter id="riverBlurFine" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>

          {/* Animated water caustic gradient along the diagonal river */}
          <linearGradient id="waterSheenGrad" x1="18%" y1="22%" x2="80%" y2="78%">
            <stop offset="0%" stopColor="#7DE8FF" stopOpacity="0.05" />
            <stop offset="28%" stopColor="#6EF2E0" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#9DF6FF" stopOpacity="0.42" />
            <stop offset="82%" stopColor="#4DD8E6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient id="foamGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0FBFF" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#D6FFFF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7CEEFF" stopOpacity="0.08" />
          </linearGradient>

          {/* Clip mask matching the exact river channel on battlefield-map.jpg,
              cleanly split around the stone arch bridge at ~(360..418, 212..252)
              so the water appears to flow UNDER the bridge! */}
          <mask id="riverChannelMask">
            <rect width="1000" height="562" fill="black" />
            {/* Upper pool from top-left dam down to the stone arch bridge */}
            <path
              d="M 198 134 C 228 168, 266 202, 310 218 C 335 227, 354 226, 368 232 L 352 258 C 318 248, 275 232, 232 200 C 204 178, 186 154, 182 142 Z"
              fill="white"
              filter="url(#riverBlurSoft)"
            />
            {/* Lower channel emerging from UNDER the stone arch bridge down to lower-right lagoon */}
            <path
              d="M 416 236 C 455 256, 502 288, 558 318 C 618 350, 680 370, 742 396 C 772 409, 795 426, 804 446 L 764 466 C 728 432, 686 404, 628 378 C 562 350, 496 320, 434 278 C 414 265, 404 252, 402 246 Z"
              fill="white"
              filter="url(#riverBlurSoft)"
            />
          </mask>
        </defs>

        <g mask="url(#riverChannelMask)" style={{ mixBlendMode: "screen" }}>
          {/* LAYER 1: Broad Luminous Moving Caustic Bands */}
          <path
            d="M 185 138 C 245 194, 315 228, 385 246 C 468 272, 545 322, 635 362 C 705 392, 755 418, 795 456"
            fill="none"
            stroke="url(#waterSheenGrad)"
            strokeWidth="44"
            strokeLinecap="round"
            strokeDasharray="95 65"
            filter="url(#riverBlurSoft)"
            className="river-flow-slow"
          />

          <path
            d="M 192 144 C 254 198, 322 232, 392 252 C 474 278, 552 326, 642 366 C 712 398, 762 424, 798 460"
            fill="none"
            stroke="rgba(130, 245, 255, 0.24)"
            strokeWidth="26"
            strokeLinecap="round"
            strokeDasharray="64 96"
            filter="url(#riverBlurSoft)"
            className="river-flow-med"
          />

          {/* LAYER 2: Multi-Speed Current Streamlines (faster in center, gentler near banks) */}
          {/* Center main current */}
          <path
            d="M 194 142 C 248 192, 310 226, 386 244 C 466 272, 542 320, 634 360 C 702 390, 752 418, 790 454"
            fill="none"
            stroke="url(#foamGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="36 52 20 52"
            filter="url(#riverBlurFine)"
            className="river-flow-fast"
          />

          {/* Upper-bank ribbon */}
          <path
            d="M 206 136 C 258 182, 318 214, 394 235 C 474 260, 550 308, 646 350 C 712 378, 764 406, 800 442"
            fill="none"
            stroke="rgba(186, 250, 255, 0.34)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="26 62 16 56"
            filter="url(#riverBlurFine)"
            className="river-flow-med"
          />

          {/* Lower-bank ribbon */}
          <path
            d="M 184 150 C 238 202, 302 238, 378 256 C 458 286, 534 334, 622 374 C 690 404, 740 432, 774 464"
            fill="none"
            stroke="rgba(148, 242, 232, 0.3)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="28 68 16 48"
            filter="url(#riverBlurFine)"
            className="river-flow-slow"
          />

          {/* Crisp glint sparkles drifting downstream */}
          <path
            d="M 198 145 C 252 195, 314 228, 390 248 C 470 276, 546 324, 638 364 C 706 394, 756 422, 794 458"
            fill="none"
            stroke="rgba(240, 255, 255, 0.6)"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeDasharray="6 96 4 116 8 90"
            className="river-flow-glint"
          />

          {/* LAYER 3: Subtle Bridge Emergence Foam & Stepping-Stone Ripples */}
          <ellipse
            cx="424"
            cy="252"
            rx="16"
            ry="7"
            transform="rotate(30 424 252)"
            fill="none"
            stroke="rgba(220, 252, 255, 0.45)"
            strokeWidth="1.8"
            className="river-ripple-1"
          />
          <ellipse
            cx="575"
            cy="332"
            rx="18"
            ry="7.5"
            transform="rotate(28 575 332)"
            fill="none"
            stroke="rgba(190, 248, 255, 0.36)"
            strokeWidth="1.6"
            className="river-ripple-2"
          />
          <ellipse
            cx="265"
            cy="196"
            rx="15"
            ry="6.5"
            transform="rotate(34 265 196)"
            fill="none"
            stroke="rgba(190, 248, 255, 0.34)"
            strokeWidth="1.5"
            className="river-ripple-2"
          />
          <ellipse
            cx="718"
            cy="404"
            rx="22"
            ry="9"
            transform="rotate(26 718 404)"
            fill="none"
            stroke="rgba(175, 245, 255, 0.32)"
            strokeWidth="1.6"
            className="river-ripple-1"
          />
        </g>
      </svg>
    </div>
  );
}
