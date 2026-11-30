// 予約サイト・間借り表・管理画面で共通の部品
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { initializeFirestore, getFirestore, persistentLocalCache, doc, getDoc, setDoc, collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
import { firebaseConfig, NOTIFY_URL, SHOP } from "./config.js";

export { NOTIFY_URL, SHOP };
export const app = initializeApp(firebaseConfig);
let _db;
try { _db = initializeFirestore(app, { localCache: persistentLocalCache() }); } catch (_) { _db = getFirestore(app); }
export const db = _db;
export const auth = getAuth(app);

// ---- 時間（端末の時計設定に関係なく日本時間で計算） ----
export const MIN = 60000, SLOT = 30 * MIN, H = 60 * MIN, DAY = 24 * H, JST = 9 * H;
export const OPEN = 8, CLOSE = 23;      // 間借り表・管理画面の表示範囲
export const BOOK_CLOSE = 22;              // WEB予約は22:00までに終わる枠だけ（チラシの営業時間）
export const BUFFER = 60;                  // WEB予約の前後に空ける時間（分）。移動・延長のため
export const WD = '日月火水木金土';
export const dayStart = t => t - ((t + JST) % DAY);
const jd = t => new Date(t + JST);
export const hm = t => { const d = jd(t); return d.getUTCHours() + ':' + String(d.getUTCMinutes()).padStart(2, '0'); };
export const md = t => { const d = jd(t); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
export const mdw = t => { const d = jd(t); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WD[d.getUTCDay()]}）`; };
export const dnum = t => jd(t).getUTCDate();
export const wday = t => jd(t).getUTCDay();
export const hourOf = t => jd(t).getUTCHours();

// WEB予約できるコース（チラシと同じ料金。dur は分、30分単位）
export const COURSES = [
  { id: 'm30', name: 'もみほぐし 30分', dur: 30, price: 4400, local: 3300 },
  { id: 'm60', name: 'もみほぐし 60分', dur: 60, price: 6600, local: 5500 },
];
// お電話でのみ受け付けるメニュー（予約ページで案内だけ表示）
export const PHONE_MENUS = [
  { name: '足つぼ＆足湯', dur: 40, price: 3000, lead: 'その疲れ、足元から。', text: 'まずは足湯でひと息。温まったらオイルで足裏を力強く押しほぐします。' },
  { name: '明日葉蒸し', dur: 40, price: 4400, lead: '八丈島の明日葉をたっぷり加えた、特別なよもぎ蒸し。', text: '立ちのぼる草の香りに包まれて、温かな蒸気の中でゆっくり過ごす40分。' },
];
export const yen = n => Number(n).toLocaleString('ja-JP') + '円';

// ---- 匿名ログイン（お客様にはログイン操作なし） ----
export function signIn() {
  return new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, u => { if (u) { stop(); resolve(u); } });
    signInAnonymously(auth).catch(e => { stop(); reject(e); });
  });
}
// 合言葉で役割を登録（staff / admins）
export async function registerRole(coll, key) {
  const u = await signIn();
  const ref = doc(db, coll, u.uid);
  try { const s = await getDoc(ref); if (s.exists()) return true; } catch (_) {}
  try { await setDoc(ref, { k: key }); return true; } catch (_) { return false; }
}

// ---- 枠の購読 ----
export function watchSlots(from, to, next, err) {
  return onSnapshot(query(collection(db, 'slots'), where('t', '>=', from), where('t', '<', to)),
    { includeMetadataChanges: true },
    snap => { const m = {}; snap.docs.forEach(d => { const v = d.data(); m[v.t] = v; }); next(m, snap.metadata.fromCache); },
    e => err && err(e));
}

// ---- Discord通知（Google Apps Script経由。失敗しても予約には影響しない） ----
export function notify(payload) {
  if (!NOTIFY_URL) return;
  try {
    fetch(NOTIFY_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }).catch(() => {});
  } catch (_) {}
}

export const ls = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (_) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
};
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function randomPin() {
  const a = new Uint32Array(1); crypto.getRandomValues(a); return String(a[0] % 10000).padStart(4, '0');
}
export function normPhone(s) {
  return String(s).replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[^0-9]/g, '');
}
