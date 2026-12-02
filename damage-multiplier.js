// 魔女的 Boss Rush — 玩家數值修改腳本（Chrome DevTools Console 用）
// 預設值皆與原版相同，貼上後可直接修改上方數值或於 Console 即時調整。
//
// 使用方式：
// 1. 進入任一 Boss 關卡後按 F12 開啟開發者工具，切到 Console 分頁
// 2. 將左上角執行環境從 top 切換成 frame (<關卡>.html)
// 3. 貼上整段程式碼按 Enter 即可啟用
// 4. 之後隨時可在 Console 直接改值即時生效（例如 MY_DMG = 5、MY_SPEED = 1.5、MY_HP = 500、MY_TAKEN = 0）

// ===== 可調整數值區（目前皆維持原版預設值） =====
window.MY_DMG = 1;       // 總傷害倍率（預設 1；例如改 5、1000）
window.MY_TAKEN = 1;     // 受傷倍率（預設 1；改 0 = 無敵不扣血，0.5 = 減傷 50%）
window.MY_SPEED = 1;     // 移動速度倍率（預設 1；例如改 1.5、2）
window.MY_AIM_SPEED = 1; // 遠程蓄力速度倍率（預設 1；例如改 2 = 蓄力快一倍）
window.MY_HP = 100;      // 玩家血量與上限（預設 100；例如改 500）
window.MY_FLASKS = 3;    // 回復藥水瓶數（預設 3；例如改 99）
// ============================================

window._lastHP ??= 100;
window._lastFlasks ??= 3;

if (!window._origDB) {
  window._origDB = damageBoss;
  damageBoss = (d, ...r) => window._origDB(Math.round(d * window.MY_DMG), ...r);
}

if (!window._origHurt) {
  window._origHurt = hurtPlayer;
  hurtPlayer = (dmg, kx, ky) => {
    if (window.MY_TAKEN <= 0) return false;
    return window._origHurt(Math.round(dmg * window.MY_TAKEN), kx, ky);
  };
}

if (!window._origUP) {
  window._origUP = updatePlayer;
  updatePlayer = (dt) => {
    if (window.MY_HP !== window._lastHP) {
      P.max = window.MY_HP;
      P.hp = window.MY_HP;
      window._lastHP = window.MY_HP;
    }
    if (window.MY_FLASKS !== window._lastFlasks) {
      P.flasks = window.MY_FLASKS;
      window._lastFlasks = window.MY_FLASKS;
    }
    if (P.state === 'aim' && window.MY_AIM_SPEED !== 1) {
      P.aimT += dt * (window.MY_AIM_SPEED - 1);
    }
    const ox = P.x, oy = P.y;
    window._origUP(dt);
    if (window.MY_SPEED !== 1 && (P.state === 'idle' || P.state === 'aim')) {
      P.x += (P.x - ox) * (window.MY_SPEED - 1);
      P.y += (P.y - oy) * (window.MY_SPEED - 1);
      if (typeof clampArena === 'function') clampArena(P, 10);
      else { P.x = Math.max(20, Math.min(W - 20, P.x)); P.y = Math.max(40, Math.min(H - 20, P.y)); }
    }
  };
}
