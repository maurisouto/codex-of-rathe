/**
 * Codex of Rathe — brand context for chrome (header, background, auth UI, profile chrome).
 * One account; UI follows the active experience.
 */
export type Brand = "codex" | "guess" | "fragments";

/**
 * Single source of truth: route → brand.
 *
 * Codex: hub, Chronicle, Tome, global profile, Codex public profile.
 * Guess: Guess app, gameplay modes, Guess profile, Guess public profile, leaderboard.
 */
export function getBrandFromPathname(pathname: string | null | undefined): Brand {
  if (pathname == null || pathname === "") return "guess";
  const path = pathname.split("?")[0]?.replace(/\/+$/, "") ?? "";
  const normalized = path === "" ? "/" : path;

  if (isFutureSightPath(normalized) || isPitchPerfectPath(normalized)) return "codex";
  if (normalized === "/three-of-a-kind" || normalized.startsWith("/three-of-a-kind/") || normalized === "/" || normalized === "/tome" || normalized === "/tome/leaderboard" || normalized === "/chronicle" || normalized === "/chronicle/leaderboard" || normalized === "/runes" || normalized === "/runes/leaderboard" || normalized === "/runes/stats" || normalized === "/profile") {
    return "codex";
  }

  // Guess public profile — before generic `/u/[id]` Codex match.
  if (/^\/u\/[^/]+\/guess(\/.*)?$/.test(normalized)) {
    return "guess";
  }
  if (/^\/u\/[^/]+\/puzzle(\/.*)?$/.test(normalized)) {
    return "fragments";
  }

  if (/^\/u\/[^/]+$/.test(normalized)) {
    return "codex";
  }

  if (
    normalized.startsWith("/puzzle") ||
    normalized.startsWith("/guess") ||
    normalized.startsWith("/single") ||
    normalized.startsWith("/challenge") ||
    normalized.startsWith("/coop") ||
    normalized.startsWith("/competitive") ||
    normalized.startsWith("/leaderboard")
  ) {
    return normalized.startsWith("/puzzle") ? "fragments" : "guess";
  }

  return normalized === "/disclaimer" ? "codex" : "guess";
}

const FUTURE_SIGHT_ROUTES = ["/future-sight", "/future-sight/leaderboard", "/future-sight/stats", "/future-sight/help"];

/** Future Sight routes, listed explicitly so unrelated `/future-sight*` paths keep their default brand. */
export function isFutureSightPath(pathname: string | null | undefined): boolean {
  const path = pathname?.split("?")[0]?.replace(/\/+$/, "") ?? "";
  return FUTURE_SIGHT_ROUTES.includes(path) || /^\/future-sight\/results\/[^/]+$/.test(path);
}

const PITCH_PERFECT_ROUTES = ["/pitch-perfect", "/pitch-perfect/help", "/pitch-perfect/leaderboard"];

/** Pitch Perfect routes, listed explicitly like Future Sight's. */
export function isPitchPerfectPath(pathname: string | null | undefined): boolean {
  const path = pathname?.split("?")[0]?.replace(/\/+$/, "") ?? "";
  return PITCH_PERFECT_ROUTES.includes(path) || /^\/pitch-perfect\/play\/[^/]+$/.test(path);
}

export function getProfilePathForBrand(brand: Brand): string {
  if (brand === "guess") return "/guess/profile";
  if (brand === "fragments") return "/puzzle/profile";
  return "/profile";
}

export function getPublicProfilePathForBrand(userId: string, brand: Brand): string {
  const id = encodeURIComponent(userId);
  if (brand === "guess") return `/u/${id}/guess`;
  if (brand === "fragments") return `/u/${id}/puzzle`;
  return `/u/${id}`;
}
