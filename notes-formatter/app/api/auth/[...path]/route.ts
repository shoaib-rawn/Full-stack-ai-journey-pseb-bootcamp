import { getAccountAuth } from "../../../../lib/account-auth";

type Handler = ReturnType<NonNullable<ReturnType<typeof getAccountAuth>>["handler"]>;
const allowed = {
  GET: new Set(["get-session", "verify-email"]),
  POST: new Set(["sign-in/email", "sign-up/email", "sign-out", "send-verification-email"]),
};
function bind(method: keyof Handler) {
  return async (...args: Parameters<Handler["GET"]>) => {
    const path = (await args[1].params).path.join("/");
    if (!(method === "GET" || method === "POST") || !allowed[method].has(path)) {
      return Response.json({ message: "This account operation is unavailable." }, { status: 404 });
    }
    const auth = getAccountAuth();
    if (!auth) return Response.json({ message: "Accounts are not configured yet." }, { status: 503 });
    return auth.handler()[method](...args);
  };
}

export const GET = bind("GET");
export const POST = bind("POST");
