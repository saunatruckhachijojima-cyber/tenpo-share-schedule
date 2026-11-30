// Firebaseのウェブアプリ設定（公開して問題ない識別用の値です）
export const firebaseConfig = {
  apiKey: "AIzaSyD_ed1_p_nNc5TOr563HRPPuS5KRO2cteo",
  authDomain: "tenpo-share-schedule.firebaseapp.com",
  projectId: "tenpo-share-schedule",
  storageBucket: "tenpo-share-schedule.firebasestorage.app",
  messagingSenderId: "126482711152",
  appId: "1:126482711152:web:6d6a18f1d8ea7b06d1aab5"
};
// Discord通知用 Google Apps Script のURL（空なら通知しない）
export const NOTIFY_URL = "https://script.google.com/macros/s/AKfycbxdlqct3nt09fSrpKW__Pazp6oym2omIR-45EhwYG4H8GEjZ5juRWAEKwY3j2pJP20q/exec";
// お店の情報（予約ページの下に表示。空欄は表示しない）
export const SHOP = { name: "ほぐしのたにやん", tel: "090-9662-0847", address: "", owner: "谷口 涼太" };
