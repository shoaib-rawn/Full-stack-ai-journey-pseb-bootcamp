import AccountHistory from "../../components/AccountHistory";
import { accountEnabled } from "../../lib/account-auth";

export default function AccountPage() {
  return accountEnabled() ? <AccountHistory /> : (
    <div className="account-page">
      <a href="/">← Back to NotionPK</a>
      <h1>My notes &amp; history</h1>
      <p>Account storage is being configured. You can use the app as a guest.</p>
    </div>
  );
}
