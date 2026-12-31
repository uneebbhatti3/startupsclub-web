import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * "Switch account": a link to `/login`, used under the onboarding card next to "Signed in as …".
 * There is no session to end (D45).
 *
 * @packageDocumentation
 */

export function SwitchAccountButton() {
  return (
    <Button
      variant="link"
      size="sm"
      className="h-auto p-0 text-primary-text"
      nativeButton={false}
      render={<Link href="/login" />}
    >
      Switch account
    </Button>
  );
}
