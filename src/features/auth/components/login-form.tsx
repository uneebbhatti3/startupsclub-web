"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { GithubSignInButton } from "@/features/auth/components/github-sign-in-button";
import { afterSignInPath } from "@/features/auth/lib/auth-config";

/**
 * Static log-in form (D45): any email and password leads to the dashboard. Nothing is checked,
 * sent or stored. The inputs have no `name`, so a submit before hydration cannot put the password
 * in the URL.
 *
 * @packageDocumentation
 */

export function LoginForm() {
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(afterSignInPath);
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldSet>
        <FieldGroup>
          <GithubSignInButton href={afterSignInPath} />
          <FieldSeparator>or</FieldSeparator>
          <Field>
            <FieldLabel htmlFor="login-email">Email</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="johndoe@example.com"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="login-password">Password</FieldLabel>
            <Input id="login-password" type="password" autoComplete="current-password" required />
          </Field>
          <Field>
            <Button type="submit" size="lg" className="w-full">
              Log in
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
