// アプリから開く、法務のページのURL。ストアの掲載情報に入れるURLと同じにする（App Store Review Guidelines 5.1.1(i) は、
// プライバシーポリシーへのリンクを、ストアの掲載情報とアプリの中の両方に求める）。
//
// ページは、Workerの静的アセット（`worker/public/`。本番のドメイン `warikan-seikatsu.app`）。デプロイするまで、開けない。
// 画面は、仮の値（`.invalid`）のリンクを出さない仕組みのまま残してある（`isPlaceholderUrl`）。リリース前に、`npm run release-check` で、
// 仮の値が残っていないことを確かめる。
import type { Locale } from '../i18n/locales.ts';

export const PRIVACY_POLICY_URL = 'https://warikan-seikatsu.app/privacy-policy';
export const TERMS_OF_SERVICE_URL = 'https://warikan-seikatsu.app/terms';
// お問い合わせの窓口（静的なWebページ。窓口のメールアドレスは、そのページに書いてある）。`isPlaceholderUrl` は https のURLの
// ホスト名で見分けるので、`mailto:` にするときは、その見分けも直す。
export const CONTACT_URL = 'https://warikan-seikatsu.app/contact';

// 英語のページ（`worker/public/en/`）。日本語のページと同じ内容を、英語で書いたもの。**言語ごとに、同じ3つのページを持つ**
// （足りない言語は、英語の組み合わせにしない: 画面の言語と、法務の言語が食い違うため）。
export const PRIVACY_POLICY_URL_EN = 'https://warikan-seikatsu.app/en/privacy-policy';
export const TERMS_OF_SERVICE_URL_EN = 'https://warikan-seikatsu.app/en/terms';
export const CONTACT_URL_EN = 'https://warikan-seikatsu.app/en/contact';

// 中国語（簡体字）・ベトナム語のページ（`worker/public/zh/`・`worker/public/vi/`）。英語と同じく、日本語のページの訳。
export const PRIVACY_POLICY_URL_ZH = 'https://warikan-seikatsu.app/zh/privacy-policy';
export const TERMS_OF_SERVICE_URL_ZH = 'https://warikan-seikatsu.app/zh/terms';
export const CONTACT_URL_ZH = 'https://warikan-seikatsu.app/zh/contact';
export const PRIVACY_POLICY_URL_VI = 'https://warikan-seikatsu.app/vi/privacy-policy';
export const TERMS_OF_SERVICE_URL_VI = 'https://warikan-seikatsu.app/vi/terms';
export const CONTACT_URL_VI = 'https://warikan-seikatsu.app/vi/contact';

export interface LegalUrls {
  privacyPolicy: string;
  termsOfService: string;
  contact: string;
}

/** 言語ごとの法務ページのURL。画面は、いまの言語のものを開く。 */
export const LEGAL_URLS: Record<Locale, LegalUrls> = {
  ja: { privacyPolicy: PRIVACY_POLICY_URL, termsOfService: TERMS_OF_SERVICE_URL, contact: CONTACT_URL },
  en: { privacyPolicy: PRIVACY_POLICY_URL_EN, termsOfService: TERMS_OF_SERVICE_URL_EN, contact: CONTACT_URL_EN },
  zh: { privacyPolicy: PRIVACY_POLICY_URL_ZH, termsOfService: TERMS_OF_SERVICE_URL_ZH, contact: CONTACT_URL_ZH },
  vi: { privacyPolicy: PRIVACY_POLICY_URL_VI, termsOfService: TERMS_OF_SERVICE_URL_VI, contact: CONTACT_URL_VI },
};

/** 仮の値（まだ公開していないページ）か。 */
export function isPlaceholderUrl(url: string): boolean {
  return new URL(url).hostname.endsWith('.invalid');
}
