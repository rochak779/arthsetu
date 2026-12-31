// Ties a Kite login to the browser that started it. Without this, opening
// someone else's callback link would connect their broker account to yours.
const KEY = "kite_login_state";

/** Call before sending the person to Kite. Kite passes the value back to the callback page. */
export function startKiteLogin(): string {
  const state = crypto.randomUUID();
  localStorage.setItem(KEY, state);
  return state;
}

/** True only for the login this browser started, and only once. */
export function finishKiteLogin(returned: string | null): boolean {
  const expected = localStorage.getItem(KEY);
  localStorage.removeItem(KEY);
  return expected !== null && returned === expected;
}
