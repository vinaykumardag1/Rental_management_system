"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Flame,
  WifiOff,
  Check,
  X,
  Sparkles,
  MessageCircleWarning,
} from "lucide-react";

export interface MemeItem {
  id: string;
  tag: string;
  title: string;
  reference: string;
  topText: string;
  bottomText: string;
  renderScene: () => React.ReactNode;
}

const MEME_LIST: MemeItem[] = [
  {
    id: "this-is-fine",
    tag: "CLASSIC MEME #01",
    title: "This Is Fine (PG Edition)",
    reference: "KC Green • This Is Fine Dog",
    topText: "Room 404 missing, Wi-Fi down, geyser cold, and WhatsApp rent reminder just pinged.",
    bottomText: "Caretaker sitting with morning chai: \"This is fine.\"",
    renderScene: () => (
      <div className="relative h-52 w-full overflow-hidden rounded-xl border border-amber-500/20 bg-gradient-to-b from-slate-900 via-amber-950/20 to-orange-950/30 p-4 flex items-center justify-center">
        {/* Background floating PG alerts */}
        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[10px] font-bold text-rose-300">
          <WifiOff className="h-3 w-3" />
          PG_WiFi_5G: No Internet
        </div>
        <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
          <MessageCircleWarning className="h-3 w-3" />
          Rent Due: 1st
        </div>

        {/* Stylized flames */}
        <div className="absolute bottom-0 inset-x-0 flex justify-around opacity-60 pointer-events-none">
          <Flame className="h-12 w-12 text-amber-500/70 animate-pulse" />
          <Flame className="h-16 w-16 text-orange-500/60" />
          <Flame className="h-10 w-10 text-rose-500/70 animate-pulse" />
          <Flame className="h-14 w-14 text-amber-400/60" />
        </div>

        {/* Custom SVG "This is fine" Dog at table */}
        <svg viewBox="0 0 240 150" className="relative z-10 h-40 w-60 drop-shadow-xl" aria-label="This is fine dog meme illustration">
          {/* Table */}
          <rect x="42" y="108" width="156" height="10" rx="4" fill="#334155" />
          <rect x="60" y="118" width="10" height="28" rx="2" fill="#1e293b" />
          <rect x="170" y="118" width="10" height="28" rx="2" fill="#1e293b" />

          {/* Speech bubble */}
          <rect x="136" y="18" width="88" height="32" rx="10" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M148 50 L140 60 L158 50 Z" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="180" y="38" textAnchor="middle" fill="#fbbf24" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            &quot;This is fine.&quot;
          </text>

          {/* Dog Body */}
          <path d="M84 108 C84 82, 128 82, 128 108 Z" fill="#d97706" />
          {/* Dog Head */}
          <ellipse cx="106" cy="70" rx="24" ry="21" fill="#f59e0b" />
          {/* Ears */}
          <ellipse cx="83" cy="68" rx="6" ry="13" transform="rotate(14 83 68)" fill="#92400e" />
          <ellipse cx="129" cy="68" rx="6" ry="13" transform="rotate(-14 129 68)" fill="#92400e" />
          {/* Tiny Bowler Hat */}
          <ellipse cx="106" cy="50" rx="19" ry="4" fill="#1e293b" />
          <path d="M94 50 C94 35, 118 35, 118 50 Z" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
          {/* Big calm eyes */}
          <circle cx="97" cy="67" r="4.5" fill="#ffffff" />
          <circle cx="115" cy="67" r="4.5" fill="#ffffff" />
          <circle cx="98" cy="67" r="2" fill="#0f172a" />
          <circle cx="116" cy="67" r="2" fill="#0f172a" />
          {/* Snout & Smile */}
          <ellipse cx="106" cy="77" rx="9" ry="6" fill="#fde68a" />
          <ellipse cx="106" cy="74" rx="4" ry="2.5" fill="#0f172a" />
          <path d="M101 80 Q106 83 111 80" stroke="#0f172a" strokeWidth="1.5" fill="none" strokeLinecap="round" />

          {/* Chai / Coffee Mug */}
          <rect x="140" y="90" width="18" height="18" rx="3" fill="#e2e8f0" />
          <path d="M158 94 C165 94, 165 104, 158 104" stroke="#e2e8f0" strokeWidth="2.5" fill="none" />
          <path d="M145 84 Q147 78 145 73" stroke="#94a3b8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M152 84 Q154 78 152 73" stroke="#94a3b8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    ),
  },
  {
    id: "spiderman-pointing",
    tag: "CLASSIC MEME #02",
    title: "Who Lost Room 404?",
    reference: "1967 Spider-Man Pointing Meme",
    topText: "Browser -> Server -> PG Caretaker pointing fingers at each other:",
    bottomText: "\"Wait... I thought YOU allocated Room 404!\"",
    renderScene: () => (
      <div className="relative h-52 w-full overflow-hidden rounded-xl border border-indigo-500/20 bg-gradient-to-br from-slate-900 via-indigo-950/25 to-cyan-950/25 p-4 flex items-center justify-center">
        <div className="absolute top-3 left-1/2 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-1 text-[11px] font-mono font-bold text-amber-300">
          ROOM #404 • BED_INDEX: NULL
        </div>

        <svg viewBox="0 0 260 150" className="h-40 w-64 mt-4" aria-label="Spider-Man pointing meme illustration">
          {/* Left Figure (Browser) */}
          <g transform="translate(26, 30)">
            <rect x="8" y="42" width="32" height="50" rx="10" fill="#ef4444" />
            <rect x="13" y="55" width="22" height="32" rx="4" fill="#2563eb" />
            <circle cx="24" cy="24" r="16" fill="#ef4444" />
            {/* Eyes */}
            <path d="M14 21 L22 25 L15 28 Z" fill="#ffffff" />
            <path d="M34 21 L26 25 L33 28 Z" fill="#ffffff" />
            {/* Pointing arm right */}
            <path d="M36 52 L82 48" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
            <circle cx="84" cy="48" r="4" fill="#ef4444" />
            <text x="24" y="108" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="700">BROWSER</text>
          </g>

          {/* Center '?' burst */}
          <circle cx="130" cy="76" r="14" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="130" y="81" textAnchor="middle" fill="#22d3ee" fontSize="14" fontWeight="900">404</text>

          {/* Right Figure (Server/Ledger) */}
          <g transform="translate(186, 30)">
            <rect x="8" y="42" width="32" height="50" rx="10" fill="#10b981" />
            <rect x="13" y="55" width="22" height="32" rx="4" fill="#0f766e" />
            <circle cx="24" cy="24" r="16" fill="#10b981" />
            {/* Eyes */}
            <path d="M14 21 L22 25 L15 28 Z" fill="#ffffff" />
            <path d="M34 21 L26 25 L33 28 Z" fill="#ffffff" />
            {/* Pointing arm left */}
            <path d="M12 52 L-34 48" stroke="#10b981" strokeWidth="8" strokeLinecap="round" />
            <circle cx="-36" cy="48" r="4" fill="#10b981" />
            <text x="24" y="108" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="700">LEDGER</text>
          </g>
        </svg>
      </div>
    ),
  },
  {
    id: "surprised-pikachu",
    tag: "CLASSIC MEME #03",
    title: "Surprised Pikachu",
    reference: "Surprised Pikachu Meme",
    topText: "Types a totally made-up URL instead of checking the PG dashboard.",
    bottomText: "RentPGMS: \"404 — Room Not Found.\"   You:",
    renderScene: () => (
      <div className="relative h-52 w-full overflow-hidden rounded-xl border border-yellow-500/20 bg-gradient-to-b from-slate-900 via-yellow-950/15 to-slate-950 p-4 flex items-center justify-center">
        <div className="absolute top-3 right-3 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2.5 py-0.5 text-[10px] font-bold text-yellow-300">
          SHOCKED.JPG
        </div>

        <svg viewBox="0 0 200 150" className="h-44 w-56" aria-label="Surprised Pikachu style meme illustration">
          {/* Ears */}
          <path d="M68 48 L48 14 L82 36 Z" fill="#facc15" />
          <path d="M48 14 L57 29 L66 24 Z" fill="#0f172a" />
          <path d="M132 48 L152 14 L118 36 Z" fill="#facc15" />
          <path d="M152 14 L143 29 L134 24 Z" fill="#0f172a" />

          {/* Body / Shoulders */}
          <path d="M56 146 C58 110, 142 110, 144 146 Z" fill="#eab308" />
          {/* Head */}
          <circle cx="100" cy="78" r="42" fill="#facc15" />
          {/* Rosy cheeks */}
          <circle cx="71" cy="86" r="8" fill="#ef4444" opacity="0.85" />
          <circle cx="129" cy="86" r="8" fill="#ef4444" opacity="0.85" />
          {/* Eyes */}
          <circle cx="83" cy="68" r="6" fill="#0f172a" />
          <circle cx="85" cy="66" r="2" fill="#ffffff" />
          <circle cx="117" cy="68" r="6" fill="#0f172a" />
          <circle cx="119" cy="66" r="2" fill="#ffffff" />
          {/* Tiny nose */}
          <polygon points="98,77 102,77 100,80" fill="#0f172a" />
          {/* Iconic :O shocked mouth */}
          <ellipse cx="100" cy="94" rx="7" ry="9" fill="#991b1b" stroke="#0f172a" strokeWidth="1.5" />
          <ellipse cx="100" cy="97" rx="5" ry="4" fill="#f87171" />
        </svg>
      </div>
    ),
  },
  {
    id: "drake-format",
    tag: "CLASSIC MEME #04",
    title: "The RentPGMS Upgrade",
    reference: "Hotline Bling Decision Meme",
    topText: "Stop wandering around empty corridors in the dark.",
    bottomText: "Even Drake approves heading back to the Home dashboard.",
    renderScene: () => (
      <div className="h-52 w-full overflow-hidden rounded-xl border border-emerald-500/20 bg-slate-950/80 grid grid-rows-2 divide-y divide-slate-800">
        {/* Top panel: Nope */}
        <div className="flex items-center gap-3 px-4 py-2 bg-rose-950/15">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <X className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Hard Pass</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-300">
              Keeping PG rooms in messy Excel sheets &amp; landing on 404 URLs
            </p>
          </div>
        </div>

        {/* Bottom panel: Yes */}
        <div className="flex items-center gap-3 px-4 py-2 bg-emerald-950/20">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
            <Check className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Certified Genius</p>
            <p className="text-xs sm:text-sm font-semibold text-white">
              Clicking &quot;Back to Home&quot; &amp; automating rent, UPI QRs, and beds
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "woman-yelling-cat",
    tag: "CLASSIC MEME #05",
    title: "Broker Promise vs Ledger",
    reference: "Woman Yelling at a Cat Meme",
    topText: "\"The broker promised a sea-facing Room 404 with balcony!\"",
    bottomText: "RentPGMS Reception Cat: \"Bro, this is a 404 page.\"",
    renderScene: () => (
      <div className="h-52 w-full overflow-hidden rounded-xl border border-cyan-500/20 bg-slate-950/80 grid grid-cols-2 divide-x divide-slate-800">
        {/* Left: Outraged Tenant */}
        <div className="relative flex flex-col items-center justify-center p-3 bg-gradient-to-br from-rose-950/20 to-slate-900">
          <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-rose-300">
            Tenant
          </span>
          <svg viewBox="0 0 110 90" className="h-24 w-28" aria-label="Pointing tenant meme side">
            <circle cx="42" cy="30" r="14" fill="#fde68a" />
            <path d="M24 78 C24 52, 60 52, 60 78 Z" fill="#ec4899" />
            {/* Pointing hand */}
            <path d="M58 58 L94 46" stroke="#fde68a" strokeWidth="6" strokeLinecap="round" />
            {/* Shouting mouth */}
            <circle cx="46" cy="34" r="4" fill="#991b1b" />
            <circle cx="38" cy="27" r="2" fill="#0f172a" />
            <circle cx="47" cy="27" r="2" fill="#0f172a" />
          </svg>
          <span className="text-[11px] font-medium text-slate-300 text-center leading-tight">
            &quot;Where is Room 404?!&quot;
          </span>
        </div>

        {/* Right: Unbothered Reception Cat */}
        <div className="relative flex flex-col items-center justify-center p-3 bg-gradient-to-bl from-emerald-950/20 to-slate-900">
          <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            PG Ledger Cat
          </span>
          <svg viewBox="0 0 110 90" className="h-24 w-28" aria-label="Smug cat behind desk meme side">
            {/* Cat ears */}
            <polygon points="34,26 42,8 50,24" fill="#f8fafc" />
            <polygon points="60,24 68,8 76,26" fill="#f8fafc" />
            {/* Cat head */}
            <ellipse cx="55" cy="36" rx="22" ry="18" fill="#f8fafc" />
            {/* Smug squint eyes */}
            <path d="M43 34 L50 36 L43 38" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M67 34 L60 36 L67 38" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />
            <polygon points="53,40 57,40 55,43" fill="#f472b6" />
            {/* Desk + Tiny salad/ledger */}
            <rect x="14" y="58" width="82" height="22" rx="4" fill="#1e293b" stroke="#334155" />
            <rect x="38" y="52" width="34" height="8" rx="4" fill="#10b981" />
          </svg>
          <span className="text-[11px] font-medium text-emerald-300 text-center leading-tight">
            &quot;Check Home, human.&quot;
          </span>
        </div>
      </div>
    ),
  },
];

export default function NotFoundMemes() {
  const [index, setIndex] = React.useState(0);

  const current = MEME_LIST[index];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % MEME_LIST.length);
  };

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + MEME_LIST.length) % MEME_LIST.length);
  };

  const handleRandom = () => {
    if (MEME_LIST.length <= 1) return;
    let next = index;
    while (next === index) {
      next = Math.floor(Math.random() * MEME_LIST.length);
    }
    setIndex(next);
  };

  return (
    <div className="relative rounded-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 shadow-2xl shadow-black/50">
      {/* Decorative top glow line */}
      <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-3 w-3" />
            {current.tag}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {index + 1} / {MEME_LIST.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous meme"
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-950/70 text-slate-300 hover:text-white hover:border-slate-700 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRandom}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 transition active:scale-95"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Next Meme</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next meme"
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-950/70 text-slate-300 hover:text-white hover:border-slate-700 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Animated Meme Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="space-y-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
              {current.title}
            </h2>
            <span className="text-[11px] font-medium text-slate-500 shrink-0">
              {current.reference}
            </span>
          </div>

          {current.renderScene()}

          <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5 space-y-1">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {current.topText}
            </p>
            <p className="text-xs sm:text-sm font-bold text-emerald-300 leading-relaxed">
              {current.bottomText}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dot indicators + Ledger Joke Footer */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {MEME_LIST.map((meme, i) => (
            <button
              key={meme.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show meme ${i + 1}: ${meme.title}`}
              className={`h-2 rounded-full transition-all ${
                i === index
                  ? "w-6 bg-gradient-to-r from-emerald-400 to-cyan-400"
                  : "w-2 bg-slate-700 hover:bg-slate-600"
              }`}
            />
          ))}
        </div>

        <span className="text-[11px] font-mono text-slate-400">
          Penalty: <span className="text-emerald-400 font-bold">₹0.00</span> • Deposit Safe
        </span>
      </div>
    </div>
  );
}
