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
  { label: "Who it's for", href: "#ecosystem" },
  { label: "Workspaces", href: "#platform" },
  { label: "How it works", href: "#loop" },
  { label: "Trust", href: "#trust" },
  { label: "Live Demo", href: "#demo-dock" },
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
      <OrbitalGridBg />

      {/* Borderless Top Bar transitioning to frosted glass on scroll */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200 ${
          scrolled
            ? "bg-white/92 backdrop-blur-md border-b border-[var(--border-subtle)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 h-[74px]">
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
                className="whitespace-nowrap rounded-xl bg-[#f3f4f7] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-[background-color,color] duration-150 hover:bg-[#e5e8ef]"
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
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#f3f4f7] px-3.5 py-2 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[#e5e8ef] hover:text-[var(--ink-primary)] cursor-pointer"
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

      {/* Main Hero Canvas */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-24 sm:pt-28 flex flex-col items-center">
        {/* Concise Supporting Intro */}
        <p className="text-center sm:text-left text-base sm:text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] mb-5 sm:mb-4 sm:-translate-x-16 max-w-[16rem]">
          Your smart ecosystem for campus and industry
        </p>

        {/* Balanced Display Lockup with Floating Sculpted 3D Head */}
        <div className="relative w-full max-w-[1020px] flex flex-col items-center justify-center select-none">
          <div className="pointer-events-none hidden md:block absolute -top-10 right-[5%] z-10">
            <HeartAccent className="h-12 w-12 drop-shadow-sm" />
          </div>

          <div className="pointer-events-none hidden md:block absolute -bottom-4 left-[3%] z-10">
            <SproutAccent className="h-14 w-14 drop-shadow-sm" />
          </div>

          {/* Row 1: TURN + Floating 3D Companion Head + Tilted Try Out Pill */}
          <div className="relative z-20 w-full flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-center gap-3 sm:gap-5">
            <h1 className="sr-only">TURN SKILLS ON!</h1>
            <span
              aria-hidden="true"
              className="font-display font-bold uppercase tracking-[-0.055em] leading-[0.86] text-[var(--ink-primary)] text-[clamp(3.3rem,10.2vw,8.4rem)]"
            >
              TURN
            </span>

            {/* Floating Sculpted 3D Head — clean silhouette with zero flat shelf */}
            <motion.div
              style={{ x: companionX, y: companionY }}
              className="relative z-20 shrink-0"
            >
              <Image
                src="/images/hero-companion.webp"
                alt="OrbitBridge 3D student companion"
                width={184}
                height={182}
                priority
                className="w-[86px] sm:w-[138px] md:w-[164px] h-auto drop-shadow-[0_18px_28px_rgba(20,21,26,0.16)]"
              />
            </motion.div>

            {/* Tilted Primary Pill CTA */}
            <motion.div
              initial={false}
              animate={{ rotate: -7 }}
              whileHover={{ scale: 1.06, rotate: -3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="relative z-30 shrink-0 sm:-mt-5"
            >
              <button
                type="button"
                onClick={() =>
                  onLaunchFeature("/student", "persona-student-cs")
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#14151a] px-6 py-3.5 sm:px-7 sm:py-4 text-sm sm:text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(20,21,26,0.36)] transition-colors duration-150 hover:bg-[#262830] cursor-pointer"
              >
                <span>Try out</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>
          </div>

          {/* Row 2: SKILLS ON! cleanly centered-right with generous breathing room */}
          <div className="relative z-10 w-full text-center mt-3 sm:mt-1">
            <span
              aria-hidden="true"
              className="font-display font-bold uppercase tracking-[-0.055em] leading-[0.88] text-[var(--ink-primary)] text-[clamp(3.1rem,10.2vw,8.4rem)]"
            >
              SKILLS ON!
            </span>
          </div>
        </div>

        {/* Lower Hero Stage: Interactive Fanned 3-Card Suite Carousel */}
        <div className="relative mt-8 sm:mt-10 w-full max-w-4xl flex items-end justify-center pt-2">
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
            <motion.button
              key={`left-${leftCard.key}`}
              type="button"
              onClick={() => rotateDeck(-1)}
              initial={false}
              animate={{ y: 24, rotate: -13 }}
              whileHover={{ y: 10, rotate: -10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              aria-label={`Select ${leftCard.title} suite`}
              className={`hidden sm:flex absolute left-8 md:left-14 bottom-[-24px] z-10 h-[230px] w-[176px] flex-col items-center justify-center rounded-[26px] ${leftCard.bgClass} text-[var(--ink-primary)] shadow-[0_14px_30px_-10px_rgba(20,21,26,0.16)] cursor-pointer`}
            >
              <span className="font-display text-3xl font-bold tracking-[-0.03em] [writing-mode:vertical-rl]">
                {leftCard.shortLabel}
              </span>
            </motion.button>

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
              className={`relative z-20 flex h-[244px] sm:h-[264px] w-[264px] sm:w-[276px] flex-col items-center justify-between rounded-t-[28px] rounded-b-none px-6 pt-5 pb-6 text-center ${centerCard.bgClass} text-[var(--ink-primary)] shadow-[0_22px_48px_-14px_rgba(20,21,26,0.22)] cursor-pointer`}
            >
              <DeckEmblem
                variant={centerCard.key}
                className="h-[82px] w-[104px] drop-shadow-[0_10px_14px_rgba(20,21,26,0.14)]"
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

            <motion.button
              key={`right-${rightCard.key}`}
              type="button"
              onClick={() => rotateDeck(1)}
              initial={false}
              animate={{ y: 24, rotate: 13 }}
              whileHover={{ y: 10, rotate: 10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              aria-label={`Select ${rightCard.title} suite`}
              className={`hidden sm:flex absolute right-8 md:right-14 bottom-[-24px] z-10 h-[230px] w-[176px] flex-col items-center justify-center rounded-[26px] ${rightCard.bgClass} text-[var(--ink-primary)] shadow-[0_14px_30px_-10px_rgba(20,21,26,0.16)] cursor-pointer`}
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
