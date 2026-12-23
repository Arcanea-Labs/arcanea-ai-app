import { redirect } from "next/navigation";

// The five-step card wizard was replaced by the public /begin experience.
// /onboarding stays a valid URL (login redirects and old links land here).
export default function OnboardingPage() {
  redirect("/begin?from=account");
}
