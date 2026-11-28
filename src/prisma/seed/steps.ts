import type { StepSeed } from "./types";

export const DISH_STEPS: Record<string, StepSeed[]> = {
  "mohinga": [
    { title: "Bruise and chop the lemongrass", action: "chop", tool: "board", tip: "Bash it with the back of the knife before you chop.", ingredients: ["lemongrass"] },
    { title: "Simmer the catfish with lemongrass", action: "simmer", tool: "pot", durationSeconds: 50, tip: "Bruise the lemongrass first, so the broth smells like home.", ingredients: ["catfish", "lemongrass", "turmeric"] },
    { title: "Chop the aromatics", action: "chop", tool: "board", tip: "Chop while the fish simmers. No time to waste!", ingredients: ["shallots", "garlic", "ginger"] },
    { title: "Slice the banana stem", action: "chop", tool: "board", tip: "Slice it thin. It should stay a little crunchy.", ingredients: ["banana-stem"] },
    { title: "Season the broth", action: "add", tool: "pot", tip: "Shrimp paste is strong. A little goes a long way.", ingredients: ["shallots", "garlic", "ginger", "shrimp-paste", "fish-sauce"] },
    { title: "Thicken the broth", action: "simmer", tool: "pot", durationSeconds: 35, tip: "Stir the flour in slowly so it doesn't clump.", ingredients: ["toasted-rice-flour", "toasted-chickpea-flour", "banana-stem"] },
  ],
  "ohn-no-khao-swe": [
    { title: "Chop the aromatics", action: "chop", tool: "board", tip: "Slice the onion thin so it melts into the curry.", ingredients: ["onion", "garlic", "ginger", "red-chilli"] },
    { title: "Fry the curry base", action: "fry", tool: "pan", durationSeconds: 25, tip: "Fry until it smells sweet. Don't let the garlic burn!", ingredients: ["onion", "garlic", "ginger", "red-chilli", "turmeric"] },
    { title: "Cut the chicken", action: "chop", tool: "board", tip: "Cut it while the curry base fries.", ingredients: ["chicken"] },
    { title: "Simmer the chicken in coconut milk", action: "simmer", tool: "pot", durationSeconds: 45, tip: "Keep it at a gentle bubble so the coconut milk doesn't split.", ingredients: ["chicken", "coconut-milk", "fish-sauce"] },
    { title: "Whisk the chickpea flour with water", action: "mix", tool: "bowl", tip: "Whisk it smooth now, or it goes lumpy in the pot.", ingredients: ["toasted-chickpea-flour"] },
    { title: "Thicken the broth", action: "simmer", tool: "pot", durationSeconds: 30, tip: "Pour the bowl in slowly while you stir.", ingredients: ["toasted-chickpea-flour"] },
  ],
  "laphet-thoke": [
    { title: "Shred and slice the vegetables", action: "chop", tool: "board", tip: "Shred the cabbage fine, like hair.", ingredients: ["cabbage", "tomato", "green-chilli", "garlic", "lime"] },
    { title: "Mix the salad", action: "mix", tool: "bowl", tip: "Put everything in the bowl first, then mix it all together with your fingers.", ingredients: ["pickled-tea-leaves", "cabbage", "tomato", "green-chilli", "garlic", "lime", "fried-split-peas", "roasted-peanuts", "toasted-sesame", "dried-shrimp", "peanut-oil", "fish-sauce"] },
  ],
  "mont-lone-yay-paw": [
    { title: "Break the jaggery into pieces", action: "chop", tool: "board", tip: "Small pieces, so every ball gets a sweet middle.", ingredients: ["jaggery"] },
    { title: "Mix the flour with water into a paste", action: "mix", tool: "bowl", tip: "Add the water a little at a time until the dough is soft.", ingredients: ["glutinous-rice-flour"] },
    { title: "Roll the jaggery inside the paste", action: "mix", tool: "bowl", tip: "Pinch the dough shut, or the jaggery leaks out.", ingredients: ["jaggery"] },
    { title: "Boil the balls until they float", action: "boil", tool: "pot", durationSeconds: 40, tip: "They're done when they float. At Thingyan, someone always hides a chilli in one!", ingredients: ["glutinous-rice-flour", "jaggery"] },
  ],
  "shan-khao-swe": [
    { title: "Chop the aromatics", action: "chop", tool: "board", tip: "Crush the garlic and ginger well for the most flavour.", ingredients: ["shallots", "garlic", "ginger"] },
    { title: "Fry the aromatics", action: "fry", tool: "pan", durationSeconds: 25, tip: "Fry the shallots soft before the garlic goes brown.", ingredients: ["shallots", "garlic", "ginger"] },
    { title: "Dice the chicken and tomato", action: "chop", tool: "board", tip: "Dice while the pan sizzles.", ingredients: ["chicken", "tomato"] },
    { title: "Simmer the chicken in tomato", action: "simmer", tool: "pot", durationSeconds: 45, tip: "Cook until the tomato breaks down into a thick sauce.", ingredients: ["chicken", "tomato"] },
  ],
  "nan-gyi-thoke": [
    { title: "Chop the aromatics", action: "chop", tool: "board", tip: "Mandalay cooks chop these very fine.", ingredients: ["onion", "garlic", "ginger"] },
    { title: "Fry the curry paste", action: "fry", tool: "pan", durationSeconds: 25, tip: "When the oil turns red-gold, the paste is ready.", ingredients: ["peanut-oil", "onion", "garlic", "ginger", "turmeric", "dried-chilli"] },
    { title: "Cut the chicken", action: "chop", tool: "board", tip: "Cut it while the paste fries.", ingredients: ["chicken"] },
    { title: "Simmer the chicken curry", action: "simmer", tool: "pot", durationSeconds: 45, tip: "Save the red oil on top. The noodles are tossed in it when you serve.", ingredients: ["chicken", "fish-sauce"] },
  ],
  "kyay-oh": [
    { title: "Boil the pork bones for broth", action: "boil", tool: "pot", durationSeconds: 50, tip: "Skim off the foam so the broth stays clear.", ingredients: ["pork-bones"] },
    { title: "Chop the garlic and shallots", action: "chop", tool: "board", tip: "Chop while the bones boil.", ingredients: ["garlic", "shallots"] },
    { title: "Roll the meatballs", action: "mix", tool: "bowl", tip: "Wet your hands so the pork doesn't stick.", ingredients: ["minced-pork", "garlic", "black-pepper"] },
    { title: "Drop in the meatballs", action: "simmer", tool: "pot", durationSeconds: 35, tip: "Tip the bowl in, then add the shallots and soy sauce.", ingredients: ["minced-pork", "garlic", "black-pepper", "shallots", "soy-sauce"] },
    { title: "Chop the mustard greens", action: "chop", tool: "board", tip: "Chop while the meatballs cook.", ingredients: ["mustard-greens"] },
    { title: "Add the greens and egg", action: "simmer", tool: "pot", durationSeconds: 25, tip: "Crack the egg in gently and let it poach in the broth.", ingredients: ["mustard-greens", "eggs"] },
  ],
  "htamane": [
    { title: "Slice the ginger", action: "chop", tool: "board", tip: "Thin slices fry up crisp.", ingredients: ["ginger"] },
    { title: "Fry the ginger and coconut", action: "fry", tool: "pan", durationSeconds: 25, tip: "Fry until golden. Keep a little aside for the top.", ingredients: ["peanut-oil", "ginger", "shredded-coconut"] },
    { title: "Stir in the glutinous rice", action: "stir", tool: "pan", durationSeconds: 50, tip: "Keep stirring and pressing. Htamane needs strong arms!", ingredients: ["glutinous-rice"] },
    { title: "Fold in the peanuts", action: "stir", tool: "pan", durationSeconds: 20, tip: "Fold them through so every bite has a crunch.", ingredients: ["roasted-peanuts"] },
  ],
  "a-sone-thoke": [
    { title: "Cut the tofu", action: "chop", tool: "board", tip: "Cut it into small cubes.", ingredients: ["tofu"] },
    { title: "Fry the tofu", action: "fry", tool: "pan", durationSeconds: 25, tip: "Fry until crisp. It goes on top when you serve.", ingredients: ["tofu"] },
    { title: "Shred and slice the vegetables", action: "chop", tool: "board", tip: "Shred while the tofu fries.", ingredients: ["cabbage", "green-papaya", "carrot", "cucumber", "onion"] },
    { title: "Mix the dressing", action: "mix", tool: "bowl", tip: "Taste it: sour, salty and nutty all at once.", ingredients: ["tamarind", "fish-sauce", "toasted-chickpea-flour"] },
    { title: "Toss the salad", action: "mix", tool: "bowl", tip: "Mix with your hands, the Burmese way.", ingredients: ["cabbage", "green-papaya", "carrot", "cucumber", "onion"] },
  ],
};
