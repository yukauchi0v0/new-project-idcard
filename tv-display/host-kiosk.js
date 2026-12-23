// 版本標記：每次改大螢幕就改這行，畫面左下角會顯示，用來確認網址上已經是新版
const HOST_VERSION = "v11 · 12/24 01:30";

// 全自動：電腦不用按任何東西
// 打開就建立場次、顯示 QR → 玩家用手機加入後倒數幾秒自動開始 → 報告停留一段時間後自動換下一場（新的 QR）
const AUTO_START_SEC = 5;   // 玩家加入後幾秒開始
const AUTO_NEXT_SEC = 45;   // 報告停留幾秒後換下一位

// ---- 鍵盤操作：空白鍵＝直接換下一位（不用等倒數），Esc＝結束這一輪 ----
let goingNext = false;
function nextRound() {
  const $ = (id) => document.getElementById(id);
  if (goingNext) return;
  goingNext = true;
  const again = () => { $("hostAgainBtn").click(); setTimeout(() => { goingNext = false; }, 1500); };
  if (!$("hostStage").hidden) { // 玩到一半：先結束這一輪（略過確認視窗），再開新的一場
    const keep = window.confirm; window.confirm = () => true; $("hostEndBtn").click(); window.confirm = keep;
    let tries = 0; const wait = setInterval(() => { if (!$("hostEnd").hidden || ++tries > 20) { clearInterval(wait); again(); } }, 250);
  } else again();
}
addEventListener("keydown", (e) => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === " " || e.code === "Space") { e.preventDefault && e.preventDefault(); nextRound(); }
  else if (e.key === "Escape") {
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

  // ---- 左邊畫面下方的圍觀小人：沒興趣就往左走掉，有興趣就走到右邊畫面、走進公司 ----
  const COLORS = [0x7fb2ff, 0xffb347, 0x9cff8a, 0xff7fb0, 0xc9b2ff, 0x7fe0d0, 0xffe066, 0xb0b8c8];
  const TAGS6 = ["創新", "分析", "行動", "合作", "冒險", "穩健"];
  const OPP = { 創新: "穩健", 穩健: "創新", 分析: "冒險", 冒險: "分析", 行動: "合作", 合作: "行動" };
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
  const lane = document.createElement("div"); lane.className = "host-crowd"; document.body.append(lane);
  let people = [], last = 0, wasStage = false;
  const laneW = () => $("hostApp").getBoundingClientRect().width;
  function spawn(walkIn) {
    const like = pickOne(TAGS6), color = pickOne(COLORS);
    const el = document.createElement("div"); el.className = "lp";
    el.innerHTML = '<i class="lp-b"></i><i class="lp-h"></i><b class="lp-say"></b>';
    el.style.setProperty("--c", "#" + color.toString(16).padStart(6, "0"));
    lane.append(el);
    const w = laneW(), x = (0.06 + Math.random() * 0.8) * w;
    const p = { el, like, hate: OPP[like], color, x: walkIn ? -50 : x, tx: x, speed: 90, exit: null, ph: Math.random() * 6 };
    people.push(p);
  }
  function say(p, text, ms = 2200) { const b = p.el.querySelector(".lp-say"); b.textContent = text; b.classList.add("on"); clearTimeout(p.st); p.st = setTimeout(() => b.classList.remove("on"), ms); }
  function react(tags) {
    let delay = 0;
    for (const p of people) {
      if (p.exit) continue;
      const go = (fn) => { setTimeout(fn, delay); delay += 300 + Math.random() * 400; };
      if (tags.includes(p.like) && Math.random() < 0.85) go(() => { say(p, "♥"); p.exit = "right"; p.tx = laneW() + 60; p.speed = 150; });
      else if (tags.includes(p.hate) && Math.random() < 0.7) go(() => { say(p, "…"); p.exit = "left"; p.tx = -60; p.speed = 80; });
    }
    setTimeout(() => { const n = people.filter((p) => !p.exit).length; for (let i = n; i < 6; i++) setTimeout(() => spawn(true), (i - n) * 700); }, 2600);
  }
  function crowdFrame(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    for (let i = people.length - 1; i >= 0; i--) {
      const p = people[i], d = p.tx - p.x, step = p.speed * dt;
      const moving = Math.abs(d) > 1;
      if (moving) p.x += Math.sign(d) * Math.min(Math.abs(d), step);
      p.el.style.transform = `translateX(${p.x}px) translateY(${moving ? -Math.abs(Math.sin(t / 90 + p.ph)) * 5 : 0}px) scaleX(${d < 0 ? -1 : 1})`;
      p.el.querySelector(".lp-say").style.transform = `scaleX(${d < 0 ? -1 : 1})`;
      if (!moving && p.exit) {
        if (p.exit === "right") { try { $("townFrame").contentWindow.postMessage({ type: "town-enter", color: p.color, like: p.like, hate: p.hate }, "*"); } catch { /* 忽略 */ } }
        p.el.remove(); people.splice(i, 1);
      }
    }
    lane.style.width = laneW() + "px";
    requestAnimationFrame(crowdFrame);
  }
  requestAnimationFrame(crowdFrame);
  addEventListener("message", (e) => { if (e.data && e.data.type === "town-choice") react(e.data.tags || []); });
  setInterval(() => {
    const inStage = !$("hostStage").hidden;
    if (inStage && !wasStage) { people.forEach((p) => p.el.remove()); people = []; for (let i = 0; i < 6; i++) spawn(false); }
    if (!inStage && wasStage) { people.forEach((p) => p.el.remove()); people = []; }
    wasStage = inStage;
  }, 300);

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
      note.textContent = `${left} 秒後換下一位玩家（按空白鍵直接換）`;
      $("hostEnd").append(note);
      if (left <= 0 && usable($("hostAgainBtn"))) { nextAt = 0; $("hostAgainBtn").click(); }
    } else nextAt = 0;
  }
  setInterval(auto, 500);

  const mo = new MutationObserver(() => { mo.disconnect(); sync(); watch(); });
  const watch = () => mo.observe($("hostApp"), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
  sync(); watch();
});
