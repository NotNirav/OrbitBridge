"use client";

import React from "react";
import type { SuiteKey } from "@/components/landing/hero-section";
import type { DemoPersona } from "@/lib/data/seed-data";
import { EcosystemExplorerSection } from "@/components/landing/ecosystem-explorer-section";
import { LoopAndTrustSection } from "@/components/landing/loop-and-trust-section";
import { PersonaFooterSection } from "@/components/landing/persona-footer-section";

export function AdaptionSections({
  activeSuite,
  onSelectSuite,
  onLaunchFeature,
  personas,
  stats,
}: {
  activeSuite: SuiteKey;
  onSelectSuite: (key: SuiteKey) => void;
  onLaunchFeature: (href: string, personaId?: string) => void;
  personas: DemoPersona[];
  stats: {
    tenantsCount: number;
    bountiesCount: number;
    auditCount: number;
  };
}) {
  return (
    <div className="text-[var(--ink-primary)]">
      <EcosystemExplorerSection
        activeSuite={activeSuite}
        onSelectSuite={onSelectSuite}
        onLaunchFeature={onLaunchFeature}
      />
      <LoopAndTrustSection
        stats={stats}
        onLaunchFeature={onLaunchFeature}
      />
      <PersonaFooterSection
        personas={personas}
        onLaunchFeature={onLaunchFeature}
      />
    </div>
  );
}
