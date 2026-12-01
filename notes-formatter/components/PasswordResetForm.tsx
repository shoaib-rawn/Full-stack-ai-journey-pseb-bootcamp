"use client";

import { useState, type FormEvent } from "react";

export default function PasswordResetForm({ token, invalidLink }: { token?: string; invalidLink: boolean }) {
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState("");
  const [expired, setExpired] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    if (token && password !== data.get("confirm")) {
      setMessage("The passwords must match.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/auth/${token ? "reset-password" : "request-password-reset"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token, newPassword: password } : {
          email: String(data.get("email")).trim(),
          redirectTo: new URL("/account/reset-password", window.location.origin).href,
        }),
      });
      if (!response.ok) {
        const failure = await response.json().catch(() => null);
        if (token && failure?.code === "INVALID_TOKEN") {
          setExpired(true);
          setMessage("This link is invalid or has expired.");
        } else {
          setMessage(response.status === 429 ? "Too many attempts. Wait a little and try again." :
            "Password reset could not finish. Please try again.");
        }
        return;
      }
      if (token) window.history.replaceState(null, "", "/account/reset-password");
      setComplete(true);
      setMessage(token ? "Password changed. Sign in with your new password." :
        "If an account exists for that email, a reset link will arrive shortly. Check your spam folder too.");
    } catch {
      setMessage("Could not connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    {invalidLink && !message && <p role="status">This link is invalid or has expired. Request a new one below.</p>}
    {!complete && !expired && <form className="notes-editor" onSubmit={submit}>
      {token ? <>
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required /></label>
        <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" minLength={10} maxLength={128} required /></label>
      </> : <label>Account email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
      <button className="primary rounded-lg px-4 py-2" disabled={busy}>{busy ? "Please wait…" : token ? "Change password" : "Send reset link"}</button>
    </form>}
    {message && <p role="status">{message}</p>}
    {expired && <a href="/account/reset-password">Request a new link</a>}
    {complete && token && <a href="/account">Sign in</a>}
  </>;
}
