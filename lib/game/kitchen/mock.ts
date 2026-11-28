import type { KitchenResponse } from "@/lib/api/types";

// Stand-in kitchen data per dish until the kitchen API exists.
export const MOCK_KITCHENS = new Map<string, Omit<KitchenResponse, "sessionId">>([
  ["mohinga", {
    status: "cooking",
    dish: { id: "mohinga", name: "Mohinga" },
    basket: [
      { id: "catfish", name: "catfish", swatch: "#D9C7AE" },
      { id: "fish-sauce", name: "fish sauce", swatch: "#7A3E25" },
      { id: "shrimp-paste", name: "shrimp paste", swatch: "#8A5A35" },
      { id: "lemongrass", name: "lemongrass", swatch: "#A3B86C" },
      { id: "banana-stem", name: "banana stem", swatch: "#B9C98A" },
      { id: "rice-vermicelli", name: "rice vermicelli", swatch: "#FFF8EC" },
      { id: "toasted-rice-flour", name: "toasted rice flour", swatch: "#E8C77A" },
      { id: "toasted-chickpea-flour", name: "toasted chickpea flour", swatch: "#E0B35A" },
      { id: "shallots", name: "shallots", swatch: "#B5543C" },
      { id: "garlic", name: "garlic", swatch: "#F7F0E1" },
      { id: "ginger", name: "ginger", swatch: "#D9B48F" },
      { id: "turmeric", name: "turmeric", swatch: "#E8A33D" },
    ],
    steps: [
      { id: "mohinga-1", position: 1, title: "Bruise and chop the lemongrass", action: "chop", tool: "board", durationSeconds: null, tip: "Bash it with the back of the knife before you chop.", ingredientIds: ["lemongrass"] },
      { id: "mohinga-2", position: 2, title: "Simmer the catfish with lemongrass", action: "simmer", tool: "pot", durationSeconds: 60, tip: "Bruise the lemongrass first, so the broth smells like home.", ingredientIds: ["catfish", "lemongrass", "turmeric"] },
      { id: "mohinga-3", position: 3, title: "Chop the aromatics", action: "chop", tool: "board", durationSeconds: null, tip: "Chop while the fish simmers. No time to waste!", ingredientIds: ["shallots", "garlic", "ginger"] },
      { id: "mohinga-4", position: 4, title: "Slice the banana stem", action: "chop", tool: "board", durationSeconds: null, tip: "Slice it thin. It should stay a little crunchy.", ingredientIds: ["banana-stem"] },
      { id: "mohinga-5", position: 5, title: "Season the broth", action: "add", tool: "pot", durationSeconds: null, tip: "Shrimp paste is strong. A little goes a long way.", ingredientIds: ["shallots", "garlic", "ginger", "shrimp-paste", "fish-sauce"] },
      { id: "mohinga-6", position: 6, title: "Thicken the broth", action: "simmer", tool: "pot", durationSeconds: 45, tip: "Stir the flour in slowly so it doesn't clump.", ingredientIds: ["toasted-rice-flour", "toasted-chickpea-flour", "banana-stem"] },
    ],
  }],
]);
