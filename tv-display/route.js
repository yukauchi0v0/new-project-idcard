/* ==========================================================================
   組員遊戲（js/game/）→ 小鎮外觀的對應表
   題目、選項、標籤、設計師都直接讀組員的 js/game/，這裡只決定「長什麼樣子」。
   ========================================================================== */

// 六個核心標籤的顏色（方塊土層裡的寶石、左邊的長條）
export const TAGS = {
  創新: 0xff7fb0, 分析: 0x4f78c9, 行動: 0xf0a23b,
  合作: 0x3fae7c, 冒險: 0xe5704f, 穩健: 0x8d6be0
};

// 創業方向（組員的 id）→ 公司外型與落腳區域
export const DIRECTION_LOOK = {
  tech: "tech",        // 科技研發 → 巨型電腦、科技山丘
  ent: "create",       // 娛樂創意 → 相機、創意森林
  life: "life",        // 生活服務 → 咖啡杯、生活花田
  env: "chill",        // 環境永續 → 圓頂屋、湖畔
  biz: "business",     // 商業貿易 → 店面、市區
  mystery: "secret"    // 神秘產業 → 高塔、地底洞窟
};

// 核心理念 → 方塊中層的氛圍（流水／齒輪／岩漿）
export const PHILOSOPHY_LOOK = {
  innovation: "hot", stable: "order", people: "free",
  profit: "order", society: "free", freedom: "hot"
};

// 事件選項 → 電視上長出來的東西（事件 id: { 第幾個選項: [旗標, 說明] }）
export const EVENT_LOOK = {
  "special-heritage": {
    1: ["machineOn", "打開倉庫研究，老機器還在自己運轉"],
    2: ["machineOn", "倉庫的門打開，老機器動起來了"],
    3: ["machineOn", "老機器被拖出來，準備改造成新產品"]
  },
  "11-E": {
    0: ["machineHired", "老機器走出倉庫，成為正式員工"],
    2: ["machineAuto", "老機器被改造成公司的自動化設備"]
  },
  "14-D": {
    0: ["machineBoss", "老機器戴上領帶，升上部門主管"],
    2: ["machineDept", "老機器成立了自動化部門"]
  },
  e6: {
    0: ["penguin", "企鵝周邊出現在公司旁邊"],
    2: ["penguin", "企鵝人設上線，公司多了一群企鵝"]
  }
};
