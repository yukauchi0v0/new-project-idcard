/* ==========================================================================
   電視展示頁的設定
   設計師名單直接用組員的 js/game/designers.js（名字、擅長、想找什麼樣的老闆），
   這裡只多加小人衣服的顏色。題目怎麼變成外觀，見 route.js。
   ========================================================================== */
import { DESIGNERS as GAME_DESIGNERS } from "../js/game/designers.js";

const COLORS = { A: 0xe2607e, B: 0x4f78c9, C: 0xf0a23b, D: 0x3fae7c, E: 0x8d6be0, F: 0xe5704f };
export const DESIGNERS = GAME_DESIGNERS.map((d) => ({ ...d, color: COLORS[d.id] || 0x888888 }));
