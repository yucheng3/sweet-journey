import type { ChainId, Piece, ToolId } from "./types";

export type Look = "straw" | "cap" | "beret" | "ribbon" | "beanie" | "hood" | "bun" | "bob";

export interface Customer {
  id: string;
  name: string;
  line: string;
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
    name: "晨光咖啡",
    blurb: "從一顆豆子，煮到雲頂上的那一杯。",
    noun: "磨豆機",
    color: "#b86a3d",
    accent: "#f3e2cf",
    family: "cup",
    items: ["咖啡豆", "手磨咖啡粉", "短杯濃縮", "長杯美式", "絲絨拿鐵", "厚奶卡布奇諾", "可可摩卡", "雲頂特調", "琥珀拿鐵", "晨星咖啡", "金邊特調", "晨光咖啡塔"],
    generators: ["木柄磨豆機", "銅芯磨豆機", "雙槽磨豆機", "雲頂磨豆機"],
  },
  {
    id: "berry",
    name: "莓日工坊",
    blurb: "草莓可以長成一整座甜點塔。",
    noun: "果籃",
    color: "#e24b6a",
    accent: "#ffd5de",
    family: "fruit",
    items: ["新鮮草莓", "小罐莓醬", "草莓酥盒", "莓果切片", "粉霜莓塔", "杯裝莓慕斯", "雙層莓蛋糕", "星夜莓果塔", "莓果冠軍", "糖霜莓宮", "花環莓塔", "莓日慶典"],
    generators: ["藤編果籃", "雙層果籃", "冰鎮果籃", "晨採果籃"],
  },
  {
    id: "bake",
    name: "暖爐烘焙",
    blurb: "麵粉進了烤箱，會變成很多層酥。",
    noun: "烤箱",
    color: "#e09a3e",
    accent: "#fff0d4",
    family: "cake",
    items: ["一袋麵粉", "發酵麵團", "奶油可頌", "果乾丹麥", "糖霜肉桂捲", "蜂蜜布里歐", "杏仁可頌", "千層黃金酥", "皇家千層", "烘焙禮盒", "暖爐塔", "主廚慶典"],
    generators: ["小烤箱", "石紋烤箱", "雙層烤箱", "主廚烤箱"],
  },
  {
    id: "tea",
    name: "遠山茶席",
    blurb: "茶葉、牛奶，和一點點晚風。",
    noun: "茶罐",
    color: "#5ea36a",
    accent: "#e7f3d8",
    family: "cup",
    items: ["烘青茶葉", "清透熱茶", "絹泡奶茶", "珍珠奶茶", "茶碗抹茶", "焙香歐蕾", "花瓣奶茶", "雲頂茶席", "夜色茶會", "遠山茶宴", "金盞茶", "茶亭大席"],
    generators: ["旅行茶罐", "彩繪茶罐", "家傳茶罐", "雲頂茶罐"],
  },
  {
    id: "ice",
    name: "霜花冰舖",
    blurb: "冰塊最後會變成極光色的杯子。",
    noun: "製冰機",
    color: "#3aaed0",
    accent: "#e5f7ff",
    family: "cold",
    items: ["透亮冰塊", "雪花刨冰", "香草冰球", "雙色霜淇淋", "堅果聖代", "水果冰杯", "冰霜蛋糕", "極光冰杯", "雲朵冰山", "冰晶塔", "極光聖代", "霜花冰宴"],
    generators: ["迷你製冰機", "雙格製冰機", "急速製冰機", "霜花製冰機"],
  },
  {
    id: "cocoa",
    name: "可可工房",
    blurb: "可可豆在山腰上慢慢變成噴泉。",
    noun: "可可磨",
    color: "#7a4a32",
    accent: "#f0d2b4",
    family: "cake",
    items: ["可可豆", "可可碎", "熱可可", "巧克力醬", "鬆露球", "布朗尼", "熔岩蛋糕", "巧克力塔", "可可禮盒", "巧克力噴泉", "黑金塔", "可可慶典"],
    generators: g("手搖可可磨", "銅鍋可可磨", "雙槽可可磨", "山腰可可磨"),
  },
  {
    id: "citrus",
    name: "柑橘碼頭",
    blurb: "海風裡的酸甜，最後會變成一整座塔。",
    noun: "果箱",
    color: "#f0a202",
    accent: "#fff3c9",
    family: "fruit",
    items: ["黃檸檬", "柳橙片", "柑橘醬", "檸檬塔", "橙香蛋糕", "柑橘氣泡", "檸檬霜", "柑橘捲", "雙果塔", "陽光蛋糕", "碼頭禮盒", "柑橘冠"],
    generators: g("木條果箱", "雙層果箱", "冰鎮果箱", "碼頭果箱"),
  },
  {
    id: "nut",
    name: "堅果工房",
    blurb: "杏仁和核桃，烤到發出蜂蜜香。",
    noun: "烘爐",
    color: "#c4844a",
    accent: "#f8e6c8",
    family: "jar",
    items: ["杏仁", "核桃仁", "堅果醬", "杏仁餅", "核桃酥", "堅果棒", "太妃糖", "堅果塔", "烘烤禮罐", "千層堅果", "工房塔", "堅果慶典"],
    generators: g("小烘爐", "石紋烘爐", "雙層烘爐", "主廚烘爐"),
  },
  {
    id: "bloom",
    name: "花市窗台",
    blurb: "花瓣可以泡茶，也可以做成一頂花冠。",
    noun: "花籃",
    color: "#d96cab",
    accent: "#ffe3f1",
    family: "fruit",
    items: ["花瓣", "花茶葉", "玫瑰醬", "花香塔", "馬卡龍", "花蛋糕", "花圈餅", "花束禮盒", "窗台蛋糕", "花市塔", "慶典花台", "花冠"],
    generators: g("藤編花籃", "雙層花籃", "晨採花籃", "花市花籃"),
  },
  {
    id: "cream",
    name: "奶油牧場",
    blurb: "鮮奶放久一點，就變成雲一樣的蛋糕。",
    noun: "奶桶",
    color: "#f2d48a",
    accent: "#fff8ea",
    family: "cake",
    items: ["新鮮牛奶", "打發奶油", "奶霜", "烤布丁", "奶油泡芙", "奶油捲", "鮮奶酪", "牧場蛋糕", "奶油禮盒", "奶油高塔", "雲朵蛋糕", "牧場慶典"],
    generators: g("小奶桶", "銅環奶桶", "雙格奶桶", "牧場奶桶"),
  },
  {
    id: "honey",
    name: "蜂蜜谷",
    blurb: "蜂巢裡的甜，最後會留在千層裡。",
    noun: "蜜罐",
    color: "#e2a325",
    accent: "#fff1c4",
    family: "jar",
    items: ["木蜜勺", "小蜂巢", "一罐蜂蜜", "蜜醬", "蜂蜜餅", "蜂蜜塔", "蜜漬水果", "蜂蜜蛋糕", "蜂箱禮", "蜂蜜千層", "山谷塔", "蜂蜜冠"],
    generators: g("陶蜜罐", "彩繪蜜罐", "保溫蜜罐", "山谷蜜罐"),
  },
];

const face = (id: string, name: string, line: string, look: Look, skin: string, hair: string): Customer => ({
  id,
  name,
  line,
  look,
  skin,
  hair,
});

function decors(a: string, b: string, c: string, d: string): DecorDef[] {
  return [
    { name: a, blurb: "先把招牌立起來，旅人才找得到你。" },
    { name: b, blurb: "有地方坐，點單就會慢一點、甜一點。" },
    { name: c, blurb: "燈一亮，這一章的顏色就出來了。" },
    { name: d, blurb: "主桌擺好，這座城市才算真正開張。" },
  ];
}

export const LOCATIONS: LocationDef[] = [
  {
    id: "beach",
    name: "椰風灣",
    region: "熱帶小島",
    chapter: "第 1 章",
    cost: 0,
    specialty: "ice",
    story: "第一座快閃攤搭在椰影下。沐甜用貝殼壓住菜單，對海風裡的旅人說：今天的第一杯，請慢用。",
    tip: "這裡的旅人想吃冰，也愛草莓。",
    favorites: ["ice", "berry", "coffee"],
    sky: ["#79d2e8", "#ffe6bf"],
    ground: "#d5f3ee",
    decors: decors("貝殼招牌", "沙灘躺椅", "暖色燈串", "椰影主桌"),
    customers: [
      face("yoru", "小舟", "海風有點鹹，想喝冰的。", "straw", "#f3c29a", "#3d2a22"),
      face("guo", "阿果", "沙灘走一圈，想吃點甜的。", "cap", "#e8b48a", "#2a2420"),
      face("lena", "蕾娜", "我想找可以邊看海邊吃的。", "bob", "#f6d0b0", "#8a4b32"),
    ],
  },
  {
    id: "oldtown",
    name: "鐘樓舊城",
    region: "歐洲舊城",
    chapter: "第 2 章",
    cost: 100,
    specialty: "bake",
    story: "鐘樓的影子拉得很長。沐甜敲開拱門邊的小窗，奶油香比她更早一步跑出來。",
    tip: "舊城的人偏愛烘焙，再配一杯咖啡。",
    favorites: ["bake", "coffee"],
    sky: ["#f3a27a", "#ffe0b8"],
    ground: "#f6ddc8",
    decors: decors("拱門招牌", "石階座位", "銅燈", "窗台主桌"),
    customers: [
      face("ellen", "艾蓮", "請給我一份還溫熱的。", "beret", "#f4c8a8", "#5c3a28"),
      face("marco", "馬可", "鐘聲響完之前，我想喝完。", "bun", "#e7b898", "#3a2c24"),
      face("luna", "露娜", "石板路好硬，讓我坐一下。", "ribbon", "#f7d2b8", "#c47a4a"),
    ],
  },
  {
    id: "japan",
    name: "紙燈小路",
    region: "和風街巷",
    chapter: "第 3 章",
    cost: 280,
    specialty: "tea",
    story: "紙燈一盞盞亮起，巷子忽然安靜下來。沐甜把茶罐擺正，蒸氣慢慢漫過木桌。",
    tip: "這條巷子裡，大家都在找茶。",
    favorites: ["tea", "berry"],
    sky: ["#2a3d6e", "#f0b7c6"],
    ground: "#f7e7ea",
    decors: decors("布簾招牌", "緣側座位", "紙燈", "茶席主桌"),
    customers: [
      face("aoba", "青葉", "這條巷子適合慢慢喝。", "bob", "#f5d0b4", "#2c2420"),
      face("akari", "小燈", "燈亮了，甜點也要暖一點。", "ribbon", "#f8d4bc", "#6b3a3a"),
      face("chisha", "千紗", "我想帶一杯走夜路。", "bun", "#f3c6aa", "#1e1a22"),
    ],
  },
  {
    id: "alpine",
    name: "雪松木屋",
    region: "高山雪景",
    chapter: "第 4 章",
    cost: 560,
    specialty: "coffee",
    story: "雪把屋頂蓋成一層糖霜。門推開的時候，風鈴輕響，像在歡迎下一杯熱的。",
    tip: "天冷的時候，熱咖啡和熱茶最受歡迎。",
    favorites: ["coffee", "tea", "bake"],
    sky: ["#b9daf0", "#f7fbff"],
    ground: "#e7f2f8",
    decors: decors("木牌", "壁爐凳", "窗燈", "松木主桌"),
    customers: [
      face("kitsen", "北森", "外面全白了，來杯熱的吧。", "beanie", "#f6d2b6", "#3e342c"),
      face("kiri", "霧子", "木屋裡有奶油的味道。", "hood", "#f8d8c4", "#5a4038"),
      face("kawano", "河野", "雪地走到這裡，終於能坐下。", "cap", "#e8c0a4", "#2a2624"),
    ],
  },
  {
    id: "citrus",
    name: "檸檬碼頭",
    region: "海岸柑橘",
    chapter: "第 5 章",
    cost: 900,
    specialty: "citrus",
    story: "箱子裡滾出一顆檸檬。沐甜把果箱扛上碼頭，決定讓下一杯喝起來像正午。",
    tip: "碼頭的人想要酸一點的，再加冰。",
    favorites: ["citrus", "ice"],
    sky: ["#8fd4f2", "#ffe38a"],
    ground: "#e7f6c9",
    decors: decors("柑橘招牌", "木箱座位", "桅燈", "碼頭主桌"),
    customers: [
      face("sora", "海星", "船要開了，先給我酸的。", "cap", "#f6d2b0", "#3a2c24"),
      face("mio", "美緒", "陽光太亮，想吃檸檬塔。", "ribbon", "#f8d8c0", "#c45a3a"),
      face("nilo", "尼洛", "碼頭的風有果皮香。", "bun", "#e8c0a0", "#2a2420"),
    ],
  },
  {
    id: "cocoa",
    name: "可可山丘",
    region: "山腰作坊",
    chapter: "第 6 章",
    cost: 1400,
    specialty: "cocoa",
    story: "山路轉一個彎，空氣變成可可粉的顏色。沐甜把磨豆的手勢，用在另一種豆子上。",
    tip: "山丘上的人，幾乎都點巧克力。",
    favorites: ["cocoa", "bake"],
    sky: ["#e7b08a", "#f6e2c4"],
    ground: "#f3d7c4",
    decors: decors("山路招牌", "石凳", "暖爐燈", "作坊主桌"),
    customers: [
      face("haru", "春田", "爬山爬到這裡，想吃熱的甜。", "beanie", "#f0c8a8", "#4a3428"),
      face("ren", "蓮", "布朗尼要邊走邊吃。", "bob", "#f6d2b8", "#3a241c"),
      face("otto", "奧托", "這座山聞起來像烤箱。", "hood", "#e8b898", "#5a3a28"),
    ],
  },
  {
    id: "bloom",
    name: "花市窗台",
    region: "花市暖巷",
    chapter: "第 7 章",
    cost: 2100,
    specialty: "bloom",
    story: "花桶挨著花桶。沐甜挑了一把花瓣，說這次的菜單要跟窗台一樣輕。",
    tip: "花市的點單很香，也比較慢。",
    favorites: ["bloom", "tea"],
    sky: ["#f7c3dd", "#fff0f6"],
    ground: "#fde8f2",
    decors: decors("花環招牌", "窗台椅", "花燈", "花束主桌"),
    customers: [
      face("hana", "花音", "請做成跟這束花一樣的顏色。", "ribbon", "#f8d4c4", "#a84a6a"),
      face("saku", "咲", "我想帶一盒馬卡龍去花市。", "bob", "#f6d8c8", "#6a3048"),
      face("lin", "林可", "窗台有空位嗎？", "bun", "#f3c8b4", "#3a2a28"),
    ],
  },
  {
    id: "nut",
    name: "堅果工房",
    region: "烘烤小巷",
    chapter: "第 8 章",
    cost: 3000,
    specialty: "nut",
    story: "巷子底的烘爐整天低聲響。沐甜把杏仁鋪平，等第一顆裂開的聲音。",
    tip: "這裡的人喜歡咬得到的甜點。",
    favorites: ["nut", "bake", "honey"],
    sky: ["#f0c49a", "#fff1dc"],
    ground: "#f6e4cc",
    decors: decors("鐵皮招牌", "工作凳", "烘爐火光", "擀麵主桌"),
    customers: [
      face("kaku", "角田", "要有聲音的那種酥。", "cap", "#e8c0a4", "#3a2c24"),
      face("mina", "米娜", "太妃可以切一小塊嗎？", "beret", "#f4d0b4", "#6a4030"),
      face("goro", "五郎", "烘到什麼時候才好？", "hood", "#f0c8a8", "#4a3428"),
    ],
  },
  {
    id: "cream",
    name: "奶油牧場",
    region: "牧草地",
    chapter: "第 9 章",
    cost: 4200,
    specialty: "cream",
    story: "奶牛鈴在遠處響了一下。沐甜把奶桶放下，決定今天的蛋糕要像雲，不要像石頭。",
    tip: "牧場的點單又輕又甜。",
    favorites: ["cream", "berry"],
    sky: ["#c9ecb4", "#fff8dc"],
    ground: "#e7f6d4",
    decors: decors("牧場招牌", "乾草座位", "風車燈", "野餐主桌"),
    customers: [
      face("yui", "結", "泡芙要滿滿的奶油。", "ribbon", "#f8dcc8", "#c47a4a"),
      face("nao", "直", "我從草坡走下來的。", "cap", "#f0c8a8", "#3a3428"),
      face("pia", "皮亞", "布丁可以冰一點。", "bob", "#f6d4bc", "#8a4b32"),
    ],
  },
  {
    id: "honey",
    name: "蜂蜜谷",
    region: "山谷蜂場",
    chapter: "第 10 章",
    cost: 5600,
    specialty: "honey",
    story: "蜂箱排成一條安靜的線。沐甜只取了一勺，把其餘的甜留給還在工作的蜂。",
    tip: "山谷裡的人想要蜜香，不要太膩。",
    favorites: ["honey", "bake", "tea"],
    sky: ["#f6d98a", "#fff6d2"],
    ground: "#f8efc8",
    decors: decors("蜂箱招牌", "木樁座位", "蜜色燈", "品蜜主桌"),
    customers: [
      face("bee", "小蜂", "只要一點點蜜就好。", "bun", "#f8d8b0", "#c4842a"),
      face("vale", "谷川", "餅乾可以蘸蜜嗎？", "beanie", "#f0c8a0", "#5a4030"),
      face("ann", "安", "這條谷好暖。", "hood", "#f6d2b4", "#6a5030"),
    ],
  },
  {
    id: "harbor",
    name: "星港夜廊",
    region: "港都夜色",
    chapter: "第 11 章",
    cost: 7400,
    specialty: "cocoa",
    story: "燈沿港邊一盞盞亮起來。沐甜把菜單改成夜色，決定讓巧克力跟冰待在同一杯裡。",
    tip: "夜航的人想要濃一點，也想要冰。",
    favorites: ["coffee", "cocoa", "ice"],
    sky: ["#243056", "#f2b4c8"],
    ground: "#e7e0f4",
    decors: decors("港口招牌", "長凳", "星燈", "夜航主桌"),
    customers: [
      face("nova", "星野", "船晚一點開，我可以慢慢喝。", "cap", "#f0c8b0", "#2a2438"),
      face("rei", "澪", "夜色裡想要熱可可。", "bob", "#f6d0c0", "#3a2a40"),
      face("sol", "朔", "給我一杯能看海的。", "bun", "#e8c0a8", "#1e1a28"),
    ],
  },
  {
    id: "cloud",
    name: "雲上茶亭",
    region: "雲海終點",
    chapter: "第 12 章",
    cost: 9600,
    specialty: "honey",
    story: "雲停在欄杆外面。沐甜把最後一座攤子擺穩，說這一杯要配得上整趟旅行。",
    tip: "終點的旅人什麼都嘗過，想要最安靜的甜。",
    favorites: ["tea", "bloom", "honey"],
    sky: ["#d7e6f8", "#fff8ef"],
    ground: "#eef3f8",
    decors: decors("雲亭招牌", "欄杆座位", "風鈴燈", "終點主桌"),
    customers: [
      face("kumo", "雲子", "我在這裡等最後一杯。", "hood", "#f8e0d0", "#6a7890"),
      face("sei", "晴", "茶可以淡一點。", "ribbon", "#f6d8c8", "#8aa0b8"),
      face("en", "遠", "這趟路很長，甜點要剛剛好。", "beanie", "#f0d0bc", "#4a5a70"),
    ],
  },
];

export const TOOLS: Record<ToolId, ToolDef> = {
  scissors: {
    id: "scissors",
    names: ["砂糖剪刀", "銀柄剪刀", "主廚剪刀"],
    detail: "拖到第 2 階以上的甜點上，會剪成兩份低一階的。",
  },
  wild: {
    id: "wild",
    names: ["萬用糖霜", "金邊糖霜", "星砂糖霜"],
    detail: "拖到一份甜點上，會當作相同的那一份，合成下一階。",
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
  name: "花瓣甜點祭",
  blurb: "五天的限定祭典。完成祭典點單收集花瓣，換里程獎勵。",
  milestones: [
    { petals: 15, label: "花瓣別針", coins: 60, gems: 0, tool: null as ToolId | null },
    { petals: 40, label: "祭典寶石", coins: 0, gems: 4, tool: null as ToolId | null },
    { petals: 80, label: "砂糖剪刀", coins: 0, gems: 0, tool: "scissors" as ToolId | null },
    { petals: 140, label: "祭典大禮", coins: 240, gems: 6, tool: "wild" as ToolId | null },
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
  if (piece.kind === "item") return chain.items[piece.tier - 1] ?? "甜點";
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
  return `由兩台「${chain.generators[piece.level - 2]}」合成。等級愈高，愈容易拿到高階原料。`;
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
