// 招待URLの案内ページ（invite.html）。URLの最後の区切り（招待のトークン）を読み、「アプリで開く」のボタンを、
// アプリのURLスキーム（warikan-seikatsu://invite/<トークン>。app.json の scheme と、アプリの parseInviteLink が受ける形）にする。
// URLの形が正しくないときは、本文を隠して、その旨だけを出す（本文は「このURLから参加できます」と案内するので、矛盾して見える）。
// トークンは、このページの外へ、送らない（ネットワークの呼び出しも、保存も、しない。CSPで、外への通信を禁止している）。
(function () {
  // 「アプリで開く」を押してから、この時間が過ぎても、このページが裏に回らなければ、アプリが開かなかったと見て、案内を出す。
  var OPEN_WAIT_MS = 2500;

  var match = /^\/invite\/([A-Za-z0-9_-]{43})$/.exec(location.pathname);
  var button = document.getElementById('open-app');
  var invalid = document.getElementById('invalid');
  var content = document.getElementById('content');
  var failed = document.getElementById('open-failed');
  if (match === null) {
    if (invalid) invalid.hidden = false;
    if (content) content.hidden = true;
    return;
  }
  if (!button) return;
  button.setAttribute('href', 'warikan-seikatsu://invite/' + match[1]);
  button.hidden = false;

  // アプリが入っていないと、URLスキームのボタンは、何も起きない（ブラウザは、開けたかどうかを、ページに教えない）。
  // 開けたときは、ブラウザが裏に回る（pagehide・visibilitychange）ので、それが来ないまま時間が過ぎたら、案内を出す。
  // **ストアへ、自動で移さない**: 開けたのに、確認のダイアログ（iOSの「アプリで開きますか」）が出ている間や、アプリ内のブラウザ
  // （LINEなど）で、誤ってストアへ飛ばしてしまう。案内は、押しても害のない文だけにする。**`blur` は、見ない**（ダイアログでも起きて、
  // 開けなかったのに、案内が出なくなる恐れがある）。
  var timer = null;
  function onLeave() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (failed) failed.hidden = true;
  }
  window.addEventListener('pagehide', onLeave);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') onLeave();
  });
  button.addEventListener('click', function () {
    if (!failed) return;
    failed.hidden = true;
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(function () {
      timer = null;
      failed.hidden = false;
    }, OPEN_WAIT_MS);
  });
})();
