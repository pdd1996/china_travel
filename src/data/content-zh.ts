/**
 * Phase 3a content overlays: Chinese copy for the static rule / pulse / FAQ records.
 *
 * The English records in `src/data/*.ts` stay the source of truth for the data
 * contract, engines and crawler metadata. UI components opt into the overlay at
 * render time; missing ids fall back to English automatically, so a partial
 * translation can never break a page.
 */
import type { ComplianceAlert, FaqEntry, PulseUpdate } from "../types/china-travel";

export interface LocalizedRuleCard {
  title: string;
  summary: string;
  actionRequired: string;
}

export interface LocalizedPulseContent {
  title: string;
  summary: string;
  action: string;
}

export interface LocalizedFaqContent {
  question: string;
  answer: string;
  details: string[];
  action?: string;
}

/** Compliance card copy (ids from `src/data/compliance.ts`). */
export const RULE_CARD_ZH: Record<string, LocalizedRuleCard> = {
  "beijing-drone-ban": {
    title: "禁止携带无人机进入北京（持有、存放与过境也禁止）",
    summary:
      "北京修订后的无人机规定于 2026-11-15 生效：全市均为管制空域，飞行、持有/存放无人机及核心部件，以及运输或携带进入北京均被禁止。警方确认该规定同样适用于经北京中转的旅客，并覆盖自驾、铁路、客运、快递等所有方式。个人罚款 500–5,000 元并没收设备。",
    actionRequired:
      "把无人机存放在其他城市（如上海）的酒店，或绕开北京提前寄送。在北京中转或经停不是漏洞——不要在安检处冒险。",
  },
  "powerbank-3c": {
    title: "境内航班要求充电宝有清晰 3C 标识（自 2025-06-28）",
    summary:
      "自 2025-06-28 起，乘坐境内航班的旅客不得携带无 3C 标识、标识不清晰或被召回批次的充电宝。容量限制：≤100Wh 无需批准，100–160Wh 需航司批准且最多 2 个，>160Wh 禁止；只能随身携带。",
    actionRequired:
      "起飞前检查充电宝上的 3C 标识与容量标签，或落地后购买 3C 认证产品。充电宝放随身行李，切勿托运。3C 规定仅适用于境内航班——国际航段请咨询航司。",
  },
  "drone-battery-flight": {
    title: "无人机电池必须随身携带，不能托运",
    summary:
      "无人机备用锂电池按充电宝管理：受容量限制且必须随身携带。部分航司还会询问无人机型号与序列号。",
    actionRequired:
      "所有备用无人机电池放随身行李，长期存放前放电至约 30%，出发前查阅航司锂电池政策。",
  },
  "pek-airchina-5kg": {
    title: "北京首都机场国航经济舱随身行李限重 5kg",
    summary:
      "国航对部分北京首都机场（PEK）出港经济舱票价列有严格的 5kg 随身行李限重，登机口工作人员会称重。有旅客反映被迫在登机口托运或缴费。",
    actionRequired:
      "值机前称一下随身包，确保只有一个低于 5kg 的包放在手边。超重时在登机口前把重物移到托运行李里。",
  },
  "hsr-luggage-130cm": {
    title: "高铁行李 130cm 指引 vs 158cm 行李箱",
    summary:
      "铁路官方规则为长宽高之和 130cm、成人 20kg，但标准 28 英寸（158cm）行李箱在车站闸机很少被拦。真正的麻烦是行李架，而不是检票口。",
    actionRequired:
      "尽早检票，使用车厢端部专用行李架；头顶行李架放不下 158cm 的箱子。贵重物品放在座位边的小包里。",
  },
  "hk-west-kowloon-oversize": {
    title: "香港→西九龙高铁上的超大行李箱",
    summary:
      "跨境高铁段同样适用 130cm 指引，而西九龙口岸的出入境排队会让大箱子比内地线路更难受。",
    actionRequired:
      "在西九龙预留更多出入境时间，上车后立刻把箱子放到车厢端部行李架。",
  },
  "nicotine-pouches-beijing": {
    title: "携带尼古丁袋/电子烟进北京：先确认再带",
    summary:
      "有旅客反映海关会询问尼古丁袋与电子烟油。个人自用数量通常被容忍，但邮寄与市内规定不同于机场入境规定。",
    actionRequired:
      "只带少量个人自用、保留原包装并放在随身行李中，避免带大量库存进北京。",
  },
  "passport-original-always": {
    title: "护照就是你的车票：带原件，不要只带照片",
    summary:
      "高铁进站、酒店登记、博物馆与长城购票核验、退税柜台以及天安门/北京部分检查点都会扫描实体护照。手机照片只适用于普通餐饮与购物。",
    actionRequired:
      "离开酒店时把实体护照放在带拉链的口袋里。照片复印件可作备份，绝不能当主证件。",
  },
  "arrival-card-lost-passport": {
    title: "入境卡：如实填写“曾丢失/被盗护照”通常没问题",
    summary:
      "入境卡会询问你是否曾丢失或被盗护照。如实申报真实丢失（例如在洪水中丢失）本身不会阻止入境——边检可能只是追问一句。",
    actionRequired:
      "如实回答，并在手机里保存旧护照号/报警记录以备询问。不要隐瞒曾经的丢失。",
  },
};

/** Pulse feed copy (ids from `src/data/pulse.ts`). */
export const PULSE_ZH: Record<string, LocalizedPulseContent> = {
  "drone-rail-security": {
    title: "北京铁路安检没收无人机，连托运箱也不放过",
    summary:
      "一名旅客把折叠无人机放在行李箱里，在北京火车站被拦下；工作人员表示北京范围内是持有受限，而不只是禁飞。这与现行全市规定一致。",
    action:
      "不要以任何方式把无人机带进北京。存到其他城市的酒店，或进京前提前寄走。",
  },
  "pek-powerbank-3c": {
    title: "北京首都机场充电宝因 3C 标识缺失被拒",
    summary:
      "首都机场安检拒绝了一个 3C 标识磨损的充电宝。规定看的是标识是否清晰可读，而不只是型号是否认证。",
    action:
      "打包前检查 3C 标识与容量标签；若已磨损，落地后买一个认证产品并放随身包。",
  },
  "alipay-captcha-wifi": {
    title: "支付宝“验证失败”验证码死循环：关掉酒店 Wi-Fi 后解决",
    summary:
      "反复卡在支付宝验证码的旅客发现，酒店 Wi-Fi 或 eSIM 的中国路由 IP 一直失败；切换到漫游数据或请酒店员工协助验证后成功。",
    action:
      "用手机漫游数据（不开 VPN）重试验证，再不行就请前台协助，或改用支付宝 App 内小程序验证。",
  },
  "hkia-shekou-ferry-booking": {
    title: "香港机场→蛇口渡轮在部分网站无法作为出发地预订",
    summary:
      "多家第三方网站无法把“香港机场海天客运码头”作为蛇口航线的出发地搜索。航线确实存在，落地后到海天码头柜台购买（护照+后续行程）最省事。",
    action:
      "预留到海天码头柜台现场购票的时间，不要只依赖线上预订，并在订机票前确认末班船时间。",
  },
  "tax-refund-no-physical-card": {
    title: "无法完成预授权的卡导致即买即退失败",
    summary:
      "只有绑定在支付宝/微信里的外币卡的旅客无法完成即买即退预授权。官方规则要求信用卡预授权；只存在于钱包里的卡往往无法作为担保——依赖即买即退前先向商店确认。",
    action:
      "携带可做预授权的实体 Visa/Mastercard，或在机场走标准离境退税流程。",
  },
  "sanya-hospital-restrooms": {
    title: "三亚公立医院国际部：自带纸巾和免洗洗手液",
    summary:
      "国际部有会英语的工作人员，但洗手间没有纸和洗手液，缴费窗口需要手边有卡或现金。有旅客没准备，白等了一小时。",
    action:
      "随身带纸巾、免洗洗手液、支付卡和护照；到分诊台直接问国际部，不要排普通急诊队。",
  },
  "twov-return-to-origin": {
    title: "240 小时过境免签被拒：回程又飞回出发国",
    summary:
      "一名旅客按 A→中国大陆→A 的路线以为适用过境免签。实际必须继续前往第三国/地区（香港、澳门算）；回到出发地不算过境。",
    action:
      "订票前在规则雷达里确认后续航段方向：本国→中国→本国不符合资格。",
  },
  "shanghai-line2-peak-luggage": {
    title: "早 8 点带 28 英寸箱子挤上海地铁 2 号线不是好主意",
    summary:
      "有旅客反映早高峰从浦东机场坐 2 号线带大件行李上不了车；郊区段要过了市中心几站才会空下来。",
    action:
      "高峰时段改乘磁悬浮+出租车，或等到 9:30 左右再拖大箱子上 2 号线。",
  },
  "nomad-esim-tiktok": {
    title: "Nomad eSIM：TikTok 一开始能用，一天后失效",
    summary:
      "eSIM 矩阵早已标注该方案 TikTok 访问不稳定；新报告符合同一模式——漫游时可用，随后切到中国路由配置就失效。",
    action:
      "若短视频很重要，把它当额外惊喜而非保证；保留 App 数据套餐作为备份。",
  },
  "beijing-drone-regulation-2026": {
    title: "北京无人机新规收紧：持有、存放和过境也禁止",
    summary:
      "修订后的北京无人机规定于 2026-11-15 生效：全市均为管制区域，除飞行外，持有/存放无人机及核心部件、运输或携带进京都禁止。警方确认同样适用于经北京中转的旅客及所有交通方式。处罚：个人没收并罚款 500–5,000 元。",
    action:
      "不要把无人机带进或途经北京。存到其他城市、绕开北京寄送，或干脆别带。",
  },
  "twov-57-countries": {
    title: "240 小时过境名单现为 57 国/65 口岸——马来西亚和泰国不在其中",
    summary:
      "国家移民管理局更新后的政策页（2026-08-20）确认，240 小时过境免签现覆盖 57 国、24 省 65 个开放口岸。注意缺口：马来西亚和泰国与中国互免 30 天，但不在 TWOV 名单，长途中国过境不能依赖 TWOV。",
    action:
      "规划 TWOV 行程前先在官方 57 国名单核对护照，并确认入境口岸在 65 个指定口岸内。",
  },
  "visa-free-window-2026": {
    title: "多数国家的 30 天单方面免签仅持续到 2026-12-31",
    summary:
      "50 国单方面免签名单给普通护照 30 天，但多数窗口目前到 2026-12-31 到期（俄罗斯至 2027-12-31，文莱无截止日期）。截至 2026-11-27 尚未公布延期。",
    action:
      "若在 2026-12-31 之后出行，订票前先查外交部/国家移民管理局是否延期——否则准备签证或 TWOV 方案。",
  },
  "tax-refund-threshold-200": {
    title: "退税起退点降至 200 元；即买即退延长至 28 天",
    summary:
      "2025 年退税新规把最低消费降至每家商店每天 200 元（原 500 元），同时保留 11% 退税率、90 天出境窗口与即买即退的信用卡预授权。2026 年即买即退 2.0 规则把现场退税出境窗口统一为 28 天，并扩大口岸/线上互认。",
    action:
      "付款前向商店索取退税单，保管实体护照和发票；若用即买即退，须在 28 天内从指定退税口岸离开中国大陆。",
  },
};

/** FAQ copy (ids from `src/data/faq.ts`); details keep the same length/order. */
export const FAQ_ZH: Record<string, LocalizedFaqContent> = {
  "xiaomi-bands": {
    question: "在中国买小米手机带回本国用，值得吗？",
    answer:
      "只有确认具体型号的频段支持、以及你是否需要 Google 服务时才值得。中国版机型可能与本国销售的全球版不同。",
    details: [
      "频段支持因型号/地区而异：购买前把中国版规格表与本国运营商频段对比。",
      "中国版 Android 手机通常不带 Google Play——若回国依赖 Gmail/地图/Play 商店，这一点很关键。",
      "中国售价可能更便宜，但退税只适用于在参与商店用实体护照购买的离境商品。",
    ],
    action:
      "在 mi.com 找到型号，核对支持频段与运营商列表，并确认你所在国家是否销售全球版。",
  },
  "electronics-tax-refund": {
    question: "电子产品可以办理离境退税吗？",
    answer:
      "可以，只要在退税指定商店购买、达到最低消费、保留发票，并在退税窗口内携带商品离境。",
    details: [
      "起退点为每家商店每天 200 元（2025 年新规由 500 元下调）；退税率 11%，扣除手续费。",
      "需要实体护照和正式发票（发票）；离境前海关可能查验商品。",
      "即买即退需信用卡预授权——在商店确认你的卡是否符合；按 2026 年规则须在 28 天内离境。",
    ],
    action: "付款前向商店索取退税单，商品放随身行李，并为机场海关预留时间。",
  },
  "english-prevalence": {
    question: "中国人说英语吗？",
    answer:
      "国际酒店、机场和医院国际部通常可以。旅游区之外英语非常有限——翻译 App 和提前写好的中文卡片更有用。",
    details: [
      "大城市酒店前台通常能帮忙叫车、指路去医院和预订。",
      "餐厅服务员和出租车司机很少说英语；出示中文文字比开口更快。",
      "本 App 的离线双语卡无信号也能用——点红色“急救双语卡”按钮。",
    ],
    action:
      "保存最常用的两三句中文（酒店地址、医院、饮食禁忌），并准备带离线中文包的翻译 App。",
  },
  "sichuan-phrases": {
    question: "哪些川渝方言能让本地人会心一笑？",
    answer:
      "几句简单的就很有用：要得（yào dé，“好的/可以”）、巴适（bā shì，“很棒/舒服”）和莫得（mò dé，“没有”）。少用、带笑用。",
    details: [
      "谢谢（xiè xie）——谢谢；成都/重庆人即使听出音调不对，也会欣赏你的尝试。",
      "要得（yào dé）——“好的/行”，本地的“是”；巴适（bā shì）——“很棒/很舒服”。",
      "莫得（mò dé）——“没有”；老板儿（lǎo bǎn r）——对店主的亲切称呼。",
      "这类文字里的声调是近似值；轻声说，对方困惑就切回标准普通话。",
    ],
    action:
      "在茶馆或面馆确认点单时说“要得”，吃完好饭说“巴适”——相当于本地的“绝了”。",
  },
  "songyang-architecture": {
    question: "松阳的乡村建筑值得专程去吗？",
    answer:
      "如果你想看徐甜甜的乡村项目、茶梯田和安静村落，值得——但村子分散，最好包车或选一个村住两晚。",
    details: [
      "松阳在浙江丽水；高铁到丽水后换汽车/包车进县。",
      "建筑项目分散在各村（如大园、王景）——没有车，转场会吃掉一天。",
      "这是慢旅行目的地：茶馆、梯田和村道漫步，而不是大景点。",
    ],
    action:
      "选一个村作基地，包一天本地司机跑项目，再留一天给茶梯田和闲逛。",
  },
  "qinghai-yushu": {
    question: "外国游客能去青海玉树地区吗？",
    answer:
      "正常情况下玉树对外国游客开放，但海拔高，部分寺院/地区有额外规定——出发前在当地确认，不要把它安排为第一站。",
    details: [
      "海拔：玉树约 3,700 米；先在西宁等低海拔城市适应。",
      "部分藏区需要本地向导或有临时关闭；临近日期向酒店/旅行社确认。",
      "最佳窗口大致是 6–9 月；冬季严酷、交通变少。",
    ],
    action:
      "订后续交通前，向西宁酒店或持牌本地旅行社确认当前准入与海拔安排。",
  },
  "beijing-clubbing": {
    question: "外国人在北京去哪里蹦迪？",
    answer:
      "三里屯/工体是本地人与外国人混场的主要区域；带护照、准备门票，并关注场地方微信公众号看当晚活动。",
    details: [
      "工体（工人体育场）一带酒吧和夜店最密集。",
      "带实体护照——查证很常见，照片可能不被接受。",
      "活动变化快：在微信/大众点评关注场地方获取真实阵容，别依赖旧博客。",
    ],
    action:
      "在工体附近选一家，午夜前到，并把护照+酒店地址卡带上以便打车回。",
  },
  "meet-travel-friends": {
    question: "在中国怎么认识其他旅行者或本地人？",
    answer:
      "青旅公共区、语言交换夜和 r/chinatravel 微信群是最容易的渠道；社交 App 时好时坏，仍要遵守陌生人安全常识。",
    details: [
      "r/chinatravel 有用于约伴和实时提问的微信群。",
      "北京/上海/成都的青旅每周有语言交换和城市漫步活动。",
      "约会/社交 App 在大城市可能有效，但要核实地点，绝不转出你承受不起损失的钱。",
    ],
    action:
      "落地前加入 r/chinatravel 微信群，并在第一座城市订一晚青旅公共区活动。",
  },
  "tap-water": {
    question: "中国的自来水能直接喝吗？",
    answer:
      "不要直接喝自来水。烧开的水安全且普遍（酒店有电热水壶），瓶装水到处都便宜。",
    details: [
      "餐厅通常提供热水/茶；城市里饮料加冰一般没问题。",
      "酒店提供瓶装水或电热水壶——肠胃敏感的话，刷牙也用瓶装水。",
      "在酒店续水，别背很重的瓶子；便利店 1–2 元一瓶。",
    ],
    action: "第一天买几瓶水，之后用酒店水壶续，日包放一个小瓶。",
  },
  "train-ticket-without-chinese-id": {
    question: "用外国护照怎么买火车票？",
    answer:
      "用 12306 App/网站完成护照核验后购买，或到车站窗口用护照买——乘车/进站要用订票时的同一本护照。",
    details: [
      "12306 支持外国护照；购票前完成身份核验，避免卡在窗口。",
      "车站走人工窗口用护照；部分自动售票机也支持护照。",
      "高铁站同时是安检口——带实体护照提前 40–60 分钟到。",
    ],
    action: "出发前注册并核验 12306 账号，在车站全程随身携带护照。",
  },
};

/** Type-level sanity: every overlay id must exist in the English source. */
export type OverlayIds = {
  rules: ComplianceAlert["id"];
  pulse: PulseUpdate["id"];
  faq: FaqEntry["id"];
};
