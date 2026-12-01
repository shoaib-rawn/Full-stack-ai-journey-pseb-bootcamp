import { getAccountAuth } from "../../../../lib/account-auth";

type Handler = ReturnType<NonNullable<ReturnType<typeof getAccountAuth>>["handler"]>;
const allowed = {
  GET: new Set(["get-session", "verify-email"]),
  POST: new Set(["sign-in/email", "sign-up/email", "sign-out", "send-verification-email", "request-password-reset", "reset-password"]),
};
function bind(method: keyof Handler) {
  return async (...args: Parameters<Handler["GET"]>) => {
    const segments = (await args[1].params).path;
    const path = segments.join("/");
    const resetCallback = method === "GET" && segments.length === 2 && segments[0] === "reset-password" &&
      /^[a-zA-Z0-9_-]{1,256}$/.test(segments[1]);
    if (!(method === "GET" || method === "POST") || (!allowed[method].has(path) && !resetCallback)) {
      return Response.json({ message: "This account operation is unavailable." }, { status: 404 });
    }
    const auth = getAccountAuth();
    if (!auth) return Response.json({ message: "Accounts are not configured yet." }, { status: 503 });
    return auth.handler()[method](...args);
  };
}

export const GET = bind("GET");
export const POST = bind("POST");
