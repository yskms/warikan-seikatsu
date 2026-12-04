// グループの設定を保存できなかったときの、画面に出す文言。失敗の種類は `AuthError.code` と、断られたときの理由
// （`GroupRejectedError.reason`）で区別する（`message` は英語のログ用で、画面には出さない）。`unauthorized`・`not-signed-in` は、
// 層がセッションを捨てて、画面がログイン画面へ戻す（`ui/AuthStateProvider.tsx`）ので、ここの文言は、ほとんど見えない。
// 読み込みの失敗は、ホームと同じ文言（`loadHomeErrorMessage`）。
import { AuthError } from '../repositories/authError.ts';
import { GroupRejectedError } from '../repositories/groupRepository.ts';
import { AVATAR_TEXT_UNUSABLE } from './avatarText.ts';
import type { SaveStep } from './groupSettingsSave.ts';

function codeOf(error: unknown): string {
  return error instanceof AuthError ? error.code : 'unexpected';
}

/**
 * サーバーが断ったあと、画面の内容を読み直して、入力を載せ直すか（`rebase`）。変えられるものが変わったと分かる断り
 * （脱退が確定した・通貨が固定された）のときだけ。競合（`conflict`）は、書き込みが重なっただけで、内容は変わっていないので、
 * 読み直さず、もう一度押してもらう（同じ内容の送り直しは、結果が変わらない）。
 */
export function shouldReloadAfterSave(error: unknown): boolean {
  return error instanceof GroupRejectedError && (error.reason === 'forbidden' || error.reason === 'currency_locked');
}

/**
 * サーバーが、アイコンの文字を断ったか（400 `invalid_request`・`field: 'avatarText'`）。アプリの検査を通った文字を、サーバーが
 * 断ることがある（「1文字」の判定が、アプリは簡易で、サーバーは `Intl.Segmenter`。`avatarText.ts`）。このとき画面は、アイコンの文字の
 * 入力欄の下に `AVATAR_TEXT_UNUSABLE` を出す。「アプリを更新して」とは案内しない（最新の版でも直らない）。
 */
export function rejectedAvatarText(error: unknown): boolean {
  return error instanceof GroupRejectedError && error.reason === 'invalid_request' && error.field === 'avatarText';
}

/**
 * 断られた理由が、グループ（自分の所属）が無いことか（404 `not_found`: グループが消えた・自分が脱退済みになった、など）。このとき、
 * 画面は、所属グループの一覧を読み直す（`reloadGroups`）。この画面から先へは、進めない。
 */
export function saveLostGroup(error: unknown): boolean {
  return error instanceof GroupRejectedError && error.reason === 'not_found';
}

/**
 * サーバーで済んだか分からない失敗か（通信が切れた・混雑・応答が読めない。サーバーが断った場合は、済んでいない）。グループ名を送った
 * 呼び出しがこれで終わったときは、名前の変更が済んでいるかもしれないので、画面は、所属グループの一覧を読み直す（`reloadGroups`）。
 * 読み直さないと、やり直さずに戻ったとき、ホームの上部に、起動し直すまで古い名前が残りうる。
 */
export function saveResultUnknown(error: unknown): boolean {
  const code = codeOf(error);
  return code === 'network' || code === 'unavailable' || code === 'invalid-response';
}

/**
 * 保存できなかったことの頭の文。済んだ段階があれば、それが保存できたことを先に伝える。グループ名・通貨で止まって、自分の設定（表示名・色・アイコンの文字）を
 * 送っていないときは、そちらもまだ保存していないことを伝える（通貨だけが断られたように読めて、ほかは保存されたと誤解されないため）。
 */
function failedHead(step: SaveStep, saved: boolean, meNotSent: boolean): string {
  if (step === 'group') {
    return meNotSent
      ? 'グループ名・通貨を保存できませんでした。自分の設定も、まだ保存していません。'
      : 'グループ名・通貨を保存できませんでした。';
  }
  return saved
    ? 'グループ名・通貨は保存しました。自分の設定を保存できませんでした。'
    : '自分の設定を保存できませんでした。';
}

/** 保存できなかったときの文言。`step` は失敗した段階、`saved` は、その前に済んだ段階があるか、`meNotSent` は、送らずに止めた段階があるか（`SaveResult`）。 */
export function saveErrorMessage(error: unknown, step: SaveStep, saved: boolean, meNotSent = false): string {
  const failed = failedHead(step, saved, meNotSent);
  switch (codeOf(error)) {
    case 'network':
      return `${failed}通信できませんでした。電波のよいところで、もう一度お試しください。`;
    case 'unavailable':
      return `${failed}サーバーが混み合っています。しばらくしてから、もう一度お試しください。`;
    case 'unauthorized':
    case 'not-signed-in':
      return 'ログインを確認できませんでした。もう一度ログインしてください。';
    case 'storage-failed':
      return 'この端末に保存したログイン情報を読み取れませんでした。端末のロックを解除して、もう一度お試しください。';
  }
  if (error instanceof GroupRejectedError) {
    // 自分の設定（表示名・色・アイコンの文字）は1回の `PATCH` なので、アイコンの文字が断られると、同時に変えた表示名・色も保存されない
    if (rejectedAvatarText(error)) return `${failed}アイコンの文字を直して、もう一度お試しください。`;
    switch (error.reason) {
      case 'forbidden':
        return `${failed}脱退が確定した人は、グループ名と通貨を変えられません。`;
      case 'currency_locked':
        return `${failed}支出・固定費・上限額つきの負担・締めた月のどれかがあるあいだは、通貨を変えられません。`;
      case 'not_found':
        return `${failed}このグループを開けませんでした。グループの状態が変わったかもしれません。`;
      case 'conflict':
        return `${failed}他の操作と重なりました。もう一度お試しください。`;
      default:
        // 400（入力は画面で検査済みなので、アプリとサーバーの食い違い）。やり直しても直らないので、時間をおく案内はしない
        return `${failed}アプリを最新の版に更新して、お試しください。`;
    }
  }
  if (codeOf(error) === 'invalid-response') {
    // 応答が読めない（JSONでない200、たとえば宿のWi-Fiの認証画面）。サーバーでは、済んでいないかもしれない
    return `${failed}サーバーの応答を読み取れませんでした。Wi-Fiの認証画面など、通信環境が原因のこともあります。もう一度お試しください。`;
  }
  return `${failed}時間をおいて、もう一度お試しください。`;
}

/**
 * 破棄の確認の本文。保存の途中で、一部だけ済んでいる（`saved`）ときは、それを伝える（破棄しても、済んだ分は戻らない）。
 * 「さきほど保存した」と、保存した時点を示す: そのあとにグループ名をもう一度変えていても、確認の本文が事実と合う
 * （いま入力している名前は、保存されていない）。
 */
export function discardNote(saved: boolean): string {
  return saved
    ? 'さきほど保存したグループ名・通貨は、元に戻りません。いま入力している変更は、保存されません。'
    : '入力した内容は保存されません。';
}
