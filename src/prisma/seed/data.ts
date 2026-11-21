// Seed content for the recipe book. Edit this file, then run `pnpm db:seed` (idempotent).
//
// Ingredients only (no cooking-step text yet), English names only (no Burmese script for now).
// Ingredient lists were compiled on 2026-11-18 from these sources and cross-checked:
//   Mohinga:          sbs.com.au/food (mohinga), foodrepublic.com, theburmalicious.com, whattocooktoday.com
//   Nan gyi thoke:    en.wikipedia.org/wiki/Nan_gyi_thoke, theburmalicious.com
//   Shan khao swè:    khinskitchen.com/shan-noodles, aluxurytravelblog.com, tastesfromtheroad.com
//   Kyay oh:          en.wikipedia.org/wiki/Kyay_oh
//   A sone thoke:     en.wikipedia.org/wiki/Burmese_salads, ordinaryburmeseadult.blogspot.com, limeandcilantroblog
//   Laphet thoke:     en.wikipedia.org/wiki/Burmese_salads, splendidtable.org, arborteas.com, sbs.com.au/food
//   Ohn no khao swè:  en.wikipedia.org/wiki/Ohn_no_khao_swè, globaltableadventure.com, sbs.com.au/food
//   Mont lone yay paw: en.wikipedia.org/wiki/Mont_lone_yay_baw
//   Htamane:          en.wikipedia.org/wiki/Htamanè, tourism.gov.mm (Htamane festival)
// Festival dates: see FESTIVALS below.

export type Stall = "fish" | "meat" | "produce" | "dry_goods";

export interface IngredientSeed {
  slug: string;
  name: string;
  stall: Stall;
  swatch: string; // #RRGGBB, the dot shown next to the ingredient
}

export interface DishSeed {
  slug: string;
  name: string;
  sortOrder: number;
  description: string;
  grandmaLine?: string;
  /** Slug of the dish whose medal unlocks this one. Omitted = open from the start (or festival-gated). */
  unlockAfter?: string;
  festival?: { name: string; from: Date; to: Date };
  /** Ingredients the player must buy at the market. */
  required: string[];
  /** Look-alikes shown at the market; each needs the vendor's hint (DB CHECK enforces it). */
  lookalikes?: { slug: string; hint: string }[];
  /** Toppings on the serve screen, in display order. */
  garnishes?: string[];
}

export const INGREDIENTS: IngredientSeed[] = [
  // fish stall
  { slug: "catfish", name: "catfish", stall: "fish", swatch: "#D9C7AE" },
  { slug: "prawns", name: "prawns", stall: "fish", swatch: "#E8765B" },
  { slug: "fish-sauce", name: "fish sauce", stall: "fish", swatch: "#7A3E25" },
  { slug: "shrimp-paste", name: "shrimp paste", stall: "fish", swatch: "#8A5A35" },
  { slug: "dried-shrimp", name: "dried shrimp", stall: "fish", swatch: "#E8A07A" },
  // meat stall
  { slug: "chicken", name: "chicken", stall: "meat", swatch: "#F2D3B3" },
  { slug: "minced-pork", name: "minced pork", stall: "meat", swatch: "#E3A592" },
  { slug: "pork-bones", name: "pork bones", stall: "meat", swatch: "#EFE3D0" },
  // produce stall
  { slug: "lemongrass", name: "lemongrass", stall: "produce", swatch: "#A3B86C" },
  { slug: "banana-stem", name: "banana stem", stall: "produce", swatch: "#B9C98A" },
  { slug: "galangal", name: "galangal", stall: "produce", swatch: "#E6D5BA" },
  { slug: "onion", name: "onion", stall: "produce", swatch: "#E9D7E0" },
  { slug: "tomato", name: "tomato", stall: "produce", swatch: "#C8462B" },
  { slug: "green-chilli", name: "green chilli", stall: "produce", swatch: "#6E8B3D" },
  { slug: "red-chilli", name: "red chilli", stall: "produce", swatch: "#B5332A" },
  { slug: "cabbage", name: "cabbage", stall: "produce", swatch: "#C9D9A6" },
  { slug: "lime", name: "lime", stall: "produce", swatch: "#8DB255" },
  { slug: "mustard-greens", name: "mustard greens", stall: "produce", swatch: "#5F7F3A" },
  { slug: "green-papaya", name: "green papaya", stall: "produce", swatch: "#B7CC7A" },
  { slug: "carrot", name: "carrot", stall: "produce", swatch: "#E8833A" },
  { slug: "cucumber", name: "cucumber", stall: "produce", swatch: "#9DBB6E" },
  // dry goods stall
  { slug: "rice-vermicelli", name: "rice vermicelli", stall: "dry_goods", swatch: "#FFF8EC" },
  { slug: "flat-rice-noodles", name: "flat rice noodles", stall: "dry_goods", swatch: "#FBF1DE" },
  { slug: "thick-rice-noodles", name: "thick rice noodles", stall: "dry_goods", swatch: "#F5E9D3" },
  { slug: "wheat-noodles", name: "wheat noodles", stall: "dry_goods", swatch: "#F2D99A" },
  { slug: "glass-noodles", name: "glass noodles", stall: "dry_goods", swatch: "#EEF0EA" },
  { slug: "toasted-rice-flour", name: "toasted rice flour", stall: "dry_goods", swatch: "#E8C77A" },
  { slug: "toasted-chickpea-flour", name: "toasted chickpea flour", stall: "dry_goods", swatch: "#E0B35A" },
  { slug: "glutinous-rice", name: "glutinous rice", stall: "dry_goods", swatch: "#FFFDF6" },
  { slug: "glutinous-rice-flour", name: "glutinous rice flour", stall: "dry_goods", swatch: "#FAF6EC" },
  { slug: "shallots", name: "shallots", stall: "dry_goods", swatch: "#B5543C" },
  { slug: "garlic", name: "garlic", stall: "dry_goods", swatch: "#F7F0E1" },
  { slug: "ginger", name: "ginger", stall: "dry_goods", swatch: "#D9B48F" },
  { slug: "turmeric", name: "turmeric", stall: "dry_goods", swatch: "#E8A33D" },
  { slug: "dried-chilli", name: "dried chilli", stall: "dry_goods", swatch: "#9E2B20" },
  { slug: "black-pepper", name: "black pepper", stall: "dry_goods", swatch: "#4A3A2E" },
  { slug: "coconut-milk", name: "coconut milk", stall: "dry_goods", swatch: "#FDFBF5" },
  { slug: "shredded-coconut", name: "shredded coconut", stall: "dry_goods", swatch: "#F8F3E6" },
  { slug: "jaggery", name: "jaggery", stall: "dry_goods", swatch: "#8B5A2B" },
  { slug: "pickled-tea-leaves", name: "pickled tea leaves", stall: "dry_goods", swatch: "#4F6A2A" },
  { slug: "fried-split-peas", name: "fried split peas", stall: "dry_goods", swatch: "#D9A441" },
  { slug: "roasted-peanuts", name: "roasted peanuts", stall: "dry_goods", swatch: "#C08A4E" },
  { slug: "toasted-sesame", name: "toasted sesame seeds", stall: "dry_goods", swatch: "#E6D3A8" },
  { slug: "peanut-oil", name: "peanut oil", stall: "dry_goods", swatch: "#E3B94A" },
  { slug: "soy-sauce", name: "soy sauce", stall: "dry_goods", swatch: "#3B2418" },
  { slug: "tamarind", name: "tamarind", stall: "dry_goods", swatch: "#6B3E26" },
  { slug: "tofu", name: "tofu", stall: "dry_goods", swatch: "#F4E6B8" },
  { slug: "eggs", name: "eggs", stall: "dry_goods", swatch: "#F6EEDC" },
];

/**
 * Festival windows in Myanmar time (UTC+06:30). Sources disagree by about a day, so confirm
 * against the official announcement before each year and update these dates.
 * - Thingyan 2027: 13–16 April, New Year 17 April (calendarlabs.com, officeholidays.com).
 * - Tabodwe full moon 2027: 20 February (holiday-times.com; fete-events.ru says 21 Feb),
 *   so the window is 19–21 February to cover the uncertainty.
 */
const mmt = (isoLocal: string) => new Date(`${isoLocal}+06:30`);
const FESTIVALS = {
  thingyan: { name: "Thingyan", from: mmt("2027-04-13T00:00:00"), to: mmt("2027-04-17T23:59:59") },
  tabodwe: { name: "Tabodwe", from: mmt("2027-02-19T00:00:00"), to: mmt("2027-02-21T23:59:59") },
};

// Order follows the design's dish list (page 1, then page 2); a sone thoke is new and comes last.
// Starters (open by default): mohinga and laphet thoke.
// Unlock chains: mohinga -> ohn no khao swè; laphet thoke -> Shan khao swè -> nan gyi thoke -> kyay oh -> a sone thoke.
// Festival dishes have no medal requirement, only their dates.
export const DISHES: DishSeed[] = [
  {
    slug: "mohinga",
    name: "Mohinga",
    sortOrder: 1,
    description: "Rice noodles in a lemongrass and fish broth — Yangon's favourite breakfast.",
    grandmaLine: "We eat this on the way to work, from a pot that's been on since dawn.",
    required: [
      "catfish", "fish-sauce", "shrimp-paste", "lemongrass", "banana-stem", "rice-vermicelli",
      "toasted-rice-flour", "toasted-chickpea-flour", "shallots", "garlic", "ginger", "turmeric",
    ],
    lookalikes: [
      { slug: "galangal", hint: "Galangal looks like ginger, but mohinga wants ginger. Try the dry goods stall, dear." },
      { slug: "prawns", hint: "Mohinga is made with catfish, not prawns." },
    ],
    garnishes: ["Boiled egg", "Split-pea fritters", "Lime wedge", "Coriander", "Chilli flakes"],
  },
  {
    slug: "ohn-no-khao-swe",
    name: "Ohn no khao swè",
    sortOrder: 2,
    description: "Wheat noodles in a curried chicken and coconut milk broth, thickened with chickpea flour.",
    unlockAfter: "mohinga",
    required: [
      "chicken", "coconut-milk", "wheat-noodles", "toasted-chickpea-flour", "onion", "garlic",
      "ginger", "turmeric", "red-chilli", "fish-sauce",
    ],
    garnishes: ["Boiled egg", "Crispy noodles", "Sliced onion", "Lime wedge", "Coriander", "Chilli flakes"],
  },
  {
    slug: "laphet-thoke",
    name: "Laphet thoke",
    sortOrder: 3,
    description: "Pickled tea leaf salad with crunchy beans, peanuts, garlic and sesame.",
    // Starter dish: open by default, like mohinga (user decision 2026-11-18).
    required: [
      "pickled-tea-leaves", "cabbage", "tomato", "green-chilli", "garlic", "fried-split-peas",
      "roasted-peanuts", "toasted-sesame", "dried-shrimp", "peanut-oil", "fish-sauce", "lime",
    ],
  },
  {
    slug: "mont-lone-yay-paw",
    name: "Mont lone yay paw",
    sortOrder: 4,
    description: "Glutinous rice balls with a jaggery centre, made for Thingyan.",
    festival: FESTIVALS.thingyan,
    required: ["glutinous-rice-flour", "jaggery"],
    garnishes: ["Shredded coconut"],
  },
  {
    slug: "shan-khao-swe",
    name: "Shan khao swè",
    sortOrder: 5,
    description: "Flat rice noodles with chicken simmered in tomato, from the Shan hills.",
    unlockAfter: "laphet-thoke",
    required: ["flat-rice-noodles", "chicken", "tomato", "shallots", "garlic", "ginger"],
    garnishes: ["Crushed peanuts", "Pickled mustard greens", "Garlic oil", "Chilli flakes"],
  },
  {
    slug: "nan-gyi-thoke",
    name: "Nan gyi thoke",
    sortOrder: 6,
    description: "Thick rice noodles tossed with chicken curry and toasted chickpea flour — Mandalay's favourite.",
    unlockAfter: "shan-khao-swe",
    required: [
      "thick-rice-noodles", "chicken", "onion", "ginger", "garlic", "turmeric", "dried-chilli",
      "peanut-oil", "toasted-chickpea-flour", "fish-sauce", "lime",
    ],
    garnishes: ["Boiled egg", "Fish cake", "Fried shallots", "Bean sprouts", "Crispy noodles", "Coriander"],
  },
  {
    slug: "kyay-oh",
    name: "Kyay oh",
    sortOrder: 7,
    description: "Rice noodles in pork broth with meatballs, egg and greens.",
    unlockAfter: "nan-gyi-thoke",
    required: [
      "rice-vermicelli", "minced-pork", "pork-bones", "eggs", "mustard-greens", "garlic",
      "shallots", "soy-sauce", "black-pepper",
    ],
    garnishes: ["Tomato and green chilli sauce"],
  },
  {
    slug: "htamane",
    name: "Htamane",
    sortOrder: 8,
    description: "Glutinous rice stirred with ginger, coconut, peanuts and sesame for the Tabodwe full moon.",
    grandmaLine: "At Tabodwe the whole street makes htamane together — someone always gets stuck stirring the big pan!",
    festival: FESTIVALS.tabodwe,
    required: ["glutinous-rice", "peanut-oil", "ginger", "shredded-coconut", "roasted-peanuts", "toasted-sesame"],
  },
  {
    slug: "a-sone-thoke",
    name: "A sone thoke",
    sortOrder: 9,
    description: "A mixed salad of three noodles, tofu and crunchy vegetables, dressed with tamarind.",
    unlockAfter: "kyay-oh",
    required: [
      "wheat-noodles", "glass-noodles", "rice-vermicelli", "tofu", "cabbage", "green-papaya",
      "carrot", "cucumber", "onion", "tamarind", "dried-shrimp", "fish-sauce", "toasted-chickpea-flour",
    ],
    garnishes: ["Fried garlic", "Coriander"],
  },
];
