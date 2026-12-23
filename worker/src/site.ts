// 公開のWebの入口のうち、Workerが返すもの。docs/backend-design.md 9章の「公開のWebページ」。
// - 招待URL（`/invite/<トークン>`）の案内ページ。アプリが入っている端末では、OSが（Universal Links・App Links で）アプリを
//   直接開くので、この応答は見えない。アプリが入っていない端末・アプリで開けなかったときの案内。
// - Universal Links（iOS）・App Links（Android）の設定ファイル。`.well-known` はドットで始まる名前なので、静的アセットに
//   置かず、ここから返す（内容をテストで検査できる。`test/site.test.ts`）。
// 招待のトークンは、この入口では検査・保存・転送をしない（形が合うかだけ見て、案内ページを返す）。トークンを含むURLに対する
// 応答は、キャッシュさせず、リファラーにも載せない。
import { isInviteToken } from './invites.ts';
import { pickLanguage, type Language } from './languages.ts';

// iOS。`appIDs` は `<Team ID>.<bundle ID>`（`test/config.test.ts` が、`wrangler.jsonc` と `app.json` との一致を固定している）。
// 道は、招待URLの `/invite/*` だけ。
export const APPLE_APP_SITE_ASSOCIATION = {
  applinks: {
    details: [
      {
        appIDs: ['3L2FPFG722.com.yskms.warikanseikatsu'],
        components: [{ '/': '/invite/*', comment: '招待URL' }],
      },
    ],
  },
} as const;

// Android。`sha256_cert_fingerprints` は、アプリの署名の証明書のSHA-256（App Links は、これが一致するときだけ検証に通る）。
// **Play App Signing の鍵だけ**（Playからインストールされたアプリは、この鍵で署名し直される）。debug の署名（Expo のテンプレートの
// debug.keystore。誰でも持っている公開の鍵）は、**外してある。戻さない**（同じパッケージ名の偽のアプリが、招待URLの検証に通る。
// `npm run release-check` が、debug のSHA-256が残っていれば失敗にする）。debug 署名のビルドは、App Links の検証に通らない。
// 実機で招待URLの App Links を確かめるときは、Play の内部テストの版を入れる。
export const ASSET_LINKS = [
  {
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: 'com.yskms.warikanseikatsu',
      // Play App Signing は、量子対応のハイブリッド署名（Play Consoleの「量子対応（ベータ版）」。新規アプリは既定で有効）で、鍵が3つある。
      // Android 16以下は古典鍵（v3）、Android 17以上は新しい古典鍵とML-DSA鍵（v3.2）で検証する。**3つとも載せる。1つに減らさない**
      // （Play Consoleが出すスニペットは古い端末用の1件だけだが、公式ヘルプは、App Links・APIの登録に3つとも使うよう書いている。
      // Android 17の端末で、どれが照合に使われるかは未確認。どれもGoogleが持つ鍵なので、載せても横取りの心配は無い）。値は docs/release.md。
      sha256_cert_fingerprints: [
        // Android 16以下の古典鍵（Play Consoleの「以前のアプリ署名鍵」）。2026-11-28に、Playの内部テストから入れたPixel 3の `base.apk` の
        // 署名〔v3。`apksigner verify --print-certs`〕から読んだ。発行者 `CN=Android, O=Google Inc.`。アップロード鍵〔`1A:AA:DB:…`〕とは別の鍵
        'C6:86:FE:32:31:74:85:EF:9F:0E:2D:ED:67:A1:3F:A1:67:DF:B3:0C:74:15:6E:A7:16:97:D0:7F:E3:07:E2:A1',
        // Android 17以上の新しい古典鍵（「アプリ署名鍵」の「従来の鍵」。2026-12-16にPlay Consoleで確認）
        'AE:E7:EE:9F:C9:51:97:CD:B7:18:85:A6:13:A9:F9:15:C0:3D:53:C7:2A:0C:7C:B7:1D:F4:9C:4A:AB:31:21:B6',
        // Android 17以上のML-DSA鍵（「アプリ署名鍵」の「ポスト量子暗号鍵」。2026-12-16にPlay Consoleで確認）
        'E3:07:EF:32:BD:27:CC:AF:6C:01:D3:62:09:BE:6E:6D:95:D4:CB:F9:BE:3A:A4:6E:33:DE:B2:3C:C1:2D:6B:90',
      ],
    },
  },
] as const;

const INVITE_PAGE_PATH = /^\/invite\/([^/]+)$/;
/** 言語ごとの案内ページ（`public/` のファイル名から拡張子を除いたパス）。 */
const INVITE_ASSETS: Readonly<Record<Language, string>> = { ja: '/invite', en: '/invite-en', zh: '/invite-zh', vi: '/invite-vi' };

function jsonFile(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    // OSが取りに来て、数時間〜数日キャッシュする。内容が変わるのは、リリースのときだけ。
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}

/** 公開のWebの入口。このWorkerが返さないパスは `null`（APIなどへ進む）。 */
export async function handleSite(request: Request, env: Pick<Env, 'ASSETS'>): Promise<Response | null> {
  const { pathname } = new URL(request.url);
  const isRead = request.method === 'GET' || request.method === 'HEAD';

  if (pathname === '/.well-known/apple-app-site-association') {
    if (!isRead) return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
    return jsonFile(APPLE_APP_SITE_ASSOCIATION);
  }
  if (pathname === '/.well-known/assetlinks.json') {
    if (!isRead) return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
    return jsonFile(ASSET_LINKS);
  }

  const invite = INVITE_PAGE_PATH.exec(pathname);
  if (invite === null) return null;
  if (!isRead) return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
  // トークンの形でないものは、案内ページを出さない（ページの中の処理が、形の合わない値を扱わないように）。
  if (!isInviteToken(safeDecode(invite[1]!))) return new Response('Not found\n', { status: 404, headers: noStore('text/plain; charset=utf-8') });
  // ブラウザの言語（`Accept-Language`）で、日本語（`invite.html`）・英語（`invite-en.html`）・中国語の簡体字（`invite-zh.html`）・
  // ベトナム語（`invite-vi.html`）のどれかを選ぶ。どれも、同じ `invite.js` を使う
  const country: unknown = request.cf?.country;
  const language = pickLanguage(request.headers.get('accept-language'), typeof country === 'string' ? country : null);
  const asset = INVITE_ASSETS[language];
  const page = await env.ASSETS.fetch(new Request(new URL(asset, request.url), { method: 'GET' }));
  if (!page.ok) return new Response('Not found\n', { status: 404, headers: noStore('text/plain; charset=utf-8') });
  const headers = new Headers(page.headers);
  headers.set('cache-control', 'no-store');
  // 同じURLで、言語ごとに別のページを返す（共有キャッシュに、別の言語を返させない）。アセットの応答にある `Vary` は残す（上書きしない）。
  headers.append('vary', 'accept-language');
  // トークンを含むURLを、リンク先（ストアなど）に、リファラーとして渡さない。
  headers.set('referrer-policy', 'no-referrer');
  // 検索に載せない。トークンを含むURLなので、robots.txt でクロールを禁止する形にはしない（禁止すると、検索エンジンが
  // noindex を読めず、外部にリンクされたとき、中身を読まないまま、URLだけが載ることがある）。ページの meta にも noindex がある。
  headers.set('x-robots-tag', 'noindex');
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 200, headers });
}

// 不正な `%` のエンコードは、例外にせず、トークンではないものとして扱う。
function safeDecode(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function noStore(contentType: string): Record<string, string> {
  return { 'content-type': contentType, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' };
}
