// 推薦路線設定：目前展場只跑「祖傳機器線」。
//
// 這是一條「速配路線」：把原本 20 步的完整開業模擬縮成 9 步，
// 讓一個人也能在短時間內玩完，故事線不中斷。
//
// 方向／理念／身分都被鎖死；每個事件只開放 `allowed` 的選項，
// 其餘選項「反黑但保留」——看得到、但不能點、也不刪。
//
// 之後要加新路線，就在 `ROUTES` 加一筆，再把 `ACTIVE_ROUTE` 換成對應 key。
export const ROUTES = {
  heritage: {
    id: "heritage",
    name: "祖傳機器線",
    // 鎖定的三個開場
    direction: "tech", // 科技研發
    philosophy: "innovation", // 創新至上
    identity: "heritage", // 祖傳資產
    // 每題保留 2 個選項（allowed），其餘反黑
    events: [
      // 開放哪兩個選項是算過的：64 種玩法六位設計師都配得到（最多 15 次、最少 5 次）
      { id: "e1", allowed: [0, 3] }, // 開業第一天：買設備 / 全部存起來
      { id: "e3", allowed: [2, 3] }, // 星期三咖啡：試喝 / 做成行銷
      { id: "special-heritage", allowed: [1, 2] }, // 倉庫機器：研究機器與紙條 / 啟動
      { id: "11-E", allowed: [0, 2] }, // 機器求職信：聘用 / 改造成自動化
      { id: "e13", allowed: [1, 2] }, // 收購邀請：研究條件 / 提出合作
      { id: "14-D", allowed: [0, 2] } // 機器要求升職：部門主管 / 自動化部門
    ]
  }
};

// 目前啟用的路線；設成 null 就回到完整的隨機開業模擬。
export const ACTIVE_ROUTE = ROUTES.heritage;
