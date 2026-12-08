"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import {
  DeckEmblem,
  HeartAccent,
  OrbitalGridBg,
  SproutAccent,
} from "@/components/landing/hero-art";

export type SuiteKey = "student" | "campus" | "industry" | "trust";

interface DeckCardItem {
  key: SuiteKey;
  shortLabel: string;
  title: string;
  subtitle: string;
  bgClass: string;
  href: string;
  personaId?: string;
}

const DECK_ITEMS: DeckCardItem[] = [
  {
    key: "campus",
    shortLabel: "Campus",
    title: "Campus",
    subtitle: "Fairness simulation, cohort CRM and clash-free drives",
    bgClass: "bg-[var(--deck-yellow)]",
    href: "/admin",
    personaId: "persona-admin-apex",
  },
  {
    key: "student",
    shortLabel: "Skills",
    title: "Skills",
    subtitle: "From open roadmaps to verified Code Defense proof",
    bgClass: "bg-[var(--deck-pink)]",
    href: "/student/roadmaps",
    personaId: "persona-student-cs",
  },
  {
    key: "industry",
    shortLabel: "Industry",
    title: "Industry",
    subtitle: "Inventory forecasting, workflows and micro-bounties",
    bgClass: "bg-[var(--deck-blue)]",
    href: "/industry",
    personaId: "persona-industry-nexus",
  },
  {
    key: "trust",
    shortLabel: "Trust",
    title: "Trust",
    subtitle: "Zero-login QR passports, W3C VC and SHA-256 chain",
    bgClass: "bg-[var(--deck-mint)]",
    href: "/passport/aarav-sharma",
  },
];

const NAV_LINKS = [
  { label: "Ecosystem", href: "#ecosystem" },
  { label: "Platform", href: "#platform" },
  { label: "Live Loop", href: "#loop" },
  { label: "Trust", href: "#trust" },
  { label: "Demo Dock", href: "#demo-dock" },
];

export function HeroSection({
  onLaunchFeature,
  onSelectSuite,
  onOpenSearch,
}: {
  onLaunchFeature: (href: string, personaId?: string) => void;
  onSelectSuite: (key: SuiteKey) => void;
  onOpenSearch: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(1);
  const [scrolled, setScrolled] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const companionX = useSpring(useTransform(mouseX, [-1, 1], [-8, 8]), {
    stiffness: 160,
    damping: 22,
  });
  const companionY = useSpring(useTransform(mouseY, [-1, 1], [-6, 6]), {
    stiffness: 160,
    damping: 22,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const total = DECK_ITEMS.length;
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const leftCard = DECK_ITEMS[prevIndex];
  const centerCard = DECK_ITEMS[activeIndex];
  const rightCard = DECK_ITEMS[nextIndex];

  function rotateDeck(delta: number) {
    const next = (activeIndex + delta + total) % total;
    setActiveIndex(next);
    onSelectSuite(DECK_ITEMS[next].key);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  }

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        mouseX.set(0);
        mouseY.set(0);
      }}
      className="relative overflow-hidden bg-white text-[var(--ink-primary)] border-b border-[var(--border-subtle)]"
    >
      {/* Orbital Dashed Background */}
      <OrbitalGridBg />

      {/* Top Navigation Bar: borderless at y=0, crisp glass surface on scroll */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200 ${
          scrolled
            ? "bg-white/92 backdrop-blur-md border-b border-[var(--border-subtle)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 h-[72px]">
          <Link href="/" className="shrink-0" aria-label="OrbitBridge Home">
            <BrandMark size="lg" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-2"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-xl bg-[#f2f3f5] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-[background-color,color] duration-150 hover:bg-[#e5e7eb]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open global command palette"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#f2f3f5] px-3.5 py-2 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[#e5e7eb] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Ctrl+K</span>
            </button>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)] transition-opacity duration-150 hover:opacity-70"
            >
              <span>Sign In</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Canvas — renders visibly at rest on frame 0 */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-22 sm:pt-24 flex flex-col items-center">
        {/* Stacked Tight Supporting Line */}
        <p className="text-left text-base sm:text-xl font-semibold leading-[1.18] tracking-[-0.025em] text-[var(--ink-primary)] mb-4 sm:mb-2 sm:-translate-x-24 max-w-[14.5rem]">
          Your smart ecosystem for campus &amp; industry
        </p>

        {/* Monumental Display Typography + Companion & Tilted Pill Positioned in Open Negative Space */}
        <div className="relative w-full max-w-[1060px] flex flex-col items-center justify-center py-1 sm:py-2 select-none">
          {/* Floating Micro-Accent: Top Right Heart */}
          <div className="pointer-events-none hidden md:block absolute -top-12 right-[6%] z-10">
            <HeartAccent className="h-12 w-12 drop-shadow-sm" />
          </div>

          {/* Floating Micro-Accent: Bottom Left Sprout */}
          <div className="pointer-events-none hidden md:block absolute -bottom-6 left-[3%] z-10">
            <SproutAccent className="h-14 w-14 drop-shadow-sm" />
          </div>

          {/* Row 1: TURN + Companion + Tilted Black Pill CTA (zero collision with line 2!) */}
          <div className="relative z-20 w-full flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-start gap-3 sm:gap-5 sm:pl-[2%]">
            <h1 className="sr-only">TURN SKILLS ON!</h1>
            <span
              aria-hidden="true"
              className="font-display font-bold uppercase tracking-[-0.055em] leading-[0.86] text-[var(--ink-primary)] text-[clamp(3.4rem,10.6vw,8.6rem)]"
            >
              TURN
            </span>

            {/* 3D Clay Companion tucked cleanly in the open gap beside TURN */}
            <motion.div
              style={{ x: companionX, y: companionY }}
              className="relative z-20 shrink-0 -my-3 sm:-my-6 sm:-ml-2"
            >
              <Image
                src="/images/hero-companion.webp"
                alt="OrbitBridge 3D student companion"
                width={200}
                height={248}
                priority
                className="w-[88px] sm:w-[144px] md:w-[172px] h-auto drop-shadow-[0_14px_24px_rgba(20,20,22,0.16)]"
              />
            </motion.div>

            {/* Tilted Black Speech-Bubble Primary CTA */}
            <motion.div
              initial={false}
              animate={{ rotate: -8 }}
              whileHover={{ scale: 1.06, rotate: -4 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="relative z-30 shrink-0 sm:-ml-1 sm:-mt-6"
            >
              <button
                type="button"
                onClick={() =>
                  onLaunchFeature("/student/roadmaps", "persona-student-cs")
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-5 py-3 sm:px-7 sm:py-4 text-sm sm:text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(20,20,22,0.35)] transition-colors duration-150 hover:bg-[#24252a] cursor-pointer"
              >
                <span>Try out</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>
          </div>

          {/* Row 2: SKILLS ON! (100% legible on every screen width!) */}
          <div className="relative z-10 w-full text-center sm:text-right sm:pr-[2%] mt-2 sm:-mt-3">
            <span
              aria-hidden="true"
              className="font-display font-bold uppercase tracking-[-0.055em] leading-[0.88] text-[var(--ink-primary)] text-[clamp(3.15rem,10.6vw,8.6rem)]"
            >
              SKILLS ON!
            </span>
          </div>
        </div>

        {/* Lower Hero Stage: Interactive Fanned 3-Card Suite Carousel */}
        <div className="relative mt-6 sm:mt-8 w-full max-w-4xl flex items-end justify-center pt-2">
          <button
            type="button"
            onClick={() => rotateDeck(-1)}
            aria-label="Previous ecosystem suite"
            className="hidden sm:flex absolute left-4 md:left-8 bottom-12 z-30 h-12 w-12 items-center justify-center rounded-full border border-[var(--ink-primary)]/20 bg-white text-[var(--ink-primary)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => rotateDeck(1)}
            aria-label="Next ecosystem suite"
            className="hidden sm:flex absolute right-4 md:right-8 bottom-12 z-30 h-12 w-12 items-center justify-center rounded-full border border-[var(--ink-primary)]/20 bg-white text-[var(--ink-primary)] transition-[background-color,border-color,transform] duration-150 hover:border-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] active:scale-95 cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="relative flex items-end justify-center w-full max-w-[660px] h-[244px] sm:h-[268px]">
            {/* Left Tilted Card */}
            <motion.button
              key={`left-${leftCard.key}`}
              type="button"
              onClick={() => rotateDeck(-1)}
              initial={false}
              animate={{ y: 24, rotate: -13 }}
              whileHover={{ y: 10, rotate: -10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              aria-label={`Select ${leftCard.title} suite`}
              className={`hidden sm:flex absolute left-8 md:left-14 bottom-[-24px] z-10 h-[230px] w-[176px] flex-col items-center justify-center rounded-[26px] ${leftCard.bgClass} text-[var(--ink-primary)] shadow-[0_14px_30px_-10px_rgba(20,20,22,0.16)] cursor-pointer`}
            >
              <span className="font-display text-3xl font-bold tracking-[-0.03em] [writing-mode:vertical-rl]">
                {leftCard.shortLabel}
              </span>
            </motion.button>

            {/* Center Upright Featured Card */}
            <motion.button
              key={`center-${centerCard.key}`}
              type="button"
              onClick={() =>
                onLaunchFeature(centerCard.href, centerCard.personaId)
              }
              initial={false}
              animate={{ y: 0, scale: 1 }}
              whileHover={{ y: -8 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className={`relative z-20 flex h-[244px] sm:h-[264px] w-[264px] sm:w-[276px] flex-col items-center justify-between rounded-t-[28px] rounded-b-none px-6 pt-5 pb-6 text-center ${centerCard.bgClass} text-[var(--ink-primary)] shadow-[0_22px_48px_-14px_rgba(20,20,22,0.22)] cursor-pointer`}
            >
              <DeckEmblem
                variant={centerCard.key}
                className="h-[82px] w-[104px] drop-shadow-[0_10px_14px_rgba(20,20,22,0.14)]"
              />
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-[-0.035em] leading-none">
                  {centerCard.title}
                </h2>
                <p className="text-sm font-medium leading-snug text-[var(--ink-primary)]/85 max-w-[205px] mx-auto">
                  {centerCard.subtitle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold tracking-[-0.01em] text-[var(--ink-primary)]">
                Launch workspace <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </motion.button>

            {/* Right Tilted Card */}
            <motion.button
              key={`right-${rightCard.key}`}
              type="button"
              onClick={() => rotateDeck(1)}
              initial={false}
              animate={{ y: 24, rotate: 13 }}
              whileHover={{ y: 10, rotate: 10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              aria-label={`Select ${rightCard.title} suite`}
              className={`hidden sm:flex absolute right-8 md:right-14 bottom-[-24px] z-10 h-[230px] w-[176px] flex-col items-center justify-center rounded-[26px] ${rightCard.bgClass} text-[var(--ink-primary)] shadow-[0_14px_30px_-10px_rgba(20,20,22,0.16)] cursor-pointer`}
            >
              <span className="font-display text-3xl font-bold tracking-[-0.03em] [writing-mode:vertical-rl]">
                {rightCard.shortLabel}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Mobile Deck Controls */}
        <div className="flex sm:hidden items-center gap-3 py-4">
          <button
            type="button"
            onClick={() => rotateDeck(-1)}
            aria-label="Previous ecosystem suite"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-white text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-medium text-[var(--ink-muted)] tabular-nums">
            {activeIndex + 1} / {total}
          </span>
          <button
            type="button"
            onClick={() => rotateDeck(1)}
            aria-label="Next ecosystem suite"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-white text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
