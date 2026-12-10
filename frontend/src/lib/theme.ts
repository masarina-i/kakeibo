import { THEME_COLORS } from "../config";

const KEY = "kakeibo.theme";

/** "#abc" や "#aabbcc" を "#aabbcc" にそろえる。カラーコードでなければ null */
export function normalizeColor(code: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(code.trim());
  if (!m) return null;
  let h = m[1].toLowerCase();
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return "#" + h;
}

/** 候補の中の、使える色だけ（書き間違いは無視する） */
export function themeColors(): string[] {
  const list = THEME_COLORS.map(normalizeColor).filter((c): c is string => c !== null);
  return [...new Set(list)];
}

/** 保存してある色（なければ候補の1つ目） */
export function loadTheme(): string | null {
  const colors = themeColors();
  try {
    const saved = normalizeColor(localStorage.getItem(KEY) ?? "");
    if (saved && colors.includes(saved)) return saved;
  } catch {
    // 保存できない環境では、何もしない
  }
  return colors[0] ?? null;
}

/** 色を画面に反映する（ボタンやタブの上の文字は、明るさに合わせて白か黒に） */
export function applyTheme(color: string | null): void {
  if (!color) return;
  const n = parseInt(color.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const light = (r * 299 + g * 587 + b * 114) / 1000 > 160;
  const root = document.documentElement.style;
  root.setProperty("--green", color);
  root.setProperty("--on-main", light ? "#1a202c" : "#fff");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
}

export function saveTheme(color: string): void {
  try {
    localStorage.setItem(KEY, color);
  } catch {
    // 保存できなくても、今の画面には反映される
  }
  applyTheme(color);
}
