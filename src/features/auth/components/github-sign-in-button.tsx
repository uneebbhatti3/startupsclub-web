import Link from "next/link";

import { GitHubMark } from "@/components/shared/github-mark";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";

/**
 * "Continue with GitHub" for both `/login` and `/signup`. Static (D45): it is a link to the page
 * the form leads to and never contacts GitHub.
 *
 * @packageDocumentation
 */

export function GithubSignInButton({ href }: { href: string }) {
  return (
    <Field>
      <Button
        variant="outline"
        size="lg"
        className="w-full"
        nativeButton={false}
        render={<Link href={href} />}
      >
        <GitHubMark aria-hidden="true" />
        Continue with GitHub
      </Button>
    </Field>
  );
}
