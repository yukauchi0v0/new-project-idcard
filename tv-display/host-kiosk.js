// 版本標記：每次改大螢幕就改這行，畫面左下角會顯示，用來確認網址上已經是新版
const HOST_VERSION = "v7 · 12/23 23:50";

// 全自動：電腦不用按任何東西
// 打開就建立場次、顯示 QR → 玩家用手機加入後倒數幾秒自動開始 → 報告停留一段時間後自動換下一場（新的 QR）
const AUTO_START_SEC = 5;   // 玩家加入後幾秒開始
const AUTO_NEXT_SEC = 45;   // 報告停留幾秒後換下一位

// ---- 鍵盤操作：Enter／空白鍵＝畫面上的主要按鈕，Esc＝結束這一輪 ----
addEventListener("keydown", (e) => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const visible = (el) => el && !el.disabled && el.offsetParent !== null;
  if (e.key === "Enter" || e.key === " ") {
    const btn = [...document.querySelectorAll(".quiz-btn--primary")].find(visible);
    if (btn) { e.preventDefault(); btn.click(); }
  } else if (e.key === "Escape") {
    const end = document.getElementById("hostEndBtn");
    if (end && !document.getElementById("hostStage").hidden) end.click();
  }
});

addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  // 版本小字
  const tag = document.createElement("div");
  tag.className = "host-version"; tag.textContent = HOST_VERSION;
  document.body.append(tag);

  // ---- 最上面的橫幅（跨左右兩邊）：第幾步、事件類型、事件標題、老闆 ----
  const bar = document.createElement("header");
  bar.className = "host-banner";
  bar.innerHTML = '<ol class="hb-dots"></ol><div class="hb-main"><p class="hb-kicker"></p><h2 class="hb-title"></h2></div><p class="hb-boss"></p>';
  document.body.prepend(bar);
  const dots = bar.querySelector(".hb-dots"), kicker = bar.querySelector(".hb-kicker"), title = bar.querySelector(".hb-title"), boss = bar.querySelector(".hb-boss");

  // 故事文字：把空行收掉，一句一行
  function compactNarrative() {
    const n = $("hostNarrative");
    if (!n || !n.firstChild || n.firstChild.nodeType !== 3 || !/\n/.test(n.textContent)) return;
    let lines = n.textContent.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    // 「…要求：」後面接好幾行短短的條列 → 用頓號接在同一行
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const items = [];
      if (/[：:]$/.test(lines[i])) while (i + 1 < lines.length && lines[i + 1].length <= 18 && /。$/.test(lines[i + 1]) && !/[：:「]/.test(lines[i + 1])) items.push(lines[++i].replace(/。$/, ""));
      out.push(items.length > 1 ? lines[i - items.length] + items.join("、") + "。" : items.length ? lines[i - 1] + items[0] + "。" : lines[i]);
    }
    lines = out;
    n.replaceChildren(...lines.map((s) => { const p = document.createElement("span"); p.className = "nl"; p.textContent = s; return p; }));
  }

  function sync() {
    const inStage = !$("hostStage").hidden;
    document.body.classList.toggle("in-stage", inStage);
    document.body.classList.toggle("in-play", inStage || !$("hostEnd").hidden);
    if (!inStage) return;
    const meta = $("hostQuestionMeta").textContent || "";
    const m = meta.match(/第\s*(\d+)\s*／\s*(\d+)\s*步/);
    const parts = meta.split("·").map((s) => s.trim()).filter((s) => s && !/^第\s*\d/.test(s));
    kicker.textContent = parts.join(" · ");
    title.textContent = $("stageHeading").textContent || "";
    boss.textContent = ($("hostPlayerBadge").textContent || "").replace("操作者：", "老闆 ");
    if (m) {
      const cur = Number(m[1]), total = Number(m[2]);
      if (dots.children.length !== total) dots.replaceChildren(...Array.from({ length: total }, () => document.createElement("li")));
      [...dots.children].forEach((li, i) => { li.className = i + 1 < cur ? "done" : i + 1 === cur ? "now" : ""; });
      dots.dataset.label = `${cur}／${total}`;
    }
    compactNarrative();
  }
  // ---- 全自動流程 ----
  const note = document.createElement("p"); note.className = "host-auto";
  let startAt = 0, nextAt = 0, created = false;
  const usable = (el) => el && !el.disabled; // 按鈕被藏起來了，只看能不能按
  function auto() {
    const now = Date.now();
    // 首頁：直接建立新場次（網址已經帶場次就不動）
    if (!$("hostHome").hidden && !created && !new URLSearchParams(location.search).get("s") && usable($("hostCreateBtn"))) { created = true; auto.t = now; $("hostCreateBtn").click(); }
    if (!$("hostHome").hidden && created && usable($("hostCreateBtn")) && now - (auto.t || 0) > 6000) { auto.t = now; $("hostCreateBtn").click(); } // 建立失敗就再試
    // 等候：玩家加入了就倒數開始
    if (!$("hostLobby").hidden) {
      if (usable($("hostStartBtn"))) {
        if (!startAt) startAt = now + AUTO_START_SEC * 1000;
        const left = Math.ceil((startAt - now) / 1000);
        note.textContent = left > 0 ? `玩家已加入，${left} 秒後開始` : "開始！";
        $("hostLobby").append(note);
        if (left <= 0) { startAt = 0; $("hostStartBtn").click(); }
      } else { startAt = 0; note.textContent = "用手機掃 QR code 加入就會開始"; $("hostLobby").append(note); }
    } else startAt = 0;
    // 報告：停留一段時間後自動換下一場
    if (!$("hostEnd").hidden) {
      if (!nextAt) nextAt = now + AUTO_NEXT_SEC * 1000;
      const left = Math.ceil((nextAt - now) / 1000);
      note.textContent = `${left} 秒後換下一位玩家`;
      $("hostEnd").append(note);
      if (left <= 0 && usable($("hostAgainBtn"))) { nextAt = 0; $("hostAgainBtn").click(); }
    } else nextAt = 0;
  }
  setInterval(auto, 500);

  const mo = new MutationObserver(() => { mo.disconnect(); sync(); watch(); });
  const watch = () => mo.observe($("hostApp"), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
  sync(); watch();
});
