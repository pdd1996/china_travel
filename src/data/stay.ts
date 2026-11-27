import type { NeighborhoodPick } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.stay;

/**
 * P1-3 neighbourhood picker: 2–4 areas per city instead of an endless hotel list.
 * `terrainOrTransitNote` covers the practical friction (hills, stairs, metro lines).
 */
export const NEIGHBORHOODS: NeighborhoodPick[] = [
  {
    id: "cq-jiefangbei",
    city: "chongqing",
    areaName: "Jiefangbei (解放碑)",
    vibe: "First-timer hub, walkable to Hongyadong and the Yangtze cable car",
    bestFor: ["first-timers", "short 2–3 night stays"],
    terrainOrTransitNote:
      "Steep 3D staircases and elevators everywhere: choose a hotel close to Metro Line 1/2/6 exits if you are rolling heavy luggage.",
    foreignerCheckInTip:
      "Filter for foreigner-friendly ratings on Trip.com and confirm passport registration before arrival.",
    lastVerified: VERIFIED,
    redditRef: "1xeuwkw / 1xg367f",
  },
  {
    id: "cq-guanyinqiao",
    city: "chongqing",
    areaName: "Guanyinqiao (观音桥)",
    vibe: "Trendy nightlife, local food streets, younger crowd",
    bestFor: ["nightlife", "young travellers", "better value"],
    terrainOrTransitNote:
      "Flat pedestrian plaza core with quick Line 3/9 subway access to both Chongqing North Station and downtown.",
    foreignerCheckInTip: "Chain hotels here generally handle foreign passports smoothly.",
    lastVerified: VERIFIED,
    redditRef: "1xg367f",
  },
  {
    id: "bj-wangfujing",
    city: "beijing",
    areaName: "Wangfujing / Dongcheng (王府井·东城)",
    vibe: "Walk to the Forbidden City, Tian'anmen and the classic hutongs",
    bestFor: ["first-timers", "history", "short stays"],
    terrainOrTransitNote:
      "Flat and walkable; Metro Line 1/8 covers the main sights. Tian'anmen-area security checks slow you down near the square.",
    foreignerCheckInTip:
      "Book hotels that explicitly state they accept foreign guests (涉外接待); tiny boutique hotels sometimes cannot register foreigners.",
    lastVerified: VERIFIED,
    redditRef: "1xf1m7o / 1xf38xz",
  },
  {
    id: "bj-sanlitun",
    city: "beijing",
    areaName: "Sanlitun / Chaoyang (三里屯·朝阳)",
    vibe: "International dining, bars and a younger expat crowd",
    bestFor: ["nightlife", "dining", "returning visitors"],
    terrainOrTransitNote:
      "Not walkable to the Forbidden City (~30–40 min by metro/taxi), but excellent food and nightlife on your doorstep.",
    foreignerCheckInTip:
      "International-brand hotels and serviced apartments are the safest bet for smooth check-in.",
    lastVerified: VERIFIED,
    redditRef: "1xbo7vj",
  },
  {
    id: "sh-jingan",
    city: "shanghai",
    areaName: "Jing'an / French Concession side (静安·法租界)",
    vibe: "Leafy streets, cafés, boutique shopping, walkable nightlife",
    bestFor: ["couples", "cafés & bars", "slow travel"],
    terrainOrTransitNote:
      "Flat and very walkable; Metro Line 2/7/10 get you to the Bund quickly. Tree-lined streets make a 28-inch case manageable on foot.",
    foreignerCheckInTip:
      "Most mid-range international chains accept foreigners; check the fine print on budget listings.",
    lastVerified: VERIFIED,
    redditRef: "1xc0vd0",
  },
  {
    id: "sh-peoples-square",
    city: "shanghai",
    areaName: "People's Square / Nanjing Road (人民广场·南京路)",
    vibe: "Maximum convenience, museum cluster, classic first-timer base",
    bestFor: ["first-timers", "transit convenience", "budget"],
    terrainOrTransitNote:
      "The best-connected metro hub (Lines 1/2/8); Nanjing Road is pedestrianised and flat. Expect crowds at night.",
    foreignerCheckInTip:
      "Ask whether the hotel can register foreign guests — some older state-run hotels are fine, some are not.",
    lastVerified: VERIFIED,
    redditRef: "1xc0vd0 / 1xfr2at",
  },
  {
    id: "cd-chunxi",
    city: "chengdu",
    areaName: "Chunxi Road / Taikoo Li (春熙路·太古里)",
    vibe: "City-centre energy, food everywhere, easy metro",
    bestFor: ["first-timers", "foodies", "nightlife"],
    terrainOrTransitNote:
      "Flat and walkable; Line 2/3 cross at Chunxi Road. DiDi is cheap for the panda base early in the morning.",
    foreignerCheckInTip:
      "International chain hotels around Taikoo Li handle passports reliably.",
    lastVerified: VERIFIED,
    redditRef: "1xcffr2 / 1xc3zxo",
  },
  {
    id: "cd-kuanzhai",
    city: "chengdu",
    areaName: "Kuanzhai Alley / Wuhou (宽窄巷子·武侯)",
    vibe: "Slower, more traditional courtyard streets and teahouses",
    bestFor: ["culture", "couples", "quiet nights"],
    terrainOrTransitNote:
      "Flat lanes; Line 4 covers Kuanzhai, Line 3 the Wuhou side. Slightly less nightlife than Chunxi Road.",
    foreignerCheckInTip:
      "Boutique courtyard hotels are charming but check the foreign-guest registration policy before booking.",
    lastVerified: VERIFIED,
  },
  {
    id: "sy-yalong-bay",
    city: "sanya",
    areaName: "Yalong Bay (亚龙湾)",
    vibe: "Resort beaches, calm water, family-friendly",
    bestFor: ["families", "resort stays", "swimming"],
    terrainOrTransitNote:
      "Spread-out resort strip: a car or DiDi is needed for anything outside the hotel. 30–40 minutes from Sanya airport.",
    foreignerCheckInTip:
      "Major resort brands register foreigners routinely; confirm airport pickup during peak season.",
    lastVerified: VERIFIED,
  },
  {
    id: "sy-dadonghai",
    city: "sanya",
    areaName: "Dadonghai (大东海)",
    vibe: "Convenient public beach, walkable restaurants and shops",
    bestFor: ["budget", "walkability", "short stays"],
    terrainOrTransitNote:
      "Walkable beach and dining strip; closer to the city and airport than Yalong Bay, but busier and noisier.",
    foreignerCheckInTip:
      "Mid-range hotels here are used to foreign guests; verify before paying a deposit.",
    lastVerified: VERIFIED,
    redditRef: "1xcvtt8",
  },
  {
    id: "xa-belltower",
    city: "xian",
    areaName: "Bell Tower / Muslim Quarter (钟楼·回民街)",
    vibe: "City centre, food streets and the City Wall within walking distance",
    bestFor: ["first-timers", "foodies", "short stays"],
    terrainOrTransitNote:
      "Flat and central; Line 2 at Bell Tower. The Terracotta Warriors site is ~1h outside the city — start early.",
    foreignerCheckInTip:
      "Hotels around the Bell Tower are used to foreign tourists; the Muslim Quarter itself is noisy at night.",
    lastVerified: VERIFIED,
    redditRef: "1xcizw5 / 1xbgxa4",
  },
];
