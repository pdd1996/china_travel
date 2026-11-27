import type { TroubleshootNode } from "../types/china-travel";
import { DATASET_LAST_VERIFIED } from "./verified";

const VERIFIED = DATASET_LAST_VERIFIED.troubleshoot;

/**
 * P0-2 decision-tree nodes (architecture §4.2).
 * Intermediate nodes carry `options`; leaf nodes carry `resolutionSteps` + `fallbackTip`.
 */
export const TROUBLESHOOT_NODES: TroubleshootNode[] = [
  /* ---------------- Alipay ---------------- */
  {
    id: "alipay-root",
    topic: "alipay",
    questionOrTitle: "What issue are you hitting in Alipay?",
    options: [
      { label: 'Captcha keeps saying "Validation failed"', nextNodeId: "alipay-captcha" },
      { label: "Foreign card (Revolut / Visa / Mastercard) fails to bind or pay", nextNodeId: "alipay-card" },
      { label: "Passport identity verification is stuck", nextNodeId: "alipay-identity" },
    ],
    lastVerified: VERIFIED,
    redditRef: "1xdxw4l / 1xdb5q2",
  },
  {
    id: "alipay-captcha",
    topic: "alipay",
    questionOrTitle: 'Fix the Alipay "Validation failed" captcha loop',
    resolutionSteps: [
      "Turn off any VPN / proxy while completing registration or the captcha — a foreign exit IP frequently triggers the anti-bot failure.",
      "Switch from hotel Wi-Fi to mobile data, and make sure the phone clock is set to automatic.",
      "Clear the Alipay app cache, or try completing verification on a second device before you fly.",
    ],
    fallbackTip:
      "If you are still blocked before departure, set up WeChat Pay as a backup and carry 500–1,000 RMB cash for day-one transport and food.",
    lastVerified: VERIFIED,
    redditRef: "1xdxw4l",
  },
  {
    id: "alipay-card",
    topic: "alipay",
    questionOrTitle: "What to do when your foreign card fails inside Alipay",
    resolutionSteps: [
      "Confirm with your bank that overseas China card transactions are not blocked (Revolut had an outage in October 2026).",
      "Bind a second Visa/Mastercard from a different issuer inside both Alipay and WeChat Pay.",
      "Keep single payments under 200 RMB where possible — the international-card surcharge is waived below that threshold on Alipay/WeChat.",
      "If a merchant rejects cards, ask whether they accept Alipay 'payment code' scan instead of the QR you scanned.",
    ],
    fallbackTip:
      "Carry a physical Visa/Mastercard and a few hundred RMB in cash; hotel front desks can also help with taxi bookings.",
    lastVerified: VERIFIED,
    redditRef: "1xdb5q2",
  },
  {
    id: "alipay-identity",
    topic: "alipay",
    questionOrTitle: "Passport verification never completes",
    resolutionSteps: [
      "Use the passport photo page in bright, even light with no glare — reflections are the most common rejection reason.",
      "Enter your name in EXACTLY the order printed on the passport, with spaces as printed.",
      "Finish verification before you leave home; some verification flows require a stable home-country network.",
    ],
    fallbackTip:
      "Hotel front desks can assist with identity checks, and a physical card + cash remains a full fallback for payments.",
    lastVerified: VERIFIED,
    redditRef: "1xdxw4l",
  },

  /* ---------------- WeChat ---------------- */
  {
    id: "wechat-root",
    topic: "wechat",
    questionOrTitle: "What is blocking your WeChat setup?",
    options: [
      { label: "Registration needs an existing user to scan my QR code", nextNodeId: "wechat-qr" },
      { label: "WeChat Pay cannot bind my foreign card", nextNodeId: "wechat-pay" },
      { label: "Real-name verification asks for a Chinese ID", nextNodeId: "wechat-realname" },
    ],
    lastVerified: VERIFIED,
    redditRef: "1xf29q2 / 1o93jrk",
  },
  {
    id: "wechat-qr",
    topic: "wechat",
    questionOrTitle: "WeChat registration blocked by the QR 'friend assist' check",
    resolutionSteps: [
      "Ask a WeChat user you already know personally (colleague, friend, host) to scan your registration QR — this is the only supported path.",
      "Do NOT buy or accept paid 'QR scanning services': it violates Tencent's rules and gets both accounts permanently banned.",
      "Register before you fly if possible — the assist flow is much easier to complete with a stable network.",
    ],
    fallbackTip:
      "You do not need WeChat for daily travel: Alipay covers payments, DiDi works inside Alipay, and hotel front desks can call taxis. Use Alipay as your primary app.",
    lastVerified: VERIFIED,
    redditRef: "1xf29q2 / 1o93jrk",
  },
  {
    id: "wechat-pay",
    topic: "wechat",
    questionOrTitle: "WeChat Pay will not bind a foreign card",
    resolutionSteps: [
      "Enable international card binding in WeChat → Me → Services → Wallet → Bank Cards; older app versions hide the option.",
      "Use a Visa/Mastercard (some UnionPay-only flows reject Revolut virtual cards).",
      "Complete real-name verification first — card binding usually fails silently until identity verification passes.",
    ],
    fallbackTip:
      "Alipay is more reliable for foreign cards. Keep WeChat for messaging and use Alipay for payments.",
    lastVerified: VERIFIED,
    redditRef: "1xdb5q2",
  },
  {
    id: "wechat-realname",
    topic: "wechat",
    questionOrTitle: "WeChat demands a Chinese ID during verification",
    resolutionSteps: [
      "Switch the verification method to 'passport' if it is offered; some flows default to the mainland-ID path.",
      "Make sure the app language and region are set to your home country before starting verification.",
      "If the passport path is missing entirely, your app build may be region-locked — update to the latest international version from your home store.",
    ],
    fallbackTip:
      "WeChat is optional for a two-week trip. Alipay + cash + hotel assistance covers the basics.",
    lastVerified: VERIFIED,
    redditRef: "1xf29q2",
  },

  /* ---------------- eSIM ---------------- */
  {
    id: "esim-root",
    topic: "esim",
    questionOrTitle: "What is going wrong with your eSIM?",
    options: [
      { label: "TikTok will not load even with a VPN", nextNodeId: "esim-tiktok" },
      { label: "Data works but I cannot top up inside China", nextNodeId: "esim-topup" },
      { label: "No data at all after landing", nextNodeId: "esim-no-data" },
    ],
    lastVerified: VERIFIED,
    redditRef: "1xg3heo / 1xdruef",
  },
  {
    id: "esim-tiktok",
    topic: "esim",
    questionOrTitle: "TikTok blocked on a roaming eSIM",
    resolutionSteps: [
      "Many China travel eSIMs route through Hong Kong/Singapore, and TikTok applies its own regional restrictions on those exit IPs even when the Great Firewall is bypassed.",
      "Test with YouTube/Instagram first: if those load, your eSIM is working and the issue is TikTok's own region logic.",
      "Try launching TikTok over a VPN exit in your home country, or accept that TikTok may be unusable for the trip.",
    ],
    fallbackTip:
      "Install a VPN before you arrive (app stores inside China do not serve most VPN apps) and keep a second eSIM from a different provider as a backup.",
    lastVerified: VERIFIED,
    redditRef: "1xg3heo",
  },
  {
    id: "esim-topup",
    topic: "esim",
    questionOrTitle: "Cannot buy another day pass from inside mainland China",
    resolutionSteps: [
      "Open the provider's website (not the app) over your roaming connection — app purchases are sometimes geo-restricted inside China.",
      "Buy all passes / top-ups BEFORE landing if your provider requires a non-mainland payment flow.",
      "Ask your provider's support chat for a manual top-up link; many will send a direct payment URL.",
    ],
    fallbackTip:
      "Hotels and cafés provide free Wi-Fi, and a local SIM bought at the airport with your passport is a solid fallback.",
    lastVerified: VERIFIED,
    redditRef: "1xdruef",
  },
  {
    id: "esim-no-data",
    topic: "esim",
    questionOrTitle: "eSIM shows signal but no data after landing",
    resolutionSteps: [
      "Enable 'Data Roaming' for the eSIM line — roaming profiles require it even though the plan is prepaid.",
      "Set the eSIM as the data line and turn off 'Allow cellular data switching' for your home SIM.",
      "Restart the phone, then check the APN settings the provider supplied.",
      "Confirm the plan's activation window has started — some plans only activate on first network attach.",
    ],
    fallbackTip:
      "Airport Wi-Fi plus a local SIM counter (passport required) is the fastest in-China fix.",
    lastVerified: VERIFIED,
    redditRef: "1xdruef",
  },

  /* ---------------- Bikes & lockers ---------------- */
  {
    id: "bikes-root",
    topic: "bikes_and_lockers",
    questionOrTitle: "Which no-Chinese-ID problem are you facing?",
    options: [
      { label: "Shared bike asks for a Chinese ID to verify", nextNodeId: "bikes-id" },
      { label: "Long-term locker / storage wants a Chinese phone number", nextNodeId: "locker-phone" },
    ],
    lastVerified: VERIFIED,
    redditRef: "1xd1u2p / 1xdpgot",
  },
  {
    id: "bikes-id",
    topic: "bikes_and_lockers",
    questionOrTitle: "Shared bikes require Chinese ID verification",
    resolutionSteps: [
      "Open the bike operator's mini-program inside Alipay and look for the passport / foreigner verification path — not every brand supports it.",
      "Try the operator that your hotel or hostel recommends; brands differ city by city.",
      "If no brand accepts your passport, use the city's public bike scheme or simply walk / take the metro — distances in central areas are short.",
    ],
    fallbackTip:
      "DiDi bikes and some Meituan bikes can be unlocked inside Alipay once Alipay identity verification is complete.",
    lastVerified: VERIFIED,
    redditRef: "1xd1u2p",
  },
  {
    id: "locker-phone",
    topic: "bikes_and_lockers",
    questionOrTitle: "Storage lockers ask for a Chinese mobile number",
    resolutionSteps: [
      "Use staffed luggage storage (train station left-luggage counters, hotel bell desk) instead of smart lockers — they accept passports.",
      "Ask your hotel to store bags before check-in / after check-out; almost all do it free for guests.",
      "Third-party storage apps that accept passports exist but are city-specific — check the app store for your arrival city.",
    ],
    fallbackTip:
      "Train stations have staffed left-luggage offices; keep the paper receipt and collect before the office closes.",
    lastVerified: VERIFIED,
    redditRef: "1xdpgot",
  },

  /* ---------------- HSR food ordering ---------------- */
  {
    id: "hsr-food",
    topic: "hsr_food",
    questionOrTitle: "Ordering food to your high-speed rail seat (armrest QR code)",
    resolutionSteps: [
      "Scan the QR code on the seat armrest at least 1.5–2 hours BEFORE the train reaches the delivery station — orders close early.",
      "Enter your name WITHOUT spaces (JohnDoe, not John Doe) or the form rejects foreign names.",
      "Pay through the mini-program; the food is handed to you at your seat at the chosen station.",
    ],
    fallbackTip:
      "Free snacks in first class generally only appear on long cross-bureau trains. Buy drinks and snacks at the station before boarding as a backup.",
    lastVerified: VERIFIED,
    redditRef: "1xexgpd",
  },
];

/** Entry node for each topic, consumed by `getTroubleshootRootNode()`. */
export const TROUBLESHOOT_ROOTS: Record<TroubleshootNode["topic"], string> = {
  alipay: "alipay-root",
  wechat: "wechat-root",
  esim: "esim-root",
  bikes_and_lockers: "bikes-root",
  hsr_food: "hsr-food",
};
