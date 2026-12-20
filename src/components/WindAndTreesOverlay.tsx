"use client";

const DRIFTING_LEAVES = [
  { startX: "8%", startY: "18%", delay: "0s", duration: "11s", size: 8, color: "#4E8B57" },
  { startX: "22%", startY: "10%", delay: "2.4s", duration: "13s", size: 7, color: "#68A361" },
  { startX: "4%", startY: "42%", delay: "4.8s", duration: "12s", size: 8, color: "#8BA858" },
  { startX: "34%", startY: "22%", delay: "1.5s", duration: "14s", size: 6.5, color: "#5C965E" },
  { startX: "15%", startY: "62%", delay: "6.2s", duration: "11.5s", size: 7.5, color: "#76A85E" },
  { startX: "48%", startY: "16%", delay: "3.7s", duration: "13.5s", size: 7, color: "#A29B5C" },
  { startX: "28%", startY: "74%", delay: "7.8s", duration: "12.5s", size: 8, color: "#548D5A" },
  { startX: "60%", startY: "34%", delay: "5.1s", duration: "14.5s", size: 6.5, color: "#8E8F5B" },
  { startX: "12%", startY: "32%", delay: "9.0s", duration: "12.8s", size: 7, color: "#679F62" },
];

export default function WindAndTreesOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle Drifting Cloud / Canopy Sunlight Dapple */}
      <div className="wind-cloud-dapple pointer-events-none absolute -inset-1/2 opacity-[0.09]" />

      {/* Delicate Translucent Wind Gust Ribbons Sweeping Across the Valley */}
      <svg
        viewBox="0 0 1000 562"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="windGustGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D8F8EE" stopOpacity="0" />
            <stop offset="45%" stopColor="#D8F8EE" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#B8EFE0" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#D8F8EE" stopOpacity="0" />
          </linearGradient>

          <filter id="gustBlur" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
        </defs>

        <g filter="url(#gustBlur)" style={{ mixBlendMode: "screen" }}>
          <path
            d="M 40 155 C 180 128, 310 190, 470 165 C 580 148, 660 175, 760 152"
            fill="none"
            stroke="url(#windGustGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="130 670"
            className="wind-gust-1"
          />
          <path
            d="M 110 355 C 260 326, 410 388, 575 358 C 700 336, 810 368, 930 342"
            fill="none"
            stroke="url(#windGustGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="110 690"
            className="wind-gust-2"
          />
          <path
            d="M 180 465 C 330 442, 460 486, 635 456 C 740 438, 845 462, 960 438"
            fill="none"
            stroke="url(#windGustGrad)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="95 705"
            className="wind-gust-3"
          />
        </g>
      </svg>

      {/* REALISTIC DRIFTING & TUMBLING FOREST LEAVES */}
      {DRIFTING_LEAVES.map((leaf, i) => (
        <svg
          key={i}
          viewBox="0 0 16 10"
          className="wind-leaf-drift absolute"
          style={{
            left: leaf.startX,
            top: leaf.startY,
            width: leaf.size * 1.4,
            height: leaf.size,
            animationDelay: leaf.delay,
            animationDuration: leaf.duration,
          }}
        >
          <path
            d="M 1 5 Q 7 0 15 4.5 Q 8 10 1 5 Z"
            fill={leaf.color}
            fillOpacity="0.72"
          />
          <path
            d="M 2 5 Q 8 4.8 14 4.6"
            stroke="rgba(220,245,200,0.45)"
            strokeWidth="0.7"
            fill="none"
          />
        </svg>
      ))}
    </div>
  );
}
