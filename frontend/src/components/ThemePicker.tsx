import { useState } from "react";
import { loadTheme, saveTheme, themeColors } from "../lib/theme";

/** テーマカラーを選ぶ。候補は src/config.ts の THEME_COLORS */
export function ThemePicker() {
  const [current, setCurrent] = useState(loadTheme);
  const colors = themeColors();

  return (
    <div className="card">
      <div className="note">好きな色をタップしてください。ボタンやタブなど、アプリの基本の色が変わります。</div>
      <div className="swatches" style={{ marginTop: 14 }}>
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            className={"swatch" + (c === current ? " on" : "")}
            style={{ background: c }}
            aria-label={c}
            aria-pressed={c === current}
            onClick={() => {
              saveTheme(c);
              setCurrent(c);
            }}
          />
        ))}
      </div>
    </div>
  );
}
