"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GithubSignInButton } from "@/features/auth/components/github-sign-in-button";
import { onboardingPath } from "@/features/auth/lib/auth-config";

/**
 * Static sign-up form (D45): any name, email and password leads to onboarding. No account is
 * created and nothing is sent or stored. The inputs have no `name`, so a submit before hydration
 * cannot put the password in the URL.
 *
 * @packageDocumentation
 */

export function SignupForm() {
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(onboardingPath);
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldSet>
        <FieldGroup>
          <GithubSignInButton href={onboardingPath} />
          <FieldSeparator>or</FieldSeparator>
          <Field>
            <FieldLabel htmlFor="signup-name">Name</FieldLabel>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="signup-email">Email</FieldLabel>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="johndoe@example.com"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="signup-password">Password</FieldLabel>
            <Input id="signup-password" type="password" autoComplete="new-password" required />
          </Field>
          <Field>
            <Button type="submit" size="lg" className="w-full">
              Create account
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
