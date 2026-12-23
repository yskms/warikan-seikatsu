// ストア用のスクリーンショットを撮るための、偽のサーバー。アプリの `fetch` をこれに差し替えて、
// 本番のWorkerに通信せずに、仮名のデータで画面を出す。`GET` には固定のデータを返し、撮影の操作の `POST`
// （月を締める・精算完了・繰越）は、メモリ上の状態だけを更新する（サーバーへは何も書かない）。
// `fake.js` が差し込む（使い方は docs/store-listing.md 4章）。
//
// **出荷するビルドには入れない。** `package.json` の `main` を `scripts/store-screenshots/entry.js` に替えたときだけ、
// アプリに入る（`fake-mode.sh`。ふだんの `main` は `expo-router/entry`。`src/appConfig.test.ts` が固定している）。
//
// 応答の形は、アプリのRepositoryが読む項目（`src/repositories/*.ts`）と、そのテストの例に合わせてある。
// 金額・割合は、ここで計算する（合計や送金額が、画面の中で食い違わないように）。
//
// **データは、アプリの画面の言語（`getLocale()`）で切り替える**（`DATASETS`。呼ぶたびに引く。言語ごとに、状態〔締めた月・
// 送金の状態〕を別に持つ）。日本語は、円・「あなた」「ゆうな」。
// 英語は、米ドル・Alex と Jamie。中国語（簡体字）は、人民元・李明と王芳。ベトナム語は、米ドル・Minh と Lan（金額の数字は、英語と同じ）。**どれも、月は、端末の日付の月を基準にする**（今の月・先月・先々月。支出のシートの日付の
// 初期値が、端末の今日なので、固定の月にすると、画面の月と食い違う。日本語も、2026-12-22の撮り直しから、こうした）。そのため、
// 支出の日は、今月は21日まで（月の前半に撮ると、今日より先の日付の行が出るが、画面の整合は崩れない）。端末の言語を変えて撮り分ける（docs/store-listing.md 4章）。
//
// 作り物の注意（画面に出ない範囲で、現実の状態とずれている）: 月の一覧は、先月を「精算済み」にしているが、先月の集計は、送金が
// 未処理（精算完了・繰越の操作が出る）のまま。本物のWorkerは、未処理の送金がある月を「精算済み」にしない。今月を「締められる」と
// 答えるのも、同じ（前の月を精算するまで、本物のWorkerは締めさせない）。月の一覧を「未精算」にすると、ホームの上に
// 「先月分の精算が残っています」の帯が出て、今月の画面が散らかる。1つのビルドで、「締める前の月」と「締めた後の月（精算完了・
// 繰越の操作）」の両方を撮るため。
//
// 人名・金額・品名は、すべて架空（実在の人名を、宣伝の画像に載せない）。
import { getLocale } from '../../src/i18n/index.ts';
import { shiftMonth, todayIn } from '../../src/services/calendar.ts';

const GROUP_ID = 'g1';
const ME = 'm1';
const PARTNER = 'm2';

// 費目の id・アイコン・色は、言語によらず同じ（初期の費目。`worker/src/groups.ts` の `DEFAULT_CATEGORIES`）。名前だけ言語ごと
// （`DEFAULT_CATEGORY_NAMES`）。
const CATEGORY_STYLES = [
  { id: 'c1', icon: 'home', color: 'blue' },
  { id: 'c2', icon: 'cart', color: 'green' },
  { id: 'c3', icon: 'detergent', color: 'teal' },
  { id: 'c4', icon: 'bulb', color: 'yellow' },
  { id: 'c5', icon: 'utensils', color: 'orange' },
  { id: 'c6', icon: 'wifi', color: 'purple' },
  { id: 'c7', icon: 'more', color: 'gray' },
];

// 費目ごとの負担割合（1万分率。自分 : 相手）。外食だけ、自分が月の上限額まで全額を負担し、超えた分は相手が負担する
// （上限額は、各データセットの `cap`。通貨の最小単位）。
const SHARES = {
  c1: [7000, 3000],
  c2: [5000, 5000],
  c3: [5000, 5000],
  c4: [6000, 4000],
  c5: [0, 10000],
  c6: [5000, 5000],
  c7: [5000, 5000],
};

// 支出の行: [日, 内容, 費目, 金額（最小単位）, 支払った人]。月は、データセットの先月・今月に付ける。
const JA_DATASET = {
  locale: 'ja',
  groupName: 'ふたりの生活費',
  currencyCode: 'JPY',
  currencyMinorUnit: 0,
  timezone: 'Asia/Tokyo',
  names: ['あなた', 'ゆうな'],
  categoryNames: ['家賃', '食費', '日用品', '光熱費', '外食', '通信費', 'その他'],
  capMinor: 10000,
  months: null, // 端末の日付から決める（`buildDataset`。英語と同じ。2026-12-22に、固定の月〔2026年9〜11月〕をやめた）
  prevRows: [
    [1, '家賃', 'c1', 98000, ME],
    [4, 'スーパー', 'c2', 5870, PARTNER],
    [7, 'ドラッグストア', 'c3', 3120, ME],
    [10, '電気・ガス', 'c4', 9800, PARTNER],
    [13, 'ランチ', 'c5', 4400, ME],
    [16, 'スーパー', 'c2', 7320, ME],
    [20, 'ネット回線', 'c6', 5200, PARTNER],
    [26, 'ディナー', 'c5', 6900, PARTNER],
    [29, 'スーパー', 'c2', 4160, PARTNER],
  ],
  curRows: [
    [1, '家賃', 'c1', 98000, ME],
    [3, 'スーパー', 'c2', 4280, PARTNER],
    [5, 'ドラッグストア', 'c3', 2860, ME],
    [8, '電気・ガス', 'c4', 11400, PARTNER],
    [9, 'ランチ', 'c5', 3600, ME],
    [12, 'ネット回線', 'c6', 5200, PARTNER],
    [15, 'スーパー', 'c2', 6150, ME],
    [18, 'ディナー', 'c5', 7800, PARTNER],
    [20, 'ホームセンター', 'c3', 3480, PARTNER],
    [21, 'スーパー', 'c2', 5320, ME],
  ],
  // 毎月の固定費（家賃・ネット回線などは費目の負担割合どおり。動画配信・音楽配信は2人で均等）
  recurring: [
    ['r1', '家賃', 98000, 'c1', ME, 'category', 1],
    ['r2', 'ネット回線', 5200, 'c6', PARTNER, 'category', 12],
    ['r3', '水道代', 3200, 'c4', PARTNER, 'category', 15],
    ['r4', '動画配信', 1490, 'c7', ME, 'equal', 20],
    ['r5', '音楽配信', 980, 'c7', ME, 'equal', 20],
    ['r6', '日用品の定期便', 2980, 'c3', ME, 'category', 25],
  ],
};

const EN_DATASET = {
  locale: 'en',
  groupName: 'Our household',
  currencyCode: 'USD',
  currencyMinorUnit: 2,
  timezone: 'America/New_York',
  names: ['Alex', 'Jamie'],
  // `worker/src/groups.ts` の `DEFAULT_CATEGORY_NAMES.en` と同じ。
  categoryNames: ['Rent', 'Groceries', 'Household items', 'Utilities', 'Dining out', 'Phone & internet', 'Other'],
  capMinor: 10000, // $100.00
  months: null, // 端末の日付から決める（`buildDataset`）
  prevRows: [
    [1, 'Rent', 'c1', 185000, ME],
    [4, 'Supermarket', 'c2', 9870, PARTNER],
    [7, 'Pharmacy', 'c3', 4120, ME],
    [10, 'Electric & gas', 'c4', 12800, PARTNER],
    [13, 'Lunch', 'c5', 5400, ME],
    [16, 'Supermarket', 'c2', 12320, ME],
    [20, 'Internet', 'c6', 6500, PARTNER],
    [26, 'Dinner', 'c5', 8900, PARTNER],
    [28, 'Supermarket', 'c2', 6160, PARTNER],
  ],
  curRows: [
    [1, 'Rent', 'c1', 185000, ME],
    [3, 'Supermarket', 'c2', 8640, PARTNER],
    [5, 'Pharmacy', 'c3', 3875, ME],
    [7, 'Electric & gas', 'c4', 14250, PARTNER],
    [9, 'Lunch', 'c5', 4200, ME],
    [11, 'Internet', 'c6', 6500, PARTNER],
    [13, 'Supermarket', 'c2', 11230, ME],
    [15, 'Dinner', 'c5', 9600, PARTNER],
    [17, 'Hardware store', 'c3', 4870, PARTNER],
    [20, 'Supermarket', 'c2', 7590, ME],
  ],
  recurring: [
    ['r1', 'Rent', 185000, 'c1', ME, 'category', 1],
    ['r2', 'Internet', 6500, 'c6', PARTNER, 'category', 12],
    ['r3', 'Water', 3200, 'c4', PARTNER, 'category', 15],
    // 「その他」の割合は5:5なので、均等にしても結果は同じ。均等（`equal`）にすると、画面に「この固定費だけ負担を変えています」の
    // 注記が付いて、行が長くなる（日本語の画像は、均等のまま）。英語は、見栄えのために、費目の割合にした。
    ['r4', 'Video streaming', 1549, 'c7', ME, 'category', 20],
    ['r5', 'Music streaming', 1099, 'c7', ME, 'category', 20],
    ['r6', 'Household supplies', 2980, 'c3', ME, 'category', 25],
  ],
};

// 中国語（簡体字）。人民元（小数2桁）。金額の数字は、英語（ドル）と同じ（185000 は ¥1,850.00）。
// 費目の名前は、`worker/src/groups.ts` の `DEFAULT_CATEGORY_NAMES.zh` と同じ。固定費の品名は、iOSの一覧で末尾が省略されないよう短くした。
const ZH_DATASET = {
  locale: 'zh',
  groupName: '我们的生活开销',
  currencyCode: 'CNY',
  currencyMinorUnit: 2,
  timezone: 'Asia/Shanghai',
  names: ['李明', '王芳'],
  categoryNames: ['房租', '伙食', '日用品', '水电燃气', '外出就餐', '话费网费', '其他'],
  capMinor: 10000, // ¥100.00
  months: null, // 端末の日付から決める（`buildDataset`）
  prevRows: [
    [1, '房租', 'c1', 185000, ME],
    [4, '超市', 'c2', 9870, PARTNER],
    [7, '药店', 'c3', 4120, ME],
    [10, '水电燃气', 'c4', 12800, PARTNER],
    [13, '午餐', 'c5', 5400, ME],
    [16, '超市', 'c2', 12320, ME],
    [20, '宽带', 'c6', 6500, PARTNER],
    [26, '晚餐', 'c5', 8900, PARTNER],
    [28, '超市', 'c2', 6160, PARTNER],
  ],
  curRows: [
    [1, '房租', 'c1', 185000, ME],
    [3, '超市', 'c2', 8640, PARTNER],
    [5, '药店', 'c3', 3875, ME],
    [7, '水电燃气', 'c4', 14250, PARTNER],
    [9, '午餐', 'c5', 4200, ME],
    [11, '宽带', 'c6', 6500, PARTNER],
    [13, '超市', 'c2', 11230, ME],
    [15, '晚餐', 'c5', 9600, PARTNER],
    [17, '家居建材店', 'c3', 4870, PARTNER],
    [20, '超市', 'c2', 7590, ME],
  ],
  recurring: [
    ['r1', '房租', 185000, 'c1', ME, 'category', 1],
    ['r2', '宽带', 6500, 'c6', PARTNER, 'category', 12],
    ['r3', '水费', 3200, 'c4', PARTNER, 'category', 15],
    // 英語と同じ理由で、費目の割合（均等にすると、画面に注記が付いて、行が長くなる）。
    ['r4', '视频会员', 1549, 'c7', ME, 'category', 20],
    ['r5', '音乐会员', 1099, 'c7', ME, 'category', 20],
    ['r6', '日用品订购', 2980, 'c3', ME, 'category', 25],
  ],
};

// ベトナム語。米ドル（小数2桁。英語と同じ数字。ストアの掲載文の金額の例も、ドル）。
// 費目の名前は、`worker/src/groups.ts` の `DEFAULT_CATEGORY_NAMES.vi` と同じ。
const VI_DATASET = {
  locale: 'vi',
  groupName: 'Chi tiêu chung của chúng mình',
  currencyCode: 'USD',
  currencyMinorUnit: 2,
  timezone: 'Asia/Ho_Chi_Minh',
  names: ['Minh', 'Lan'],
  categoryNames: ['Tiền thuê nhà', 'Ăn uống', 'Đồ dùng gia đình', 'Điện nước, gas', 'Ăn ngoài', 'Điện thoại & mạng', 'Khác'],
  capMinor: 10000, // $100.00
  months: null, // 端末の日付から決める（`buildDataset`）
  prevRows: [
    [1, 'Tiền thuê nhà', 'c1', 185000, ME],
    [4, 'Siêu thị', 'c2', 9870, PARTNER],
    [7, 'Hiệu thuốc', 'c3', 4120, ME],
    [10, 'Điện và gas', 'c4', 12800, PARTNER],
    [13, 'Bữa trưa', 'c5', 5400, ME],
    [16, 'Siêu thị', 'c2', 12320, ME],
    [20, 'Internet', 'c6', 6500, PARTNER],
    [26, 'Bữa tối', 'c5', 8900, PARTNER],
    [28, 'Siêu thị', 'c2', 6160, PARTNER],
  ],
  curRows: [
    [1, 'Tiền thuê nhà', 'c1', 185000, ME],
    [3, 'Siêu thị', 'c2', 8640, PARTNER],
    [5, 'Hiệu thuốc', 'c3', 3875, ME],
    [7, 'Điện và gas', 'c4', 14250, PARTNER],
    [9, 'Bữa trưa', 'c5', 4200, ME],
    [11, 'Internet', 'c6', 6500, PARTNER],
    [13, 'Siêu thị', 'c2', 11230, ME],
    [15, 'Bữa tối', 'c5', 9600, PARTNER],
    [17, 'Cửa hàng vật liệu', 'c3', 4870, PARTNER],
    [20, 'Siêu thị', 'c2', 7590, ME],
  ],
  recurring: [
    ['r1', 'Tiền thuê nhà', 185000, 'c1', ME, 'category', 1],
    ['r2', 'Internet', 6500, 'c6', PARTNER, 'category', 12],
    ['r3', 'Tiền nước', 3200, 'c4', PARTNER, 'category', 15],
    ['r4', 'Video trực tuyến', 1549, 'c7', ME, 'category', 20],
    ['r5', 'Nhạc trực tuyến', 1099, 'c7', ME, 'category', 20],
    ['r6', 'Đồ dùng định kỳ', 2980, 'c3', ME, 'category', 25],
  ],
};

const DEFINITIONS = { ja: JA_DATASET, en: EN_DATASET, zh: ZH_DATASET, vi: VI_DATASET };
const cache = {};

/** いまの言語のデータ。言語ごとに1回だけ作り、状態（締めた月・送金の状態）も、そのデータが持つ。 */
function ds() {
  const locale = getLocale() in DEFINITIONS ? getLocale() : 'ja';
  cache[locale] ??= buildDataset(DEFINITIONS[locale]);
  return cache[locale];
}

function buildDataset(def) {
  // 月: 固定（日本語）か、端末の日付の月を基準（英語）。
  const cur = def.months?.cur ?? todayIn(new Date(), def.timezone).slice(0, 7);
  const months = def.months ?? { start: shiftMonth(cur, -2), prev: shiftMonth(cur, -1), cur };
  const members = [
    {
      id: ME,
      displayName: def.names[0],
      color: 'pink',
      status: 'active',
      historyFromMonth: months.start,
      leaveRequestedMonth: null,
      expenseEndMonth: null,
      leaveEffective: false,
      isMe: true,
    },
    {
      id: PARTNER,
      displayName: def.names[1],
      color: 'blue',
      status: 'active',
      historyFromMonth: months.start,
      leaveRequestedMonth: null,
      expenseEndMonth: null,
      leaveEffective: false,
      isMe: false,
    },
  ];
  const createdAt = Date.UTC(2026, 8, 1);
  const group = {
    id: GROUP_ID,
    name: def.groupName,
    currencyCode: def.currencyCode,
    currencyMinorUnit: def.currencyMinorUnit,
    timezone: def.timezone,
    createdAt,
    memberId: ME,
    currencyLocked: true,
    leaveDeletesGroup: false,
    seatedMembers: 2,
    maxMembers: 5,
    canInvite: true,
    members,
  };
  const groupListItem = {
    id: GROUP_ID,
    name: def.groupName,
    currencyCode: def.currencyCode,
    currencyMinorUnit: def.currencyMinorUnit,
    timezone: def.timezone,
    createdAt,
    memberId: ME,
    memberStatus: 'active',
    historyFromMonth: months.start,
    leaveRequestedMonth: null,
    expenseEndMonth: null,
  };
  const categories = CATEGORY_STYLES.map((style, index) => ({
    id: style.id,
    name: def.categoryNames[index],
    icon: style.icon,
    color: style.color,
    sortOrder: index + 1,
    archivedAt: null,
  }));
  const rules = {};
  for (const style of CATEGORY_STYLES) {
    rules[style.id] = { shares: SHARES[style.id], cap: style.id === 'c5' ? { memberId: ME, capMinor: def.capMinor } : null };
  }
  const rowsOf = (month, rows) =>
    rows.map(([day, description, categoryId, amountMinor, payerMemberId]) => [
      `${month}-${String(day).padStart(2, '0')}`,
      description,
      categoryId,
      amountMinor,
      payerMemberId,
    ]);
  const expenseRows = {
    [months.start]: [],
    [months.prev]: rowsOf(months.prev, def.prevRows),
    [months.cur]: rowsOf(months.cur, def.curRows),
  };
  const recurringList = def.recurring.map(([id, description, amountMinor, categoryId, payerMemberId, method, dayOfMonth]) => ({
    id,
    description,
    amountMinor,
    categoryId,
    categoryArchived: false,
    payerMemberId,
    split: method === 'equal' ? { method: 'equal', memberIds: [ME, PARTNER] } : { method: 'category' },
    dayOfMonth,
    startMonth: months.start,
    endMonth: null,
    pausedAt: null,
    pausedReason: null,
  }));
  return {
    months,
    members,
    group,
    groupListItem,
    categories,
    rules,
    expenseRows,
    recurringList,
    // 締めた月。画面収録のために、締める・精算の書き込みを受けて、状態を変える（アプリを起動し直すと、元に戻る）。
    closedMonths: new Set([months.start, months.prev]),
    // 送金の状態: id -> 'pending' | 'settled' | 'carried'
    transferState: new Map(),
  };
}

function expensesOf(month) {
  const rows = ds().expenseRows[month] ?? [];
  return rows
    .map(([expenseDate, description, categoryId, amountMinor, payerMemberId], index) => ({
      id: `e-${month}-${index + 1}`,
      expenseDate,
      targetMonth: month,
      description,
      amountMinor,
      categoryId,
      payerMemberId,
      createdByMemberId: payerMemberId,
      recurringExpenseId: null,
      splitMethod: 'category',
      allocations: [],
      createdAt: Date.UTC(2026, 8, 1),
      updatedAt: Date.UTC(2026, 8, 1),
    }))
    .sort((a, b) => (a.expenseDate < b.expenseDate ? 1 : -1));
}

/** 費目の合計を、負担割合（と上限額）で、自分・相手の負担額に分ける。端数は、相手に寄せる。 */
function burdenOf(categoryId, totalMinor) {
  const rule = ds().rules[categoryId];
  const split = (amount) => {
    const mine = Math.floor((amount * rule.shares[0]) / 10000);
    return [mine, amount - mine];
  };
  if (rule.cap === null) return split(totalMinor);
  const capped = Math.min(totalMinor, rule.cap.capMinor);
  const [mineExcess, partnerExcess] = split(totalMinor - capped);
  return rule.cap.memberId === ME ? [capped + mineExcess, partnerExcess] : [mineExcess, capped + partnerExcess];
}

/** 締めた月の送金の状態（締めたあと、精算・繰越の書き込みで変わる。既定は未処理）。 */
function transferStatus(month) {
  return ds().transferState.get(`t-${month}`) ?? 'pending';
}

/** 月の一覧の状態（保存せず、締めと送金の状態から毎回導く） */
function monthStatus(month) {
  const data = ds();
  if (!data.closedMonths.has(month)) return 'open';
  return month === data.months.prev || transferStatus(month) !== 'pending' ? 'settled' : 'unsettled';
}

function monthView(month) {
  const data = ds();
  const closed = data.closedMonths.has(month);
  const expenses = expensesOf(month);
  const paid = { [ME]: 0, [PARTNER]: 0 };
  const totals = new Map();
  for (const expense of expenses) {
    paid[expense.payerMemberId] += expense.amountMinor;
    totals.set(expense.categoryId, (totals.get(expense.categoryId) ?? 0) + expense.amountMinor);
  }
  const categories = [];
  const burden = { [ME]: 0, [PARTNER]: 0 };
  for (const category of data.categories) {
    const total = totals.get(category.id);
    if (total === undefined) continue;
    const [mine, partner] = burdenOf(category.id, total);
    burden[ME] += mine;
    burden[PARTNER] += partner;
    categories.push({
      categoryId: category.id,
      totalMinor: total,
      burdens: [
        { memberId: ME, burdenMinor: mine },
        { memberId: PARTNER, burdenMinor: partner },
      ],
    });
  }
  const members = data.members.map((member) => {
    const difference = paid[member.id] - burden[member.id];
    return {
      memberId: member.id,
      displayName: member.displayName,
      paidMinor: paid[member.id],
      burdenMinor: burden[member.id],
      differenceMinor: difference,
      carriedInMinor: 0,
      netMinor: difference,
    };
  });
  // 払いすぎた人へ、足りない人から送る（2人のとき1件）。
  const creditor = members.find((member) => member.netMinor > 0);
  const debtor = members.find((member) => member.netMinor < 0);
  const transfers =
    creditor && debtor && !closed
      ? [{ fromMemberId: debtor.memberId, toMemberId: creditor.memberId, amountMinor: creditor.netMinor }]
      : creditor && debtor
        ? [
            {
              id: `t-${month}`,
              fromMemberId: debtor.memberId,
              toMemberId: creditor.memberId,
              amountMinor: creditor.netMinor,
              status: transferStatus(month),
              settledAt: transferStatus(month) === 'settled' ? Date.UTC(2026, 10, 27) : null,
              carriedAt: transferStatus(month) === 'carried' ? Date.UTC(2026, 10, 27) : null,
              processedByMemberId: transferStatus(month) === 'pending' ? null : ME,
              canCarry: transferStatus(month) === 'pending',
            },
          ]
        : [];
  return {
    month,
    closed,
    closing: closed
      ? { id: `cl-${month}`, closedAt: Date.UTC(2026, 9, 31, 12), closedByMemberId: ME, processed: transferStatus(month) !== 'pending' }
      : null,
    totalMinor: expenses.reduce((sum, expense) => sum + expense.amountMinor, 0),
    members,
    categories,
    transfers,
    close: closed ? { closable: false, reason: 'month_closed' } : { closable: true, deletesGroup: false },
  };
}

function sharesView(month) {
  const data = ds();
  const closed = data.closedMonths.has(month);
  return {
    month,
    closed,
    editable: !closed,
    memberIds: [ME, PARTNER],
    categories: data.categories.map((category) => {
      const rule = data.rules[category.id];
      return {
        categoryId: category.id,
        sourceMonth: data.months.start,
        shares: [
          { memberId: ME, basisPoints: rule.shares[0] },
          { memberId: PARTNER, basisPoints: rule.shares[1] },
        ],
        cap: rule.cap,
        archived: false,
        memberChangedAt: null,
        memberChangeKind: null,
      };
    }),
  };
}

/** `url` から、パスとクエリを取り出す（RNの `URL` に頼らない）。 */
function parse(url) {
  const withoutOrigin = url.replace(/^https?:\/\/[^/]+/, '');
  const [path, query = ''] = withoutOrigin.split('?');
  const params = {};
  for (const pair of query.split('&')) {
    if (pair === '') continue;
    const [key, value = ''] = pair.split('=');
    params[decodeURIComponent(key)] = decodeURIComponent(value);
  }
  return { segments: path.split('/').filter(Boolean), params };
}

function route(method, url) {
  const data = ds();
  const { segments, params } = parse(url);
  if (method === 'POST') {
    // 締める: POST /groups/g1/months/<今月>/close（今月だけ）
    if (segments[0] === 'groups' && segments[1] === GROUP_ID && segments[2] === 'months' && segments[4] === 'close') {
      if (segments[3] !== data.months.cur || data.closedMonths.has(data.months.cur)) return { status: 409, body: { error: 'conflict' } };
      data.closedMonths.add(data.months.cur);
      return { status: 201, body: monthView(data.months.cur) };
    }
    // 精算完了・繰越: POST /transfers/t-<月>/settle|carry
    if (segments[0] === 'transfers' && (segments[2] === 'settle' || segments[2] === 'carry')) {
      data.transferState.set(segments[1], segments[2] === 'settle' ? 'settled' : 'carried');
      return { status: 200, body: { transfer: { id: segments[1] } } };
    }
    return { status: 404, body: { error: 'not_found' } };
  }
  if (method !== 'GET') return { status: 404, body: { error: 'not_found' } };
  if (segments.length === 1 && segments[0] === 'groups') return { status: 200, body: { groups: [data.groupListItem] } };
  if (segments[0] !== 'groups' || segments[1] !== GROUP_ID) return { status: 404, body: { error: 'not_found' } };
  const rest = segments.slice(2).join('/');
  if (rest === '') return { status: 200, body: { group: data.group } };
  if (rest === 'months') {
    return {
      status: 200,
      body: {
        currentMonth: data.months.cur,
        months: [
          { month: data.months.start, status: 'settled' },
          { month: data.months.prev, status: 'settled' },
          { month: data.months.cur, status: monthStatus(data.months.cur) },
        ],
      },
    };
  }
  if (/^months\/\d{4}-\d{2}\/summary$/.test(rest)) return { status: 200, body: monthView(segments[3]) };
  if (/^months\/\d{4}-\d{2}\/category-shares$/.test(rest)) return { status: 200, body: sharesView(segments[3]) };
  if (rest === 'expenses') {
    const month = params.month;
    return { status: 200, body: { month, closed: data.closedMonths.has(month), expenses: expensesOf(month) } };
  }
  if (rest === 'categories') return { status: 200, body: { categories: data.categories } };
  if (rest === 'recurring-expenses') return { status: 200, body: { recurringExpenses: data.recurringList } };
  if (rest === 'invites') return { status: 200, body: { invites: [] } };
  return { status: 404, body: { error: 'not_found' } };
}

/** アプリの `fetch` の代わり。応答は、すぐ返す。 */
export function fakeFetch(url, init) {
  const { status, body } = route(init.method, url);
  return Promise.resolve({ ok: status >= 200 && status < 300, status, json: async () => body });
}
