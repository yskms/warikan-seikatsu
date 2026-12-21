// 文言の辞書の型。日本語（`ja/`）が正本で、キーと `{値}` の名前は日本語から決まる。ほかの言語は、同じキーを全部持つ
// （足りない・余分なキーは型検査で落ちる。値の名前の食い違いは `i18n.test.ts` が見る）。

/** 日本語の辞書 `T` と同じキーを持つ、別の言語の辞書。 */
export type Translation<T> = { readonly [K in keyof T]: string };

/** テンプレートの `{name}` の名前（複数形の枠は日本語に書かないので、単純な `{name}` だけを数える）。 */
export type ParamNames<S extends string> = S extends `${string}{${infer P}}${infer Rest}`
  ? P | ParamNames<Rest>
  : never;
