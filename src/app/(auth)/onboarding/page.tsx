import type { Metadata } from "next";
import { Suspense } from "react";

import { SwitchAccountButton } from "@/features/auth/components/switch-account-button";
import { afterSignInPath, demoUser } from "@/features/auth/lib/auth-config";
import { OnboardingSkeleton } from "@/features/onboarding/components/onboarding-skeleton";
import { OnboardingWizard } from "@/features/onboarding/components/onboarding-wizard";

/**
 * Onboarding page (/onboarding): the first stop after sign-up (D37). It composes the `auth` and
 * `onboarding` features, since a feature may not import another. Open to everyone and filled with
 * the demo member while auth is static (D45). `noindex` and not in the sitemap (D4).
 *
 * @packageDocumentation
 */

export const metadata: Metadata = {
  title: "Set Up Your Account",
  description: "Set up your StartupsClub profile, startups, focus and first tasks.",
  robots: { index: false, follow: false },
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingSkeleton />}>
      <OnboardingWizard
        user={demoUser}
        accountAction={<SwitchAccountButton />}
        finishHref={afterSignInPath}
      />
    </Suspense>
  );
}
