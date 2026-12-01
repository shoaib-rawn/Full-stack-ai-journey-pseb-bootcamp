import type { Metadata } from "next";
import PasswordResetForm from "../../../components/PasswordResetForm";
import { accountEnabled } from "../../../lib/account-auth";

export const metadata: Metadata = { title: "Reset password | NotionPK", referrer: "no-referrer" };

export default async function PasswordResetPage({ searchParams }: {
  searchParams: Promise<{ token?: string | string[]; error?: string | string[] }>;
}) {
  const { token, error } = await searchParams;
  const validToken = typeof token === "string" && /^[a-zA-Z0-9_-]{1,256}$/.test(token) ? token : undefined;
  return <main className="account-page">
    <a href="/account">← Back to sign in</a>
    <h1>{validToken ? "Set a new password" : "Reset password"}</h1>
    {accountEnabled()
      ? <PasswordResetForm token={validToken} invalidLink={Boolean(error || (token && !validToken))} />
      : <p>Password reset is unavailable on this deployment.</p>}
  </main>;
}
