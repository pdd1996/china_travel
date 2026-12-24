/**
 * Phase 3a–3f content overlays: Chinese copy for the static rule / pulse / FAQ records,
 * troubleshooter trees, eSIM matrix, passport cheat-sheet, transit guides/SOPs,
 * itinerary templates, neighbourhood picks, hospital notes and bilingual-card copy, plus
 * the data-layer snippets quoted by the engines (visa notes, holiday windows, overtourism
 * notes, tax-refund exit ports and the Shenzhen exit note).
 *
 * The English records in `src/data/*.ts` stay the source of truth for the data
 * contract, engines and crawler metadata. UI components opt into the overlay at
 * render time; missing ids fall back to English automatically, so a partial
 * translation can never break a page.
 */
import type { CityId, ComplianceAlert, FaqEntry, PulseUpdate } from "../types/china-travel";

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
      "北京修订后的无人机规定于 2026-11-15 生效：全市均为管制空域，飞行、持有/存放无人机及核心部件，以及运输或携带进入北京均被禁止。警方确认该规定同样适用于经北京中转的旅客，并覆盖自驾、铁路、客运、快递等所有方式。个人持有/存放/运输罚 500–5,000 元并没收设备，飞行罚 1,000–10,000 元。",
    actionRequired:
      "把无人机存放在其他城市（如上海）的酒店，或绕开北京提前寄送。在北京中转或经停不是漏洞——不要在安检处冒险。",
  },
  "powerbank-3c": {
    title: "境内航班要求充电宝有清晰 3C 标识（自 2025-06-28）",
    summary:
      "自 2025-06-28 起，乘坐境内航班的旅客不得携带无 3C 标识、标识不清晰或被召回批次的充电宝。容量限制：≤100Wh 无需批准，100–160Wh 需航司批准且最多 2 个，>160Wh 禁止；只能随身携带。待定新规：民航局 2026-12-11 征求意见稿（尚未生效，意见截至 2026-12-24）拟将 3C/召回限制扩至境内始发的国际（地区）航班、禁止机上使用充电宝，并要求自 2027 年某日起境内购买的充电宝符合新国标 GB 47372-2026。",
    actionRequired:
      "起飞前检查充电宝上的 3C 标识与容量标签，或落地后购买 3C 认证产品。充电宝放随身行李，切勿托运。按现行规定 3C 仅适用于境内航班——国际航段请咨询航司；2027 年出行请留意正式新规，新购可优先选符合 GB 47372-2026 的产品。",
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
  "itinerary-2027-holidays-official": {
    title: "2027 年放假安排公布：春节 2 月 5–13 日，五一/国庆窗口已确认",
    summary:
      "国务院办公厅 2026-11-05 发布 2027 年部分节假日安排：春节 2 月 5–13 日共 9 天（1 月 31 日、2 月 14 日调休上班；春节为 2 月 6 日）；劳动节 5 月 1–5 日共 5 天（5 月 8 日调休上班）；国庆节 10 月 1–7 日共 7 天（9 月 26 日、10 月 9 日调休上班）。行程体检的 6 个窗口（含 2026 三个）已全部改为官方日期，不再标记估算；2026 春节窗口按官方安排修正为 2 月 15–23 日。",
    action:
      "订 2027 年 2 月初、5 月初、10 月初的行程前，先按官方窗口避开或尽早锁票：春节 2/5–2/13、劳动节 5/1–5/5、国庆 10/1–10/7。",
  },
  "compliance-full-review-2026-12": {
    title: "compliance 9 条规则全量复核：北京无人机罚款按行为拆分",
    summary:
      "对照官方来源完成全部 compliance 规则复核。北京无人机规定（2026-09-11 修订、2026-11-15 生效）再次确认全市禁飞、禁持有/存放、禁运输携带；处罚为没收设备，持有/存放/运输罚 500–5,000 元，飞行罚 1,000–10,000 元。民航局 2025-06-26 公告（2025-06-28 起境内航班需 3C 充电宝）未变；高铁 130cm/20kg、国航 5kg、尼古丁袋提示与护照原件要求仍按既有核实口径。",
    action:
      "携带清单不变：无人机不要进北京；境内航班只带 3C 标识清晰、≤100Wh 的充电宝并随身携带；护照原件随身带。",
  },
  "powerbank-rule-draft-2026": {
    title: "民航局拟收紧充电宝新规：3C + 新国标、每人最多 2 个、机上全程禁用",
    summary:
      "民航局 2026-12-11 就《中国民航局关于旅客携带充电宝乘机的规定（征求意见稿）》公开征求意见（截至 12 月 24 日），拟取代 2025 年公告：禁止携带无 CCC 标识、标识不清晰、被召回型号批次或 CCC 认证证书全部被撤销品牌的充电宝，适用范围扩至境内航班及境内始发的国际（地区）航班；每人不超过 2 个；机上全程不得使用（带开关的须保持关闭）；禁止漏液、鼓包、破损、变形产品；自 2027 年某日起，境内购买的充电宝均须符合新国标 GB 47372-2026。正式施行日期尚未确定，民航局表示将留合理过渡期；正式稿发布前现行 3C 规定（2025-06-28 起境内航班）继续有效。",
    action:
      "现阶段仍按现行规定：随身携带 3C 标识清晰、≤100Wh 的充电宝，飞行中不要使用。2027 年出行前核对正式规定；新购可优先选符合 GB 47372-2026 的产品。",
  },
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
      "修订后的北京无人机规定于 2026-11-15 生效：全市均为管制区域，除飞行外，持有/存放无人机及核心部件、运输或携带进京都禁止。警方确认同样适用于经北京中转的旅客及所有交通方式。处罚：个人持有/存放/运输没收并罚 500–5,000 元，飞行罚 1,000–10,000 元。",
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
  "visa-free-window-extension-2028": {
    title: "49 国 30 天单方面免签延期至 2028-12-31",
    summary:
      "外交部 2026-12-01 通知：对法国等 49 国（名单附后）单方面免签政策延期至 2028-12-31 24:00；普通护照持有者经商、旅游、探亲、交流访问、过境不超过 30 天可免签入境。文莱无截止日期，通知附件为权威的 49 国名单——俄罗斯等此前有单独窗口的国家请以附件为准。",
    action:
      "2028-12-31 之前前往名单国家且停留不超过 30 天无需签证；订票前仍建议核对官方 49 国名单。240 小时过境免签（TWOV）不受影响。",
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

/** Passport cheat-sheet bullets (index-aligned with `PASSPORT_SCENARIOS`). */
export const PASSPORT_SCENARIOS_ZH = {
  mustCarryOriginal: [
    "高铁进站与车站安检（护照就是车票）",
    "酒店入住登记（所有酒店都必须为外籍客人登记）",
    "主要景点与博物馆（故宫、长城、芙蓉镇等）",
    "天安门广场检查点及北京地铁偶发身份检查",
    "免税店柜台与机场离境退税核验",
    "境内航班值机（护照是外国旅客的认可证件）",
  ],
  photoUsuallySuffices: [
    "普通餐饮、酒吧与街头小吃",
    "商场购物（办理退税时除外）",
    "非特殊安检区域的城市地铁",
    "购买 SIM/eSIM 或交通卡充值",
  ],
};

export interface LocalizedTroubleshootNode {
  questionOrTitle: string;
  description?: string;
  options?: string[];
  resolutionSteps?: string[];
  fallbackTip?: string;
}

/** Troubleshooter copy (ids from `src/data/troubleshoot.ts`). */
export const TROUBLESHOOT_ZH: Record<string, LocalizedTroubleshootNode> = {
  "alipay-root": {
    questionOrTitle: "支付宝遇到的是哪类问题？",
    options: [
      "验证码一直提示“验证失败”",
      "外卡（Revolut / Visa / Mastercard）绑定或支付失败",
      "护照实名认证卡住",
    ],
  },
  "alipay-captcha": {
    questionOrTitle: "修复支付宝“验证失败”验证码循环",
    resolutionSteps: [
      "注册或过验证码时关闭所有 VPN/代理——境外出口 IP 很容易触发反机器人失败。",
      "从酒店 Wi-Fi 切换到移动数据，并确认手机时间设为自动。",
      "清除支付宝 App 缓存，或出发前用第二台设备完成验证。",
    ],
    fallbackTip:
      "如果出发前仍被卡住，把微信支付设为备选，并随身带 500–1,000 元现金应付第一天交通与餐饮。",
  },
  "alipay-card": {
    questionOrTitle: "支付宝内绑外卡失败时怎么办",
    resolutionSteps: [
      "向银行确认境外中国交易未被拦截（Revolut 曾在 2026 年 10 月出现故障）。",
      "在支付宝和微信支付里各绑一张不同发卡行的 Visa/Mastercard。",
      "尽量把单笔付款控制在 200 元以下——支付宝/微信在该额度以下免收国际卡手续费。",
      "若商家拒收卡片，问是否接受你扫他们的支付宝“付款码”，而不是你出示的二维码。",
    ],
    fallbackTip:
      "随身带实体 Visa/Mastercard 和几百元现金；酒店前台也能帮忙叫车。",
  },
  "alipay-identity": {
    questionOrTitle: "护照实名认证一直不通过",
    resolutionSteps: [
      "用光线均匀、无眩光的护照资料页照片——反光是最常见的被拒原因。",
      "严格按护照打印顺序填写姓名，空格也要一致。",
      "出发前在家完成认证；部分认证流程需要稳定的本国网络。",
    ],
    fallbackTip:
      "酒店前台可协助身份核验；实体卡+现金仍是完整的支付备选。",
  },
  "wechat-root": {
    questionOrTitle: "微信设置卡在哪一步？",
    options: [
      "注册需要已有用户扫描我的二维码",
      "微信支付无法绑定我的外卡",
      "实名认证要求中国身份证",
    ],
  },
  "wechat-qr": {
    questionOrTitle: "微信注册被二维码“好友辅助”卡住",
    resolutionSteps: [
      "请一位你现实中认识的微信用户（同事、朋友、房东）扫描你的注册二维码——这是唯一受支持的路径。",
      "不要购买或接受付费“代扫码服务”：违反腾讯规则，双方账号都会被永久封禁。",
      "尽量出发前注册——网络稳定时辅助流程容易得多。",
    ],
    fallbackTip:
      "日常旅行并不需要微信：支付宝覆盖支付，滴滴可在支付宝内使用，酒店前台可帮忙叫车。把支付宝作为主 App。",
  },
  "wechat-pay": {
    questionOrTitle: "微信支付无法绑定外卡",
    resolutionSteps: [
      "在微信 → 我 → 服务 → 钱包 → 银行卡中开启国际卡绑定；旧版本可能隐藏该选项。",
      "使用 Visa/Mastercard（部分仅银联流程会拒绝 Revolut 虚拟卡）。",
      "先完成实名认证——身份验证通过前，绑卡通常会静默失败。",
    ],
    fallbackTip: "支付宝对外卡更可靠。微信留给通讯，支付用支付宝。",
  },
  "wechat-realname": {
    questionOrTitle: "微信验证时要求中国身份证",
    resolutionSteps: [
      "若可选，把验证方式切换为“护照”；部分流程默认走内地身份证路径。",
      "开始验证前，把 App 语言与地区设为本国。",
      "如果完全没有护照路径，可能你的 App 版本被区域锁定——从本国商店更新到最新国际版。",
    ],
    fallbackTip: "两周行程微信是可选项。支付宝+现金+酒店协助足以覆盖基础需求。",
  },
  "esim-root": {
    questionOrTitle: "eSIM 出了什么问题？",
    options: [
      "即使开了 VPN，TikTok 仍无法加载",
      "有数据，但无法在中国境内续费",
      "落地后完全没数据",
    ],
  },
  "esim-tiktok": {
    questionOrTitle: "漫游 eSIM 上 TikTok 被屏蔽",
    resolutionSteps: [
      "很多中国旅行 eSIM 走香港/新加坡出口，即使绕过防火墙，TikTok 也会对这些出口 IP 施加自身区域限制。",
      "先用 YouTube/Instagram 测试：能打开说明 eSIM 正常，问题在 TikTok 自己的区域逻辑。",
      "尝试用本国出口的 VPN 打开 TikTok，或接受本次行程 TikTok 可能无法使用。",
    ],
    fallbackTip:
      "到达前装好 VPN（中国应用商店不提供多数 VPN App），并保留另一家运营商的 eSIM 作为备份。",
  },
  "esim-topup": {
    questionOrTitle: "在中国大陆境内无法再购买日票",
    resolutionSteps: [
      "用漫游连接打开运营商网站（不是 App）——App 内购买在中国有时受地区限制。",
      "若运营商要求非大陆支付流程，落地前先买好所有套餐/续费。",
      "向运营商客服聊天索要人工续费链接；很多会发直付 URL。",
    ],
    fallbackTip: "酒店和咖啡馆有免费 Wi-Fi；在机场用护照买本地 SIM 是可靠备选。",
  },
  "esim-no-data": {
    questionOrTitle: "eSIM 有信号但落地后没数据",
    resolutionSteps: [
      "为 eSIM 线路开启“数据漫游”——漫游配置即使预付费也需要。",
      "把 eSIM 设为数据线路，并关闭本国 SIM 的“允许蜂窝数据切换”。",
      "重启手机，然后检查运营商提供的 APN 设置。",
      "确认套餐激活窗口已开始——部分套餐首次入网才激活。",
    ],
    fallbackTip: "机场 Wi-Fi + 本地 SIM 柜台（需护照）是中国境内最快的解决办法。",
  },
  "bikes-root": {
    questionOrTitle: "遇到的是哪种需要中国身份证的问题？",
    options: ["共享单车要求中国身份证验证", "长期寄存/储物柜要求中国手机号"],
  },
  "bikes-id": {
    questionOrTitle: "共享单车要求中国身份证验证",
    resolutionSteps: [
      "在支付宝内打开单车品牌小程序，寻找护照/外国人验证路径——并非所有品牌都支持。",
      "试试酒店/青旅推荐的品牌；不同城市品牌不同。",
      "若无品牌接受护照，使用城市公共自行车，或直接步行/地铁——市中心距离都不远。",
    ],
    fallbackTip: "完成支付宝身份认证后，滴滴单车和部分美团单车可在支付宝内解锁。",
  },
  "locker-phone": {
    questionOrTitle: "储物柜要求中国手机号",
    resolutionSteps: [
      "改用有人值守的行李寄存（火车站行李寄存处、酒店礼宾部），而不是智能柜——它们接受护照。",
      "请酒店在入住前/退房后寄存行李；几乎所有酒店对住客免费。",
      "接受护照的第三方寄存 App 存在但各城市不同——到你抵达城市的应用商店查。",
    ],
    fallbackTip: "火车站有有人值守的行李寄存处；保留纸质回执并在下班前取回。",
  },
  "hsr-food": {
    questionOrTitle: "给高铁座位点餐（扶手二维码）",
    resolutionSteps: [
      "至少在列车到达送餐站前 1.5–2 小时扫描扶手二维码——订单会提前关闭。",
      "姓名不要带空格（JohnDoe，而不是 John Doe），否则表单会拒绝外国姓名。",
      "通过小程序付款；餐食会在你选择的车站送到座位。",
    ],
    fallbackTip:
      "一等座免费零食通常只在跨局长途车出现。上车前在车站买好饮料和零食作为备份。",
  },
};

/** eSIM matrix copy (ids from `src/data/esim.ts`); provider/brand names stay. */
export const ESIM_ZH: Record<string, { planName: string; notes: string }> = {
  "trip-china-travel": {
    planName: "“China travel”漫游 eSIM",
    notes:
      "走香港/新加坡出口的漫游配置：Gmail、地图、Instagram 与 YouTube 通常无需 VPN 即可使用。TikTok 因自身区域限制而不稳定。可通过 Trip.com App/网站续费或加购套餐。",
  },
  "trip-mainland-5g": {
    planName: "“Mainland China 5G”旅行 eSIM（漫游型）",
    notes:
      "名字虽叫“Mainland China 5G”，实际是漫游型旅行 eSIM 而非本地 SIM：Trip.com 将数据路由到境外出口，Google 地图与 ChatGPT 无需另装 VPN 即可使用。连接中国移动/联通/电信；高日流量（如 100GB/天）可能限速到约 10 Mbps，TikTok 视具体套餐而定。可在 Trip.com 续费。",
  },
  "nomad-china": {
    planName: "中国 eSIM（联通 / 电信）",
    notes:
      "数据经境外出口（Instagram/YouTube/Gmail 无需 VPN），走中国联通/中国电信网络。起飞前购买并安装：Nomad 官方说明入境中国大陆后无法购买或续费。TikTok 即使开 VPN 也常提示“无网络连接”——保留第二张 eSIM 或酒店 Wi-Fi 备选。",
  },
  "airalo-china": {
    planName: "中国 eSIM",
    notes:
      "漫游配置（Chinacom 走中国联通；数据经香港/新加坡出口）：多数 Google 服务无需 VPN 即可加载。各省速度不同，高日流量可能限速。可在 Airalo App 内续费。",
  },
  "revolut-esim": {
    planName: "Revolut eSIM（中国包）",
    notes:
      "已在用 Revolut 银行时方便，但中国漫游包并非总有货，境内续费受限。TikTok 访问不稳定。",
  },
};

export interface LocalizedTransferGuide {
  fromHub: string;
  toHub: string;
  steps: string[];
  commonPitfalls: string[];
}

export interface LocalizedAttractionSop {
  attractionName: string;
  bookingRule: string;
  transportOptions: {
    mode: string;
    estimatedCostRmb: string;
    pros: string;
    cons: string;
  }[];
  proTips: string[];
}

/** Hub-transfer copy (ids from `src/data/transit.ts`). */
export const TRANSFER_GUIDE_ZH: Record<string, LocalizedTransferGuide> = {
  "guangzhou-baiyun-to-north-station": {
    fromHub: "广州白云机场（CAN）",
    toHub: "广州北站（高铁）",
    steps: [
      "落地、过边检、取行李——国际到达在白云机场预留 60–90 分钟。",
      "从机场南坐地铁 3 号线 1 站到高增，换 9 号线（往飞鹅岭方向）坐 8 站到广州北站——含换乘门到站台约 35–45 分钟。",
      "预留 30 分钟过车站安检并找站台；高铁闸机开车前 5 分钟关闭。",
    ],
    commonPitfalls: [
      "若航班延误，3.5 小时衔接（落地到发车）会很紧：仅边检就可能花一小时。",
      "广州北站不是广州南站——去武汉/长沙的大部分长途高铁从南站发车；嘉禾望岗的 2 号线开往广州南站，不到广州北站。",
      "机场打车遇堵可能 40–70 分钟；地铁往往更快、更可预测。",
    ],
  },
  "hkia-skypier-shekou": {
    fromHub: "香港国际机场（HKIA）海天客运码头",
    toHub: "深圳蛇口邮轮中心",
    steps: [
      "海天码头仅限中转旅客（从香港出发的行程不适用）：抵达后先到 E2 中转区的渡轮售票柜台——千万不要先过边检或提取托运行李，否则无法返回渡轮柜台。",
      "有托运行李请至少提前 60 分钟到 E2 柜台（仅随身行李 30 分钟即可）；备好同日抵达登机牌、护照及内地签证（如需）、有效船票和行李牌收据（用于清关与行李转运）。",
      "蛇口航线由 CKS 运营；渡轮约 30 分钟到蛇口，入境通常很快——但船班稀疏、末班在傍晚较早时段，依赖前先查运营方时刻表。",
    ],
    commonPitfalls: [
      "一旦过边检或提取托运行李，就不能再回 E2 渡轮柜台——跟“中转”指示牌走，不要走抵达出口。",
      "该航线按机场“中转”产品售卖，时刻表不好找：在 HKIA 渡轮页找 CKS 时刻表链接，长途航班延误后不要赌末班船。",
      "从香港出发的行程不能用海天码头（仅中转）；澳门氹仔与珠海九洲标记为暂停，蛇口由 CKS 运营。",
    ],
  },
  "pudong-line2-peak": {
    fromHub: "上海浦东机场（PVG）",
    toHub: "上海市区（2 号线）",
    steps: [
      "国际到达在浦东机场的边检+行李通常需 45–75 分钟。",
      "地铁 2 号线从浦东机场到市区，但需在广兰路换乘；非高峰时段便宜且可预测。",
      "行李多时，机场磁悬浮到龙阳路再换 2 号线更快，但仍要上下楼梯和换乘。",
    ],
    commonPitfalls: [
      "16:50 落地正好撞上 17:30–19:00 高峰：2 号线车厢很挤，拖 28 英寸箱子穿人群很痛苦。",
      "2 号线没有行李架；若带两个大箱，考虑 19:30 后再走或打车。",
      "磁悬浮约 21:40 停运——深夜到达不要依赖它。",
    ],
  },
  "guilin-station-to-yangshuo": {
    fromHub: "桂林站 / 桂林北站",
    toHub: "阳朔",
    steps: [
      "从桂林北站打车（约 1 小时，120–180 元）或到汽车站坐直达旅游大巴。",
      "阳朔高铁站其实在阳朔县城外约 40 分钟车程——从车站再换接驳车或打车需 25–40 分钟。",
      "若订漓江游船，确认是从桂林出发（顺流 4 小时到阳朔）还是从阳朔出发。",
    ],
    commonPitfalls: [
      "阳朔高铁站离县城很远，不要订过紧的后续衔接。",
      "游船+高铁组合听起来高效，但游船靠泊在阳朔县城，不在高铁站。",
      "大巴收班比你预期早；天黑后到达请提前安排住宿接站。",
    ],
  },
};

/** Attraction SOP copy (ids from `src/data/transit.ts`); prices keep the RMB numbers. */
export const ATTRACTION_SOP_ZH: Record<string, LocalizedAttractionSop> = {
  "mutianyu-sop": {
    attractionName: "慕田峪长城",
    bookingRule:
      "门票实行实名制预约，可提前 30 天购票（每证件每日限购 1 张）：用护照号订票，同时加订缆车/滑道票，并携带订票时使用的实体护照在闸机验证入园。",
    transportOptions: [
      {
        mode: "清晨滴滴（北京市区 5:30–6:30 出发）",
        estimatedCostRmb: "单程 220–320 元",
        pros: "赶在旅游大巴前到达；在市区当天叫车方便；返程也可再叫一辆滴滴。",
        cons: "车程约 80 分钟；司机可能提出等待 4 小时并包往返议价。",
      },
      {
        mode: "直达旅游大巴（如 BusDa）",
        estimatedCostRmb: "往返 80–120 元",
        pros: "预算友好，发车时间固定。",
        cons: "想赶日出/早到则不够灵活。",
      },
      {
        mode: "包车+司机一日",
        estimatedCostRmb: "全天 800–1,050 元",
        pros: "可把慕田峪与金山岭或古北口串联，返程完全无不确定性。",
        cons: "最贵的选项；务必事先谈好总价。",
      },
    ],
    proTips: [
      "若滴滴司机提出等待并送回，先谈好总价（多点一日约 800–1,050 元），或返程直接重新叫车。",
      "缆车当天晚些会售罄——与门票一起预订。",
      "带水和零食；山顶价格很贵。",
    ],
  },
  "zhangjiajie-sop": {
    attractionName: "张家界国家森林公园（武陵源）",
    bookingRule: "提前分别购买多日门票与百龙天梯票；外国游客入园以护照为准。",
    transportOptions: [
      {
        mode: "住武陵源 + 景区摆渡车",
        estimatedCostRmb: "门票 236 元（3 元保险自愿）+ 百龙天梯单程 65 元（往返 130 元）",
        pros: "在旅行团之前步行到闸口；景区摆渡车含在门票内。",
        cons: "武陵源酒店舒适度不如张家界市区。",
      },
      {
        mode: "从张家界市区一日游",
        estimatedCostRmb: "单程滴滴约 40–60 元",
        pros: "市区住宿和餐饮选择更多。",
        cons: "单程 40 分钟加排队；会错过最好的清晨时段。",
      },
    ],
    proTips: [
      "把公园拆成两个整天：袁家界+杨家界一天，天子山次日。",
      "百龙天梯排队可达 1–2 小时；赶第一班摆渡车。",
      "玻璃桥和天门山另算——票和位置都不同。",
    ],
  },
  "yangshuo-sop": {
    attractionName: "阳朔与漓江",
    bookingRule: "提前预订漓江游船（桂林→阳朔）；遇龙河竹筏通常通过客栈安排。",
    transportOptions: [
      {
        mode: "漓江游船（桂林→阳朔，约 4 小时）",
        estimatedCostRmb: "约 215–450 元，视船型",
        pros: "经典喀斯特风光，船上含午餐。",
        cons: "上午固定发船；游船靠泊阳朔县城，不在高铁站。",
      },
      {
        mode: "遇龙河竹筏",
        estimatedCostRmb: "每筏约 200–280 元",
        pros: "更安静、更私密，容易安排进行程。",
        cons: "看天气；大雨时停筏。",
      },
      {
        mode: "自行车/电动车乡间环线",
        estimatedCostRmb: "约 50–100 元/天",
        pros: "看村庄、稻田和月亮山的最佳方式。",
        cons: "乡道路窄；避免夜间骑行。",
      },
    ],
    proTips: [
      "西街最热闹也最商业化——住远 10 分钟换安静夜晚。",
      "阳朔高铁站离县城 40 分钟；晚到请预订接站。",
      "漂流避开雨季（5–6 月）；水会变浑，部分线路关闭。",
    ],
  },
  "forbidden-city-sop": {
    attractionName: "故宫（故宫博物院）",
    bookingRule:
      "不售当日票：门票（含珍宝馆/钟表馆）于参观 7 日前 20:00 在“故宫博物院”微信小程序或 ticket.dpm.org.cn 开售，售完即止；须携带订票时使用的实体护照入园。",
    transportOptions: [
      {
        mode: "地铁 1 号线到天安门东 + 步行",
        estimatedCostRmb: "约 4 元",
        pros: "最便宜也最可预测；穿过天安门广场本身就是体验。",
        cons: "广场安检慢；不需要的包留在酒店。",
      },
      {
        mode: "滴滴/出租车到东门",
        estimatedCostRmb: "约 30–60 元",
        pros: "时间紧时能靠近入口。",
        cons: "天安门周边常封路，往往还是要走一段。",
      },
    ],
    proTips: [
      "周一闭馆（法定节假日除外）；门票对应具体日期和入场时段。",
      "从南边午门进，北边出到景山公园看经典宫殿屋顶视角。",
      "订 08:30 第一场，在旅行团到达前看完主要大殿。",
    ],
  },
};

export interface LocalizedItineraryTemplate {
  title: string;
  honestCaveat: string;
  highlights: string[];
}

export interface LocalizedNeighborhood {
  areaName: string;
  vibe: string;
  bestFor: string[];
  terrainOrTransitNote: string;
  foreignerCheckInTip: string;
}

/** Itinerary template copy (ids from `src/data/itinerary.ts`); highlights follow route order. */
export const ITINERARY_TEMPLATE_ZH: Record<string, LocalizedItineraryTemplate> = {
  "city-break-3d": {
    title: "单城入门：上海（3 天）",
    highlights: ["外滩、法租界，地铁与机场衔接方便"],
    honestCaveat: "三天只够玩上海。不要硬加北京——国内航班和转场会吃掉一整天。",
  },
  "classic-triangle-7d": {
    title: "经典三角快线：北京 + 西安 + 上海（7 天）",
    highlights: [
      "故宫 + 慕田峪长城（护照预约）",
      "兵马俑 + 城墙",
      "外滩 + 离境枢纽",
    ],
    honestCaveat:
      "一周内两段长途高铁/航班。对熟练旅客可行，若还想夜生活就很痛苦。",
  },
  "golden-triangle-panda-10d": {
    title: "金三角 + 熊猫（10 天）",
    highlights: [
      "慕田峪长城 + 故宫 + 胡同",
      "兵马俑 + 回民街美食",
      "熊猫基地 + 川菜",
      "外滩 + 方便离境",
    ],
    honestCaveat:
      "首次来华性价比最高的形态：四站、节奏不赶，每段转场都是直达高铁或航班。",
  },
  "classic-first-timer-14d": {
    title: "经典金三角 + 熊猫/山水（14 天）",
    highlights: [
      "慕田峪长城 + 故宫（护照预约）",
      "兵马俑 + 城墙",
      "熊猫 + 川菜",
      "外滩 + 法租界 + 离境枢纽",
    ],
    honestCaveat:
      "避开春节（2 月）和 5 月 1–5 日劳动节窗口，那时高铁票几分钟售罄。",
  },
  "warm-south-family-14d": {
    title: "温暖南方：珠三角与喀斯特（亲子/冬季友好，14 天）",
    highlights: [
      "落地轻松、英语友好的缓冲",
      "粤菜 + 温和冬季",
      "漓江、遇龙河与慢节奏乡野",
      "现代交通返回香港",
    ],
    honestCaveat:
      "带着幼儿时，这比硬塞北京 + 张家界 + 哈尔滨轻松得多。冬季气温约 15–25°C。",
  },
  "deep-china-28d": {
    title: "深度中国环线（28 天）：西南 + 长江 + 北方",
    highlights: [
      "昆明、大理、沙溪、虎跳峡",
      "熊猫 + 川菜 + 周边一日游",
      "3D 城市、火锅、夜景",
      "武陵源景区，两个整天",
      "漓江游船 + 阳朔乡野",
      "兵马俑 + 城墙",
      "长城 + 故宫 + 离境",
    ],
    honestCaveat:
      "这么多区域至少需要一个月。只有三周就砍云南或张家界——别砍北京。",
  },
};

/** Neighbourhood picker copy (ids from `src/data/stay.ts`). */
export const NEIGHBORHOOD_ZH: Record<string, LocalizedNeighborhood> = {
  "cq-jiefangbei": {
    areaName: "解放碑",
    vibe: "首次来渝首选，步行可达洪崖洞与长江索道",
    bestFor: ["首次来渝", "2–3 天短住"],
    terrainOrTransitNote:
      "到处是陡峭的 3D 楼梯与电梯：拖重行李就选靠近地铁 1/2/6 号线出口的酒店。",
    foreignerCheckInTip:
      "在携程筛选支持外宾的酒店，抵达前确认可办理护照登记。",
  },
  "cq-guanyinqiao": {
    areaName: "观音桥",
    vibe: "潮流夜生活、本地美食街、年轻人多",
    bestFor: ["夜生活", "年轻旅客", "性价比"],
    terrainOrTransitNote:
      "平坦的步行广场核心，地铁 3/9 号线可快速到重庆北站和市中心。",
    foreignerCheckInTip: "这一带的连锁酒店通常能顺利接待外籍护照。",
  },
  "bj-wangfujing": {
    areaName: "王府井 / 东城",
    vibe: "步行可达故宫、天安门与经典胡同",
    bestFor: ["首次来京", "历史", "短住"],
    terrainOrTransitNote:
      "平坦好走；地铁 1/8 号线覆盖主要景点。天安门广场附近安检会拖慢脚步。",
    foreignerCheckInTip:
      "预订明确标注“涉外接待”的酒店；小型精品酒店有时无法为外籍客人登记。",
  },
  "bj-sanlitun": {
    areaName: "三里屯 / 朝阳",
    vibe: "国际餐饮、酒吧与年轻外籍社群",
    bestFor: ["夜生活", "餐饮", "回头客"],
    terrainOrTransitNote:
      "步行到不了故宫（地铁/打车约 30–40 分钟），但出门就是美食与夜生活。",
    foreignerCheckInTip: "国际品牌酒店与服务式公寓是顺利入住的最稳选择。",
  },
  "sh-jingan": {
    areaName: "静安 / 法租界一侧",
    vibe: "梧桐街道、咖啡馆、精品购物、步行可达夜生活",
    bestFor: ["情侣", "咖啡馆与酒吧", "慢旅行"],
    terrainOrTransitNote:
      "平坦且非常适合步行；地铁 2/7/10 号线可快速到外滩。林荫街道让 28 英寸箱子也能步行搞定。",
    foreignerCheckInTip: "多数中端国际连锁接待外宾；预算型房源要看清细则。",
  },
  "sh-peoples-square": {
    areaName: "人民广场 / 南京路",
    vibe: "交通最便利、博物馆集中、经典首访基地",
    bestFor: ["首次来沪", "交通便利", "预算"],
    terrainOrTransitNote:
      "换乘最强的地铁枢纽（1/2/8 号线）；南京路步行街平坦。晚上人很多。",
    foreignerCheckInTip:
      "先问酒店能否为外籍客人登记——部分老牌国营酒店可以，部分不行。",
  },
  "cd-chunxi": {
    areaName: "春熙路 / 太古里",
    vibe: "市中心活力、到处是美食、地铁方便",
    bestFor: ["首次来蓉", "吃货", "夜生活"],
    terrainOrTransitNote:
      "平坦好走；2/3 号线在春熙路交汇。清晨打车去熊猫基地很便宜。",
    foreignerCheckInTip: "太古里周边的国际连锁酒店接待护照很可靠。",
  },
  "cd-kuanzhai": {
    areaName: "宽窄巷子 / 武侯",
    vibe: "更慢、更传统的院落街巷与茶馆",
    bestFor: ["文化", "情侣", "安静夜晚"],
    terrainOrTransitNote:
      "平坦街巷；4 号线覆盖宽窄巷子，3 号线到武侯一侧。夜生活比春熙路少。",
    foreignerCheckInTip:
      "院落精品酒店很有味道，但预订前先确认外籍客人登记政策。",
  },
  "sy-yalong-bay": {
    areaName: "亚龙湾",
    vibe: "度假海滩、海水平静、适合家庭",
    bestFor: ["家庭", "度假住宿", "游泳"],
    terrainOrTransitNote:
      "度假酒店带分散：酒店之外基本需要车或滴滴。距三亚机场 30–40 分钟。",
    foreignerCheckInTip: "大型度假品牌通常能接待外宾；旺季确认接机。",
  },
  "sy-dadonghai": {
    areaName: "大东海",
    vibe: "公共海滩方便、餐厅与商店步行可达",
    bestFor: ["预算", "步行便利", "短住"],
    terrainOrTransitNote:
      "海滩与餐饮街可步行；比亚龙湾更近市区和机场，但更吵更拥挤。",
    foreignerCheckInTip: "中端酒店接待外籍客人较多；付押金前再确认。",
  },
  "xa-belltower": {
    areaName: "钟楼 / 回民街",
    vibe: "市中心、美食街与城墙都在步行范围",
    bestFor: ["首次来西安", "吃货", "短住"],
    terrainOrTransitNote:
      "平坦居中；2 号线钟楼站。兵马俑在城外约 1 小时车程——尽量早出发。",
    foreignerCheckInTip: "钟楼周边酒店熟悉外国游客；回民街夜里很吵。",
  },
};

export interface LocalizedHospitalContent {
  name: string;
  estimatedConsultFeeRmb: string;
  bringYourOwnNote: string;
}

export interface LocalizedBilingualCardContent {
  title: string;
  explain: string;
}

/** Hospital copy (ids from `src/data/emergency.ts`); `name` is the Chinese hospital name. */
export const HOSPITAL_ZH: Record<string, LocalizedHospitalContent> = {
  "beijing-pumch-ims": {
    name: "北京协和医院 国际医疗部",
    estimatedConsultFeeRmb: "300–800 元（自费）",
    bringYourOwnNote:
      "带上护照、支付卡和纸巾/免洗洗手液——公立医院洗手间通常不提供洗手液。",
  },
  "beijing-united-family": {
    name: "北京和睦家医院",
    estimatedConsultFeeRmb: "800–1,500 元（保险直付友好）",
    bringYourOwnNote:
      "私立国际医院：提前电话/微信预约，带护照和保险卡以便直付。",
  },
  "shanghai-huashan-imc": {
    name: "复旦大学附属华山医院 国际医疗中心",
    estimatedConsultFeeRmb: "300–800 元（自费）",
    bringYourOwnNote: "国际中心有英语工作人员；带护照及既往病历或药盒。",
  },
  "shanghai-united-family": {
    name: "上海和睦家医院",
    estimatedConsultFeeRmb: "800–1,500 元（保险直付友好）",
    bringYourOwnNote: "24 小时国际标准急诊；带护照和保险信息。",
  },
  "guangzhou-sysu-first": {
    name: "中山大学附属第一医院 国际医疗部",
    estimatedConsultFeeRmb: "250–600 元（自费）",
    bringYourOwnNote:
      "带护照，直接到国际医疗部前台要求英语分诊，不要排普通队。",
  },
  "shenzhen-hku-szh": {
    name: "香港大学深圳医院",
    estimatedConsultFeeRmb: "200–500 元（自费）",
    bringYourOwnNote: "港式管理的公立医院，英语支持强；带护照和既往处方。",
  },
  "chengdu-westchina-imc": {
    name: "四川大学华西医院 国际医疗中心",
    estimatedConsultFeeRmb: "250–600 元（自费）",
    bringYourOwnNote: "中国最大医院之一；直接去国际中心，避免在主楼里迷路。",
  },
  "chongqing-medical-university-first": {
    name: "重庆医科大学附属第一医院 国际医疗部",
    estimatedConsultFeeRmb: "250–600 元（自费）",
    bringYourOwnNote: "地形多坡：打车到医院门口；国际医疗部会帮你办挂号。",
  },
  "sanya-pla-intl": {
    name: "解放军总医院海南医院（国际医疗部）",
    estimatedConsultFeeRmb: "200–500 元（自费）",
    bringYourOwnNote:
      "随身带纸巾和免洗洗手液；中国公立急诊洗手间通常不提供洗手液。",
  },
};

/** Bilingual-card copy (ids from `src/data/emergency.ts`); chineseText stays canonical. */
export const BILINGUAL_CARD_ZH: Record<string, LocalizedBilingualCardContent> = {
  "card-intl-hospital": {
    title: "带我去国际医疗部",
    explain: "出示给出租车/滴滴司机或医院分诊台，直接去国际部，不用排普通急诊。",
  },
  "card-emergency-call": {
    title: "请帮我拨打 120 急救电话",
    explain: "不会中文、需要紧急帮助时，出示给酒店员工或路人。",
  },
  "card-pharmacy": {
    title: "药店：我需要肠胃药 / 退烧药",
    explain: "在药店或医院药房柜台出示，并指出需要的症状。",
  },
  "card-taxi-hotel": {
    title: "带我去这家酒店",
    explain: "与酒店中文地址一起出示；司机可直接读目的地。",
  },
  "card-taxi-hsr": {
    title: "请带我去高铁站，我赶时间",
    explain: "赶高铁时使用；车站名可通过酒店地址行用中文说明。",
  },
  "card-dietary": {
    title: "请不要辣、不要香菜",
    explain: "点餐时出示——避开川渝最常见的两个“惊喜”。",
  },
  "card-tax-refund": {
    title: "申请离境退税单",
    explain: "在参与退税的柜台出示并带上实体护照，领取退税申请单和发票。",
  },
  "card-invoice": {
    title: "请为这笔消费开发票",
    explain: "申请退税需要正式发票（发票）；到商店服务台索取。",
  },
  "card-lost-passport": {
    title: "我需要护照丢失报案证明",
    explain: "在派出所出示——使馆/领馆补办旅行证件前需要报案证明。",
  },
  "card-dropoff-entrance": {
    title: "请把我送到车站/机场进站口，不要路边放下",
    explain: "有些司机会在大站或机场提前停车；想被送到真正入口时出示。",
  },
  "card-food-allergy": {
    title: "我食物过敏——不要花生 / 海鲜 / 牛奶",
    explain: "点餐前出示并指出对应过敏原；严重过敏建议让酒店也准备一张翻译说明。",
  },
};

/** Visa entry-note copy (`passportCountry` keys from `src/data/visa.ts`). */
export const VISA_NOTES_ZH: Record<string, string> = {
  "US":
    "美国护照在 57 国 240 小时过境免签名单内，但不享受单方面免签入境。A→中国大陆→A 的往返不符合条件；其中一段行程必须前往第三国/地区（香港和澳门算作第三地）。",
  "GB":
    "英国护照享受 30 天单方面免签入境，同时也在 240 小时过境免签（TWOV）名单内。单方面免签窗口现已延至 2028-12-31 24:00（外交部 2026-12-01 通知）——出行前仍建议核对 49 国名单。",
  "CA":
    "加拿大护照享受 30 天单方面免签入境（窗口现延至 2028-12-31；MFA 2026-12-01），并在 240 小时过境免签名单内。使用 TWOV 时，后续行程必须前往第三国/地区。",
  "AU":
    "澳大利亚在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），也在 57 国过境免签名单内。停留天数从入境次日起计算。",
  "NZ":
    "新西兰在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），也在 57 国过境免签名单内。",
  "FR":
    "法国适用中国 30 天单方面免签入境（窗口现延至 2028-12-31；MFA 2026-12-01）。停留天数从入境次日起计算；逾期停留会被严肃处理。",
  "DE":
    "德国适用中国 30 天单方面免签入境（窗口现延至 2028-12-31；MFA 2026-12-01）。停留天数从入境次日起计算。",
  "IT": "意大利适用中国 30 天单方面免签入境（窗口现延至 2028-12-31；MFA 2026-12-01）。",
  "ES": "西班牙适用中国 30 天单方面免签入境（窗口现延至 2028-12-31；MFA 2026-12-01）。",
  "JP": "日本在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），也在 57 国过境免签名单内。",
  "KR": "韩国在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），也在 57 国过境免签名单内。",
  "SG":
    "新加坡与中国有互免签证协议（普通护照 30 天），并在 240 小时过境免签名单内。该互免协议独立于单方面免签名单，后者已于 2026-12-01 延至 2028-12-31。",
  "MY":
    "马来西亚有互免签证安排（普通护照 30 天），但马来西亚不在 240 小时过境免签名单内——不要按 TWOV 的假设规划长途中国中转。",
  "TH":
    "泰国有互免签证安排（普通护照 30 天），但泰国不在 240 小时过境免签名单内——经中国中转不能依赖 TWOV。",
  "BN":
    "文莱享受无截止日期的单方面免签入境（30 天），并在 240 小时过境免签名单内。",
  "SA":
    "沙特阿拉伯在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），但不在 240 小时过境免签名单内。",
  "OM":
    "阿曼在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），但不在 240 小时过境免签名单内。",
  "KW":
    "科威特在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），但不在 240 小时过境免签名单内。",
  "BH":
    "巴林在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），但不在 240 小时过境免签名单内。",
  "AE":
    "阿联酋护照在 57 国 240 小时过境免签名单内（此处未收录单方面免签入境）。后续行程必须前往第三国/地区。",
  "QA": "卡塔尔在 57 国 240 小时过境免签名单内。后续行程必须前往第三国/地区。",
  "ID": "印度尼西亚在 57 国 240 小时过境免签名单内。后续行程必须前往第三国/地区。",
  "VN":
    "越南已被列入 240 小时过境免签名单（公告自 2026 年起生效）。后续行程必须前往第三国/地区。",
  "KG":
    "吉尔吉斯斯坦已被列入 240 小时过境免签名单（公告自 2026 年起生效）。后续行程必须前往第三国/地区。",
  "PH":
    "菲律宾护照不在本表收录的 240 小时过境免签名单内。不入境、停留在候机区的 24 小时直接中转仍可能可行；预订两段式行程前请与航司及国家移民管理局（NIA）确认。",
  "IN":
    "印度护照不在本表收录的 240 小时过境免签名单内。短时间的不入境中转仍可能可行；订票前请向 NIA 核实口岸资格。",
  "BR":
    "巴西在中国 30 天单方面免签名单内（窗口现延至 2028-12-31；MFA 2026-12-01），也在 57 国 240 小时过境免签名单内。使用 TWOV 时，后续行程必须前往第三国/地区。",
};

export interface LocalizedHolidayWindow {
  name: string;
  crowdNote: string;
}

/** Holiday-window copy (ids from `src/data/itinerary.ts`); dates stay in the English record. */
export const HOLIDAY_WINDOW_ZH: Record<string, LocalizedHolidayWindow> = {
  "spring-festival-2026": {
    name: "春节（中国农历新年）",
    crowdNote:
      "官方安排为 2 月 15–23 日共 9 天（2 月 14 日、28 日调休上班）。第一次来华旅行最糟糕的窗口：热门线路的高铁票几分钟内售罄，许多家庭餐馆和小店歇业 1–2 周，景区每天都会达到客流上限。",
  },
  "labour-day-2026": {
    name: "劳动节假期",
    crowdNote:
      "官方安排 5 月 1–5 日共 5 天（5 月 9 日调休上班）。连续五天的国内出游：提前 14 天（12306 放票窗口）预订高铁和机票，旅游城市的酒店价格预计上涨 30–100%。",
  },
  "national-day-2026": {
    name: "国庆黄金周",
    crowdNote:
      "官方安排 10 月 1–7 日共 7 天（9 月 20 日、10 月 10 日调休上班）。全年最繁忙的出行周。故宫、长城、张家界的预约与高铁票都极其紧张，机场满负荷运行。",
  },
  "spring-festival-2027": {
    name: "春节（中国农历新年）",
    crowdNote:
      "官方安排为 2 月 5–13 日共 9 天（2 月 6 日春节；1 月 31 日、2 月 14 日调休上班）。和每年春节窗口一样，会出现票源紧张和店铺歇业。若你的日期与窗口重叠，把行程错开一周，或尽早订好所有安排。",
  },
  "labour-day-2027": {
    name: "劳动节假期",
    crowdNote:
      "官方安排 5 月 1–5 日共 5 天（5 月 8 日调休上班）。5 月初是国内出游高峰，尽早锁定交通与酒店。",
  },
  "national-day-2027": {
    name: "国庆黄金周",
    crowdNote:
      "官方安排 10 月 1–7 日共 7 天（9 月 26 日、10 月 9 日调休上班）。和每年一样面临黄金周压力：窗口一开放就立刻预订景点和火车票。",
  },
};

export interface LocalizedOvertravelNote {
  note: string;
  recommendation: string;
}

/** Overtourism copy (`CityId` keys from `OVERTRAVEL_NOTES` in `src/data/itinerary.ts`). */
export const OVERTRAVEL_ZH: Partial<Record<CityId, LocalizedOvertravelNote>> = {
  "yunnan": {
    note:
      "大理、丽江古城商业化程度很高；明信片上的样子确实存在，但滤镜掩盖了拥挤的人流和密集的纪念品店。",
    recommendation:
      "在丽江住一晚看建筑，然后转往沙溪、巍山或虎跳峡一带——那才是人们真正赞不绝口的版本。",
  },
  "chongqing": {
    note:
      "洪崖洞和长江索道是夜景拍照点，而不是能玩一整天的景点。人流密集，排队约 45–90 分钟。",
    recommendation:
      "从千厮门大桥一侧看洪崖洞，清早去坐索道，再给这座城市多留两晚，用来吃美食和体验 3D 街景。",
  },
  "zhangjiajie": {
    note:
      "百龙天梯和“阿凡达”取景地排队可达 1–2 小时；从张家界市区一日游的旅客会把大量时间耗在景区交通上。",
    recommendation: "在武陵源住 2 晚，把公园拆成两个整天，赶第一班摆渡车进园。",
  },
  "harbin": {
    note:
      "冰雪大世界季通常从 12 月下旬开始；气温低至 −20°C 及以下。装备决定这趟旅程是梦幻还是受罪。",
    recommendation:
      "抵达前备好保暖内衣、防寒靴和暖手宝；搭配一座更温暖的城市，别让整趟行程都在严寒里。",
  },
  "sanya": {
    note: "三亚是度假城市：海滩大多附属在酒店内，公共海滩各段品质差异很大。",
    recommendation: "游泳选亚龙湾，图方便选大东海。不要期待这里有可步行的老城区。",
  },
  "beijing": {
    note:
      "故宫和主要博物馆需提前数天用护照号预约，周一闭馆；排队在开门前就开始了。",
    recommendation: "日期一确定就立刻预约景点，随身携带实体护照，并把长城单独安排一天。",
  },
  "xian": {
    note: "兵马俑在城外约 1 小时车程；城墙和回民街是市区内轻松可去的亮点。",
    recommendation: "把兵马俑订在早上第一时段，西安其余时间留给美食和城墙骑行。",
  },
};

export interface LocalizedExitPort {
  label: string;
  note: string;
}

/** Tax-refund exit-port copy (ids from `src/data/taxRefund.ts`). */
export const EXIT_PORT_ZH: Record<string, LocalizedExitPort> = {
  "mainland_airport": {
    label: "中国大陆机场出境（如 PVG、PEK、CAN）",
    note: "海关退税柜台位于国际出发大厅安检之前。比平时提前 30–45 分钟到达。",
  },
  "shenzhen_to_hk_land_or_rail": {
    label: "深圳→香港（陆路或高铁）",
    note:
      "只有设有海关退税柜台的指定深圳口岸才能验货。过境前确认具体口岸——一旦进入香港，就无法再办理内地退税。",
  },
  "other_land": {
    label: "其他陆路口岸",
    note:
      "并非所有陆路口岸都提供退税海关验核；请提前查询该口岸，或改走机场/深圳指定口岸。",
  },
};

/** Extra guidance for the Shenzhen → Hong Kong exit path; port names stay recognisable. */
export const SHENZHEN_EXIT_NOTE_ZH =
  "深圳有多个边境口岸（罗湖、福田、皇岗、深圳湾、西九龙高铁）。只有海关设有退税柜台的口岸才能办理退税验核——离开内地前，请先在深圳海关网站核实口岸。";

/** Type-level sanity: every overlay id must exist in the English source. */
export type OverlayIds = {
  rules: ComplianceAlert["id"];
  pulse: PulseUpdate["id"];
  faq: FaqEntry["id"];
};
