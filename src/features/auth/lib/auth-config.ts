/**
 * Fixed values for the static auth screens (D45): where the forms lead and the member the app
 * shows. Nothing here talks to a backend.
 *
 * @packageDocumentation
 */

/** Where logging in and finishing onboarding lead. */
export const afterSignInPath = "/dashboard";

/** Where signing up leads (D37). */
export const onboardingPath = "/onboarding";

// FIXTURE: replace with the signed-in user from the backend session when auth is connected again.
export const demoUser = {
  name: "John Doe",
  email: "johndoe@example.com",
  image: null,
} as const;
