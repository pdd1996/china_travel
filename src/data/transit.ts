import type { AttractionSop, TransitTransferGuide } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.transit;

/** P0-4 hub-transfer guides with buffer advice and known pitfalls. */
export const TRANSFER_GUIDES: TransitTransferGuide[] = [
  {
    id: "guangzhou-baiyun-to-north-station",
    fromHub: "Guangzhou Baiyun Airport (CAN)",
    toHub: "Guangzhou North Station (HSR)",
    recommendedBufferMinutes: 210,
    steps: [
      "Land, clear immigration and collect bags — budget 60–90 minutes at CAN on an international arrival.",
      "Take Metro Line 3 from Airport South one stop to Gaozeng (高增), transfer to Line 9 (towards Fei'eling) and ride 8 stops to Guangzhou North Station (广州北站) — about 35–45 minutes door to platform including the transfer.",
      "Allow 30 minutes for station security and finding the platform; HSR gates close 5 minutes before departure.",
    ],
    commonPitfalls: [
      "A 3.5-hour connection (flight arrival to train departure) is tight if your flight is late: immigration alone can take an hour.",
      "Guangzhou North Station is NOT Guangzhou South Station — most long-distance HSR to Wuhan/Changsha leaves from South. Line 2 at Jiahewanggang heads to Guangzhou South, not Guangzhou North.",
      "DiDi from the airport can be 40–70 minutes in traffic; the metro is often faster and far more predictable.",
    ],
    lastVerified: "2026-12-16",
    redditRef: "1xepiwp",
    officialSourceUrl: "https://www.12306.cn/",
  },
  {
    id: "hkia-skypier-shekou",
    fromHub: "Hong Kong International Airport (HKIA) SkyPier",
    toHub: "Shenzhen Shekou Cruise Center",
    recommendedBufferMinutes: 180,
    steps: [
      "SkyPier is for transfer passengers only (not for trips starting in Hong Kong): go to the ferry ticketing counter at Transfer Area E2 before immigration — do not pass through immigration or reclaim checked bags, or you cannot return to the ferry desk.",
      "Reach the E2 counter at least 60 minutes before sailing with checked bags (30 minutes is enough with carry-on only); have your same-day arrival boarding pass, passport and mainland visa (if required), a valid ferry ticket and the airline baggage-tag receipt for customs and baggage transfer.",
      "CKS operates the Shekou route; the ferry takes ~30 minutes to Shekou and immigration there is usually quick, but sailings are sparse and the last boats leave in the early evening — check the operator timetable before relying on it.",
    ],
    commonPitfalls: [
      "Passengers who go through immigration or collect checked bags cannot return to the Transfer Area E2 ferry counter — follow the transit signs, not the arrivals exit.",
      "The route is sold as an airport 'transit' product, so schedules are hard to find: check the CKS timetable linked from HKIA's ferry-transfer page, and never plan to catch the last sailing after a delayed long-haul flight.",
      "SkyPier is not an option if you start your trip in Hong Kong (transfer-only); Macao Taipa and Zhuhai Jiuzhou were marked temporarily unavailable, while Shekou is served by CKS.",
    ],
    lastVerified: "2026-12-17",
    redditRef: "1xf2d42",
    officialSourceUrl:
      "https://www.hongkongairport.com/en/transport/mainland-connection/ferry-transfer.page",
  },
  {
    id: "pudong-line2-peak",
    fromHub: "Shanghai Pudong Airport (PVG)",
    toHub: "Downtown Shanghai (Line 2)",
    recommendedBufferMinutes: 90,
    steps: [
      "Immigration + baggage at PVG typically takes 45–75 minutes on an international arrival.",
      "Metro Line 2 runs from PVG to downtown but requires a change at Guanglan Road; it is cheap and predictable outside peak hours.",
      "With heavy luggage, the airport Maglev to Longyang Road then Line 2 is faster but still involves stairs and a transfer.",
    ],
    commonPitfalls: [
      "A 16:50 arrival lands you in the 17:30–19:00 peak: line 2 carriages are packed and lifting a 28-inch case through crowds is miserable.",
      "Line 2 has no luggage racks; consider waiting until after 19:30 or taking a taxi if you have two large bags.",
      "Maglev stops running around 21:40 — do not rely on it for a late arrival.",
    ],
    lastVerified: VERIFIED,
    redditRef: "1xfrkg1",
    officialSourceUrl: "https://www.shmetro.com/",
  },
  {
    id: "guilin-station-to-yangshuo",
    fromHub: "Guilin Station / Guilin North Station",
    toHub: "Yangshuo",
    recommendedBufferMinutes: 120,
    steps: [
      "From Guilin North Station, take a DiDi (~1h, 120–180 RMB) or the direct tourist bus from the bus station.",
      "The Guilin → Yangshuo HSR station is actually ~40 minutes outside Yangshuo town — from there a shuttle bus or DiDi adds 25–40 minutes.",
      "If you book a Li River cruise, confirm whether it starts from Guilin (4h downstream to Yangshuo) or from Yangshuo.",
    ],
    commonPitfalls: [
      "Yangshuo HSR station is far from the town; do not book a tight onward connection.",
      "Cruise + HSR combos sound efficient but the cruise docks in Yangshuo town, not at the station.",
      "Buses stop running earlier than you expect; arrange accommodation pickup if arriving after dark.",
    ],
    lastVerified: VERIFIED,
    redditRef: "1xf0cpl",
    officialSourceUrl: "https://www.12306.cn/",
  },
];

/** P0-4 attraction SOPs (booking rule + transport options + pro tips). */
export const ATTRACTION_SOPS: AttractionSop[] = [
  {
    id: "mutianyu-sop",
    attractionName: "Mutianyu Great Wall",
    city: "beijing",
    bookingRule:
      "Tickets are real-name and can be booked up to 30 days ahead (one ticket per document per day): use your passport number, add the cable-car/toboggan ticket at the same time, and bring the physical passport used for the booking to scan at the gate.",
    transportOptions: [
      {
        mode: "Early-morning DiDi (5:30–6:30 AM from central Beijing)",
        estimatedCostRmb: "220–320 RMB each way",
        pros: "Arrive before the tour buses; easy to book on the spot in central Beijing; a return DiDi also works.",
        cons: "Long ~80 minute ride; drivers may offer to wait 4h for a negotiated round-trip rate.",
      },
      {
        mode: "Direct tourist bus (e.g. BusDa)",
        estimatedCostRmb: "80–120 RMB round trip",
        pros: "Budget-friendly with a fixed departure schedule.",
        cons: "Less flexible for a sunrise/early-bird arrival.",
      },
      {
        mode: "Private car + driver for the day",
        estimatedCostRmb: "800–1,050 RMB full day",
        pros: "Combines Mutianyu with Jinshanling or Gubei and removes all return-trip uncertainty.",
        cons: "The most expensive option; negotiate the total price up front.",
      },
    ],
    proTips: [
      "If a DiDi driver offers to wait and drive you back, agree on the total price up front (~800–1,050 RMB for a multi-stop day) or simply re-book a fresh DiDi for the return leg.",
      "The cable car sells out later in the day — book it together with the entrance ticket.",
      "Bring water and snacks; prices at the top are steep.",
    ],
    lastVerified: "2026-12-16",
    redditRef: "1xfpokq / 1xbadp8 / 1xfjhfp",
    officialSourceUrl: "https://www.mutianyugreatwall.com/",
  },
  {
    id: "zhangjiajie-sop",
    attractionName: "Zhangjiajie National Forest Park (Wulingyuan)",
    city: "zhangjiajie",
    bookingRule:
      "Buy the multi-day park ticket and the Bailong Elevator separately in advance; entry is passport-based for foreign visitors.",
    transportOptions: [
      {
        mode: "Stay in Wulingyuan + park shuttle buses",
        estimatedCostRmb:
          "park ticket 236 RMB (3 RMB optional insurance) + Bailong Elevator 65 RMB one way (130 RMB return)",
        pros: "Walk to the gate before tour groups; the park shuttles are included in the ticket.",
        cons: "Wulingyuan hotels are less comfortable than Zhangjiajie city.",
      },
      {
        mode: "Day trip from Zhangjiajie city",
        estimatedCostRmb: "~40–60 RMB DiDi each way",
        pros: "More hotel and food choice in the city.",
        cons: "40 minutes each way plus queues; you lose the best morning hours.",
      },
    ],
    proTips: [
      "Split the park over two full days: Yuanjiajie + Yangjiajie one day, Tianzi Mountain the next.",
      "The Bailong Elevator queue can hit 1–2 hours; start at the first shuttle bus.",
      "Check the glass bridge and Tianmen Mountain separately — they are different tickets and different locations.",
    ],
    lastVerified: "2026-12-17",
    redditRef: "1xcrjs5",
    officialSourceUrl: "http://www.hnzjj.com/",
  },
  {
    id: "yangshuo-sop",
    attractionName: "Yangshuo & the Li River",
    city: "guilin_yangshuo",
    bookingRule:
      "Book the Li River cruise (Guilin → Yangshuo) ahead of time; bamboo rafts on the Yulong River are usually arranged through your guesthouse.",
    transportOptions: [
      {
        mode: "Li River cruise (Guilin → Yangshuo, ~4h)",
        estimatedCostRmb: "~215–450 RMB depending on boat class",
        pros: "The classic karst scenery, with lunch on board.",
        cons: "Fixed morning departures; the cruise docks in Yangshuo town, not at the HSR station.",
      },
      {
        mode: "Bamboo raft on the Yulong River",
        estimatedCostRmb: "~200–280 RMB per raft",
        pros: "Quieter, more intimate and easier to fit around your day.",
        cons: "Weather dependent; rafts stop in heavy rain.",
      },
      {
        mode: "Bike / e-bike countryside loop",
        estimatedCostRmb: "~50–100 RMB per day",
        pros: "Best way to see the villages, rice paddies and Moon Hill.",
        cons: "Rural roads are narrow; avoid night riding.",
      },
    ],
    proTips: [
      "West Street is the liveliest but also the most commercial part of town — stay 10 minutes away for quiet nights.",
      "Yangshuo HSR station is 40 minutes out of town; book a pickup if you arrive late.",
      "Avoid the rainy season (May–June) for rafting; the water turns brown and some routes close.",
    ],
    lastVerified: VERIFIED,
    redditRef: "1xf0cpl / 1xcgzsq",
    officialSourceUrl: "https://www.gxzf.gov.cn/",
  },
  {
    id: "forbidden-city-sop",
    attractionName: "The Forbidden City (Palace Museum)",
    city: "beijing",
    bookingRule:
      "No same-day tickets: timed-entry tickets (plus Treasure Gallery / Clock Gallery) go on sale 7 days ahead at 20:00 via the official Palace Museum WeChat mini-program or ticket.dpm.org.cn, sell out quickly, and require the physical passport used for the booking.",
    transportOptions: [
      {
        mode: "Metro Line 1 to Tian'anmen East + walk",
        estimatedCostRmb: "~4 RMB",
        pros: "Cheapest and most predictable; the walk through Tian'anmen Square is part of the experience.",
        cons: "Security checks at the square are slow; leave bags you do not need at the hotel.",
      },
      {
        mode: "DiDi / taxi to East Gate",
        estimatedCostRmb: "~30–60 RMB",
        pros: "Drops you close to the entrance if you are short on time.",
        cons: "Road closures around Tian'anmen frequently force a long walk anyway.",
      },
    ],
    proTips: [
      "Closed on Mondays (except public holidays); the ticket is for a specific date and entry window.",
      "Enter from the south (Meridian Gate) and exit north into Jingshan Park for the classic palace-roof view.",
      "Book the first slot (08:30) to see the main halls before the tour groups arrive.",
    ],
    lastVerified: "2026-12-16",
    redditRef: "1xf1m7o",
    officialSourceUrl: "https://ticket.dpm.org.cn/",
  },
];
