-- メンバーのアイコンの文字（`group_members.avatar_text`。docs/backend-design.md 9章の「グループ・メンバー」）。
--
-- 一度本番へ適用したマイグレーションは書き換えない。スキーマを変えるときは、次の番号の
-- ファイルを足す（`npm run migrations:create -- <名前>`）。
--
-- `avatar_text`: アイコンの丸に入れる文字。NULL は「名前の頭文字」（アプリが、`display_name` の最初の1文字を出す）。
-- 名前を変えたときに頭文字が追従するよう、頭文字を、ここへ書き写して保存しない。
-- 1文字（絵文字を含む。字素の単位。複数のコードポイントでできた絵文字も1文字）であることは、APIが検べる（Intl.Segmenter）。
-- DDLのCHECKは、空でないことと、コードポイント数の上限だけ（`limits.ts` の `MAX_AVATAR_TEXT_LENGTH` と同じ値）。
-- 既存のメンバーは、すべて NULL（見え方は変わらない）。アカウントを削除したとき（匿名化）と、脱退済みの人が復帰したときは、NULL に戻す。

ALTER TABLE group_members ADD COLUMN avatar_text TEXT CHECK (avatar_text IS NULL OR (avatar_text <> '' AND length(avatar_text) <= 16));
