// Routes that need a signed-in user. Keep in sync with the folders in app/(app) and
// app/(onboarding).
const APP_ROUTE_PREFIXES = ["/chat", "/drafts", "/calendar", "/results", "/brain", "/accounts", "/onboarding"];

// Routes only for signed-out visitors.
const AUTH_ROUTE_PREFIXES = ["/sign-in", "/sign-up"];

function matchesPrefix(path: string, prefixes: string[]) {
  return prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function isAppRoute(path: string) {
  return matchesPrefix(path, APP_ROUTE_PREFIXES);
}

export function isAuthRoute(path: string) {
  return matchesPrefix(path, AUTH_ROUTE_PREFIXES);
}
