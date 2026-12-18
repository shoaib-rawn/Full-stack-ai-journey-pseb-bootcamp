"use client";

import { useEffect, useState, type FormEvent } from "react";
import ThemeToggle from "./ThemeToggle";
import { clearWorkspaceDraft } from "../lib/workspace-draft";

type Entry = { id: string; name: string; date: string; bytes?: number; available?: boolean; download_name?: string };
type History = { drafts: Entry[]; downloads: Entry[]; hasMore: boolean };

function HistoryIcon({ kind }: { kind: "file" | "open" | "download" }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "file" && <path d="M5 3h9l5 5v13H5zM14 3v5h5M8 12h8M8 16h6" />}
    {kind === "open" && <path d="M13 5h6v6m0-6-8 8m8 1v5H5V5h5" />}
    {kind === "download" && <path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4" />}
  </svg>;
}

export default function AccountHistory() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [signup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<History | null>(null);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    import("../lib/account-client").then(({ authClient }) => authClient.getSession()).then((session) => {
      const account = session.data?.user;
      if (active && account) setUser({ name: account.name?.trim() || account.email.split("@")[0], email: account.email });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [signedIn]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), q: query });
    fetch(`/api/account?${params}`, { cache: "no-store" }).then(async (response) => {
      if (!active) return;
      if (response.status === 401) { setSignedIn(false); setHistory(null); return; }
      if (!response.ok) throw new Error("Could not load history.");
      const data = await response.json();
      if (active) { setSignedIn(true); setHistory(data); }
    }).catch(() => { if (active) setMessage("Couldn't load history. Refresh to try again."); });
    return () => { active = false; };
  }, [page, query]);

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email")).trim();
    const password = String(values.get("password"));
    try {
      const response = await fetch(`/api/auth/${signup ? "sign-up" : "sign-in"}/email`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signup ? { email, password, name: String(values.get("name")).trim() } : { email, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (data?.code === "INVALID_ORIGIN") {
          setMessage("Open NotionPK from its official URL and try again.");
        } else if (data?.code === "INVALID_EMAIL_OR_PASSWORD") {
          setMessage("Email or password is incorrect. Preview and live accounts are separate.");
        } else {
          setMessage(data?.message || `Account request failed (${response.status}). Try again.`);
        }
        return;
      }
      if (!signup || data?.token) window.location.assign("/account");
      else { setSignup(false); setMessage("Check your email for verification, then sign in."); }
    } catch {
      setMessage("Could not reach the account service. Check your connection and try again.");
    } finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    try {
      const response = await fetch("/api/auth/sign-out", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      if (!response.ok) throw new Error("Sign-out failed");
      await clearWorkspaceDraft().catch(() => undefined);
      window.location.assign("/");
    } catch {
      setMessage("Could not sign out. Please try again.");
      setBusy(false);
    }
  }

  return <div className="account-page">
    <div className="account-topbar"><a href="/">← Back to NotionPK</a><ThemeToggle /></div>
    <h1>My notes &amp; history</h1>
    {signedIn && user && <p className="account-welcome">Welcome, <strong>{user.name}</strong> <span>({user.email})</span></p>}
    {signedIn === null && !message && <p role="status">Opening account…</p>}
    {signedIn === false && <section className="account-auth-card" aria-label="Account access">
      <p>Sign in to see your saved drafts and download history. You can use NotionPK as a guest anytime.</p>
      <div className="note-buttons">
        <button type="button" className="note-secondary" aria-pressed={!signup} disabled={busy} onClick={() => { setSignup(false); setShowPassword(false); setMessage(""); }}>Sign in</button>
        <button type="button" className="note-secondary" aria-pressed={signup} disabled={busy} onClick={() => { setSignup(true); setShowPassword(false); setMessage(""); }}>Create account</button>
      </div>
      <form className="notes-editor" onSubmit={authenticate}>
        {signup && <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <div className="password-control">
          <label>Password<input name="password" type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} required minLength={signup ? 10 : undefined} maxLength={128} /></label>
          <button type="button" className="note-secondary" aria-label="Show password" aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? "Hide" : "Show"}</button>
        </div>
        {!signup && <a href="/account/reset-password">Forgot password?</a>}
        <button disabled={busy} aria-busy={busy} className="primary rounded-lg px-4 py-2">{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
      </form>
    </section>}
    {signedIn && history && <>
      <div className="history-toolbar">
        <form onSubmit={(event) => { event.preventDefault(); setPage(1); setQuery(search.trim()); }}>
          <input type="search" aria-label="Search drafts and download history" placeholder="Search by filename…" value={search}
            onChange={(event) => { setSearch(event.target.value); if (!event.target.value) { setQuery(""); setPage(1); } }} maxLength={255} />
          <button className="note-secondary">Search</button>
        </form>
        <button type="button" className="note-secondary" onClick={signOut} disabled={busy}>Sign out</button>
      </div>
      <div className="history-grid">
        <section><h2>Saved drafts</h2>
          {history.drafts.length ? <ul>{history.drafts.map((entry) => <li key={entry.id}>
            <strong>{entry.name}</strong>
            <time dateTime={entry.date}>{new Date(entry.date).toLocaleString()}</time>
            <a className="note-secondary history-file-action" href={`/?draft=${encodeURIComponent(entry.id)}#preview-panel`}
              aria-label={`Open draft: ${entry.name}`}><HistoryIcon kind="open" />Open draft</a>
          </li>)}</ul> : <p>No saved drafts on this page.</p>}
        </section>
        <section><h2>Download history</h2><p>Find and reopen saved copies from your account.</p>
          {history.downloads.length ? <ul className="history-downloads">{history.downloads.map((entry) => {
            const fileUrl = `/api/account/download?id=${encodeURIComponent(entry.id)}`;
            const pdf = /\.pdf$/i.test(entry.download_name ?? entry.name);
            return <li key={entry.id}>
              <span className="history-file-icon" aria-hidden="true"><HistoryIcon kind="file" />{pdf ? "PDF" : "FILE"}</span>
              <div className="history-file-details">
                {entry.available && pdf ? <a href={`${fileUrl}&view=1`} target="_blank" rel="noopener noreferrer"><strong>{entry.name}</strong></a> : <strong>{entry.name}</strong>}
                <time dateTime={entry.date}>{new Date(entry.date).toLocaleString()} · {Math.ceil((entry.bytes ?? 0) / 1024)} KB</time>
                {!entry.available && <span className="history-file-note">No saved online copy</span>}
              </div>
              {entry.available && <div className="note-buttons">
                {pdf && <a className="note-secondary history-file-action" href={`${fileUrl}&view=1`} target="_blank" rel="noopener noreferrer"><HistoryIcon kind="open" />Open</a>}
                <a className="note-secondary history-file-action" href={fileUrl}><HistoryIcon kind="download" />Download</a>
              </div>}
            </li>;
          })}</ul> : <p>{query ? "No downloads match this search." : "No downloads on this page."}</p>}
        </section>
      </div>
      <div className="note-buttons">
        <button className="note-secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page}</span>
        <button className="note-secondary" disabled={!history.hasMore} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </>}
    {message && <p role="status">{message}</p>}
  </div>;
}
