// 魔女的 Boss Rush — 玩家總傷害倍率修改（Chrome DevTools Console 用）
// 使用方式：
// 1. 進入任一 Boss 關卡後按 F12 開啟開發者工具，切到 Console 分頁
// 2. 將左上角執行環境從 top 切換成 frame (<關卡>.html)
// 3. 貼上本段程式碼按 Enter 即可生效
// 4. 之後隨時可輸入 MY_DMG = 5（或 MY_DMG = 1 還原）即時調整倍率

window.MY_DMG = 1000;
if (!window._origDB) {
  window._origDB = damageBoss;
  damageBoss = (d, ...r) => window._origDB(Math.round(d * window.MY_DMG), ...r);
}
