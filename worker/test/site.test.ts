/// <reference types="node" />
// 公開のWeb（worker/public/ の静的ページと、src/site.ts が返す招待URLの案内ページ・Universal Links / App Links の設定ファイル）。
// docs/backend-design.md 9章の「公開のWebページ」。
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import vm from 'node:vm';
import { unstable_readConfig } from 'wrangler';
import { isInviteToken } from '../src/invites.ts';
import { pickLanguage } from '../src/languages.ts';
import { MAX_MEMBERS_PER_GROUP } from '../src/limits.ts';
import { APPLE_APP_SITE_ASSOCIATION, ASSET_LINKS, handleSite } from '../src/site.ts';
import { workerDir } from './localDatabase.ts';

const publicDir = path.join(workerDir, 'public');
const config = unstable_readConfig({ config: path.join(workerDir, 'wrangler.jsonc') });
const vars = (config.vars ?? {}) as Record<string, unknown>;
const app = JSON.parse(readFileSync(path.join(workerDir, '..', 'app.json'), 'utf8')) as {
  expo: {
    ios: { bundleIdentifier: string; associatedDomains: string[] };
    android: {
      package: string;
      intentFilters: Array<{ autoVerify: boolean; data: Array<{ scheme: string; host: string; pathPrefix: string }> }>;
    };
  };
};

const TOKEN = 'A'.repeat(43);
const INVITE_HTML = '<!doctype html><title>invite</title>';
const INVITE_HTML_EN = '<!doctype html><title>invite-en</title>';
const INVITE_HTML_ZH = '<!doctype html><title>invite-zh</title>';
const INVITE_HTML_VI = '<!doctype html><title>invite-vi</title>';
const INVITE_BODIES: Record<string, string> = {
  '/invite-en': INVITE_HTML_EN,
  '/invite-zh': INVITE_HTML_ZH,
  '/invite-vi': INVITE_HTML_VI,
};

/** `ASSETS` の偽物。`/invite`（日本語）・`/invite-en`（英語）・`/invite-zh`（中国語）・`/invite-vi`（ベトナム語）だけ、案内ページを返す。 */
function fakeAssets(options: { ok?: boolean } = {}) {
  const requested: string[] = [];
  const assets = {
    async fetch(request: Request): Promise<Response> {
      requested.push(new URL(request.url).pathname);
      if (options.ok === false) return new Response('missing', { status: 404 });
      const body = INVITE_BODIES[new URL(request.url).pathname] ?? INVITE_HTML;
      return new Response(body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
    },
  } as unknown as Fetcher;
  return { assets, requested };
}

const get = (pathname: string, method = 'GET', acceptLanguage?: string) =>
  new Request(`https://warikan-seikatsu.app${pathname}`, { method, headers: acceptLanguage === undefined ? {} : { 'accept-language': acceptLanguage } });

describe('招待URLの案内ページ（/invite/<トークン>）', () => {
  it('トークンの形なら、案内ページを返す。キャッシュさせず、リファラーに載せない', async () => {
    const { assets, requested } = fakeAssets();
    const response = await handleSite(get(`/invite/${TOKEN}`, 'GET', 'ja-JP,ja;q=0.9'), { ASSETS: assets });
    assert.ok(response);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), INVITE_HTML);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    // 検索に載せない。robots.txt では止めず（止めると noindex が読まれない）、応答のヘッダーで伝える。
    assert.equal(response.headers.get('x-robots-tag'), 'noindex');
    // ASSETS へ渡すのは、トークンを含まない固定のパス（トークンを、アセットの取得にも使わない）。
    assert.deepEqual(requested, ['/invite']);
    // 言語で案内が変わるので、キャッシュの鍵に `Accept-Language` を含める（`no-store` でも、途中の中継が見るので付ける）。
    assert.equal(response.headers.get('vary'), 'accept-language');
  });

  it('アセットの応答にある Vary は、上書きせず、Accept-Language を足す', async () => {
    const assets = {
      async fetch(): Promise<Response> {
        return new Response(INVITE_HTML, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', vary: 'Accept-Encoding' } });
      },
    } as unknown as Fetcher;
    const response = await handleSite(get(`/invite/${TOKEN}`, 'GET', 'ja'), { ASSETS: assets });
    const vary = (response?.headers.get('vary') ?? '').toLowerCase().split(',').map((value) => value.trim());
    assert.deepEqual(vary.sort(), ['accept-encoding', 'accept-language']);
  });

  it('対応する言語が無い・ヘッダーが無いときは、日本からのアクセス（request.cf.country が JP）なら日本語、それ以外は英語', async () => {
    const cases: Array<[string | undefined, string | undefined, string]> = [
      [undefined, 'JP', '/invite'],
      ['fr-FR,fr;q=0.9', 'JP', '/invite'],
      ['fr-FR,fr;q=0.9', 'FR', '/invite-en'],
      // 繁体字は、簡体字のページにしない（対応していない言語として、国で決める）。
      ['zh-TW,zh;q=0.9', 'JP', '/invite'],
      ['zh-TW,zh;q=0.9', 'TW', '/invite-en'],
      [undefined, undefined, '/invite-en'],
      // 対応する言語があれば、国より、そちら。
      ['en-US,en;q=0.9', 'JP', '/invite-en'],
      ['ja', 'US', '/invite'],
      ['zh-CN,zh;q=0.9', 'JP', '/invite-zh'],
      ['vi-VN,vi;q=0.9', 'JP', '/invite-vi'],
    ];
    for (const [header, country, asset] of cases) {
      const { assets, requested } = fakeAssets();
      const request = get(`/invite/${TOKEN}`, 'GET', header);
      if (country !== undefined) Object.defineProperty(request, 'cf', { value: { country } });
      await handleSite(request, { ASSETS: assets });
      assert.deepEqual(requested, [asset], `${String(header)} / ${String(country)}`);
    }
  });

  it('ブラウザの言語（Accept-Language）で、日本語・英語・中国語（簡体字）・ベトナム語の案内ページを返す。対応していない言語・ヘッダー無しは英語', async () => {
    const cases: Array<[string | undefined, string, string]> = [
      ['ja', INVITE_HTML, '/invite'],
      ['ja-JP,ja;q=0.9,en;q=0.8', INVITE_HTML, '/invite'],
      ['en-US,en;q=0.9,ja;q=0.8', INVITE_HTML_EN, '/invite-en'],
      ['fr-FR,fr;q=0.9', INVITE_HTML_EN, '/invite-en'],
      [undefined, INVITE_HTML_EN, '/invite-en'],
      ['zh-CN,zh;q=0.9,en;q=0.8', INVITE_HTML_ZH, '/invite-zh'],
      ['zh-Hans-SG', INVITE_HTML_ZH, '/invite-zh'],
      ['zh', INVITE_HTML_ZH, '/invite-zh'],
      ['zh-Hant-TW,en;q=0.5', INVITE_HTML_EN, '/invite-en'],
      ['zh-TW,zh;q=0.9,vi;q=0.5', INVITE_HTML_VI, '/invite-vi'],
      ['zh-HK', INVITE_HTML_EN, '/invite-en'],
      ['vi-VN,vi;q=0.9,en;q=0.8', INVITE_HTML_VI, '/invite-vi'],
    ];
    for (const [header, html, asset] of cases) {
      const { assets, requested } = fakeAssets();
      const response = await handleSite(get(`/invite/${TOKEN}`, 'GET', header), { ASSETS: assets });
      assert.equal(await response?.text(), html, String(header));
      assert.deepEqual(requested, [asset], String(header));
      assert.equal(response?.headers.get('vary'), 'accept-language');
      assert.equal(response?.headers.get('x-robots-tag'), 'noindex');
    }
  });

  it('pickLanguage: 品質値（q）の高い順に、最初に対応している言語。q=0 は使わない。どれも無ければ英語', () => {
    assert.equal(pickLanguage(null), 'en');
    assert.equal(pickLanguage(''), 'en');
    assert.equal(pickLanguage('ja'), 'ja');
    assert.equal(pickLanguage('JA-jp'), 'ja');
    assert.equal(pickLanguage('en;q=0.5, ja;q=0.9'), 'ja');
    assert.equal(pickLanguage('de, ja;q=0.5'), 'ja');
    assert.equal(pickLanguage('ja;q=0, en'), 'en');
    assert.equal(pickLanguage('ja;q=abc, en'), 'en');
    assert.equal(pickLanguage('es-ES,es;q=0.9'), 'en');
    assert.equal(pickLanguage('*'), 'en');
    // 対応する言語が無いときだけ、国（日本）が効く。
    assert.equal(pickLanguage(null, 'JP'), 'ja');
    assert.equal(pickLanguage('fr', 'jp'), 'ja');
    assert.equal(pickLanguage('fr', 'FR'), 'en');
    // 中国語は簡体字だけ。繁体字（zh-Hant・zh-TW・zh-HK・zh-MO）は、対応していない言語と同じ（次の候補、無ければ国）。
    assert.equal(pickLanguage('zh-CN'), 'zh');
    assert.equal(pickLanguage('zh'), 'zh');
    assert.equal(pickLanguage('zh-Hans'), 'zh');
    assert.equal(pickLanguage('zh-Hans-TW'), 'zh');
    assert.equal(pickLanguage('zh-SG'), 'zh');
    assert.equal(pickLanguage('zh-Hant'), 'en');
    assert.equal(pickLanguage('zh-TW'), 'en');
    assert.equal(pickLanguage('zh-HK'), 'en');
    assert.equal(pickLanguage('zh-MO'), 'en');
    assert.equal(pickLanguage('zh-Hant-TW', 'JP'), 'ja');
    assert.equal(pickLanguage('zh-TW, vi;q=0.5'), 'vi');
    // 台湾のブラウザの既定（`zh-TW,zh;q=0.9,...`）。繁体字の利用者に、字体を指定しない `zh` で、簡体字を見せない。
    assert.equal(pickLanguage('zh-TW,zh;q=0.9,en-US;q=0.8,en;q=0.7'), 'en');
    assert.equal(pickLanguage('zh-TW,zh;q=0.9', 'JP'), 'ja');
    assert.equal(pickLanguage('zh-Hant,zh;q=0.9'), 'en');
    assert.equal(pickLanguage('zh-CN,zh;q=0.9,zh-TW;q=0.5'), 'zh');
    assert.equal(pickLanguage('zh-TW;q=0.5,zh-CN;q=0.9'), 'zh');
    assert.equal(pickLanguage('zh-CN', 'jp'), 'zh');
    assert.equal(pickLanguage('vi'), 'vi');
    assert.equal(pickLanguage('vi-VN,vi;q=0.9'), 'vi');
    assert.equal(pickLanguage('en-US', 'JP'), 'en');
    assert.equal(pickLanguage('ja', 'US'), 'ja');
    // 同じ品質値なら、先に書いてあるほう。
    assert.equal(pickLanguage('en, ja'), 'en');
    assert.equal(pickLanguage('ja, en'), 'ja');
  });

  it('HEAD は本文なし', async () => {
    const { assets } = fakeAssets();
    const response = await handleSite(get(`/invite/${TOKEN}`, 'HEAD'), { ASSETS: assets });
    assert.equal(response?.status, 200);
    assert.equal(await response?.text(), '');
  });

  it('トークンの形でないもの（短い・長い・記号・不正な % の符号化）は 404。ASSETS を呼ばない', async () => {
    const { assets, requested } = fakeAssets();
    for (const value of ['short', 'A'.repeat(42), 'A'.repeat(44), `${'A'.repeat(42)}!`, `${'A'.repeat(41)}%E0%A4%A`, 'A'.repeat(42) + '.']) {
      const response = await handleSite(get(`/invite/${value}`), { ASSETS: assets });
      assert.equal(response?.status, 404, value);
      assert.equal(response?.headers.get('cache-control'), 'no-store');
    }
    assert.deepEqual(requested, []);
  });

  it('GET・HEAD 以外は 405。ほかのパスは、このWorkerの入口が扱わない（null）', async () => {
    const { assets } = fakeAssets();
    assert.equal((await handleSite(get(`/invite/${TOKEN}`, 'POST'), { ASSETS: assets }))?.status, 405);
    // APIの `/invites/:x`（複数形）や、区切りの多いパスは対象外。
    for (const pathname of ['/invites/x', '/invite', '/invite/', `/invite/${TOKEN}/extra`, '/groups', '/']) {
      assert.equal(await handleSite(get(pathname), { ASSETS: assets }), null, pathname);
    }
  });

  it('案内ページのアセットが取れないときも、404（500にしない）', async () => {
    const { assets } = fakeAssets({ ok: false });
    const response = await handleSite(get(`/invite/${TOKEN}`), { ASSETS: assets });
    assert.equal(response?.status, 404);
  });

  it('案内ページの中の処理（invite.js）が受けるトークンの形が、Workerの形（43字のbase64url）と同じ', () => {
    const script = readFileSync(path.join(publicDir, 'invite.js'), 'utf8');
    assert.match(script, /\{43\}/);
    assert.equal(isInviteToken('A'.repeat(43)), true);
    // invite.js のURLスキームは、アプリ（app.json の scheme）と同じ。
    assert.match(script, new RegExp(`'warikan-seikatsu://invite/'`));
  });
});

describe('Universal Links・App Links の設定ファイル', () => {
  it('iOS: appIDs が、Team ID・バンドルID（wrangler.jsonc・app.json）と一致し、道は招待URLだけ', async () => {
    const response = await handleSite(get('/.well-known/apple-app-site-association'), { ASSETS: fakeAssets().assets });
    assert.equal(response?.status, 200);
    assert.match(response?.headers.get('content-type') ?? '', /^application\/json/);
    const body = (await response?.json()) as typeof APPLE_APP_SITE_ASSOCIATION;
    assert.deepEqual(body, JSON.parse(JSON.stringify(APPLE_APP_SITE_ASSOCIATION)));
    const detail = body.applinks.details[0]!;
    assert.deepEqual(detail.appIDs, [`${String(vars.APPLE_TEAM_ID)}.${app.expo.ios.bundleIdentifier}`]);
    assert.deepEqual(detail.components.map((component) => component['/']), ['/invite/*']);
    // アプリ側（associatedDomains）が、このドメインを指す。
    assert.deepEqual(app.expo.ios.associatedDomains, ['applinks:warikan-seikatsu.app']);
  });

  it('Android: パッケージ名が app.json と一致し、証明書のSHA-256の形が正しい。intentFilters が、同じドメインと道を指す', async () => {
    const response = await handleSite(get('/.well-known/assetlinks.json'), { ASSETS: fakeAssets().assets });
    assert.equal(response?.status, 200);
    assert.match(response?.headers.get('content-type') ?? '', /^application\/json/);
    const body = (await response?.json()) as typeof ASSET_LINKS;
    assert.equal(body.length, 1);
    const target = body[0]!.target;
    assert.equal(target.package_name, app.expo.android.package);
    assert.ok(target.sha256_cert_fingerprints.length >= 1);
    for (const fingerprint of target.sha256_cert_fingerprints) {
      assert.match(fingerprint, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
    }
    const filter = app.expo.android.intentFilters[0]!;
    assert.equal(filter.autoVerify, true);
    assert.deepEqual(filter.data, [{ scheme: 'https', host: 'warikan-seikatsu.app', pathPrefix: '/invite/' }]);
  });

  it('設定ファイルは、GET・HEAD 以外を 405 にする', async () => {
    for (const pathname of ['/.well-known/apple-app-site-association', '/.well-known/assetlinks.json']) {
      assert.equal((await handleSite(get(pathname, 'POST'), { ASSETS: fakeAssets().assets }))?.status, 405);
    }
  });
});

describe('worker/public/（静的アセット）', () => {
  const pages = [
    'index.html',
    'en/index.html',
    'zh/index.html',
    'vi/index.html',
    'privacy-policy.html',
    'terms.html',
    'contact.html',
    'en/privacy-policy.html',
    'en/terms.html',
    'en/contact.html',
    'zh/privacy-policy.html',
    'zh/terms.html',
    'zh/contact.html',
    'vi/privacy-policy.html',
    'vi/terms.html',
    'vi/contact.html',
    'invite.html',
    'invite-en.html',
    'invite-zh.html',
    'invite-vi.html',
  ];
  // 公開のURLのパス → ページのファイル（`/en/` は、Workersの静的アセットが `en/index.html` を返す）。
  const routes = new Map<string, string>([
    ['/', 'index.html'],
    ['/en/', 'en/index.html'],
    ['/zh/', 'zh/index.html'],
    ['/vi/', 'vi/index.html'],
    ['/privacy-policy', 'privacy-policy.html'],
    ['/terms', 'terms.html'],
    ['/contact', 'contact.html'],
    ['/en/privacy-policy', 'en/privacy-policy.html'],
    ['/en/terms', 'en/terms.html'],
    ['/en/contact', 'en/contact.html'],
    ['/zh/privacy-policy', 'zh/privacy-policy.html'],
    ['/zh/terms', 'zh/terms.html'],
    ['/zh/contact', 'zh/contact.html'],
    ['/vi/privacy-policy', 'vi/privacy-policy.html'],
    ['/vi/terms', 'vi/terms.html'],
    ['/vi/contact', 'vi/contact.html'],
  ]);
  const read = (file: string) => readFileSync(path.join(publicDir, file), 'utf8');
  /** 本番のドメインの絶対URLが、公開のページ・ファイルを指すこと（アンカーは、ページにあること）。 */
  function assertSiteUrl(url: string, label: string): void {
    const parsed = new URL(url);
    assert.equal(parsed.host, 'warikan-seikatsu.app', `${label}: ${url}`);
    const page = routes.get(parsed.pathname);
    if (page === undefined) {
      assert.ok(/\.[a-z0-9]+$/.test(parsed.pathname) && existsSync(path.join(publicDir, parsed.pathname)), `${label}: ${url} の行き先が無い`);
    } else if (parsed.hash !== '') {
      assert.match(read(page), new RegExp(`id="${parsed.hash.slice(1)}"`), `${label}: ${url}`);
    }
  }

  it('wrangler.jsonc が、public/ を ASSETS として配る。APIと同じパスのファイルを置かない', () => {
    assert.equal(config.assets?.binding, 'ASSETS');
    assert.equal(path.resolve(workerDir, String(config.assets?.directory)), publicDir);
    // 静的ファイルが先に返るので、APIの最初の区切りと同じ名前を置くと、Workerに届かなくなる。
    const apiSegments = ['auth', 'groups', 'categories', 'expenses', 'recurring-expenses', 'transfers', 'invites'];
    for (const entry of readdirSync(publicDir)) {
      const name = entry.replace(/\.[^.]+$/, '');
      assert.equal(apiSegments.includes(name), false, `${entry} は、APIのパスと重なる`);
    }
  });

  it('ページがそろっていて、仮の値（.invalid）が残っていない。em ダッシュも使わない', () => {
    for (const page of pages) {
      assert.equal(existsSync(path.join(publicDir, page)), true, page);
    }
    for (const file of [...pages, 'site.css', 'invite.js', '_headers', 'robots.txt', 'sitemap.xml']) {
      const text = readFileSync(path.join(publicDir, file), 'utf8');
      assert.doesNotMatch(text, /\.invalid|not-created-yet/, file);
      assert.doesNotMatch(text, /[—―]/, `${file}: 長いダッシュは使わない`);
    }
  });

  it('ページ内のリンク・画像が、存在するページ・アンカー・ファイルを指す', () => {
    for (const page of pages) {
      const html = read(page);
      for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        const [route, anchor] = match[1]!.split('#') as [string, string | undefined];
        const target = routes.get(route);
        if (target === undefined) {
          // ページではない行き先は、public/ にあるファイル（CSS・画像・スクリプトなど）。
          assert.ok(/\.[a-z0-9]+$/.test(route) && existsSync(path.join(publicDir, route)), `${page}: ${match[1]} の行き先が無い`);
          assert.equal(anchor, undefined, `${page}: ${match[1]}`);
          continue;
        }
        if (anchor !== undefined) {
          assert.match(read(target), new RegExp(`id="${anchor}"`), `${page}: #${anchor}`);
        }
      }
    }
  });

  // CSP（`style-src 'self'; script-src 'self'`）が、黙って止めるものを使っていない（ブラウザで見るまで気づけない）。
  it('CSPに止められるものを使っていない: style 属性・<style>・インラインのイベント・実行されるスクリプトのインライン', () => {
    for (const page of pages) {
      const html = read(page);
      assert.doesNotMatch(html, /<style\b/i, `${page}: <style>`);
      assert.doesNotMatch(html, /<[a-z][^>]*\sstyle=/i, `${page}: style 属性`);
      assert.doesNotMatch(html, /<[a-z][^>]*\son[a-z]+=/i, `${page}: インラインのイベント`);
      for (const script of html.matchAll(/<script\b([^>]*)>/g)) {
        const attrs = script[1]!;
        // 実行しないデータ（JSON-LD）か、同じドメインのスクリプトだけ。
        assert.ok(/type="application\/ld\+json"/.test(attrs) || /\ssrc="\/[^"]+"/.test(attrs), `${page}: <script${attrs}>`);
      }
    }
  });

  it('法務ページの URL（アプリの legalUrls.ts）が、public/ のページに対応する', () => {
    const source = readFileSync(path.join(workerDir, '..', 'src', 'legal', 'legalUrls.ts'), 'utf8');
    for (const [name, file] of [
      ['PRIVACY_POLICY_URL', 'privacy-policy.html'],
      ['TERMS_OF_SERVICE_URL', 'terms.html'],
      ['CONTACT_URL', 'contact.html'],
      ['PRIVACY_POLICY_URL_EN', 'en/privacy-policy.html'],
      ['TERMS_OF_SERVICE_URL_EN', 'en/terms.html'],
      ['CONTACT_URL_EN', 'en/contact.html'],
      ['PRIVACY_POLICY_URL_ZH', 'zh/privacy-policy.html'],
      ['TERMS_OF_SERVICE_URL_ZH', 'zh/terms.html'],
      ['CONTACT_URL_ZH', 'zh/contact.html'],
      ['PRIVACY_POLICY_URL_VI', 'vi/privacy-policy.html'],
      ['TERMS_OF_SERVICE_URL_VI', 'vi/terms.html'],
      ['CONTACT_URL_VI', 'vi/contact.html'],
    ] as const) {
      const url = new RegExp(`export const ${name} = '([^']*)';`).exec(source)?.[1];
      assert.ok(url, name);
      assert.equal(new URL(url).host, 'warikan-seikatsu.app', name);
      assert.equal(existsSync(path.join(publicDir, file)), true, `${name} の行き先 ${file}`);
      assert.equal(new URL(url).pathname, `/${file.replace(/\.html$/, '')}`, name);
    }
  });

  // 法務ページは、言語ごとに同じ3つ（ja は直下、ほかは言語のフォルダ）。足りない言語を、英語で代用しない（docs/i18n.md）。
  const LEGAL_LANGUAGES = [
    { code: 'ja', hreflang: 'ja', dir: '', label: '日本語' },
    { code: 'en', hreflang: 'en', dir: 'en/', label: 'English' },
    { code: 'zh', hreflang: 'zh-Hans', dir: 'zh/', label: '简体中文' },
    { code: 'vi', hreflang: 'vi', dir: 'vi/', label: 'Tiếng Việt' },
  ] as const;

  it('法務ページ: 日本語・英語・中国語（簡体字）・ベトナム語が、互いに hreflang で結ばれ、canonical が自分のURL。日本語版が原文であることを書き、言語の切り替えのリンクがある', () => {
    for (const name of ['privacy-policy', 'terms', 'contact']) {
      for (const self of LEGAL_LANGUAGES) {
        const html = read(`${self.dir}${name}.html`);
        assert.ok(html.includes(`<html lang="${self.hreflang}">`), `${self.dir}${name}: lang`);
        assert.ok(html.includes(`<link rel="canonical" href="https://warikan-seikatsu.app/${self.dir}${name}" />`), `${self.dir}${name}: canonical`);
        for (const other of LEGAL_LANGUAGES) {
          assert.ok(
            html.includes(`<link rel="alternate" hreflang="${other.hreflang}" href="https://warikan-seikatsu.app/${other.dir}${name}" />`),
            `${self.dir}${name}: hreflang ${other.hreflang}`,
          );
          if (other === self) continue;
          // 自分以外の言語へのリンクが、すべてある（言語の切り替え）。
          assert.ok(
            html.includes(`<a href="/${other.dir}${name}" hreflang="${other.hreflang}" lang="${other.hreflang}">${other.label}</a>`),
            `${self.dir}${name}: ${other.label} へのリンク`,
          );
        }
      }
    }
    // 訳は、日本語版の訳。食い違ったときは、日本語版が優先される（利用者の判断で変えうる。docs/i18n.md）。
    for (const name of ['privacy-policy', 'terms']) {
      assert.match(read(`en/${name}.html`), /Japanese (?:version|text)/i, name);
      assert.match(read(`zh/${name}.html`), /以日语版为准/, name);
      assert.match(read(`vi/${name}.html`), /bản tiếng Nhật được ưu tiên/, name);
    }
  });

  it('英語の法務ページ: 日本語の文字は、lang="ja" の要素の中にだけある。お問い合わせの窓口・アカウント削除のアンカー・「日本の外のサーバー」に当たる記述が、日本語版と同じようにある', () => {
    for (const name of ['privacy-policy', 'terms', 'contact']) {
      const body = /<body>([\s\S]*)<\/body>/.exec(read(`en/${name}.html`))?.[1];
      assert.ok(body, name);
      // 言語の切り替えのリンク（日本語・簡体字）は、それぞれの言語の宣言がある要素の中。
      const rest = body.replace(/<(\w+)\b[^>]*\slang="(?:ja|zh-Hans)"[^>]*>[^<]*<\/\1>/g, '');
      assert.doesNotMatch(rest, /[぀-ヿ㐀-鿿]/, name);
    }
    for (const page of ['en/contact.html', 'en/privacy-policy.html']) {
      assert.match(read(page), /mailto:support@warikan-seikatsu\.app/, page);
    }
    assert.match(read('en/privacy-policy.html'), /id="contact-info"/);
    assert.match(read('en/privacy-policy.html'), /id="account-deletion"/);
    assert.match(read('en/privacy-policy.html'), /outside Japan/);
  });

  it('中国語（簡体字）・ベトナム語の法務ページ: 文字の混入が無く、お問い合わせの窓口・アカウント削除のアンカー・「日本の外のサーバー」に当たる記述が、日本語版と同じようにある。名前は「Warikan Life」', () => {
    for (const [dir, other] of [
      ['zh', /[぀-ヿ]|[ĂăÂâÊêÔôƠơƯưĐđ]/],
      ['vi', /[぀-ヿ㐀-鿿]/],
    ] as const) {
      for (const name of ['privacy-policy', 'terms', 'contact']) {
        const file = `${dir}/${name}.html`;
        const body = /<body>([\s\S]*)<\/body>/.exec(read(file))?.[1];
        assert.ok(body, file);
        // 別の言語の宣言がある要素（言語の切り替えのリンク）は除く。
        const rest = body.replace(/<(\w+)\b[^>]*\slang="(?:ja|en|zh-Hans|vi)"[^>]*>[^<]*<\/\1>/g, '');
        assert.doesNotMatch(rest, other, `${file}: 別の言語の文字が混じっている`);
        assert.doesNotMatch(rest, /あなた|ご利用ください/, file);
        assert.match(read(file), /Warikan Life/, file);
        assert.doesNotMatch(read(file), /Warikan Seikatsu/, `${file}: ローマ字の名前は、識別子だけに使う`);
      }
      for (const page of [`${dir}/contact.html`, `${dir}/privacy-policy.html`]) {
        assert.match(read(page), /mailto:support@warikan-seikatsu\.app/, page);
      }
      assert.match(read(`${dir}/privacy-policy.html`), /id="contact-info"/);
      assert.match(read(`${dir}/privacy-policy.html`), /id="account-deletion"/);
    }
    assert.match(read('zh/privacy-policy.html'), /日本境外/);
    assert.match(read('zh/privacy-policy.html'), /已删除的用户/);
    assert.match(read('vi/privacy-policy.html'), /bên ngoài Nhật Bản/);
    assert.match(read('vi/privacy-policy.html'), /Người dùng đã xóa/);
    // 日本語版と同じ手順・約束事（ログイン状態の値の期限、招待の使い捨てと期限、削除前に支出を直すこと）。
    for (const [file, pattern] of [
      ['zh/privacy-policy.html', /约 90 天/],
      ['vi/privacy-policy.html', /khoảng 90 ngày/],
      ['zh/privacy-policy.html', /3 天/],
      ['vi/privacy-policy.html', /3 ngày/],
      ['zh/privacy-policy.html', /请在删除账号之前，编辑或删除那笔支出/],
      ['vi/privacy-policy.html', /hãy sửa hoặc xóa khoản chi đó trước khi xóa tài khoản/],
    ] as const) {
      assert.match(read(file), pattern, file);
    }
  });

  it('お問い合わせの窓口（メール）が、お問い合わせ・プライバシーポリシーに載っている', () => {
    for (const page of ['contact.html', 'privacy-policy.html']) {
      assert.match(readFileSync(path.join(publicDir, page), 'utf8'), /mailto:support@warikan-seikatsu\.app/, page);
    }
  });

  it('アカウント削除の手順（Google Play が求める、Webの案内）が、プライバシーポリシーのアンカーにある', () => {
    const html = readFileSync(path.join(publicDir, 'privacy-policy.html'), 'utf8');
    assert.match(html, /id="account-deletion"/);
    assert.match(html, /アカウントを削除/);
  });

  // 文面のレビューで見つかった矛盾・誤りが、戻らないようにする（docs/backend-design.md 9章の「公開のWebページ」）。
  it('プライバシーポリシー: お問い合わせの情報・請求の受け付け・国外の保存を書いている。人称と「子供」の表記が揃っている', () => {
    const html = readFileSync(path.join(publicDir, 'privacy-policy.html'), 'utf8');
    // メールで問い合わせを受けるので、「メールアドレスを受け取らない」と言い切らない（受け取るのは、お問い合わせの情報）。
    assert.match(html, /<h3 id="contact-info">お問い合わせの情報<\/h3>/);
    assert.doesNotMatch(html, /メールアドレスと名前は、受け取らず/);
    assert.match(html, /情報の確認・訂正・削除などの請求/);
    assert.match(html, /日本の外にあるサーバー/);
    // データベースだけでなく、お問い合わせのメール（運営者が使うメールサービス。海外の事業者のことがある）の保管にも触れる。
    assert.match(html, /お問い合わせのメールも、運営者が使うメールサービスによって、日本の外のサーバーに保管されることがあります/);
    // 削除したあとに、支出の内容（自由入力）が残ることへの対処（締めた月は編集できない）。
    assert.match(html, /削除する前に、その支出を編集または削除してください/);
    assert.match(html, /締めた月の記録は、編集も削除もできません/);
    assert.doesNotMatch(html, /あなた/);
    assert.doesNotMatch(html, /お子様/);
    // ログイン状態の値の保存期間は、実装（最後の利用から約90日で期限切れ。worker/src/session.ts）と合わせる。
    assert.match(html, /最後に使ってから約90日で期限が切れて/);
    // メールはCloudflareに保管されない（Email Routing は転送だけ）。置き場は、運営者が使うメールサービス。
    assert.match(html, /運営者が使うメールサービスに届き、そこに保管されます/);
    assert.match(html, /メールは転送されるだけで、Cloudflareには保管されません/);
    // 運営者の氏名・住所は、請求があれば遅滞なく答える（個人情報保護法の公表事項は、本人の求めに応じて遅滞なく回答する形でも足りる）。
    assert.match(html, /氏名と住所は、ご請求があれば、遅滞なくお答えします/);
  });

  it('利用規約: 免責が軽過失の範囲を限定する形で、変更は事前の告知を伴い、仕様上できない行為を禁止していない', () => {
    const html = readFileSync(path.join(publicDir, 'terms.html'), 'utf8');
    assert.match(html, /軽過失があるにとどまるときは、運営者が賠償する損害は、直接かつ通常生じる損害に限ります/);
    // 「法令で認められない場合は、その範囲で適用しない」の形（サルベージ条項）は、消費者契約法上、不明確とされる。
    assert.doesNotMatch(html, /認められない場合/);
    // 規約の変更は、変更の内容と施行日を、施行日より前に告知する（民法548条の4）。
    assert.match(html, /変更の内容と施行日を、施行日より前に/);
    // 参加は、本人が確認の画面で「参加する」を押さないとできない。他の人を、本人の同意なく参加させることはできない。
    assert.doesNotMatch(html, /その人をグループに参加させる/);
    assert.match(html, /サーバーに保存したデータを削除します/);
  });

  it('トップ: 人数の上限が、Workerの上限と同じ', () => {
    const html = readFileSync(path.join(publicDir, 'index.html'), 'utf8');
    assert.match(html, new RegExp(`最大${MAX_MEMBERS_PER_GROUP}人`));
    // 繰越は送金ごと。「精算しきれない分」と書くと、一部だけ繰り越せるように読める。
    assert.doesNotMatch(html, /精算しきれない/);
    // 「ふたりから」と書くと、1人では使えないように読める（グループを作った直後は1人で使える）。
    assert.doesNotMatch(html, /ふたりから/);
    // 繰越は、できない場合がある（`canCarry`。脱退する人の送金など）。いつでも選べるように書かない。
    assert.doesNotMatch(html, /送金ごとに、精算するか、次の月に繰り越すかを選べます/);
    // 英語のトップも、同じ上限。繰越は、できない場合がある。
    const en = readFileSync(path.join(publicDir, 'en', 'index.html'), 'utf8');
    assert.match(en, new RegExp(`up to ${MAX_MEMBERS_PER_GROUP} people`, 'i'));
    assert.doesNotMatch(en, /always (?:carry|settle)|choose (?:to )?(?:settle|carry)/i);
    assert.match(en, /under certain conditions, be carried over/);
    // 中国語・ベトナム語のトップも、同じ上限。繰越は、できない場合がある（「いつでも」と書かない）。
    const zh = readFileSync(path.join(publicDir, 'zh', 'index.html'), 'utf8');
    assert.match(zh, new RegExp(`最多 ${MAX_MEMBERS_PER_GROUP} 人`));
    assert.match(zh, /在一定条件下可以结转到下个月/);
    const vi = readFileSync(path.join(publicDir, 'vi', 'index.html'), 'utf8');
    assert.match(vi, new RegExp(`tối đa ${MAX_MEMBERS_PER_GROUP} người`));
    assert.match(vi, /trong một số điều kiện, có thể chuyển sang tháng sau/);
  });

  describe('トップ（/・/en/・/zh/・/vi/）', () => {
    // 言語ごとの違い: バナー（英語・中国語・ベトナム語は、名前が同じ「Warikan Life」なので hero-en.webp を共有）、画面（言語ごとの shot-*）、
    // SNS用の画像（og-en.jpg を共有）、ストアのバッジ（日本語だけ日本語版。ほかは英語版の公式画像）。
    const tops = [
      { file: 'index.html', lang: 'ja', htmlLang: 'ja', canonical: 'https://warikan-seikatsu.app/', hero: 'hero', shotPrefix: 'shot-', og: 'og', badge: '', inLanguage: 'ja' },
      { file: 'en/index.html', lang: 'en', htmlLang: 'en', canonical: 'https://warikan-seikatsu.app/en/', hero: 'hero-en', shotPrefix: 'shot-en-', og: 'og-en', badge: '-en', inLanguage: 'en' },
      { file: 'zh/index.html', lang: 'zh', htmlLang: 'zh-Hans', canonical: 'https://warikan-seikatsu.app/zh/', hero: 'hero-en', shotPrefix: 'shot-zh-', og: 'og-en', badge: '-en', inLanguage: 'zh-Hans' },
      { file: 'vi/index.html', lang: 'vi', htmlLang: 'vi', canonical: 'https://warikan-seikatsu.app/vi/', hero: 'hero-en', shotPrefix: 'shot-vi-', og: 'og-en', badge: '-en', inLanguage: 'vi' },
    ] as const;
    // 言語の切り替え（自分以外の3つ）のリンク先。
    const SWITCH_TARGETS: Record<string, { href: string; hreflang: string }> = {
      ja: { href: '/', hreflang: 'ja' },
      en: { href: '/en/', hreflang: 'en' },
      zh: { href: '/zh/', hreflang: 'zh-Hans' },
      vi: { href: '/vi/', hreflang: 'vi' },
    };
    const STORE_APPLE = 'https://apps.apple.com/app/id6839769283';
    const STORE_PLAY = `https://play.google.com/store/apps/details?id=${app.expo.android.package}`;

    it('4つの言語が、互いにリンクし合い、canonical・hreflang・言語の宣言が合っている', () => {
      for (const top of tops) {
        const html = read(top.file);
        assert.ok(html.includes(`<html lang="${top.htmlLang}">`), top.file);
        assert.ok(html.includes(`<link rel="canonical" href="${top.canonical}" />`), `${top.file}: canonical`);
        for (const [hreflang, href] of [
          ['ja', 'https://warikan-seikatsu.app/'],
          ['en', 'https://warikan-seikatsu.app/en/'],
          ['zh-Hans', 'https://warikan-seikatsu.app/zh/'],
          ['vi', 'https://warikan-seikatsu.app/vi/'],
          ['x-default', 'https://warikan-seikatsu.app/'],
        ]) {
          assert.ok(html.includes(`<link rel="alternate" hreflang="${hreflang}" href="${href}" />`), `${top.file}: hreflang ${hreflang}`);
        }
        // 言語の切り替え: 自分以外の3つへ、この順（日本語・English・簡体中文・Tiếng Việt）で、自分は載せない。
        const switcher = /<p class="lang-switch">([\s\S]*?)<\/p>/.exec(html)?.[1];
        assert.ok(switcher, `${top.file}: 言語の切り替え`);
        const links = [...switcher.matchAll(/<a href="([^"]+)" hreflang="([^"]+)" lang="([^"]+)">/g)].map((match) => ({ href: match[1], hreflang: match[2], lang: match[3] }));
        const others = Object.entries(SWITCH_TARGETS).filter(([lang]) => lang !== top.lang).map(([, target]) => ({ href: target.href, hreflang: target.hreflang, lang: target.hreflang }));
        assert.deepEqual(links, others, `${top.file}: 言語の切り替えのリンク`);
      }
    });

    it('ストアへのリンクが、アプリの掲載を指す（上と下の2か所）。バッジは、公式の画像を使う（日本語だけ日本語版。ほかは英語版）', () => {
      const BADGE_ALT: Record<string, [RegExp, RegExp, RegExp, RegExp]> = {
        ja: [/<img\b[^>]*alt="App Store からダウンロード"/, /<img\b[^>]*alt="Google Play で手に入れよう"/, /Google Play および Google Play ロゴは Google LLC の商標です/, /App Store は Apple Inc\. のサービスマークです/],
        en: [/<img\b[^>]*alt="Download on the App Store"/, /<img\b[^>]*alt="Get it on Google Play"/, /Google Play and the Google Play logo are trademarks of Google LLC/, /App Store is a service mark of Apple Inc\./],
        zh: [/<img\b[^>]*alt="在 App Store 下载"/, /<img\b[^>]*alt="在 Google Play 获取"/, /Google Play 和 Google Play 徽标是 Google LLC 的商标/, /App Store 是 Apple Inc\. 的服务标志/],
        vi: [/<img\b[^>]*alt="Tải xuống trên App Store"/, /<img\b[^>]*alt="Tải ứng dụng trên Google Play"/, /Google Play và logo Google Play là nhãn hiệu của Google LLC/, /App Store là nhãn hiệu dịch vụ của Apple Inc\./],
      };
      for (const top of tops) {
        const html = read(top.file);
        const links = [...html.matchAll(/<a\b[^>]*\bhref="(https:\/\/(?:apps\.apple\.com|play\.google\.com)[^"]*)"/g)].map((match) => match[1]);
        assert.deepEqual(links, [STORE_APPLE, STORE_PLAY, STORE_APPLE, STORE_PLAY], top.file);
        // App Store は、国を含まない形（`/us/` などを入れると、他の国のストアでは開けない）。
        assert.doesNotMatch(html, /apps\.apple\.com\/[a-z]{2}\//, top.file);
        const other = top.badge === '' ? '-en' : '';
        assert.ok(html.includes(`src="/badge-app-store${top.badge}.svg"`) && html.includes(`src="/badge-google-play${top.badge}.png"`), `${top.file}: 自分の言語のバッジ`);
        assert.ok(!html.includes(`src="/badge-app-store${other}.svg"`) && !html.includes(`src="/badge-google-play${other}.png"`), `${top.file}: 別の言語のバッジが混ざっている`);
        // 画像は、リンクの中にあり、代わりの文字（alt）がある。商標の表記もある。
        for (const pattern of BADGE_ALT[top.lang]!) assert.match(html, pattern, top.file);
      }
    });

    it('英語のバッジは、各社の公式の画像（英語版）を、加工せずに置いている', () => {
      // App Store: Apple の英語版の黒いバッジのSVG（スクリプトや外部への参照を含まない）。Google Play: 英語版のPNG。
      const svg = read('badge-app-store-en.svg');
      assert.match(svg, /<title>Download_on_the_App_Store_Badge_US-UK_/);
      assert.doesNotMatch(svg, /<script|\bon[a-z]+=|href="http|<image|<foreignObject/i);
      const png = readFileSync(path.join(publicDir, 'badge-google-play-en.png'));
      assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'PNG');
    });

    it('JSON-LD が正しいJSONで、description が meta description と同じ。画像・スクリーンショットの行き先がある', () => {
      for (const top of tops) {
        const html = read(top.file);
        const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
        assert.ok(json, `${top.file}: JSON-LD`);
        const data = JSON.parse(json) as { '@type': string; description: string; url: string; image: string; screenshot: string[]; offers: { price: string }; inLanguage: string };
        assert.equal(data['@type'], 'MobileApplication');
        assert.equal(data.description, /<meta name="description" content="([^"]*)"/.exec(html)?.[1], `${top.file}: description`);
        assert.equal(data.url, top.canonical);
        assert.equal(data.offers.price, '0');
        // `inLanguage` は、そのページ自身の言語。
        assert.equal(data.inLanguage, top.inLanguage, `${top.file}: inLanguage`);
        const ogImage = /<meta property="og:image" content="([^"]*)"/.exec(html)?.[1];
        assert.ok(ogImage);
        assert.equal(ogImage, `https://warikan-seikatsu.app/images/${top.og}.jpg`, `${top.file}: og:image`);
        assert.equal(/<meta name="twitter:image" content="([^"]*)"/.exec(html)?.[1], ogImage, `${top.file}: twitter:image`);
        for (const url of [data.image, ogImage, ...data.screenshot]) assertSiteUrl(url, top.file);
        // スクリーンショットは、そのページの言語の画面。
        for (const url of data.screenshot) assert.ok(new URL(url).pathname.startsWith(`/images/${top.shotPrefix}`), `${top.file}: ${url}`);
      }
    });

    it('英語・中国語・ベトナム語のトップは、法務ページが自分の言語の版へリンクし、日本語版へ直接リンクしない。「日本語のみ」の注意書きも、対応言語の一覧も無い', () => {
      const html = read('en/index.html');
      assert.doesNotMatch(html, /currently in Japanese only|in Japanese\)/i);
      // 説明文・JSON-LD に、対応する言語の一覧を書かない（言語を足すたびに直す場所が増え、直し忘れると事実と違う一覧が残る）。
      assert.doesNotMatch(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '', /English|Japanese|languages?/i);
      assert.match(html, /"inLanguage": "en",/);
      assert.match(read('index.html'), /"inLanguage": "ja",/);
      for (const [file, prefix] of [['en/index.html', '/en'], ['zh/index.html', '/zh'], ['vi/index.html', '/vi']] as const) {
        const page = read(file);
        for (const name of ['privacy-policy', 'terms', 'contact']) {
          assert.ok(page.includes(`href="${prefix}/${name}"`), `${file}: ${name}`);
          assert.ok(!page.includes(`href="/${name}"`), `${file}: ${name}: 日本語版へ直接リンクしない`);
        }
      }
    });

    // トップの画面は、実際のアプリの画面（assets/store-screenshots/raw/<言語>/）だけ。作り物の画面を、アプリの画面として載せない。
    // スマートフォンの枠は、CSS（.phone）で描く。画像に枠を焼き込まない。
    const SHOTS = ['breakdown', 'cap', 'expense', 'home', 'recurring', 'settle', 'shares'];

    it('画面のスクリーンショットが、WebPで、画像ごとに幅・高さ・代わりの文字を持つ。載せるのは、実際の画面の7枚だけ', () => {
      for (const top of tops) {
        const html = read(top.file);
        const images = [...html.matchAll(/<img\b[^>]*\bsrc="(\/images\/shot-[^"]+)"[^>]*>/g)];
        // 言語ごとの画面（shot-<言語>-*.webp。日本語は shot-*.webp）。
        assert.deepEqual(
          images.map((image) => image[1]).sort(),
          SHOTS.map((name) => `/images/${top.shotPrefix}${name}.webp`),
          `${top.file}: 載せている画面`,
        );
        for (const image of images) {
          assert.match(image[0], /\swidth="600"\sheight="1304"/, image[1]);
          assert.match(image[0], /\salt="[^"]{10,}"/, image[1]);
          const bytes = readFileSync(path.join(publicDir, image[1]!));
          assert.equal(bytes.subarray(0, 4).toString('latin1'), 'RIFF', image[1]);
          assert.equal(bytes.subarray(8, 12).toString('latin1'), 'WEBP', image[1]);
        }
        // 画面の画像は、枠（.phone）の中。1枚目（ファーストビュー）以外は、遅延読み込み。
        for (const image of images) {
          const lazy = /\sloading="lazy"/.test(image[0]);
          assert.equal(lazy, image[1] !== `/images/${top.shotPrefix}home.webp`, `${top.file}: ${image[1]} の loading`);
          assert.match(html, new RegExp(`<div class="phone">\\s*<img\\b[^>]*src="${image[1]!.replaceAll('/', '\\/')}"`), `${top.file}: ${image[1]} が .phone の中にある`);
        }
      }
      // images/ の shot-*.webp は、トップが使うものだけ（使わない画面を置きっぱなしにしない）。
      const files = readdirSync(path.join(publicDir, 'images')).filter((name) => name.startsWith('shot-'));
      assert.deepEqual(files.sort(), tops.flatMap((top) => SHOTS.map((name) => `${top.shotPrefix}${name}.webp`)).sort());
    });

    it('一番上は、フィーチャーグラフィックのバナー（見出しより前）。背景の赤は、CSSの --brand と同じで、全幅に広げられる', () => {
      for (const top of tops) {
        const html = read(top.file);
        const banner = /<header class="banner">([\s\S]*?)<\/header>/.exec(html)?.[1];
        assert.ok(banner, `${top.file}: バナー`);
        // 日本語は hero.webp（「わりかん生活」）。ほか3言語は、「わりかん生活」の下に「- Warikan Life -」を足した版（hero-en.webp。assets/feature-graphic-en.png）。
        assert.match(banner, new RegExp(`<img src="\\/images\\/${top.hero}\\.webp" width="1024" height="500" alt="[^"]+" fetchpriority="high" \\/>`), top.file);
        assert.ok(html.indexOf('class="banner"') < html.indexOf('<h1'), `${top.file}: バナーは、見出しより前`);
        // 言語の切り替えは、バナーの上に重ねる（画像より前に置いて、読み上げでも先に出る）。
        assert.ok(banner.indexOf('class="lang-switch"') < banner.indexOf('<img'), `${top.file}: 言語の切り替え`);
      }
      // 画像は、1024x500のWebP（Google Play のフィーチャーグラフィックと同じ絵。切り取らない）。
      for (const name of ['hero.webp', 'hero-en.webp']) {
        const bytes = readFileSync(path.join(publicDir, 'images', name));
        assert.equal(bytes.subarray(0, 4).toString('latin1'), 'RIFF', name);
        assert.equal(bytes.subarray(8, 12).toString('latin1'), 'WEBP', name);
      }
      // 背景の赤（assets/feature-graphic.png の背景と同じ #c8000c）。画像をロスレスで作るのは、1段階のずれでも、全幅の背景との継ぎ目が見えるため。
      assert.match(read('site.css'), /--brand: #c8000c;/);
    });

    // 一番の訴求点: iPhoneとAndroidで、同じグループを共同利用できる。検索でも拾われるよう、ページの上（バッジより前）に、本文として書く。
    it('iPhoneとAndroidで共同利用できることを、ページの上（ストアのバッジより前）に書いている', () => {
      const phrase: Record<string, RegExp> = {
        'index.html': /iPhoneとAndroidで(?:<wbr \/>)?共同利用できます/,
        'en/index.html': /One group for iPhone and Android/,
        'zh/index.html': /iPhone 和 Android 共用同一个群组/,
        'vi/index.html': /iPhone và Android dùng chung một nhóm/,
      };
      for (const top of tops) {
        const html = read(top.file);
        const at = html.search(phrase[top.file]!);
        assert.ok(at >= 0, `${top.file}: 共同利用の帯`);
        assert.ok(at < html.indexOf('class="store-badges"'), `${top.file}: バッジより前`);
        assert.ok(at < html.indexOf('<section class="band'), `${top.file}: 最初の区画より前（ファーストビューの中）`);
        assert.match(html, /<p class="platform-note"><span class="icon icon-devices" aria-hidden="true"><\/span><span>/, top.file);
      }
    });

    // 横並び（アイコンと文章）のカードで、長い見出し（英字と日本語がつながる「iPhoneとAndroidで共同利用」など）が、
    // 幅320px前後で、枠からはみ出して、ページが横にスクロールした。その対策の検査。
    // 最小の再現では、anywhere と、文章の枠の min-width: 0（break-word は残す）の、どちらか一方でも直った。
    // 実際のページでは両方を適用していて、どちらか一方を外したときの画面は、確かめていない。
    // 両方を残す検査にしているのは、簡略化で戻されないようにするため（CSSの文字を見るだけなので、画面での確認が要る）。
    it('カードの文章の枠が縮められて、見出しが最後の手段で折り返せる（幅の狭いスマートフォンで、枠からはみ出さない）', () => {
      const css = read('site.css');
      assert.match(css, /\.card > div,\s*\.points li > div,\s*\.step > div \{\s*min-width: 0;/);
      const headings = /\.top h1,\s*\.top h2,[^{]*\{[^}]*overflow-wrap: anywhere;/.exec(css);
      assert.ok(headings, '見出しの overflow-wrap は anywhere（break-word だと、最小の幅の計算に効かない）');
      assert.doesNotMatch(css.slice(css.indexOf('main.top {')), /overflow-wrap: break-word/);
    });

    it('言語の切り替え（3つ並ぶ）は、折り返せて、幅の狭い画面で余白を詰める', () => {
      const css = read('site.css');
      assert.match(css, /\.lang-switch \{[^}]*display: flex;[^}]*flex-wrap: wrap;[^}]*justify-content: flex-end;/);
      assert.match(css, /@media \(max-width: 30rem\) \{\s*\.lang-switch \{/);
    });

    it('日本語のトップの見出しは、指定のキャッチコピー', () => {
      const h1 = /<h1>([\s\S]*?)<\/h1>/.exec(read('index.html'))?.[1];
      assert.ok(h1);
      assert.equal(h1.replace(/<[^>]*>/g, ''), 'ふたりの生活費、もっとシンプルに。');
    });

    it('アイコン: HTMLで使うクラスに、CSSの定義と、SVGのファイルがある。SVGは、スクリプトや外部への参照を含まない', () => {
      const css = read('site.css');
      const used = new Set<string>();
      for (const top of tops) {
        for (const match of read(top.file).matchAll(/class="icon (icon-[a-z-]+)"/g)) used.add(match[1]!);
      }
      assert.ok(used.size >= 15, `使っているアイコンが少なすぎる: ${used.size}`);
      for (const name of used) {
        const file = /\.icon-[a-z-]+ \{\s*--icon: url\('\/images\/icons\/([a-z-]+\.svg)'\);/.exec(css.slice(css.indexOf(`.${name} {`)))?.[1];
        assert.equal(file, `${name.replace(/^icon-/, '')}.svg`, `${name}: CSSの定義`);
        const svg = readFileSync(path.join(publicDir, 'images', 'icons', file!), 'utf8');
        assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" /, file);
        assert.doesNotMatch(svg, /<script|\bon[a-z]+=|href=|<image|<foreignObject|<style/i, file);
      }
      // 使っていないSVGを置きっぱなしにしない。
      const files = readdirSync(path.join(publicDir, 'images', 'icons')).map((name) => name.replace(/\.svg$/, ''));
      assert.deepEqual([...files].sort(), [...used].map((name) => name.replace(/^icon-/, '')).sort());
    });

    it('4つの言語で、構成（区画・画面・アイコン・ストアのリンクの並び）が同じ', () => {
      const outline = (file: string) => {
        const html = read(file);
        return [
          ...html.matchAll(/<section class="([^"]+)"|\bsrc="(\/images\/[^"]+)"|class="icon (icon-[a-z-]+)"|class="(bar bar-\d+)"/g),
        ]
          .map((match) => match[1] ?? match[2] ?? match[3] ?? match[4])
          .map((item) => item?.replace('/images/hero-en.webp', '/images/hero.webp').replace(/\/images\/shot-(?:en|zh|vi)-/, '/images/shot-'));
      };
      // 言語ごとに違うのは、バッジの画像（/badge-*.* は /images/ の外）と、バナー・画面の画像（hero-en.webp・shot-<言語>-*.webp。同じ位置・同じ大きさ）だけ。
      for (const top of tops) assert.deepEqual(outline(top.file), outline('index.html'), top.file);
    });
  });

  const INVITE_PAGES = ['invite.html', 'invite-en.html', 'invite-zh.html', 'invite-vi.html'] as const;

  it('sitemap.xml・robots.txt: sitemap は公開のページだけを指し、robots.txt が sitemap を案内する。招待URLのクロールは止めない（noindex を読ませる）', () => {
    const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]!);
    assert.deepEqual(urls, [
      'https://warikan-seikatsu.app/',
      'https://warikan-seikatsu.app/en/',
      'https://warikan-seikatsu.app/zh/',
      'https://warikan-seikatsu.app/vi/',
      'https://warikan-seikatsu.app/privacy-policy',
      'https://warikan-seikatsu.app/terms',
      'https://warikan-seikatsu.app/contact',
      'https://warikan-seikatsu.app/en/privacy-policy',
      'https://warikan-seikatsu.app/en/terms',
      'https://warikan-seikatsu.app/en/contact',
      'https://warikan-seikatsu.app/zh/privacy-policy',
      'https://warikan-seikatsu.app/zh/terms',
      'https://warikan-seikatsu.app/zh/contact',
      'https://warikan-seikatsu.app/vi/privacy-policy',
      'https://warikan-seikatsu.app/vi/terms',
      'https://warikan-seikatsu.app/vi/contact',
    ]);
    for (const url of urls) assertSiteUrl(url, 'sitemap.xml');
    const robots = read('robots.txt');
    assert.match(robots, /^Sitemap: https:\/\/warikan-seikatsu\.app\/sitemap\.xml$/m);
    // 招待のURLは、トークンを含む。検索に出さないのは、noindex（ページの meta と、応答の X-Robots-Tag）で行う。
    // robots.txt でクロールを禁止すると、検索エンジンが noindex を読めず、外部にリンクされたとき、URLだけが載ることがある。
    assert.doesNotMatch(robots, /invite/i);
    for (const page of INVITE_PAGES) {
      assert.match(read(page), /<meta name="robots" content="noindex" \/>/, page);
    }
  });

  // 料金・広告のことは、トップに書かない（広告・Premiumを入れる予定がある。docs/backend-design.md 9章）。書くと、入れる前に直す場所が増える。
  it('トップ（4言語）に、料金・広告のことを書いていない（固定費の例の「サブスク」は、料金の話ではない。JSON-LD の offers は、ダウンロードの価格）', () => {
    // HTMLのコメント（このルールの説明）は、表示されないので除く。
    const visible = (file: string) => read(file).replace(/<!--[\s\S]*?-->/g, '');
    assert.doesNotMatch(visible('index.html'), /無料|広告|課金|有料|Premium/i);
    assert.doesNotMatch(visible('en/index.html'), /\b(?:free|ads?|advertis\w*|premium|in-app)\b/i);
    assert.doesNotMatch(visible('zh/index.html'), /免费|广告|付费|高级版|内购/);
    assert.doesNotMatch(visible('vi/index.html'), /miễn phí|quảng cáo|trả phí|cao cấp|premium|mua trong ứng dụng/i);
  });

  // 中国語のトップ・招待URLの案内ページは、中国本土の人も開く。App Storeは中国本土を配信国から外していて、Google Playも中国本土で
  // 提供されていないので、バッジを押しても入れない。先に一文で伝える（事実だけ。理由は書かない。2026-12-23。docs/i18n.md）。
  it('中国語のトップ（ファーストビューと最後）・招待URLの案内ページに、「中国大陆不提供下载」の一文がある', () => {
    const sentence = '本应用目前不在中国大陆提供下载。';
    assert.equal(read('zh/index.html').split(sentence).length - 1, 2);
    assert.equal(read('invite-zh.html').split(sentence).length - 1, 1);
  });

  // 「安心して使うために」は、アカウント情報を保存しないことと、アカウントの削除の2つだけ（2026-12-05。利用者の判断）。
  // 解析のことをトップに書くと、解析を入れるときに、トップも先に直す必要が出る（docs/backend-design.md 9章）。
  it('トップ（4言語）の「安心して使うために」は、2枚のカードだけ。アクセス解析・招待URLの期限は、書いていない（プライバシーポリシーには、ある）', () => {
    const visible = (file: string) => read(file).replace(/<!--[\s\S]*?-->/g, '');
    for (const file of ['index.html', 'en/index.html', 'zh/index.html', 'vi/index.html']) {
      const html = visible(file);
      const safety = /<ul class="cards cards-2">([\s\S]*?)<\/ul>/.exec(html)?.[1];
      assert.ok(safety, `${file}: 安心の区画`);
      assert.equal((safety.match(/<li class="card">/g) ?? []).length, 2, `${file}: カードの数`);
    }
    assert.doesNotMatch(visible('index.html'), /アクセス解析|解析/);
    assert.doesNotMatch(visible('en/index.html'), /analytics/i);
    assert.doesNotMatch(visible('index.html'), /1回きり|3日で無効/);
    assert.doesNotMatch(visible('en/index.html'), /one use|3 days/i);
    assert.doesNotMatch(visible('zh/index.html'), /数据分析|访问分析|使用分析|只能使用一次|3 天/);
    assert.doesNotMatch(visible('vi/index.html'), /phân tích|chỉ dùng được một lần|3 ngày/i);
    assert.match(read('privacy-policy.html'), /アクセス解析サービスは使っていません/);
  });

  it('英語のトップ: 日本語の文字は、lang="ja" の要素の中にだけある（スクリーンリーダーが、英語の読み方で読まないように）', () => {
    const body = /<body>([\s\S]*)<\/body>/.exec(read('en/index.html'))?.[1];
    assert.ok(body);
    // lang="ja"・lang="zh-Hans" の要素（<span lang="ja">…</span>・言語の切り替えの <a … lang="ja">日本語</a>・<a … lang="zh-Hans">简体中文</a>）の中身を除く。
    const rest = body.replace(/<(\w+)\b[^>]*\slang="(?:ja|zh-Hans)"[^>]*>[^<]*<\/\1>/g, '');
    assert.doesNotMatch(rest, /[぀-ヿ㐀-鿿]/);
    assert.match(body, /<span lang="ja">わりかん生活<\/span>/);
  });

  it('中国語・ベトナム語のトップ: 日本語の文字（かな・漢字）は、lang="ja" の要素の中にだけある（中国語の漢字は、中国語の本文として許す）', () => {
    for (const [file, pattern] of [
      ['zh/index.html', /[぀-ヿ]/],
      ['vi/index.html', /[぀-ヿ㐀-鿿]/],
    ] as const) {
      const body = /<body>([\s\S]*)<\/body>/.exec(read(file))?.[1];
      assert.ok(body, file);
      // 言語の切り替えのリンク（<a … lang="ja">日本語</a>・<a … lang="zh-Hans">简体中文</a>）は、その言語の宣言つき。
      const rest = body.replace(/<(\w+)\b[^>]*\slang="(?:ja|zh-Hans)"[^>]*>[^<]*<\/\1>/g, '');
      assert.doesNotMatch(rest, pattern, file);
    }
  });

  it('招待の案内ページ（日本語・英語・中国語・ベトナム語）: URLの形が不正なときの案内が本文より前にあり、本文を隠せる。サインインの手順がある', () => {
    for (const [page, signIn] of [
      ['invite.html', /サインインすると、参加の確認の画面が出ます/],
      ['invite-en.html', /sign in\. A screen will ask you to confirm joining/],
      ['invite-zh.html', /并登录。随后会出现确认加入的页面/],
      ['invite-vi.html', /đăng nhập\. Một màn hình sẽ hỏi bạn xác nhận tham gia/],
    ] as const) {
      const html = readFileSync(path.join(publicDir, page), 'utf8');
      assert.ok(html.indexOf('id="invalid"') < html.indexOf('id="content"'), `${page}: 不正な形の案内は、本文より前`);
      assert.match(readFileSync(path.join(publicDir, 'invite.js'), 'utf8'), /content\.hidden = true/);
      // アプリのインストール後は、サインインのあとに参加確認が出る（docs/screens.md 2章。招待はメモリに持たれる）。
      assert.match(html, signIn, page);
      // invite.js が使う要素が、どちらのページにもある（同じスクリプトを使う）。
      for (const id of ['invalid', 'content', 'install', 'open-app', 'open-failed']) {
        assert.ok(html.includes(`id="${id}"`), `${page}: #${id}`);
      }
      assert.ok(html.includes('<script src="/invite.js"></script>'), page);
    }
  });

  describe('招待の案内ページ（invite.js）: 「アプリで開く」を押したあと、アプリが開かなかったときの案内', () => {
    const script = readFileSync(path.join(publicDir, 'invite.js'), 'utf8');

    /** 偽のブラウザの上で、invite.js を動かす。時計は、手で進める。 */
    function run(pathname: string) {
      const listeners = new Map<string, Array<() => void>>();
      const element = (hidden: boolean) => {
        const handlers: Array<() => void> = [];
        return { hidden, attributes: {} as Record<string, string>, setAttribute(name: string, value: string) { this.attributes[name] = value; }, addEventListener(_: string, handler: () => void) { handlers.push(handler); }, click() { handlers.forEach((handler) => handler()); } };
      };
      const elements = { 'open-app': element(true), invalid: element(true), content: element(false), 'open-failed': element(true) };
      const timers: Array<{ at: number; fn: () => void; id: number }> = [];
      let now = 0;
      let nextId = 1;
      const doc = {
        visibilityState: 'visible',
        getElementById: (id: keyof typeof elements) => elements[id] ?? null,
        addEventListener: (type: string, handler: () => void) => listeners.set(`document:${type}`, [...(listeners.get(`document:${type}`) ?? []), handler]),
      };
      const win = { addEventListener: (type: string, handler: () => void) => listeners.set(`window:${type}`, [...(listeners.get(`window:${type}`) ?? []), handler]) };
      vm.runInNewContext(script, {
        location: { pathname },
        document: doc,
        window: win,
        setTimeout: (fn: () => void, ms: number) => { const id = nextId++; timers.push({ at: now + ms, fn, id }); return id; },
        clearTimeout: (id: number) => { const index = timers.findIndex((timer) => timer.id === id); if (index >= 0) timers.splice(index, 1); },
      });
      return {
        elements,
        advance(ms: number) {
          now += ms;
          for (const timer of timers.filter((entry) => entry.at <= now).sort((a, b) => a.at - b.at)) {
            timers.splice(timers.indexOf(timer), 1);
            timer.fn();
          }
        },
        fire(key: string) { (listeners.get(key) ?? []).forEach((handler) => handler()); },
        setVisibility(state: string) { doc.visibilityState = state; },
      };
    }

    const path43 = `/invite/${TOKEN}`;

    it('押しても、すぐには出さない。時間が過ぎても、ページが裏に回らなければ、案内を出す（ストアへは移さない）', () => {
      const page = run(path43);
      assert.equal(page.elements['open-app'].hidden, false);
      assert.equal(page.elements['open-app'].attributes.href, `warikan-seikatsu://invite/${TOKEN}`);
      page.elements['open-app'].click();
      page.advance(1000);
      assert.equal(page.elements['open-failed'].hidden, true);
      page.advance(2000);
      assert.equal(page.elements['open-failed'].hidden, false);
    });

    it('アプリが開いて、ページが裏に回れば（visibilitychange・pagehide）、案内を出さない', () => {
      for (const leave of ['visibilitychange', 'pagehide'] as const) {
        const page = run(path43);
        page.elements['open-app'].click();
        page.advance(500);
        if (leave === 'visibilitychange') {
          page.setVisibility('hidden');
          page.fire('document:visibilitychange');
        } else {
          page.fire('window:pagehide');
        }
        page.advance(5000);
        assert.equal(page.elements['open-failed'].hidden, true, leave);
      }
    });

    it('案内が出たあとで、ページが裏に回ったら（アプリを開いて戻ったとき）、案内を消す。もう一度押せば、また数え直す', () => {
      const page = run(path43);
      page.elements['open-app'].click();
      page.advance(3000);
      assert.equal(page.elements['open-failed'].hidden, false);
      page.setVisibility('hidden');
      page.fire('document:visibilitychange');
      assert.equal(page.elements['open-failed'].hidden, true);
      page.setVisibility('visible');
      page.fire('document:visibilitychange');
      assert.equal(page.elements['open-failed'].hidden, true, '表に戻っただけでは、案内を出し直さない');
      page.elements['open-app'].click();
      assert.equal(page.elements['open-failed'].hidden, true, '押した直後は、前の案内を残さない');
      page.advance(3000);
      assert.equal(page.elements['open-failed'].hidden, false);
    });

    it('URLの形が正しくないときは、ボタンを出さず、本文を隠す', () => {
      const page = run('/invite/short');
      assert.equal(page.elements['open-app'].hidden, true);
      assert.equal(page.elements.invalid.hidden, false);
      assert.equal(page.elements.content.hidden, true);
    });

    it('案内が、ストアへ自動で移す形になっていない。blur を見ていない（ダイアログでも起きる）', () => {
      // コメントには「blur は見ない」と書いてあるので、コメントを除いて見る。
      const code = script.replace(/\/\/.*$/gm, '');
      assert.doesNotMatch(code, /location\.(href|assign|replace)\s*=|location\.(assign|replace)\(|window\.open/);
      assert.doesNotMatch(code, /blur/);
    });

    it('招待の案内ページ（4言語）に、案内の欄と、インストールのバッジへの行き先がある。案内は、読み上げの欄（role="status"。最初から置く）の中で出し入れする', () => {
      for (const page of INVITE_PAGES) {
        const html = readFileSync(path.join(publicDir, page), 'utf8');
        assert.match(html, /<div role="status">\s*<p id="open-failed"[^>]*\bhidden\b/, page);
        assert.match(html, /href="#install"/, page);
        assert.match(html, /id="install"/, page);
      }
    });
  });

  it('招待の案内ページ（4言語）: ストアへのリンクが、アプリのストアの掲載を指し、トークンをリファラーに載せない', () => {
    for (const page of INVITE_PAGES) {
      assertInviteStoreLinks(readFileSync(path.join(publicDir, page), 'utf8'));
    }
  });

  function assertInviteStoreLinks(html: string): void {
    const storeLinks = [...html.matchAll(/<a\b[^>]*\bhref="(https:\/\/[^"]*)"[^>]*>/g)];
    // 外へ出るリンクは、ストアの2つだけ（招待のトークンを含むページなので、増やすときは、行き先を見直す）。
    assert.deepEqual(
      storeLinks.map((match) => match[1]),
      ['https://apps.apple.com/app/id6839769283', `https://play.google.com/store/apps/details?id=${app.expo.android.package}`],
    );
    for (const match of storeLinks) {
      assert.match(match[0], /rel="noopener noreferrer"/, match[1]);
    }
    // App Store は、国を含まない形（`/us/` などを入れると、他の国のストアでは開けない）。
    assert.doesNotMatch(html, /apps\.apple\.com\/[a-z]{2}\//);
    // 「アプリで開く」は、アプリが入っていない端末では何も起きないので、インストールの案内より後ろに置く。
    assert.ok(html.indexOf('apps.apple.com') < html.indexOf('id="open-app"'), 'インストールのボタンが先');
  }

  it('招待の案内ページ: ストアのバッジは、各社の公式の画像（日本語版）で、同じ場所から配る。商標の表記がある', () => {
    const html = readFileSync(path.join(publicDir, 'invite.html'), 'utf8');
    for (const src of ['/badge-app-store.svg', '/badge-google-play.png']) {
      assert.ok(html.includes(`src="${src}"`), src);
      assert.equal(existsSync(path.join(publicDir, src)), true, src);
    }
    // 公式の画像は、加工せずに置く（App Store: Apple の日本語版の黒いバッジのSVG。Google Play: 日本語版のPNG）。
    // SVG は、スクリプトや外部への参照を含まない画像だけ（CSPの `img-src 'self'` の中で、画像として読まれる）。
    const svg = readFileSync(path.join(publicDir, 'badge-app-store.svg'), 'utf8');
    assert.match(svg, /<title>Download_on_the_App_Store_Badge_JP_/);
    assert.doesNotMatch(svg, /<script|\bon[a-z]+=|href="http|<image|<foreignObject/i);
    const png = readFileSync(path.join(publicDir, 'badge-google-play.png'));
    assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'PNG');
    // 画像は、リンクの中にあり、代わりの文字（alt）がある。
    assert.match(html, /<img\b[^>]*alt="App Store からダウンロード"/);
    assert.match(html, /<img\b[^>]*alt="Google Play で手に入れよう"/);
    // 商標の表記（Google Play のバッジの利用規約）。
    assert.match(html, /Google Play および Google Play ロゴは Google LLC の商標です/);
    assert.match(html, /App Store は Apple Inc\. のサービスマークです/);
  });

  it('招待の案内ページ（英語）: ストアのバッジは、公式の画像（英語版）。商標の表記がある。日本語の文字は、lang="ja" の要素の中にだけある', () => {
    const html = readFileSync(path.join(publicDir, 'invite-en.html'), 'utf8');
    assert.ok(html.includes('<html lang="en">'));
    for (const src of ['/badge-app-store-en.svg', '/badge-google-play-en.png']) {
      assert.ok(html.includes(`src="${src}"`), src);
      assert.equal(existsSync(path.join(publicDir, src)), true, src);
    }
    assert.ok(!html.includes('src="/badge-app-store.svg"') && !html.includes('src="/badge-google-play.png"'), '日本語版のバッジが混ざっている');
    assert.match(html, /<img\b[^>]*alt="Download on the App Store"/);
    assert.match(html, /<img\b[^>]*alt="Get it on Google Play"/);
    assert.match(html, /Google Play and the Google Play logo are trademarks of Google LLC/);
    assert.match(html, /App Store is a service mark of Apple Inc\./);
    assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc="\/invite\.js")/);
    const body = /<body>([\s\S]*)<\/body>/.exec(html)?.[1];
    assert.ok(body);
    const rest = body.replace(/<!--[\s\S]*?-->/g, '').replace(/<(\w+)\b[^>]*\slang="ja"[^>]*>[^<]*<\/\1>/g, '');
    assert.doesNotMatch(rest, /[぀-ヿ㐀-鿿]/);
  });

  it('招待の案内ページ（中国語・ベトナム語）: バッジは、公式の画像（英語版）を、加工せずに使う。代わりの文字と商標の表記が、その言語である。トークンを外へ送るスクリプトが無い', () => {
    for (const [page, lang, alts, trademark, name] of [
      ['invite-zh.html', 'zh-Hans', ['在 App Store 下载', '在 Google Play 获取'], /Google Play 和 Google Play 徽标是 Google LLC 的商标/, /App Store 是 Apple Inc\. 的服务标志/],
      ['invite-vi.html', 'vi', ['Tải xuống trên App Store', 'Tải ứng dụng trên Google Play'], /Google Play và logo Google Play là nhãn hiệu của Google LLC/, /App Store là nhãn hiệu dịch vụ của Apple Inc\./],
    ] as const) {
      const html = readFileSync(path.join(publicDir, page), 'utf8');
      assert.ok(html.includes(`<html lang="${lang}">`), page);
      for (const src of ['/badge-app-store-en.svg', '/badge-google-play-en.png']) {
        assert.ok(html.includes(`src="${src}"`), `${page}: ${src}`);
      }
      assert.ok(!html.includes('src="/badge-app-store.svg"') && !html.includes('src="/badge-google-play.png"'), `${page}: 日本語版のバッジが混ざっている`);
      for (const alt of alts) assert.ok(html.includes(`alt="${alt}"`), `${page}: ${alt}`);
      assert.match(html, trademark, page);
      assert.match(html, name, page);
      assert.doesNotMatch(html, /<script\b(?![^>]*\bsrc="\/invite\.js")/, page);
      // アプリの名前は「わりかん生活」（日本語の名前は、lang="ja" の中）と「Warikan Life」。ローマ字の名前は出さない。
      assert.match(html, /<span lang="ja">わりかん生活<\/span>/, page);
      assert.doesNotMatch(html, /Warikan Seikatsu/, page);
    }
    // ベトナム語のページに、日本語・中国語の文字は、lang="ja" の要素の中にだけある。
    const vi = /<body>([\s\S]*)<\/body>/.exec(readFileSync(path.join(publicDir, 'invite-vi.html'), 'utf8'))?.[1];
    assert.ok(vi);
    assert.doesNotMatch(vi.replace(/<!--[\s\S]*?-->/g, '').replace(/<(\w+)\b[^>]*\slang="ja"[^>]*>[^<]*<\/\1>/g, ''), /[぀-ヿ㐀-鿿]/);
    // 中国語のページに、かなは、lang="ja" の要素の中にだけある。
    const zh = /<body>([\s\S]*)<\/body>/.exec(readFileSync(path.join(publicDir, 'invite-zh.html'), 'utf8'))?.[1];
    assert.ok(zh);
    assert.doesNotMatch(zh.replace(/<!--[\s\S]*?-->/g, '').replace(/<(\w+)\b[^>]*\slang="ja"[^>]*>[^<]*<\/\1>/g, ''), /[぀-ヿ]/);
  });

  it('_headers: 外部への通信と、スクリプトの外部読み込みを、CSPで禁止する', () => {
    const headers = readFileSync(path.join(publicDir, '_headers'), 'utf8');
    assert.match(headers, /default-src 'none'/);
    assert.match(headers, /script-src 'self'/);
    assert.match(headers, /Referrer-Policy: no-referrer/);
    // connect-src を足さない（足すと、案内ページのスクリプトが、トークンを外へ送れるようになる）。
    assert.doesNotMatch(headers, /connect-src/);
  });
});
