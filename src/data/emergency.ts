import type { BilingualCard, InternationalHospital } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.emergency;

/**
 * P1-1 international medical directory.
 * `public_international_dept` = international/VIP department inside a top public
 * (三甲) hospital — usually the best value for a foreign traveller.
 */
export const HOSPITALS: InternationalHospital[] = [
  {
    id: "beijing-pumch-ims",
    city: "beijing",
    nameEn: "Peking Union Medical College Hospital — International Medical Services",
    nameZh: "北京协和医院 国际医疗部",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "300–800 RMB (out of pocket)",
    bringYourOwnNote:
      "Bring your passport, a payment card and pocket tissues/hand sanitizer — public-hospital restrooms rarely stock soap.",
    lastVerified: "2026-12-17",
    officialSourceUrl: "https://ims.pumch.cn/index.html",
  },
  {
    id: "beijing-united-family",
    city: "beijing",
    nameEn: "Beijing United Family Hospital",
    nameZh: "北京和睦家医院",
    departmentType: "private_international",
    englishSupport: true,
    estimatedConsultFeeRmb: "800–1,500 RMB (insurance-friendly)",
    bringYourOwnNote:
      "Private international hospital: book ahead by phone/WeChat, bring your passport and insurance card for direct billing.",
    lastVerified: "2026-12-17",
    officialSourceUrl: "https://beijing.ufh.com.cn/",
  },
  {
    id: "shanghai-huashan-imc",
    city: "shanghai",
    nameEn: "Huashan Hospital, Fudan University — International Medical Center",
    nameZh: "复旦大学附属华山医院 国际医疗中心",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "300–800 RMB (out of pocket)",
    bringYourOwnNote:
      "English-speaking staff at the international centre; bring your passport and previous medical records or medication boxes.",
    lastVerified: "2026-12-17",
    officialSourceUrl: "https://www.huashan.org.cn/jlm/nkxt/gjylzx.htm",
  },
  {
    id: "shanghai-united-family",
    city: "shanghai",
    nameEn: "Shanghai United Family Hospital",
    nameZh: "上海和睦家医院",
    departmentType: "private_international",
    englishSupport: true,
    estimatedConsultFeeRmb: "800–1,500 RMB (insurance-friendly)",
    bringYourOwnNote:
      "24/7 international-standard emergency room; bring your passport and insurance details.",
    lastVerified: "2026-12-17",
    officialSourceUrl: "https://shanghai.ufh.com.cn/",
  },
  {
    id: "guangzhou-sysu-first",
    city: "guangzhou",
    nameEn: "The First Affiliated Hospital of Sun Yat-sen University — International Medical Department",
    nameZh: "中山大学附属第一医院 国际医疗部",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "250–600 RMB (out of pocket)",
    bringYourOwnNote:
      "Bring your passport, and ask the international department reception for English-speaking triage rather than joining the standard queue.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.gzsums.net/",
  },
  {
    id: "shenzhen-hku-szh",
    city: "shenzhen",
    nameEn: "The University of Hong Kong-Shenzhen Hospital (HKU-SZH)",
    nameZh: "香港大学深圳医院",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "200–500 RMB (out of pocket)",
    bringYourOwnNote:
      "HK-managed public hospital with strong English support; bring your passport and any previous prescriptions.",
    lastVerified: "2026-12-17",
    officialSourceUrl: "https://www.hku-szh.org/xgdxszyy/gjylzx/index.html",
  },
  {
    id: "chengdu-westchina-imc",
    city: "chengdu",
    nameEn: "West China Hospital of Sichuan University — International Medical Center",
    nameZh: "四川大学华西医院 国际医疗中心",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "250–600 RMB (out of pocket)",
    bringYourOwnNote:
      "One of the largest hospitals in China; go straight to the international centre to avoid the main-building maze.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.cd120.com/",
  },
  {
    id: "chongqing-medical-university-first",
    city: "chongqing",
    nameEn: "The First Affiliated Hospital of Chongqing Medical University — International Medical Department",
    nameZh: "重庆医科大学附属第一医院 国际医疗部",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "250–600 RMB (out of pocket)",
    bringYourOwnNote:
      "Hilly terrain: take a DiDi to the hospital entrance; the international department handles registration for you.",
    lastVerified: VERIFIED,
    officialSourceUrl: "https://www.hospital-cqmu.com/",
  },
  {
    id: "sanya-pla-intl",
    city: "sanya",
    nameEn: "PLA General Hospital Hainan Branch — International Medical Center",
    nameZh: "解放军总医院海南医院（国际医疗部）",
    departmentType: "public_international_dept",
    englishSupport: true,
    estimatedConsultFeeRmb: "200–500 RMB (out of pocket)",
    bringYourOwnNote:
      "Always carry pocket tissues and hand sanitizer; standard public ER restrooms in China rarely stock soap.",
    lastVerified: VERIFIED,
    redditRef: "1xdki5q",
    officialSourceUrl: "https://www.301hospital.com.cn/",
  },
];

/**
 * P1-1 bilingual cards (architecture §4.3).
 * English for the traveller, large Chinese text to show to locals, copyable in one tap.
 */
export const BILINGUAL_CARDS: BilingualCard[] = [
  {
    id: "card-intl-hospital",
    scenario: "hospital",
    englishTitle: "Take me to the International Medical Department",
    englishExplain:
      "Show this to a taxi/DiDi driver or hospital reception to reach the international department instead of queuing in the standard ER.",
    chineseText:
      "您好，我是外籍游客，请问医院的「国际医疗部 / 特需门诊」怎么走？我需要英文服务，谢谢。",
  },
  {
    id: "card-emergency-call",
    scenario: "hospital",
    englishTitle: "Please call an ambulance (120) for me",
    englishExplain:
      "Show this to hotel staff or a passer-by if you cannot speak Chinese and need emergency help.",
    chineseText:
      "请帮我拨打急救电话 120。我是外籍游客，不会说中文，需要英语翻译协助。谢谢！",
  },
  {
    id: "card-pharmacy",
    scenario: "hospital",
    englishTitle: "Pharmacy: I need medicine for stomach trouble / fever",
    englishExplain:
      "Show this at a pharmacy or hospital pharmacy counter; point to the symptom you need.",
    chineseText:
      "您好，我需要买药：肠胃不适 / 发烧 / 腹泻。请给我推荐常见药品，并告诉我怎么服用。谢谢。",
  },
  {
    id: "card-taxi-hotel",
    scenario: "taxi",
    englishTitle: "Take me to this hotel",
    englishExplain:
      "Show this together with the hotel's Chinese address; the driver can read the destination directly.",
    chineseText:
      "师傅您好，请送我到这家酒店（请看我手机上的中文地址）。我是外籍游客，谢谢。",
  },
  {
    id: "card-taxi-hsr",
    scenario: "taxi",
    englishTitle: "Take me to the high-speed rail station, please hurry",
    englishExplain:
      "Use when you are running late for an HSR train; mention the station name in Chinese via the hotel address line.",
    chineseText:
      "师傅，请送我到高铁站，我赶时间，麻烦快一点。谢谢！",
  },
  {
    id: "card-dietary",
    scenario: "dietary",
    englishTitle: "No spicy food / no coriander, please",
    englishExplain:
      "Show this when ordering in a restaurant — it avoids the two most common Sichuan/Chongqing surprises.",
    chineseText:
      "您好，请不要放辣，也不要放香菜。谢谢！",
  },
  {
    id: "card-tax-refund",
    scenario: "tax_refund",
    englishTitle: "Request a departure tax-refund form",
    englishExplain:
      "Show at participating Tax-Free counters with your physical passport to get the refund application form and invoice.",
    chineseText:
      "您好，我想办理离境退税，请帮我开具《离境退税申请单》和发票，这是我的护照。",
  },
  {
    id: "card-invoice",
    scenario: "tax_refund",
    englishTitle: "Please issue a fapiao (official invoice) for this purchase",
    englishExplain:
      "You need the official invoice (发票) to claim a tax refund; ask for it at the shop's service desk.",
    chineseText:
      "您好，请帮我开具这张发票（用于离境退税），需要公司名称和税号，谢谢。",
  },
  {
    id: "card-lost-passport",
    scenario: "taxi",
    englishTitle: "I need a police report for a lost passport",
    englishExplain:
      "Show this at a police station — a 报案证明 is required before your embassy/consulate can issue an emergency travel document.",
    chineseText:
      "您好，我的护照丢失了，我需要报案并开具「护照丢失报案证明」。谢谢！",
  },
  {
    id: "card-dropoff-entrance",
    scenario: "taxi",
    englishTitle: "Drop me at the station / terminal entrance, not on the road",
    englishExplain:
      "Some drivers stop early at big stations or airports. Show this when you want to be dropped at the actual entrance.",
    chineseText:
      "师傅您好，请把我送到车站（或机场）的进站口，不要在路边提前放下我，谢谢！",
  },
  {
    id: "card-food-allergy",
    scenario: "dietary",
    englishTitle: "I have a food allergy — no peanuts / shellfish / dairy",
    englishExplain:
      "Show this before ordering; point at the allergen that applies. Serious allergies deserve a translation note at the hotel too.",
    chineseText:
      "您好，我对花生 / 海鲜 / 牛奶过敏，请确认菜品里没有这些食材，严重会过敏。谢谢！",
  },
];
