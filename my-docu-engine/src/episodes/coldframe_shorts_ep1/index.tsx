import React from "react";
import { ColdframeShortV2, type ShortSpecV2 } from "./ColdframeShort";
import meta from "./data/shorts_meta.json";
import w1 from "./data/short01_words.json";
import w2 from "./data/short02_words.json";
import w3 from "./data/short03_words.json";

export const SHORT_FPS = 30;
const IMG = (name: string) => `episodes/ep01_bnpl_phantom_debt/images/${name}`;

export const SHORT_SPECS: Record<"short01" | "short02" | "short03", ShortSpecV2> = {
  // ============================ SHORT 01: WHY "PAY IN 4" BREAKS YOUR BRAIN (66.57s) ============================
  short01: {
    id: "short01",
    outName: meta.short01.outName,
    contextTag: "THE 0% INTEREST PSYCHOLOGY TRAP",
    headlineLines: ['WHY "PAY IN 4"', "BREAKS YOUR", "BRAIN"],
    highlightWord: "PAY IN 4",
    heroKind: "split100",
    heroStartSec: 0.0,
    heroEndSec: 4.15,
    audioFile: meta.short01.audioFile,
    act2VideoFile: meta.short01.act2VideoFile,
    totalSec: meta.short01.totalSec,
    act2StartSec: meta.short01.act2StartSec,
    act2EndSec: meta.short01.act2EndSec,
    act3StartSec: meta.short01.act3StartSec,
    words: w1.words,
    // 5 full-bleed real B-roll cuts inside 10.26s Act 1 (zero static grid!)
    act1Broll: [
      { startSec: 0.0, endSec: 1.85, image: IMG("hero_grocery_checkout.jpg"), zoomFrom: 1.03, zoomTo: 1.15, panXFrom: 42, panXTo: 55, brightness: 0.72, blurPx: 1.2, tint: "amber" },
      { startSec: 1.85, endSec: 4.15, image: IMG("smartphone_pay_126939720.jpg"), zoomFrom: 1.04, zoomTo: 1.16, panXFrom: 58, panXTo: 46, brightness: 0.74, blurPx: 1.4, tint: "teal" },
      { startSec: 4.15, endSec: 5.65, image: IMG("shopping_cart_19231283.jpg"), zoomFrom: 1.05, zoomTo: 1.18, panXFrom: 45, panXTo: 55, brightness: 0.72, blurPx: 2.0, tint: "crimson" },
      { startSec: 5.65, endSec: 8.15, image: IMG("hero_cash_macro.jpg"), zoomFrom: 1.04, zoomTo: 1.15, panXFrom: 52, panXTo: 44, brightness: 0.76, blurPx: 1.5, tint: "amber" },
      { startSec: 8.15, endSec: 10.35, image: IMG("hero_kitchen_bills.jpg"), zoomFrom: 1.06, zoomTo: 1.20, panXFrom: 46, panXTo: 54, brightness: 0.70, blurPx: 2.2, tint: "crimson" },
    ],
    // Moving full-bleed documentary montage across Act 2 (10.26 -> 56.31s, zero black bottom!)
    act2Broll: [
      { startSec: 10.2, endSec: 18.5, image: IMG("hero_cash_macro.jpg"), zoomFrom: 1.04, zoomTo: 1.14, panXFrom: 44, panXTo: 54, brightness: 0.66, blurPx: 4.0, tint: "amber" },
      { startSec: 18.5, endSec: 28.0, image: IMG("hero_kitchen_bills.jpg"), zoomFrom: 1.05, zoomTo: 1.15, panXFrom: 56, panXTo: 45, brightness: 0.66, blurPx: 4.2, tint: "crimson" },
      { startSec: 28.0, endSec: 36.2, image: IMG("wall_street_149397341.jpg"), zoomFrom: 1.04, zoomTo: 1.14, panXFrom: 46, panXTo: 54, brightness: 0.68, blurPx: 3.8, tint: "teal" },
      { startSec: 36.2, endSec: 44.5, image: IMG("grocery_produce_152484120.jpg"), zoomFrom: 1.03, zoomTo: 1.14, panXFrom: 54, panXTo: 44, brightness: 0.68, blurPx: 4.0, tint: "amber" },
      { startSec: 44.5, endSec: 51.8, image: IMG("hero_sneakers_retail.jpg"), zoomFrom: 1.04, zoomTo: 1.16, panXFrom: 44, panXTo: 56, brightness: 0.66, blurPx: 4.0, tint: "neutral" },
      { startSec: 51.8, endSec: 56.4, image: IMG("smartphone_pay_126939720.jpg"), zoomFrom: 1.05, zoomTo: 1.15, panXFrom: 52, panXTo: 45, brightness: 0.66, blurPx: 4.5, tint: "crimson" },
    ],
    // Moving 3-photo montage behind Act 3 CTA
    act3Broll: [
      { startSec: 56.25, endSec: 59.95, image: IMG("federal_reserve_bank_of_new__26958759.jpg"), zoomFrom: 1.04, zoomTo: 1.14, brightness: 0.68, blurPx: 3.2, tint: "crimson" },
      { startSec: 59.95, endSec: 63.3, image: IMG("hero_nyc_penthouse.jpg"), zoomFrom: 1.03, zoomTo: 1.13, brightness: 0.68, blurPx: 3.5, tint: "amber" },
      { startSec: 63.3, endSec: 67.0, image: IMG("canary_wharf_london_night_22456897.jpg"), zoomFrom: 1.04, zoomTo: 1.14, brightness: 0.70, blurPx: 3.2, tint: "teal" },
    ],
    // Full-screen kinetic word slams (suppress bottom captions!)
    slams: [
      { startSec: 4.18, endSec: 5.58, topLabel: "4 × $25 = $100", bigLines: ["FEELS 0%", "FREE?"], color: "gold", shake: true },
      { startSec: 8.20, endSec: 10.18, topLabel: "NOT AN ACCIDENT", bigLines: ["HACK YOUR", "BRAIN"], color: "crimson", shake: true },
      { startSec: 34.40, endSec: 35.85, topLabel: "BUY NOW, PAY LATER", bigLines: ["CUTS THE", "BRAKE LINE"], color: "crimson", shake: true },
      { startSec: 54.85, endSec: 56.18, topLabel: "ZERO STING", bigLines: ["BARELY", "FLINCHES."], color: "gold", shake: false },
      { startSec: 57.95, endSec: 59.85, topLabel: "JUST ONE PIECE OF A", bigLines: ["$150B", "TRAP."], color: "crimson", shake: true },
    ],
    // Tactile #F4F0E6 3D archival proof cutout cards
    cutouts: [
      { startSec: 5.75, endSec: 8.05, masthead: "BEHAVIORAL ECONOMICS", date: "PATTERN NOTE", headline: "Why a tiny split fee silences your natural spending alarm.", highlight: "silences your natural", stamp: "DESIGNED", tiltDeg: -2.2 },
    ],
    // Word-synced compact stat pop-badges under Act 2 floating proof plate
    badges: [
      { startSec: 11.4, endSec: 13.3, label: "ECONOMISTS CALL IT", value: "PAIN OF PAYING", accent: "gold" },
      { startSec: 14.0, endSec: 16.5, label: "CASH HANDOVER", value: "$100 BILL", accent: "crimson" },
      { startSec: 25.0, endSec: 27.6, label: "MONTHLY STATEMENT", value: "$3,000 SHOCK", accent: "crimson" },
      { startSec: 31.8, endSec: 33.4, label: "THAT STING IS YOUR", value: "BRAKE PEDAL", accent: "teal" },
      { startSec: 38.1, endSec: 41.8, label: "TUESDAY • KLARNA", value: "-$25 GROCERIES", accent: "gold" },
      { startSec: 42.4, endSec: 45.0, label: "THURSDAY • AFFIRM", value: "-$35 SNEAKERS", accent: "gold" },
      { startSec: 45.5, endSec: 48.1, label: "SATURDAY • AFTERPAY", value: "-$19 TAKEOUT", accent: "crimson" },
      { startSec: 48.6, endSec: 51.4, label: "MONDAY • PAYPAL", value: "-$12 GIFT", accent: "teal" },
    ],
  },

  // ============================ SHORT 02: HOW "0% INTEREST" APPS MAKE BILLIONS (57.56s) ============================
  short02: {
    id: "short02",
    outName: meta.short02.outName,
    contextTag: "THE BNPL BUSINESS MODEL EXPOSED",
    headlineLines: ['HOW "0% INTEREST"', "APPS MAKE", "BILLIONS"],
    highlightWord: "BILLIONS",
    heroKind: "late47",
    heroStartSec: 0.0,
    heroEndSec: 3.32,
    audioFile: meta.short02.audioFile,
    act2VideoFile: meta.short02.act2VideoFile,
    totalSec: meta.short02.totalSec,
    act2StartSec: meta.short02.act2StartSec,
    act2EndSec: meta.short02.act2EndSec,
    act3StartSec: meta.short02.act3StartSec,
    words: w2.words,
    act1Broll: [
      { startSec: 0.0, endSec: 1.75, image: IMG("hero_kitchen_bills.jpg"), zoomFrom: 1.03, zoomTo: 1.15, panXFrom: 42, panXTo: 55, brightness: 0.72, blurPx: 1.3, tint: "crimson" },
      { startSec: 1.75, endSec: 3.35, image: IMG("wall_street_149397341.jpg"), zoomFrom: 1.05, zoomTo: 1.16, panXFrom: 56, panXTo: 45, brightness: 0.74, blurPx: 1.4, tint: "amber" },
      { startSec: 3.35, endSec: 5.45, image: IMG("notebook_budget_51439776.jpg"), zoomFrom: 1.04, zoomTo: 1.17, panXFrom: 46, panXTo: 56, brightness: 0.72, blurPx: 1.8, tint: "crimson" },
      { startSec: 5.45, endSec: 7.75, image: IMG("hero_sneakers_retail.jpg"), zoomFrom: 1.04, zoomTo: 1.15, panXFrom: 54, panXTo: 44, brightness: 0.76, blurPx: 1.5, tint: "teal" },
      { startSec: 7.75, endSec: 9.88, image: IMG("federal_reserve_bank_of_new__26958759.jpg"), zoomFrom: 1.06, zoomTo: 1.20, panXFrom: 45, panXTo: 55, brightness: 0.72, blurPx: 2.0, tint: "amber" },
    ],
    act2Broll: [
      { startSec: 9.75, endSec: 18.8, image: IMG("wall_street_149397341.jpg"), zoomFrom: 1.04, zoomTo: 1.14, panXFrom: 45, panXTo: 55, brightness: 0.68, blurPx: 4.0, tint: "amber" },
      { startSec: 18.8, endSec: 27.5, image: IMG("federal_reserve_bank_of_new__26958759.jpg"), zoomFrom: 1.04, zoomTo: 1.15, panXFrom: 54, panXTo: 44, brightness: 0.68, blurPx: 4.2, tint: "teal" },
      { startSec: 27.5, endSec: 35.5, image: IMG("hero_sneakers_retail.jpg"), zoomFrom: 1.04, zoomTo: 1.16, panXFrom: 44, panXTo: 56, brightness: 0.68, blurPx: 3.8, tint: "crimson" },
      { startSec: 35.5, endSec: 47.4, image: IMG("shopping_cart_19231283.jpg"), zoomFrom: 1.03, zoomTo: 1.15, panXFrom: 55, panXTo: 45, brightness: 0.68, blurPx: 4.0, tint: "amber" },
    ],
    act3Broll: [
      { startSec: 47.25, endSec: 50.95, image: IMG("hero_nyc_penthouse.jpg"), zoomFrom: 1.04, zoomTo: 1.14, brightness: 0.70, blurPx: 3.2, tint: "crimson" },
      { startSec: 50.95, endSec: 54.4, image: IMG("wall_street_149397341.jpg"), zoomFrom: 1.03, zoomTo: 1.13, brightness: 0.68, blurPx: 3.5, tint: "amber" },
      { startSec: 54.4, endSec: 58.0, image: IMG("canary_wharf_london_night_93060346.jpg"), zoomFrom: 1.04, zoomTo: 1.14, brightness: 0.70, blurPx: 3.2, tint: "teal" },
    ],
    slams: [
      { startSec: 3.38, endSec: 5.25, topLabel: "LENDINGTREE 2026", bigLines: ["47%", "MISSED"], color: "crimson", shake: true },
      { startSec: 7.80, endSec: 9.74, topLabel: "ZERO INTEREST?", bigLines: ["BILLIONS", "EVERY YEAR"], color: "gold", shake: true },
      { startSec: 23.80, endSec: 26.20, topLabel: "JUST ASK SUPPORT", bigLines: ["91%", "WAIVED"], color: "gold", shake: true },
      { startSec: 43.75, endSec: 45.45, topLabel: "RETAILER PAYS UP TO", bigLines: ["6% PER", "SALE"], color: "crimson", shake: true },
      { startSec: 48.80, endSec: 50.90, topLabel: "JUST ONE PIECE OF A", bigLines: ["$150B", "TRAP."], color: "crimson", shake: true },
    ],
    cutouts: [
      { startSec: 5.52, endSec: 7.66, masthead: "REVENUE REALITY CHECK", date: "2026 REPORT", headline: "If half miss payments, 0% interest isn't the real product.", highlight: "isn't the real product", stamp: "MYTH", tiltDeg: 2.0 },
    ],
    badges: [
      { startSec: 13.8, endSec: 16.5, label: "THE COMMON MYTH", value: "LATE FEES?", accent: "crimson" },
      { startSec: 28.8, endSec: 30.8, label: "REAL MONEY ENGINE", value: "2 BIG PIPES", accent: "gold" },
      { startSec: 31.2, endSec: 33.4, label: "PIPE NUMBER 01", value: "THE STORE", accent: "teal" },
      { startSec: 36.8, endSec: 38.8, label: "CREDIT CARD FEE", value: "2% – 3%", accent: "teal" },
      { startSec: 41.2, endSec: 43.5, label: "BNPL RETAILER CUT", value: "4% – 6%", accent: "crimson" },
    ],
  },

  // ============================ SHORT 03: WHY THE UK JUST CRACKED DOWN ON BNPL (58.17s) ============================
  short03: {
    id: "short03",
    outName: meta.short03.outName,
    contextTag: "GLOBAL PHANTOM DEBT WAVE",
    headlineLines: ["WHY THE UK", "JUST CRACKED DOWN", "ON BNPL"],
    highlightWord: "CRACKED DOWN",
    heroKind: "hidden150",
    heroStartSec: 0.0,
    heroEndSec: 3.72,
    audioFile: meta.short03.audioFile,
    act2VideoFile: meta.short03.act2VideoFile,
    totalSec: meta.short03.totalSec,
    act2StartSec: meta.short03.act2StartSec,
    act2EndSec: meta.short03.act2EndSec,
    act3StartSec: meta.short03.act3StartSec,
    words: w3.words,
    act1Broll: [
      { startSec: 0.0, endSec: 1.95, image: IMG("federal_reserve_bank_of_new__26958759.jpg"), zoomFrom: 1.03, zoomTo: 1.15, panXFrom: 45, panXTo: 55, brightness: 0.72, blurPx: 1.3, tint: "teal" },
      { startSec: 1.95, endSec: 3.75, image: IMG("toronto_skyline_17765775.jpg"), zoomFrom: 1.04, zoomTo: 1.16, panXFrom: 56, panXTo: 45, brightness: 0.74, blurPx: 1.4, tint: "amber" },
      { startSec: 3.75, endSec: 6.15, image: IMG("wall_street_149397341.jpg"), zoomFrom: 1.05, zoomTo: 1.18, panXFrom: 45, panXTo: 55, brightness: 0.70, blurPx: 2.0, tint: "crimson" },
      { startSec: 6.15, endSec: 8.15, image: IMG("canary_wharf_london_night_22456897.jpg"), zoomFrom: 1.04, zoomTo: 1.15, panXFrom: 55, panXTo: 44, brightness: 0.74, blurPx: 1.5, tint: "teal" },
      { startSec: 8.15, endSec: 9.90, image: IMG("hero_london_westminster.jpg"), zoomFrom: 1.06, zoomTo: 1.20, panXFrom: 46, panXTo: 55, brightness: 0.74, blurPx: 1.8, tint: "amber" },
    ],
    act2Broll: [
      { startSec: 9.78, endSec: 20.5, image: IMG("hero_london_westminster.jpg"), zoomFrom: 1.04, zoomTo: 1.14, panXFrom: 46, panXTo: 54, brightness: 0.68, blurPx: 3.8, tint: "amber" },
      { startSec: 20.5, endSec: 31.5, image: IMG("bank_of_england_46736038.jpg"), zoomFrom: 1.04, zoomTo: 1.15, panXFrom: 55, panXTo: 45, brightness: 0.68, blurPx: 4.0, tint: "crimson" },
      { startSec: 31.5, endSec: 40.5, image: IMG("sydney_harbour_125719425.jpg"), zoomFrom: 1.04, zoomTo: 1.15, panXFrom: 45, panXTo: 55, brightness: 0.68, blurPx: 4.0, tint: "teal" },
      { startSec: 40.5, endSec: 48.0, image: IMG("canary_wharf_london_night_93060346.jpg"), zoomFrom: 1.04, zoomTo: 1.16, panXFrom: 54, panXTo: 45, brightness: 0.68, blurPx: 3.8, tint: "amber" },
    ],
    act3Broll: [
      { startSec: 47.85, endSec: 51.55, image: IMG("bank_of_england_46736038.jpg"), zoomFrom: 1.04, zoomTo: 1.14, brightness: 0.70, blurPx: 3.2, tint: "crimson" },
      { startSec: 51.55, endSec: 55.0, image: IMG("hero_london_westminster.jpg"), zoomFrom: 1.03, zoomTo: 1.13, brightness: 0.70, blurPx: 3.4, tint: "amber" },
      { startSec: 55.0, endSec: 58.6, image: IMG("toronto_skyline_17765775.jpg"), zoomFrom: 1.04, zoomTo: 1.14, brightness: 0.70, blurPx: 3.2, tint: "teal" },
    ],
    slams: [
      { startSec: 3.82, endSec: 5.95, topLabel: "OFF CREDIT REPORTS", bigLines: ["INVISIBLE", "TO BANKS"], color: "crimson", shake: true },
      { startSec: 8.20, endSec: 9.78, topLabel: "UK FCA • JULY 2026", bigLines: ["SEEN", "ENOUGH."], color: "gold", shake: true },
      { startSec: 25.35, endSec: 26.85, topLabel: "THIRD-PARTY BNPL", bigLines: ["LEGAL", "LOOPHOLE"], color: "crimson", shake: true },
      { startSec: 41.00, endSec: 42.55, topLabel: "JULY 15, 2026", bigLines: ["LOOPHOLE", "SHUT."], color: "gold", shake: true },
      { startSec: 49.50, endSec: 51.50, topLabel: "JUST ONE PIECE OF A", bigLines: ["$150B", "TRAP."], color: "crimson", shake: true },
    ],
    cutouts: [
      { startSec: 6.22, endSec: 8.10, masthead: "UK FINANCIAL CONDUCT AUTHORITY", date: "JULY 15, 2026", headline: "Britain pulls Buy Now, Pay Later under full regulation.", highlight: "full regulation", stamp: "ENFORCED", tiltDeg: -2.0 },
    ],
    badges: [
      { startSec: 10.4, endSec: 13.0, label: "EFFECTIVE DATE", value: "JULY 15, 2026", accent: "gold" },
      { startSec: 16.5, endSec: 19.6, label: "REGULATORY SHIFT", value: "OUT OF WILD WEST", accent: "teal" },
      { startSec: 27.6, endSec: 29.8, label: "BEFORE JULY 15", value: "NO FCA CHECK", accent: "crimson" },
      { startSec: 36.2, endSec: 38.8, label: "MISSING SAFETY NET", value: "REFUND SHIELD", accent: "crimson" },
      { startSec: 44.5, endSec: 47.4, label: "NEW UK MANDATE", value: "AFFORDABILITY CHECK", accent: "gold" },
    ],
  },
};

export const SHORT_DURATIONS = {
  short01: Math.ceil(meta.short01.totalSec * SHORT_FPS),
  short02: Math.ceil(meta.short02.totalSec * SHORT_FPS),
  short03: Math.ceil(meta.short03.totalSec * SHORT_FPS),
};

export const ColdframeShort01: React.FC = () => <ColdframeShortV2 spec={SHORT_SPECS.short01} />;
export const ColdframeShort02: React.FC = () => <ColdframeShortV2 spec={SHORT_SPECS.short02} />;
export const ColdframeShort03: React.FC = () => <ColdframeShortV2 spec={SHORT_SPECS.short03} />;
