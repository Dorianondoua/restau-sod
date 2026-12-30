/** Menu, bowl options and prices. Prices and nutrition are placeholders to replace with your own. */
export const CATEGORIES = ["All", "Breakfast", "Bowls", "Salads", "Mains", "Drinks"] as const;

export type Dish = { id: string; name: string; category: string; goal: string; kcal: number; protein: number; price: number; img: string };

export const DISHES: Dish[] = [
  { id: "chicken-bowl", name: "Lemon Herb Chicken & Quinoa", category: "Bowls", goal: "Gain Muscle", kcal: 620, protein: 48, price: 14.5, img: "bowl-chicken" },
  { id: "southwest-bowl", name: "Southwest Bean & Quinoa", category: "Bowls", goal: "Maintain", kcal: 540, protein: 21, price: 12.5, img: "bowl-southwest" },
  { id: "shrimp-bowl", name: "Shrimp & Avocado Bowl", category: "Bowls", goal: "Maintain", kcal: 510, protein: 34, price: 15.5, img: "meal-shrimp" },
  { id: "tofu-poke", name: "Mango Tofu Poke", category: "Bowls", goal: "Lose Weight", kcal: 430, protein: 22, price: 13, img: "meal-tofu" },
  { id: "pancakes", name: "Berry Protein Pancakes", category: "Breakfast", goal: "Gain Muscle", kcal: 480, protein: 32, price: 9.5, img: "meal-pancakes" },
  { id: "egg-skillet", name: "Egg Skillet & Roasted Potatoes", category: "Breakfast", goal: "Maintain", kcal: 450, protein: 24, price: 10.5, img: "meal-egg-skillet" },
  { id: "oats", name: "Overnight Oats", category: "Breakfast", goal: "Lose Weight", kcal: 320, protein: 14, price: 7.5, img: "meal-oats" },
  { id: "steak-salad", name: "Chimichurri Steak Salad", category: "Salads", goal: "Gain Muscle", kcal: 520, protein: 41, price: 16, img: "meal-steak-salad" },
  { id: "spinach-salad", name: "Cranberry Walnut Spinach", category: "Salads", goal: "Lose Weight", kcal: 340, protein: 11, price: 11.5, img: "meal-spinach" },
  { id: "salmon", name: "Miso Glazed Salmon", category: "Mains", goal: "Gain Muscle", kcal: 590, protein: 42, price: 17.5, img: "meal-salmon" },
  { id: "mango-chicken", name: "Grilled Mango-Lime Chicken", category: "Mains", goal: "Gain Muscle", kcal: 560, protein: 46, price: 14, img: "meal-mango-chicken" },
  { id: "peruvian-chicken", name: "Peruvian Chicken", category: "Mains", goal: "Maintain", kcal: 530, protein: 44, price: 14, img: "meal-peruvian" },
  { id: "lemon-chicken", name: "Lemon Chicken & Corn", category: "Mains", goal: "Lose Weight", kcal: 410, protein: 39, price: 13.5, img: "meal-lemon-chicken" },
  { id: "orange-juice", name: "Cold-Pressed Orange Juice", category: "Drinks", goal: "Maintain", kcal: 160, protein: 2, price: 6, img: "meal-juice" },
];

type Option = { id: string; name: string; kcal: number; protein: number; price: number; img?: string };

export const BOWL: { key: string; title: string; hint: string; min: number; max: number; options: Option[] }[] = [
  {
    key: "base", title: "Base", hint: "Pick one", min: 1, max: 1,
    options: [
      { id: "quinoa", name: "Organic Quinoa", kcal: 180, protein: 7, price: 4, img: "ing-quinoa" },
      { id: "couscous", name: "Couscous", kcal: 170, protein: 6, price: 3.5, img: "ing-couscous" },
      { id: "greens", name: "Mixed Greens", kcal: 25, protein: 2, price: 3.5, img: "veg-spinach" },
    ],
  },
  {
    key: "protein", title: "Protein", hint: "Pick one", min: 1, max: 1,
    options: [
      { id: "chicken", name: "Grilled Chicken", kcal: 190, protein: 35, price: 5 },
      { id: "salmon", name: "Miso Salmon", kcal: 240, protein: 30, price: 7 },
      { id: "tofu", name: "Crispy Tofu", kcal: 150, protein: 15, price: 4 },
      { id: "beans", name: "Black Beans", kcal: 130, protein: 9, price: 3 },
    ],
  },
  {
    key: "veg", title: "Vegetables", hint: "Up to four", min: 1, max: 4,
    options: [
      { id: "tomato", name: "Tomato", kcal: 15, protein: 1, price: 0.8, img: "slice-tomato" },
      { id: "cucumber", name: "Cucumber", kcal: 10, protein: 0, price: 0.8, img: "slice-cucumber" },
      { id: "radish", name: "Radish", kcal: 8, protein: 0, price: 0.8, img: "slice-radish" },
      { id: "pepper", name: "Red Pepper", kcal: 18, protein: 1, price: 0.8, img: "slice-pepper" },
      { id: "onion", name: "Red Onion", kcal: 14, protein: 0, price: 0.6, img: "slice-onion" },
      { id: "basil", name: "Fresh Basil", kcal: 3, protein: 0, price: 0.6, img: "slice-basil" },
    ],
  },
  {
    key: "sauce", title: "Sauce", hint: "Pick one", min: 1, max: 1,
    options: [
      { id: "chimichurri", name: "Chimichurri", kcal: 90, protein: 0, price: 0.5 },
      { id: "tahini", name: "Lemon Tahini", kcal: 110, protein: 3, price: 0.5 },
      { id: "salsa", name: "Red Salsa", kcal: 25, protein: 1, price: 0.5 },
    ],
  },
];

export type Item = { name: string; detail: string; kcal: number; protein: number; price: number; img: string };

/** Picks per step, in the order of BOWL, become an id such as "bowl:quinoa,chicken,basil+tomato,salsa". */
export const bowlId = (picks: string[][]) => `bowl:${picks.map((p) => [...p].sort().join("+")).join(",")}`;

export function bowlTotals(picks: string[][]) {
  const chosen = BOWL.flatMap((step, i) => step.options.filter((o) => picks[i]?.includes(o.id)));
  const sum = (key: "kcal" | "protein" | "price") => chosen.reduce((n, o) => n + o[key], 0);
  return { chosen, kcal: sum("kcal"), protein: sum("protein"), price: Math.round(sum("price") * 100) / 100 };
}

/** Resolves a cart id. Returns null when it is unknown or not a valid bowl, so it is safe on untrusted input. */
export function findItem(id: string): Item | null {
  const dish = DISHES.find((d) => d.id === id);
  if (dish) return { ...dish, detail: dish.category };
  if (!id.startsWith("bowl:")) return null;
  const picks = id.slice(5).split(",").map((p) => p.split("+"));
  const valid =
    picks.length === BOWL.length &&
    BOWL.every((step, i) => {
      const unique = new Set(picks[i]);
      return unique.size === picks[i].length && unique.size >= step.min && unique.size <= step.max && picks[i].every((p) => step.options.some((o) => o.id === p));
    });
  if (!valid) return null;
  const { chosen, kcal, protein, price } = bowlTotals(picks);
  return { name: "Your Custom Bowl", detail: chosen.map((o) => o.name).join(", "), kcal, protein, price, img: "bowl-southwest" };
}

export const MAX_QUANTITY = 20;
export const money = (n: number) => `$${n.toFixed(2)}`;
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const SLOTS = ["8 to 10 am", "11 am to 1 pm", "5 to 7 pm"];
