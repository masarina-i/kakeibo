/** ログイン（Azure Static Web Apps の組み込み機能。GitHubアカウントでログイン） */

export type AuthState = { available: boolean; user: string | null };

/**
 * ログイン状態を調べる。
 * - available が false : ログイン機能がない環境（手元の開発画面など）
 * - null              : 通信できない（オフライン）
 */
export async function fetchAuth(): Promise<AuthState | null> {
  try {
    const res = await fetch("/.auth/me", { cache: "no-store" });
    if (!res.ok || !(res.headers.get("content-type") || "").includes("json")) {
      return { available: false, user: null };
    }
    const data = await res.json();
    return { available: true, user: data.clientPrincipal ? String(data.clientPrincipal.userDetails) : null };
  } catch {
    return null;
  }
}

export const goLogin = (): void => {
  location.href = "/.auth/login/github?post_login_redirect_uri=" + encodeURIComponent(location.pathname);
};

export const goLogout = (): void => {
  location.href = "/.auth/logout?post_logout_redirect_uri=" + encodeURIComponent(location.pathname);
};
