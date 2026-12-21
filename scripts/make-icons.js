#!/usr/bin/env node
/* eslint-env node */
/**
 * 앱 아이콘을 만든다: assets/icon/*.svg 를 쓰고, rsvg-convert 로
 * Android(mipmap, 적응형 아이콘)와 iOS(AppIcon) 크기별 PNG 를 그린다.
 *
 *   node scripts/make-icons.js
 *
 * 그림: 앱의 기본 예제 x⁴ − 5x² + 4 의 그래프와 네 실근(−2, −1, 1, 2).
 * rsvg-convert(librsvg)가 있어야 한다.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const out = (...p) => path.join(root, ...p);

const BG_TOP = '#1d4ed8';
const BG_BOTTOM = '#1e3a8a';
const CURVE = '#ffffff';
const ROOT = '#fb923c';

const f = x => x ** 4 - 5 * x ** 2 + 4;
const ROOTS = [-2, -1, 1, 2];

/** 한 변이 size 인 정사각형 (ox, oy) 안에 그래프를 그린다. */
function graph(ox, oy, size, { grid = true } = {}) {
  const X = [-3, 3];
  const Y = [-4.2, 7.8];
  const sx = x => ox + ((x - X[0]) / (X[1] - X[0])) * size;
  const sy = y => oy + (1 - (y - Y[0]) / (Y[1] - Y[0])) * size;
  const stroke = size * 0.045;
  const parts = [];

  if (grid) {
    const lines = [];
    for (let x = -2; x <= 2; x++)
      if (x) lines.push(`M${sx(x)} ${oy}V${oy + size}`);
    for (let y = -4; y <= 6; y += 2)
      if (y) lines.push(`M${ox} ${sy(y)}H${ox + size}`);
    parts.push(
      `<path d="${lines.join(
        '',
      )}" stroke="#ffffff" stroke-opacity="0.13" stroke-width="${
        size * 0.012
      }"/>`,
    );
  }
  // 축
  parts.push(
    `<path d="M${sx(0)} ${oy}V${
      oy + size
    }" stroke="#ffffff" stroke-opacity="0.3" stroke-width="${
      size * 0.014
    }" stroke-linecap="round"/>`,
  );
  parts.push(
    `<path d="M${ox} ${sy(0)}H${
      ox + size
    }" stroke="#ffffff" stroke-opacity="0.55" stroke-width="${
      size * 0.02
    }" stroke-linecap="round"/>`,
  );

  // 곡선: 사각형 밖으로 나가는 부분은 잘라낸다.
  const pts = [];
  for (let i = 0; i <= 400; i++) {
    const x = X[0] + ((X[1] - X[0]) * i) / 400;
    const y = f(x);
    if (y <= Y[1] + 0.3)
      pts.push(`${sx(x).toFixed(2)} ${sy(Math.min(y, Y[1] + 0.3)).toFixed(2)}`);
  }
  const clip = `c${Math.round(ox)}_${Math.round(size)}`;
  parts.push(
    `<clipPath id="${clip}"><rect x="${ox}" y="${oy}" width="${size}" height="${size}"/></clipPath>`,
  );
  parts.push(
    `<path clip-path="url(#${clip})" d="M${pts.join(
      'L',
    )}" fill="none" stroke="${CURVE}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`,
  );
  // 근
  for (const r of ROOTS) {
    parts.push(
      `<circle cx="${sx(r)}" cy="${sy(0)}" r="${
        size * 0.048
      }" fill="${ROOT}" stroke="${BG_BOTTOM}" stroke-width="${size * 0.018}"/>`,
    );
  }
  return parts.join('\n  ');
}

const gradient = `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BG_TOP}"/><stop offset="1" stop-color="${BG_BOTTOM}"/></linearGradient>`;

// 완성 아이콘(정사각형, 모서리 없음): iOS 와 Android 옛 버전용 원본
const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>${gradient}</defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  ${graph(162, 162, 700)}
</svg>`;

// 적응형 아이콘 전경(108 단위, 가운데 66 단위가 안전 영역)
const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">
  ${graph(26, 26, 56, { grid: false })}
</svg>`;

// 적응형 아이콘 배경
const background = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">
  <defs>${gradient}</defs>
  <rect width="108" height="108" fill="url(#bg)"/>
  ${graph(26, 26, 56)
    .split('\n')
    .filter(l => l.includes('stroke-opacity="0.13"'))
    .join('')}
</svg>`;

// 스플래시 로고: 배경색(BG_BOTTOM) 위에 얹으므로 투명하게, 작은 크기에서도 보이게 격자는 뺀다.
// 크기별 이미지는 npm run splash 가 만든다.
const splash = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  ${graph(12, 12, 1000, { grid: false })}
</svg>`;

fs.writeFileSync(out('assets/icon/splash.svg'), splash);
fs.writeFileSync(out('assets/icon/icon.svg'), full);
fs.writeFileSync(out('assets/icon/foreground.svg'), foreground);
fs.writeFileSync(out('assets/icon/background.svg'), background);

const render = (svg, file, size) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync('rsvg-convert', [
    '-w',
    String(size),
    '-h',
    String(size),
    '-o',
    file,
    svg,
  ]);
};
const masked = (file, size, round) => {
  // 옛 Android 런처용: 둥근 사각형 또는 원으로 가장자리를 투명하게 오린다.
  const r = round ? size / 2 : size * 0.18;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${size} ${size}">
  <defs><clipPath id="m"><rect width="${size}" height="${size}" rx="${r}"/></clipPath></defs>
  <image clip-path="url(#m)" width="${size}" height="${size}" xlink:href="data:image/svg+xml;base64,${Buffer.from(
    full,
  ).toString('base64')}"/>
</svg>`;
  const tmp = file + '.svg';
  fs.writeFileSync(tmp, svg);
  render(tmp, file, size);
  fs.unlinkSync(tmp);
};

// Android
const res = out('android/app/src/main/res');
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(densities)) {
  const dir = path.join(res, `mipmap-${d}`);
  masked(path.join(dir, 'ic_launcher.png'), 48 * k, false);
  masked(path.join(dir, 'ic_launcher_round.png'), 48 * k, true);
  render(
    out('assets/icon/foreground.svg'),
    path.join(dir, 'ic_launcher_foreground.png'),
    108 * k,
  );
  render(
    out('assets/icon/background.svg'),
    path.join(dir, 'ic_launcher_background.png'),
    108 * k,
  );
}
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
fs.mkdirSync(path.join(res, 'mipmap-anydpi-v26'), { recursive: true });
fs.writeFileSync(path.join(res, 'mipmap-anydpi-v26/ic_launcher.xml'), adaptive);
fs.writeFileSync(
  path.join(res, 'mipmap-anydpi-v26/ic_launcher_round.xml'),
  adaptive,
);

// iOS: 모서리는 시스템이 깎으므로 꽉 찬 정사각형, 알파 채널 없이
const iosDir = out(
  'ios/numerical_analysis_app/Images.xcassets/AppIcon.appiconset',
);
const contents = JSON.parse(
  fs.readFileSync(path.join(iosDir, 'Contents.json'), 'utf8'),
);
for (const image of contents.images) {
  const pt = parseFloat(image.size);
  const scale = parseFloat(image.scale);
  const px = Math.round(pt * scale);
  const filename = `icon-${px}.png`;
  render(out('assets/icon/icon.svg'), path.join(iosDir, filename), px);
  execFileSync('magick', [
    path.join(iosDir, filename),
    '-background',
    BG_BOTTOM,
    '-alpha',
    'remove',
    '-alpha',
    'off',
    '-strip',
    '-define',
    'png:color-type=2',
    path.join(iosDir, filename),
  ]);
  image.filename = filename;
}
fs.writeFileSync(
  path.join(iosDir, 'Contents.json'),
  JSON.stringify(contents, null, 2) + '\n',
);

// Google Play 등록 정보용(앱에는 들어가지 않고 Play Console 에 직접 올린다)
// 그래픽 이미지: 여러 언어에서 같이 쓰도록 글자 없이, 화면 전체에 그래프를 그린다.
const FW = 1024;
const FH = 500;
const fx = x => FW / 2 + x * 120;
const fy = y => 335 - y * 38;
const gridLines = [];
for (let x = -4; x <= 4; x++) if (x) gridLines.push(`M${fx(x)} 0V${FH}`);
for (let y = -4; y <= 8; y += 2) if (y) gridLines.push(`M0 ${fy(y)}H${FW}`);
const curve = [];
for (let i = 0; i <= 400; i++) {
  const x = -2.7 + (5.4 * i) / 400;
  curve.push(`${fx(x).toFixed(2)} ${fy(f(x)).toFixed(2)}`);
}
const feature = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FW} ${FH}">
  <defs>${gradient}</defs>
  <rect width="${FW}" height="${FH}" fill="url(#bg)"/>
  <path d="${gridLines.join('')}" stroke="#ffffff" stroke-opacity="0.13" stroke-width="4"/>
  <path d="M${fx(0)} 0V${FH}" stroke="#ffffff" stroke-opacity="0.3" stroke-width="5"/>
  <path d="M0 ${fy(0)}H${FW}" stroke="#ffffff" stroke-opacity="0.55" stroke-width="7"/>
  <path d="M${curve.join('L')}" fill="none" stroke="${CURVE}" stroke-width="18" stroke-linejoin="round"/>
  ${ROOTS.map(
    r =>
      `<circle cx="${fx(r)}" cy="${fy(0)}" r="20" fill="${ROOT}" stroke="${BG_BOTTOM}" stroke-width="7"/>`,
  ).join('')}
</svg>`;
fs.writeFileSync(out('assets/icon/feature-graphic.svg'), feature);
const storePng = (svg, name, w, h) => {
  const file = out('assets/store', name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync('rsvg-convert', ['-w', w, '-h', h, '-o', file, svg].map(String));
  execFileSync('magick', [
    file,
    '-alpha',
    'off',
    '-strip',
    '-define',
    'png:color-type=2',
    file,
  ]);
};
storePng(out('assets/icon/icon.svg'), 'play-icon-512.png', 512, 512);
storePng(
  out('assets/icon/feature-graphic.svg'),
  'play-feature-1024x500.png',
  FW,
  FH,
);

console.log('icons written');
