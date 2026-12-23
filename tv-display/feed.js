/* ==========================================================================
   把組員的開業模擬（Supabase 的 quiz_* 資料表）接到小鎮上，只讀不寫
   - 題目、分支、標籤、設計師媒合全部用組員的 js/game/engine.js 算，左右兩邊一定一致
   - 要跟哪一場：
       放在 quiz-host.html 右半邊 → 自動跟著主持人現在開的場次（網址上的 ?s=）
       ?s=場次代碼 或 ?session=場次代碼 → 跟著指定場次
       ?live → 跟著最新的一場
   - 打開時會把最近玩完的公司先蓋在島上
   ========================================================================== */
import { subscribe, fetchSession, fetchPlayers, fetchAllAnswers, listRecentSessions } from "../js/quiz/cloud.js";
import { getClient } from "../js/shared/supabase.js";
import { activePlayer } from "../js/quiz/players.js";
import { buildGame, finalProfile } from "../js/game/engine.js";

const qs = new URLSearchParams(location.search);
const EMBED = window.parent !== window;
const LIVE = EMBED || qs.has("s") || qs.has("session") || qs.has("live");
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

function waitTown() { return new Promise((ok) => { const t = () => (window.town ? ok(window.town) : setTimeout(t, 100)); t(); }); }

/** 現在要跟哪一場 */
async function wantedSession() {
  if (EMBED) {
    try { return new URLSearchParams(window.parent.location.search).get("s"); } catch { return null; }
  }
  const fixed = qs.get("s") || qs.get("session");
  if (fixed) return fixed;
  const { data } = await listRecentSessions(1);
  return data[0] ? data[0].id : null;
}

const companyName = (player) => (player && player.nickname ? player.nickname : "神秘公司");

/** 讀一整場：場次、操作者、答案 → 組員引擎算出來的遊戲 */
async function loadRound(sessionId) {
  const [{ data: session }, { data: players }, { data: answers }] = await Promise.all([
    fetchSession(sessionId), fetchPlayers(sessionId), fetchAllAnswers(sessionId)
  ]);
  if (!session) return null;
  const op = activePlayer(players);
  const mine = op ? answers.filter((a) => a.player_id === op.id) : [];
  const game = op ? buildGame(sessionId, op.id, mine) : null;
  return { session, op, answers: mine, game };
}

async function start() {
  if (!LIVE) return;
  const town = await waitTown();
  if (!getClient()) { console.warn("電視展示：Supabase 尚未載入，只顯示小島"); return; }

  // 1. 先把最近玩完的公司蓋在島上
  const built = new Set();
  try {
    const { data: recent } = await listRecentSessions(30);
    for (const s of recent.reverse()) {
      if (s.status !== "ended") continue;
      const r = await loadRound(s.id);
      if (!r || !r.game || !r.game.completed) continue;
      town.instantFromGame(r.game, finalProfile(s.id, r.op.id, r.answers, companyName(r.op)), companyName(r.op));
      built.add(s.id);
    }
  } catch (e) { console.warn("電視展示：讀取過去場次失敗", e); }

  // 2. 跟著現在這一場：每次有變化就對帳，把還沒演的步驟排進佇列，一個一個演
  let cur = null, unsub = () => {}, queue = [], running = false;
  const reset = (id) => ({ id, started: false, done: new Set(), finished: false });

  async function runQueue() {
    if (running) return; running = true;
    while (queue.length) {
      const job = queue.shift();
      if (!cur || job.sid !== cur.id) continue;
      while (town.busy() && job.kind === "start") await sleep(400); // 上一間還在落地
      job.run();
      await sleep(job.wait);
    }
    running = false;
  }
  const push = (key, kind, wait, run) => { if (cur.done.has(key)) return; cur.done.add(key); queue.push({ sid: cur.id, kind, wait, run }); };

  async function sync() {
    const id = await wantedSession();
    if (!cur || id !== cur.id) {
      if (cur && cur.started && !cur.finished) town.abort();
      unsub(); queue = []; cur = reset(id);
      if (id) unsub = subscribe(id, () => sync());
    }
    if (!id) return;
    const r = await loadRound(id);
    if (!r || !cur || cur.id !== id) return;
    const { session, op, game } = r;
    if (!op || !game || session.status === "lobby") return;
    if (session.status === "ended" && !cur.started && built.has(id)) return; // 已經在島上了

    const qi = Number(session.q_index), ended = session.status === "ended";
    const events = game.steps.filter((st) => st.kind === "event");
    const name = companyName(op);

    push("start", "start", 1300, () => { cur.started = true; town.startRoute({ boss: "新老闆", name, stages: events.map((_, i) => String(i + 1)) }); });
    // 開場三步：主持人走到哪一步就亮到哪一步（路線是鎖定的，一開始就知道答案）
    const setup = [["direction", game.direction], ["philosophy", game.philosophy], ["identity", game.identity]];
    setup.forEach(([kind, item], i) => { if (item && (ended || qi >= i)) push(kind, "setup", 1600, () => town.setup(kind, item)); });
    // 事件：玩家一送出選擇就長出來
    for (const st of events) if (st.answer !== null) push(`e${st.index}`, "event", 1400, () => town.choose(st, st.answer));
    // 結束：用組員算的媒合結果開業
    if (ended && game.completed) {
      push("finish", "finish", 1000, () => { cur.finished = true; built.add(id); town.finishRoute(finalProfile(id, op.id, r.answers, name)); });
    } else if (ended && cur.started) {
      push("abort", "abort", 0, () => { cur.finished = true; town.abort(); });
    }
    runQueue();
  }

  await sync();
  setInterval(sync, EMBED ? 2000 : 4000); // 即時推送沒開也能跟上
  console.info("電視展示：已接上開業模擬");
}
start();
