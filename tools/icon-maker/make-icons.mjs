// react-icons のアイコンから、アプリのアイコン（PNG）を作るスクリプト。
//
// 使い方（Node.js を入れたMacで）:
//   cd tools/icon-maker
//   npm install          ← 最初の1回だけ
//   npm run make         ← frontend/public/icons/ に3枚を書き出す
// そのあと git add / commit / push すれば、公開されます。
//
// アイコンの探し方: https://react-icons.github.io/react-icons/
//   アイコンを選ぶと「FaYenSign」のような名前と、パック名（Font Awesome 6 なら fa6）が分かります。
//   下の CONFIG の icon に「パック名/アイコン名」の形で書きます。

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

// ★ ここを書き換えて、好きなアイコンを作れます ★
const CONFIG = {
  icon: "tb/TbPigMoney", // 「パック名/アイコン名」  例: "tb/TbCurrencyYen"、"pi/PiCurrencyJpyBold"、"lu/LuJapaneseYen"
  background: "#8B5E3C", // 背景の色（モカ）
  color: "#FFFFFF", // アイコンの色
  scale: 0.56, // 背景に対する、アイコンの大きさ（0.5〜0.6がおすすめ。大きすぎると、丸く切り抜かれたときに欠けます）
};

// 書き出す大きさ。192・512 はAndroidなどのホーム画面用、180 はiPhone用
const OUTPUTS = [
  ["icon-512.png", 512],
  ["icon-192.png", 192],
  ["apple-touch-icon.png", 180],
];

const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/public/icons");

const [pack, name] = CONFIG.icon.split("/");
const mod = await import(`react-icons/${pack}`).catch(() => null);
const Icon = mod && mod[name];
if (!Icon) {
  console.error(`アイコン「${CONFIG.icon}」が見つかりません。パック名とアイコン名を確かめてください。`);
  process.exit(1);
}

// react-icons の部品を、SVG（文字）にする
const SIZE = 512;
const iconSize = SIZE * CONFIG.scale;
const iconSvg = renderToStaticMarkup(createElement(Icon, { size: iconSize })).replaceAll("currentColor", CONFIG.color);
const offset = (SIZE - iconSize) / 2;

// 背景の上に、アイコンを中央に置く
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">
  <rect width="${SIZE}" height="${SIZE}" fill="${CONFIG.background}"/>
  <g transform="translate(${offset} ${offset})">${iconSvg}</g>
</svg>`;

await mkdir(outDir, { recursive: true });
for (const [file, size] of OUTPUTS) {
  await sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(path.join(outDir, file));
  console.log(`書き出しました: ${path.join(outDir, file)}`);
}
