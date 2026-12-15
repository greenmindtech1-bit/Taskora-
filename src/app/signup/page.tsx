import AuthForm from "@/components/AuthForm";

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthForm mode="signup" oauthError={error === "oauth"} />;
}
