import { FESTIVALS } from "./festivals";
import type { DishSeed } from "./types";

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
