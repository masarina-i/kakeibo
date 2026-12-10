// ログインの確認。ログイン自体は Static Web Apps が行い、確認済みの情報を
// リクエストの x-ms-client-principal というヘッダーに付けて渡してくれる。

/**
 * ログイン中のユーザーを返す。ログインしていなければ null。
 * @returns {{ id: string, name: string } | null}  id: ユーザーごとの番号 / name: GitHubのユーザー名
 */
function currentUser(req) {
  const header = req.headers.get("x-ms-client-principal");
  if (!header) return null;
  try {
    const p = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
    return p.userId ? { id: p.userId, name: String(p.userDetails || "") } : null;
  } catch {
    return null;
  }
}

/**
 * 使ってよいユーザーかどうか。
 * 環境変数 ALLOWED_USERS（GitHubのユーザー名をカンマ区切り）が設定されていれば、その人だけ許可する。
 * 未設定なら、ログインできる人は全員使える。
 */
function isAllowed(user) {
  const list = (process.env.ALLOWED_USERS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.length === 0 || list.includes(user.name.toLowerCase());
}

module.exports = { currentUser, isAllowed };
