"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_PERSONAS } from "@/lib/data/seed-data";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { HeroSection, type SuiteKey } from "@/components/landing/hero-section";
import { AdaptionSections } from "@/components/landing/adaption-sections";

export default function LandingPage() {
  const router = useRouter();
  const { data, switchPersona, setCommandOpen } = useAppWorkspace();
  const [activeSuite, setActiveSuite] = useState<SuiteKey>("student");

  const personas = data?.personas ?? DEMO_PERSONAS;
  const ws = data?.workspace;

  async function launchFeature(href: string, personaId?: string) {
    if (personaId) {
      await switchPersona(personaId, href);
      return;
    }
    router.push(href);
  }

  return (
    <div className="min-h-screen bg-white text-[var(--ink-primary)]">
      <HeroSection
        onLaunchFeature={launchFeature}
        onSelectSuite={setActiveSuite}
        onOpenSearch={() => setCommandOpen(true)}
      />
      <main>
        <AdaptionSections
          activeSuite={activeSuite}
          onSelectSuite={setActiveSuite}
          onLaunchFeature={launchFeature}
          personas={personas}
          stats={{
            tenantsCount: ws?.tenants.length ?? 6,
            bountiesCount: ws?.bounties.length ?? 4,
            auditCount: ws?.auditLog.length ?? 4,
          }}
        />
      </main>
    </div>
  );
}
