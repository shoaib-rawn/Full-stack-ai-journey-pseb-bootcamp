import NotesWorkspace from "../components/NotesWorkspace";
import { accountEnabled } from "../lib/account-auth";

export default function HomePage() {
  return <NotesWorkspace localDraftsEnabled={!process.env.VERCEL} accountsEnabled={accountEnabled()} />;
}
