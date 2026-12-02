// 魔女的 Boss Rush — 全關卡自動通用數值修改腳本（Chrome DevTools Console 用）
// 預設值皆與原版相同；貼在大廳層即可「貼一次、全 50 關自動生效」（直到重新整理網頁）。
//
// 使用方式（推薦：貼一次全關卡通用）：
// 1. 按 F12 開啟開發者工具，切到 Console 分頁
// 2. 將左上角執行環境從 top 切換成大廳層（名稱開頭為 {"hot":... 的那一項，位於 frame(...) 上方）
// 3. 整份複製貼上按 Enter（以後換任何 Boss 都不用再重貼！）
// 4. 隨時可在 Console 直接改值即時生效，例如：
//    MY_DMG = 5       // 傷害 5 倍
//    MY_TAKEN = 0     // 無敵不扣血
//    MY_SPEED = 1.5   // 移速 1.5 倍
//    MY_HP = 500      // 血量 500
//    MY_FLASKS = 99   // 藥水 99 瓶
// （若只貼在單一關卡的 frame(xxx.html) 內也同樣相容可用）

// ===== 可調整數值區（目前皆維持原版預設值） =====
window.MY_DMG = 1;       // 總傷害倍率（預設 1；例如改 5、1000）
window.MY_TAKEN = 1;     // 受傷倍率（預設 1；改 0 = 無敵不扣血，0.5 = 減傷 50%）
window.MY_SPEED = 1;     // 移動速度倍率（預設 1；例如改 1.5、2）
window.MY_AIM_SPEED = 1; // 遠程蓄力速度倍率（預設 1；例如改 2 = 蓄力快一倍）
window.MY_HP = 100;      // 玩家血量與上限（預設 100；例如改 500）
window.MY_FLASKS = 3;    // 回復藥水瓶數（預設 3；例如改 99）
// ============================================

(() => {
  const patchStage = `(() => {
    if (window._modPatched || typeof damageBoss !== 'function') return;
    window._modPatched = true;
    const C = (window.parent && window.parent._MOD_HOST) ? window.parent : window;
    let lastHP = 100, lastFlasks = 3;

    const origDB = damageBoss;
    damageBoss = (d, ...r) => origDB(Math.round(d * C.MY_DMG), ...r);

    const origHurt = hurtPlayer;
    hurtPlayer = (dmg, kx, ky) => {
      if (C.MY_TAKEN <= 0) return false;
      return origHurt(Math.round(dmg * C.MY_TAKEN), kx, ky);
    };

    if (typeof reset === 'function') {
      const origReset = reset;
      reset = (...a) => { lastHP = 100; lastFlasks = 3; return origReset(...a); };
    }

    const origUP = updatePlayer;
    updatePlayer = (dt) => {
      if (C.MY_HP !== lastHP) { P.max = C.MY_HP; P.hp = C.MY_HP; lastHP = C.MY_HP; }
      if (C.MY_FLASKS !== lastFlasks) { P.flasks = C.MY_FLASKS; lastFlasks = C.MY_FLASKS; }
      if (P.state === 'aim' && C.MY_AIM_SPEED !== 1) P.aimT += dt * (C.MY_AIM_SPEED - 1);
      const ox = P.x, oy = P.y;
      origUP(dt);
      if (C.MY_SPEED !== 1 && (P.state === 'idle' || P.state === 'aim')) {
        P.x += (P.x - ox) * (C.MY_SPEED - 1);
        P.y += (P.y - oy) * (C.MY_SPEED - 1);
        if (typeof clampArena === 'function') clampArena(P, 10);
        else { P.x = Math.max(20, Math.min(W - 20, P.x)); P.y = Math.max(40, Math.min(H - 20, P.y)); }
      }
    };
  })();`;

  const injectInto = (win) => {
    try {
      const doc = win && win.document;
      if (!doc || !doc.body || win._modPatched) return;
      const s = doc.createElement('script');
      s.textContent = patchStage;
      doc.body.appendChild(s);
      s.remove();
    } catch (e) {}
  };

  const f = document.getElementById('frame');
  if (f) {
    // 大廳層模式：貼一次自動套用到之後進入的所有 Boss 關卡
    window._MOD_HOST = true;
    if (!window._modBound) {
      window._modBound = true;
      f.addEventListener('load', () => injectInto(f.contentWindow));
    }
    injectInto(f.contentWindow);
    console.log('[Boss Rush Mod] 已啟用全關卡自動掛載模式！換任何 Boss 皆自動生效。');
  } else {
    // 單關卡模式（直接貼在 frame(xxx.html) 內）
    injectInto(window);
    console.log('[Boss Rush Mod] 已啟用單關卡模式！');
  }
})();
