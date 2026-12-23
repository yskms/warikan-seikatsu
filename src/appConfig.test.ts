// app.json の識別子の整合。iOSとAndroidで同じIDを使う（ストア・ログインの設定がこのIDに結びつくため、
// 公開後は変えられない）。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const appJson = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));

test('iOSのbundleIdentifierとAndroidのpackageが同じ', () => {
  assert.equal(appJson.expo.ios.bundleIdentifier, 'com.yskms.warikanseikatsu');
  assert.equal(appJson.expo.android.package, appJson.expo.ios.bundleIdentifier);
});

// 入口は、ふだんの `expo-router/entry`。ストアのスクリーンショットを撮る間だけ、偽のサーバーの入口
// （`scripts/store-screenshots/fake-mode.sh on`）にするが、そのまま出荷すると、偽のデータだけを表示するアプリになる。
test('package.json の main が、ふだんの入口（偽のサーバーの入口ではない）', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(packageJson.main, 'expo-router/entry');
});

// R8（難読化・最適化・縮小）のplugin。外すと、2027年2月からGoogle Playが求める率を満たせない（CLAUDE.md）。
test('AndroidのR8を有効にするpluginが app.json に入っている', () => {
  assert.ok(appJson.expo.plugins.includes('./plugins/withAndroidR8.js'));
});

// ホーム画面のアプリ名（アイコンの下）は、端末の言語で変える。日本語は「わりかん生活」（`name`）、英語・中国語（簡体字）・ベトナム語は「Warikan Life」
// （英語のストアの名前 `Warikan Life: Shared Expenses` のブランド名。2026-12-22。docs/store-listing.md）。外すと、英語の端末で、
// アイコンの下が日本語のままになり、ストアの名前と食い違う。言語は `expo-localization` の `supportedLocales` と揃える。
test('ホーム画面のアプリ名が、言語ごとに決まっている（日本語は name と同じ、ほかは Warikan Life）', () => {
  const { locales, name, plugins } = appJson.expo;
  assert.deepEqual(Object.keys(locales).sort(), ['en', 'ja', 'vi', 'zh-Hans']);
  const read = (relativePath: string) => JSON.parse(readFileSync(new URL(`../${relativePath.replace(/^\.\//, '')}`, import.meta.url), 'utf8'));
  const ja = read(locales.ja);
  const en = read(locales.en);
  assert.equal(ja.ios.CFBundleDisplayName, name);
  assert.equal(ja.android.app_name, name);
  assert.equal(en.ios.CFBundleDisplayName, 'Warikan Life');
  assert.equal(en.android.app_name, 'Warikan Life');
  for (const key of ['zh-Hans', 'vi']) {
    const other = read(locales[key]);
    assert.equal(other.ios.CFBundleDisplayName, 'Warikan Life', key);
    assert.equal(other.android.app_name, 'Warikan Life', key);
  }
  const localization = plugins.find((plugin: unknown) => Array.isArray(plugin) && plugin[0] === 'expo-localization');
  assert.deepEqual(localization[1].supportedLocales.ios.slice().sort(), Object.keys(locales).sort());
  // Androidだけ、`zh-Hans` ではなく `zh-CN`。プラグインは `resourceConfigurations` に `b+zh+Hans` を足すが、aapt2 は、それだと依存ライブラリの
  // `values-zh-rCN`（ライブラリの中国語の文言の標準の置き場）を落とす。`b+zh+CN` なら `values-zh-rCN` も `values-b+zh+Hans` も残り、
  // 繁体字（`zh-rTW`・`zh-rHK`）は落ちる（aapt2 37.0.0 で確認。docs/i18n.md 1章）。
  assert.deepEqual(
    localization[1].supportedLocales.android.slice().sort(),
    Object.keys(locales)
      .map((key) => (key === 'zh-Hans' ? 'zh-CN' : key))
      .sort(),
  );
});
