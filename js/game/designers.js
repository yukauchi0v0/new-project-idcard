// 最終媒合用的設計師資料（目前是假名單，之後換成真實組員即可，引擎不用改）。
//
// 雙向媒合：每位設計師都有兩件事——
//   strong：自己最擅長的兩個核心標籤 → 用來補「公司最缺的那一塊」（你需要他）
//   wants ：自己想找的老闆特質（一個核心標籤）→ 公司剛好很有這個特質（他也需要你）
// lookingFor 是寫給觀眾看的一句話，intro 是設計師的自我介紹。
export const DESIGNERS = [
  {
    id: "A", name: "林小晴", tag: "創新", strong: ["創新", "冒險"], wants: "合作", direction: "ent",
    intro: "喜歡把奇怪的點子做成可以玩的東西。",
    lookingFor: "肯聽大家意見、願意一起想點子的老闆"
  },
  {
    id: "B", name: "陳柏宇", tag: "分析", strong: ["分析", "穩健"], wants: "冒險", direction: "tech",
    intro: "做事前一定先查資料，表格是我的好朋友。",
    lookingFor: "敢衝、願意嘗試沒人做過的事的老闆"
  },
  {
    id: "C", name: "王大樂", tag: "行動", strong: ["行動", "冒險"], wants: "分析", direction: "biz",
    intro: "想到就先做一個出來，邊做邊改。",
    lookingFor: "會先想清楚、幫團隊踩煞車的老闆"
  },
  {
    id: "D", name: "張可可", tag: "合作", strong: ["合作", "創新"], wants: "行動", direction: "life",
    intro: "最擅長把不同的人兜在一起做事。",
    lookingFor: "說做就做、不會一直開會的老闆"
  },
  {
    id: "E", name: "李安穩", tag: "穩健", strong: ["穩健", "行動"], wants: "創新", direction: "mystery",
    intro: "專案交給我，一定準時、不會出包。",
    lookingFor: "腦洞很大、每天都有新點子的老闆"
  },
  {
    id: "F", name: "吳思妤", tag: "分析", strong: ["分析", "合作"], wants: "行動", direction: "env",
    intro: "喜歡整理流程，讓大家做事更順。",
    lookingFor: "行動力強、能把計畫真的推出去的老闆"
  }
];
