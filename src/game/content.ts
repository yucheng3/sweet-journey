import type { ChainId, Piece, ToolId } from "./types";

export type Look = "straw" | "cap" | "beret" | "ribbon" | "beanie" | "hood" | "bun" | "bob";
export type Species = "cat" | "dog";

export interface Customer {
  id: string;
  name: string;
  line: string;
  species: Species;
  skin: string;
  hair: string;
  look: Look;
}

export interface ChainDef {
  id: ChainId;
  name: string;
  blurb: string;
  noun: string;
  color: string;
  accent: string;
  family: "cup" | "cake" | "fruit" | "cold" | "jar";
  items: string[];
  generators: string[];
}

export interface DecorDef {
  name: string;
  blurb: string;
}

export interface LocationDef {
  id: string;
  name: string;
  region: string;
  chapter: string;
  cost: number;
  story: string;
  tip: string;
  specialty: ChainId;
  favorites: ChainId[];
  sky: [string, string];
  ground: string;
  customers: Customer[];
  decors: DecorDef[];
}

export interface ToolDef {
  id: ToolId;
  names: string[];
  detail: string;
}

const g = (a: string, b: string, c: string, d: string): string[] => [a, b, c, d];

export const CHAIN_LIST: ChainDef[] = [
  {
    id: "coffee",
    name: "貓罐頭",
    blurb: "從一顆小罐，疊成毛孩拆禮物的那天。",
    noun: "罐頭機",
    color: "#e07a3a",
    accent: "#ffe4c8",
    family: "jar",
    items: ["迷你貓罐", "金槍魚罐", "雙拼貓罐", "濃湯貓罐", "疊放雙罐", "三層貓罐塔", "肉醬大罐", "豪華貓罐", "貓罐禮盒", "絲帶罐塔", "主廚貓罐", "貓罐慶典箱"],
    generators: ["小罐頭機", "雙槽罐頭機", "急速罐頭機", "雲朵罐頭機"],
  },
  {
    id: "berry",
    name: "狗飼料",
    blurb: "一顆飼料可以長成滿滿一碗。",
    noun: "飼料袋",
    color: "#e24b6a",
    accent: "#ffd5de",
    family: "fruit",
    items: ["一顆飼料", "一把飼料", "小袋飼料", "飼料碗", "滿滿飼料碗", "中袋飼料", "雙色飼料", "大袋飼料", "飼料禮桶", "狗狗大餐", "冠軍飼料", "飼料慶典箱"],
    generators: ["飼料袋", "雙層飼料袋", "密封飼料袋", "冠軍飼料袋"],
  },
  {
    id: "bake",
    name: "魚罐頭",
    blurb: "海味一罐罐疊起來，貓咪會坐好等。",
    noun: "魚罐機",
    color: "#3aa0c8",
    accent: "#d7f4ff",
    family: "jar",
    items: ["小魚罐", "鯖魚罐", "番茄魚罐", "雙魚罐", "魚罐疊", "魚湯罐", "三層魚罐", "海味大罐", "魚罐禮盒", "絲帶魚塔", "主廚魚罐", "魚宴禮箱"],
    generators: ["小魚罐機", "雙槽魚罐機", "冰鎮魚罐機", "海味魚罐機"],
  },
  {
    id: "tea",
    name: "寵物牛奶",
    blurb: "溫溫的牛奶，貓和狗都可以分一口。",
    noun: "牛奶冰箱",
    color: "#7ecb6a",
    accent: "#e7f8d8",
    family: "cup",
    items: ["一小口奶", "玻璃奶瓶", "草莓奶", "雙瓶牛奶", "牛奶箱", "溫牛奶", "大奶罐", "牧場奶箱", "牛奶禮籃", "雲朵奶塔", "金蓋牛奶", "牛奶慶典"],
    generators: ["小牛奶瓶", "雙瓶架", "保冷冰箱", "雲朵冰箱"],
  },
  {
    id: "ice",
    name: "肉泥貓條",
    blurb: "擠一條，就有人坐好搖尾巴。",
    noun: "肉泥機",
    color: "#f08a6a",
    accent: "#ffe4d8",
    family: "cold",
    items: ["一口肉泥", "細貓條", "雙拼貓條", "肉泥杯", "一排貓條", "肉泥罐", "三色肉泥", "貓條禮袋", "肉泥塔", "絲帶貓條", "主廚肉泥", "肉泥慶典"],
    generators: ["肉泥擠壓機", "雙口肉泥機", "冷藏肉泥機", "主廚肉泥機"],
  },
  {
    id: "cocoa",
    name: "潔牙骨",
    blurb: "咬得喀喀響的，才是好骨頭。",
    noun: "骨頭桶",
    color: "#c4844a",
    accent: "#f8e0c4",
    family: "cake",
    items: ["迷你骨", "潔牙骨", "打結骨", "雙骨", "骨頭碗", "大潔牙骨", "骨頭串", "骨桶", "骨頭禮盒", "骨頭塔", "冠軍骨", "骨頭慶典"],
    generators: g("小骨頭桶", "雙格骨頭桶", "密封骨頭桶", "冠軍骨頭桶"),
  },
  {
    id: "citrus",
    name: "小魚乾",
    blurb: "曬乾的小魚，越疊越香。",
    noun: "魚乾箱",
    color: "#f0a202",
    accent: "#fff3c9",
    family: "fruit",
    items: ["一條小魚乾", "兩條小魚乾", "魚乾碟", "一把魚乾", "魚乾罐", "滿罐魚乾", "魚乾禮袋", "魚乾塔", "海味禮盒", "絲帶魚乾", "主廚魚乾", "魚乾慶典"],
    generators: g("小魚乾箱", "雙層魚乾箱", "密封魚乾箱", "海味魚乾箱"),
  },
  {
    id: "nut",
    name: "雞肉乾",
    blurb: "薄薄一片，狗狗會坐得很直。",
    noun: "烘乾罐",
    color: "#e09048",
    accent: "#ffe6c8",
    family: "jar",
    items: ["一片雞乾", "雞乾條", "一把雞乾", "雞乾碗", "雞乾袋", "大片雞乾", "雙味雞乾", "雞乾桶", "雞乾禮盒", "雞乾塔", "冠軍雞乾", "雞乾慶典"],
    generators: g("小烘乾罐", "雙格烘乾罐", "密封烘乾罐", "主廚烘乾罐"),
  },
  {
    id: "bloom",
    name: "逗貓玩具",
    blurb: "從一顆球，長成一整箱會響的快樂。",
    noun: "玩具箱",
    color: "#e86aab",
    accent: "#ffe3f1",
    family: "fruit",
    items: ["小球球", "鈴鐺球", "毛線球", "雙色球", "逗貓棒", "羽毛棒", "玩具籃", "毛線禮盒", "玩具塔", "絲帶玩具箱", "主廚玩具組", "玩具慶典"],
    generators: g("小玩具箱", "雙層玩具箱", "鈴鐺玩具箱", "慶典玩具箱"),
  },
  {
    id: "cream",
    name: "項圈衣服",
    blurb: "先是一顆鈴鐺，後來是一整套出門服。",
    noun: "衣架",
    color: "#f2b84a",
    accent: "#fff6dc",
    family: "cake",
    items: ["小鈴鐺", "圓項圈", "蝴蝶結項圈", "雙項圈", "小背心", "條紋衣", "小披風", "禮服", "衣櫥禮盒", "絲帶衣架", "主廚禮服", "穿搭慶典"],
    generators: g("小衣架", "雙層衣架", "蝴蝶結衣架", "雲朵衣架"),
  },
  {
    id: "honey",
    name: "窩與抓板",
    blurb: "一塊軟墊，慢慢變成可以午睡的小屋。",
    noun: "窩籃",
    color: "#e2a325",
    accent: "#fff1c4",
    family: "jar",
    items: ["小軟墊", "圓窩", "貓抓板", "雙層抓板", "饅頭窩", "屋形窩", "貓樹層", "豪華窩", "窩禮盒", "絲帶貓樹", "主廚貓樹", "窩慶典"],
    generators: g("小窩籃", "雙層窩籃", "抓板窩籃", "雲朵窩籃"),
  },
];

const face = (id: string, name: string, line: string, species: Species, look: Look, skin: string, hair: string): Customer => ({
  id,
  name,
  line,
  species,
  look,
  skin,
  hair,
});

function decors(a: string, b: string, c: string, d: string): DecorDef[] {
  return [
    { name: a, blurb: "先把招牌掛上，毛孩才找得到店。" },
    { name: b, blurb: "有地方趴著，點單就會慢一點、乖一點。" },
    { name: c, blurb: "燈一亮，這一章的顏色就出來了。" },
    { name: d, blurb: "主窩擺好，這座城市才算真正開張。" },
  ];
}

export const LOCATIONS: LocationDef[] = [
  {
    id: "beach",
    name: "浪花寵物灘",
    region: "熱帶小島",
    chapter: "第 1 章",
    cost: 0,
    specialty: "ice",
    story: "第一間寵物咖啡廳搭在椰影下。毛毛把罐頭機擺穩，對海風裡的貓貓狗狗說：今天的第一口，請慢用。",
    tip: "這裡的毛孩想吃肉泥，也愛狗飼料。",
    favorites: ["ice", "berry", "coffee"],
    sky: ["#79d2e8", "#ffe6bf"],
    ground: "#d5f3ee",
    decors: decors("貝殼招牌", "沙灘躺墊", "暖色燈串", "椰影主窩"),
    customers: [
      face("yoru", "小舟", "海風有點鹹，想吃肉泥。", "cat", "straw", "#f6b15a", "#e07a32"),
      face("guo", "阿果", "沙灘走一圈，飼料要滿滿的。", "dog", "cap", "#e8a05a", "#fff2dc"),
      face("lena", "蕾娜", "我想邊看海浪邊咬骨頭。", "dog", "bob", "#f6d0b0", "#c47a4a"),
    ],
  },
  {
    id: "oldtown",
    name: "鐘樓寵物街",
    region: "歐洲舊城",
    chapter: "第 2 章",
    cost: 100,
    specialty: "bake",
    story: "鐘樓的影子拉得很長。毛毛敲開拱門邊的小窗，魚罐頭的香味比她更早一步跑出來。",
    tip: "舊城的毛孩偏愛魚罐頭，再配一罐貓罐頭。",
    favorites: ["bake", "coffee"],
    sky: ["#f3a27a", "#ffe0b8"],
    ground: "#f6ddc8",
    decors: decors("拱門招牌", "石階坐墊", "銅燈", "窗台主窩"),
    customers: [
      face("ellen", "艾蓮", "請給我一罐還溫熱的魚。", "cat", "beret", "#3a3238", "#f2c14e"),
      face("marco", "馬可", "鐘聲響完之前，罐頭要開好。", "dog", "bun", "#c48a5a", "#8a5a32"),
      face("luna", "露娜", "石板路好硬，讓我趴一下。", "cat", "ribbon", "#fff6ee", "#ff8ab8"),
    ],
  },
  {
    id: "japan",
    name: "紙燈貓巷",
    region: "和風街巷",
    chapter: "第 3 章",
    cost: 280,
    specialty: "tea",
    story: "紙燈一盞盞亮起，巷子忽然安靜下來。毛毛把牛奶冰箱擺正，溫牛奶的香氣慢慢漫過木廊。",
    tip: "這條巷子裡，大家都在找牛奶。",
    favorites: ["tea", "berry"],
    sky: ["#2a3d6e", "#f0b7c6"],
    ground: "#f7e7ea",
    decors: decors("布簾招牌", "緣側坐墊", "紙燈", "牛奶主窩"),
    customers: [
      face("aoba", "青葉", "這條巷子適合慢慢舔牛奶。", "cat", "bob", "#d8dce6", "#8aa0c0"),
      face("akari", "小燈", "燈亮了，牛奶也要暖一點。", "cat", "ribbon", "#fff8f2", "#e86a8a"),
      face("chisha", "千紗", "我想叼一袋飼料走夜路。", "dog", "bun", "#3a3238", "#f6e2c4"),
    ],
  },
  {
    id: "alpine",
    name: "雪松犬舍",
    region: "高山雪景",
    chapter: "第 4 章",
    cost: 560,
    specialty: "coffee",
    story: "雪把屋頂蓋得軟軟的。門推開的時候，風鈴輕響，像在歡迎下一罐熱熱的貓罐頭。",
    tip: "天冷的時候，貓罐頭和溫牛奶最受歡迎。",
    favorites: ["coffee", "tea", "bake"],
    sky: ["#b9daf0", "#f7fbff"],
    ground: "#e7f2f8",
    decors: decors("木牌", "壁爐墊", "窗燈", "松木主窩"),
    customers: [
      face("kitsen", "北森", "外面全白了，來罐熱的吧。", "dog", "beanie", "#eef3f8", "#6a8ab0"),
      face("kiri", "霧子", "木屋裡有魚罐頭的味道。", "cat", "hood", "#f8f4ee", "#d8d0c8"),
      face("kawano", "河野", "雪地走到這裡，終於能趴下。", "dog", "cap", "#e8c0a4", "#fff6e8"),
    ],
  },
  {
    id: "citrus",
    name: "陽光碼頭",
    region: "海岸小港",
    chapter: "第 5 章",
    cost: 900,
    specialty: "citrus",
    story: "箱子裡滑出一條小魚乾。毛毛把魚乾箱扛上碼頭，決定讓下一份點心聞起來像正午的海。",
    tip: "碼頭的毛孩想要小魚乾，再加一條肉泥。",
    favorites: ["citrus", "ice"],
    sky: ["#8fd4f2", "#ffe38a"],
    ground: "#e7f6c9",
    decors: decors("海風招牌", "木箱坐墊", "桅燈", "碼頭主窩"),
    customers: [
      face("sora", "海星", "船要開了，先給我魚乾。", "cat", "cap", "#f6a24a", "#fff3d2"),
      face("mio", "美緒", "陽光太亮，想吃肉泥。", "cat", "ribbon", "#fff6f2", "#ff8ab8"),
      face("nilo", "尼洛", "碼頭的風有魚香。", "dog", "bun", "#e8c0a0", "#8a5a32"),
    ],
  },
  {
    id: "cocoa",
    name: "山丘肉舖",
    region: "山腰作坊",
    chapter: "第 6 章",
    cost: 1400,
    specialty: "cocoa",
    story: "山路轉一個彎，空氣裡全是潔牙骨的香氣。毛毛把骨頭桶放下，決定讓下一份咬起來喀喀響。",
    tip: "山丘上的毛孩，幾乎都點潔牙骨。",
    favorites: ["cocoa", "bake"],
    sky: ["#e7b08a", "#f6e2c4"],
    ground: "#f3d7c4",
    decors: decors("山路招牌", "石凳墊", "暖爐燈", "作坊主窩"),
    customers: [
      face("haru", "春田", "爬山爬到這裡，想咬骨頭。", "dog", "beanie", "#f0c8a8", "#6a4030"),
      face("ren", "蓮", "魚罐頭要邊走邊吃。", "cat", "bob", "#f6d2b8", "#3a241c"),
      face("otto", "奧托", "這座山聞起來像肉舖。", "dog", "hood", "#f7f4ee", "#e8d8c4"),
    ],
  },
  {
    id: "bloom",
    name: "花園遊樂場",
    region: "花市暖巷",
    chapter: "第 7 章",
    cost: 2100,
    specialty: "bloom",
    story: "毛線球滾過花桶。毛毛撿起逗貓棒，說這次的菜單要跟窗台一樣輕、一樣會響。",
    tip: "花園的點單很多玩具，也要牛奶。",
    favorites: ["bloom", "tea"],
    sky: ["#f7c3dd", "#fff0f6"],
    ground: "#fde8f2",
    decors: decors("花環招牌", "窗台椅", "花燈", "玩具主桌"),
    customers: [
      face("hana", "花音", "請給我跟這朵花一樣粉的球。", "cat", "ribbon", "#fff0f4", "#e86aab"),
      face("saku", "咲", "我想帶一盒玩具去花市。", "cat", "bob", "#f6d8c8", "#6a3048"),
      face("lin", "林可", "窗台有空位讓我趴嗎？", "dog", "bun", "#f3c8b4", "#8a5a3a"),
    ],
  },
  {
    id: "nut",
    name: "烘乾小巷",
    region: "烘烤小巷",
    chapter: "第 8 章",
    cost: 3000,
    specialty: "nut",
    story: "巷子底的烘乾罐整天低聲響。毛毛把雞肉乾鋪平，等第一片變得又香又脆。",
    tip: "這裡的毛孩喜歡咬得到的零食。",
    favorites: ["nut", "bake", "honey"],
    sky: ["#f0c49a", "#fff1dc"],
    ground: "#f6e4cc",
    decors: decors("鐵皮招牌", "工作凳", "烘罐火光", "攤乾主桌"),
    customers: [
      face("kaku", "角田", "要咬得有聲音的那種。", "dog", "cap", "#e8a85a", "#fff1dc"),
      face("mina", "米娜", "雞肉乾可以撕一小片嗎？", "cat", "beret", "#2e2a32", "#f2c14e"),
      face("goro", "五郎", "烘到什麼時候才香？", "dog", "hood", "#f7f4ee", "#e7d2b0"),
    ],
  },
  {
    id: "cream",
    name: "牧場衣櫥",
    region: "牧草地",
    chapter: "第 9 章",
    cost: 4200,
    specialty: "cream",
    story: "風車鈴在遠處響了一下。毛毛把衣架放下，決定今天的項圈要輕，鈴鐺只要一聲。",
    tip: "牧場的點單是衣服，也要一點飼料。",
    favorites: ["cream", "berry"],
    sky: ["#c9ecb4", "#fff8dc"],
    ground: "#e7f6d4",
    decors: decors("牧場招牌", "乾草坐墊", "風車燈", "野餐主窩"),
    customers: [
      face("yui", "結", "項圈要有蝴蝶結。", "cat", "ribbon", "#fff6ee", "#f2b84a"),
      face("nao", "直", "我從草坡跑下來的。", "dog", "cap", "#f0c8a8", "#fff6e4"),
      face("pia", "皮亞", "背心可以鬆一點。", "dog", "bob", "#f6d4bc", "#c47a4a"),
    ],
  },
  {
    id: "honey",
    name: "柔軟山谷",
    region: "午睡山谷",
    chapter: "第 10 章",
    cost: 5600,
    specialty: "honey",
    story: "軟墊排成一條安靜的線。毛毛只鋪了一張，把其餘的窩留給還在曬太陽的毛孩。",
    tip: "山谷裡的毛孩想要窩，也想喝牛奶。",
    favorites: ["honey", "bake", "tea"],
    sky: ["#f6d98a", "#fff6d2"],
    ground: "#f8efc8",
    decors: decors("軟墊招牌", "木樁坐墊", "暖色燈", "午睡主窩"),
    customers: [
      face("bee", "小蜜", "只要一張小小的墊子。", "cat", "bun", "#f8d8b0", "#e2a325"),
      face("vale", "谷川", "抓板可以再高一點嗎？", "dog", "beanie", "#f0c8a0", "#8a6840"),
      face("ann", "安", "這條谷好暖，想睡覺。", "cat", "hood", "#f6d2b4", "#fff6ea"),
    ],
  },
  {
    id: "harbor",
    name: "星港夜舖",
    region: "港都夜色",
    chapter: "第 11 章",
    cost: 7400,
    specialty: "cocoa",
    story: "燈沿港邊一盞盞亮起來。毛毛把菜單改成夜色，決定讓貓罐頭、潔牙骨和肉泥待在同一張單上。",
    tip: "夜航的毛孩想要罐頭，也想咬骨頭。",
    favorites: ["coffee", "cocoa", "ice"],
    sky: ["#243056", "#f2b4c8"],
    ground: "#e7e0f4",
    decors: decors("港口招牌", "長凳墊", "星燈", "夜航主窩"),
    customers: [
      face("nova", "星野", "船晚一點開，我可以慢慢吃。", "dog", "cap", "#f0c8b0", "#2a2438"),
      face("rei", "澪", "夜色裡想要貓罐頭。", "cat", "bob", "#d8d4e8", "#3a2a40"),
      face("sol", "朔", "給我一份能看海的肉泥。", "dog", "bun", "#e8c0a8", "#1e1a28"),
    ],
  },
  {
    id: "cloud",
    name: "雲上寵物亭",
    region: "雲海終點",
    chapter: "第 12 章",
    cost: 9600,
    specialty: "honey",
    story: "雲停在欄杆外面。毛毛把最後一座店擺穩，說這一窩要配得上整趟旅行。",
    tip: "終點的毛孩什麼都吃過，想要最安靜的窩。",
    favorites: ["tea", "bloom", "honey"],
    sky: ["#d7e6f8", "#fff8ef"],
    ground: "#eef3f8",
    decors: decors("雲亭招牌", "欄杆坐墊", "風鈴燈", "終點主窩"),
    customers: [
      face("kumo", "雲子", "我在這裡等最後一張窩。", "cat", "hood", "#f8e0d0", "#8aa0c0"),
      face("sei", "晴", "牛奶可以淡一點。", "cat", "ribbon", "#fff6f2", "#8ab0d0"),
      face("en", "遠", "這趟路很長，玩具要剛剛好。", "dog", "beanie", "#f0d0bc", "#6a7898"),
    ],
  },
];

export const TOOLS: Record<ToolId, ToolDef> = {
  scissors: {
    id: "scissors",
    names: ["拆罐剪", "銀柄拆罐剪", "主廚拆罐剪"],
    detail: "拖到第 2 階以上的用品上，會拆成兩份低一階的。",
  },
  wild: {
    id: "wild",
    names: ["萬用肉泥", "金邊肉泥", "星砂肉泥"],
    detail: "拖到一份用品上，會當作相同的那一份，合成下一階。",
  },
  energy: {
    id: "energy",
    names: ["小體力箱", "體力箱", "大體力箱"],
    detail: "點一下打開，恢復體力。",
  },
  gems: {
    id: "gems",
    names: ["小寶石箱", "寶石箱", "大寶石箱"],
    detail: "點一下打開，獲得寶石。",
  },
};

export const EVENT_INFO = {
  id: "petal-fair",
  name: "毛孩嘉年華",
  blurb: "五天的限定嘉年華。完成點單收集爪印，換里程獎勵。",
  milestones: [
    { petals: 15, label: "爪印徽章", coins: 60, gems: 0, tool: null as ToolId | null },
    { petals: 40, label: "嘉年華寶石", coins: 0, gems: 4, tool: null as ToolId | null },
    { petals: 80, label: "拆罐剪", coins: 0, gems: 0, tool: "scissors" as ToolId | null },
    { petals: 140, label: "嘉年華大禮", coins: 240, gems: 6, tool: "wild" as ToolId | null },
  ],
};

export const STREAK_REWARDS: { label: string; coins: number; gems: number; energy: number }[] = [
  { label: "一點金幣", coins: 30, gems: 0, energy: 0 },
  { label: "體力", coins: 0, gems: 0, energy: 20 },
  { label: "金幣", coins: 60, gems: 0, energy: 0 },
  { label: "寶石", coins: 0, gems: 2, energy: 0 },
  { label: "更多體力", coins: 0, gems: 0, energy: 40 },
  { label: "一大袋金幣", coins: 120, gems: 1, energy: 0 },
  { label: "週禮", coins: 80, gems: 4, energy: 30 },
];

export const THEME: Record<string, string> = Object.fromEntries(LOCATIONS.map((loc) => [loc.id, loc.sky[0]]));

export function isChainId(id: string): id is ChainId {
  return CHAIN_LIST.some((chain) => chain.id === id);
}

export function getChain(id: ChainId): ChainDef {
  const chain = CHAIN_LIST.find((item) => item.id === id);
  if (!chain) throw new Error("unknown chain");
  return chain;
}

export function getLocation(id: string): LocationDef {
  return LOCATIONS.find((loc) => loc.id === id) ?? LOCATIONS[0];
}

export function locationIndex(id: string): number {
  const index = LOCATIONS.findIndex((loc) => loc.id === id);
  return index < 0 ? 0 : index;
}

export function findCustomer(id: string): Customer {
  for (const loc of LOCATIONS) {
    const customer = loc.customers.find((item) => item.id === id);
    if (customer) return customer;
  }
  return LOCATIONS[0].customers[0];
}

export function pieceTitle(piece: Piece): string {
  if (piece.kind === "tool") return TOOLS[piece.tool].names[Math.min(2, piece.tier - 1)] ?? "道具";
  const chain = getChain(piece.chainId);
  if (piece.kind === "item") return chain.items[piece.tier - 1] ?? "用品";
  return chain.generators[piece.level - 1] ?? chain.noun;
}

export function pieceDetail(piece: Piece): string {
  if (piece.kind === "tool") return TOOLS[piece.tool].detail;
  const chain = getChain(piece.chainId);
  if (piece.kind === "item") {
    if (piece.tier <= 1) return `點一下${chain.noun}就會產出。`;
    return `把兩個「${chain.items[piece.tier - 2]}」拖到一起。`;
  }
  if (piece.level <= 1) return `基本的${chain.noun}。再放一台相同的，就能合成升級。`;
  return `由兩台「${chain.generators[piece.level - 2]}」合成。等級愈高，愈容易拿到高階用品。`;
}

export function spawnHint(level: number): string {
  if (level <= 1) return "每次產出第 1 階。";
  if (level === 2) return "大多是第 1 階，偶爾第 2 階。";
  if (level === 3) return "有機會產出第 1 到第 3 階。";
  return "有機會產出到第 4 階，偶發更高。";
}

export function sellValue(piece: Piece): number {
  if (piece.kind === "tool") return 2 + piece.tier;
  if (piece.kind === "item") return piece.tier * 2;
  return 8 * piece.level;
}

export function chainColor(id: ChainId): string {
  return getChain(id).color;
}

export function albumReward(chainId: ChainId): { coins: number; gems: number } {
  const index = CHAIN_LIST.findIndex((chain) => chain.id === chainId);
  return { coins: 180 + index * 20, gems: 4 };
}
