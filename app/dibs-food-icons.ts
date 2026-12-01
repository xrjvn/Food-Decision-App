import type { Craving } from "./meals";

export const foodIconColors = {
  burger: "#FFDBA8",
  pizza: "#FFE6AA",
  noodle: "#FED6C8",
  rice: "#D6EDE1",
  wrap: "#F5E0B8",
  sushi: "#DACFF2",
  chicken: "#FFD2A3",
  sandwich: "#CFEBDD",
  shawarma: "#F5D6AB",
  curry: "#FFD4C1",
  breakfast: "#FCE9B9",
  snack: "#FFE39A",
  drink: "#DFD3F6",
  coffee: "#EEDCCE",
  cookie: "#F1D0B4",
  dessert: "#F8D4E5",
  dumpling: "#FCE0CD",
  soup: "#CCE8E9",
  plate: "#DCE6F1",
} as const;

export type FoodIcon = keyof typeof foodIconColors;
type Rule = readonly [FoodIcon, RegExp];

const sweetNames: readonly Rule[] = [
  ["dessert", /ice cream|frosty|sundae|mcflurry|bingsu|vanilla bean|fried pie|apple pie|funnel cake|cinnamon roll|old skool roll|dessert/i],
  ["cookie", /cookie|cinnadoodle|brownie/i],
  ["coffee", /coffee|donut|doughnut|timbits|espresso|cappuccino|latte/i],
  ["drink", /tea|boba|shake|smoothie|taro drink|lemonade|juice/i],
];

// Ordered by the dish that should lead the illustration. A burger with fries
// stays a burger, and a pizza sub stays a sandwich.
const savoryNames: readonly Rule[] = [
  ["burger", /burger|whopper|baconator|quarter pounder|big mac|mcdouble|junior chicken/i],
  ["breakfast", /breakfast|eggs, toast|eggs, breakfast|pancakes?|french toast|\bom[e]?lette/i],
  ["sandwich", /sandwich|\bsub\b|\bbao\b|banh mi|slider|vada pav/i],
  ["pizza", /pizza|panzerotto|bread sticks/i],
  ["sushi", /sushi|maki|sashimi|dynamite roll|salmon.*roll|avocado roll|philadelphia roll|spicy tuna/i],
  ["noodle", /noodles?|laghman|lamian|chow mein|ramen|udon/i],
  ["dumpling", /dumplings?|tugre|gyoza|mandu|momos?/i],
  ["soup", /soup|broth|stew/i],
  ["shawarma", /shawarma wrap|shawarma(?!.*(?:on rice|over rice))|kabobs?|kebabs?|koobideh|doner box/i],
  ["wrap", /wrap|burrito|doner|quesadilla|tacos?/i],
  ["rice", /omurice|shawarma on rice|shawarma.*over rice|bibimbap|biryani|rice bowl|power bowl|poke|\bbulgogi\b/i],
  ["curry", /curry|butter chicken|chana bhatura|channa|rajma chawal/i],
  ["chicken", /nuggets?|katsu|tenders|fried chicken|fried wings|chicken bites|chicken wings|\bwings\b|signature chicken|popcorn chicken|drumstick/i],
  ["rice", /\brice\b|\bbowl\b/i],
  ["snack", /fries|chips|onion rings|snack|waffle sticks/i],
];

const cuisineRules: readonly Rule[] = [
  ["burger", /burger/i], ["pizza", /pizza/i], ["sushi", /sushi/i], ["noodle", /noodle/i],
  ["shawarma", /shawarma|kebabs?|kabobs?|doner/i], ["chicken", /fried chicken/i],
  ["sandwich", /sandwich|banh mi|\bbao\b/i], ["wrap", /burritos?|mexican|tex-mex/i],
  ["rice", /rice dishes|poke bowls/i], ["breakfast", /breakfast/i],
  ["curry", /\bindian\b|bangladeshi/i], ["coffee", /coffee|donuts?/i],
  ["drink", /bubble tea|drinks/i], ["cookie", /cookies/i], ["dessert", /ice cream|dessert/i],
];

function match(rules: readonly Rule[], value: string) {
  return rules.find(([, pattern]) => pattern.test(value))?.[0];
}

export function foodIconFor(meal: string, craving: Craving = "Meal", cuisine = ""): FoodIcon {
  // The dessert craving is a guardrail. No main-course icon can cross it.
  if (craving === "Dessert/Drink") return match(sweetNames, meal) ?? "dessert";

  const namedSweet = match(sweetNames.slice(0, 3), meal);
  if (namedSweet) return namedSweet;
  const namedSavory = match(savoryNames, meal);
  if (namedSavory) return namedSavory;
  if (craving === "Snack") return "snack";

  return match(cuisineRules, cuisine) ?? "plate";
}
