/** All copy lives here. Brand, contact, partners and reviews are placeholders to replace before going live. */
export const BRAND = { a: "EAT", b: "naked", full: "EATnaked" };

export const NAV = [
  { label: "Menu", href: "/menu" },
  { label: "Bowl Builder", href: "/bowl-builder" },
  { label: "Kitchen", href: "/#kitchen" },
  { label: "Contact", href: "/contact" },
];

export const MENU = [
  { label: "Home", href: "/#hero" },
  { label: "Menu", href: "/menu" },
  { label: "Bowl Builder", href: "/bowl-builder" },
  { label: "Goals", href: "/#goals" },
  { label: "Our Kitchen", href: "/#kitchen" },
  { label: "Contact", href: "/contact" },
];

export const MARKERS = ["Fresh", "Source", "Goals", "Trusted", "Lifestyle", "Ingredients", "Our Family", "Table"];

export const HERO_TAGS = [
  { label: "Vegetables", img: "ing-pumpkins" },
  { label: "Grains", img: "ing-quinoa" },
  { label: "Proteins", img: "ing-chicken" },
];

export const GOALS = [
  {
    title: "Gain Muscle", tag: "Enhance Performance", percent: 86, now: "2,400", ideal: "2,800",
    meals: ["Quiche & Protein Pancakes", "Grilled Mango-Lime Chicken", "Miso Glazed Salmon"],
    images: ["meal-pancakes", "meal-mango-chicken"],
  },
  {
    title: "Maintain", tag: "Healthy Habits", percent: 97, now: "2,150", ideal: "2,200",
    meals: ["Egg Skillet & Roasted Potatoes", "Chimichurri Steak Salad", "Peruvian Chicken"],
    images: ["meal-egg-skillet", "meal-steak-salad"],
  },
  {
    title: "Lose Weight", tag: "Clean Eating", percent: 78, now: "2,200", ideal: "1,900",
    meals: ["Overnight Oats", "Cranberry Walnut Spinach Salad", "Lemon & Herb Garlic Chicken"],
    images: ["meal-oats", "meal-lemon-chicken"],
  },
];

/** Order and colours match the landmarks in lib/city.ts. */
export const PARTNERS = [
  { name: "Studio Nova", text: "Powering film crews one script at a time.", color: "#ff3b30" },
  { name: "West Campus", text: "Fueling performance on and off the field.", color: "#4f8dff" },
  { name: "Club Forge", text: "Train, eat, repeat.", color: "#f5f5f5" },
  { name: "Green Market", text: "Grab and go wherever you are.", color: "#4fd15c" },
];

export const PROFILES = [
  { title: "Professional", text: "Fuel Your Hustle.", img: "pro" },
  { title: "Athlete", text: "Enhance Your Performance.", img: "athlete" },
  { title: "Family", text: "Nourish Who Matters Most.", img: "family" },
];

export const BOWLS = [
  {
    title: "Lemon Herb Garlic Chicken w/ Organic Quinoa and Grilled Asparagus", img: "bowl-chicken",
    left: [["Veggies", "ing-pumpkins"], ["Protein", "ing-chicken"], ["Grains", "ing-quinoa"]],
    right: [["Fruit", "ing-apple"], ["Herbs", "ing-herbs"], ["Sauce", "ing-sauce"]],
  },
  {
    title: "Southwest Bean & Quinoa Salad", img: "bowl-southwest",
    left: [["Asparagus", "ing-asparagus"], ["Chicken", "ing-chicken"], ["Veggies", "ing-pumpkin"]],
    right: [["Herbs", "veg-basil"], ["CousCous", "ing-couscous"], ["Olives", "ing-olives"]],
  },
];

const SAMPLE = "“Placeholder review. Replace this text with a real quote from one of your customers, with their permission.”";
export const REVIEWS = Array.from({ length: 6 }, (_, i) => ({ name: `Customer ${i + 1}`, role: "Role, Company", text: SAMPLE }));

/** Floating vegetables, in reference order: [image, width, height, top, left, blur], in rem. */
export const FLOATING: [string, number, number, number, number, number][] = [
  ["veg-basil", 15, 15, 30, 7, 5], ["veg-tomato", 14.5, 14.5, 15.5, 23.5, 0], ["veg-spinach", 22, 22, 40, 20, 0],
  ["veg-onion", 6, 6, 40, 44, 7.5], ["veg-rosemary", 11, 11, 18, 61, 5], ["veg-basil", 20, 13, 0, 78, 7.5],
  ["veg-basil", 9, 9, 10, 102, 0], ["veg-onion-slice", 7, 7, 19, 127, 7.5], ["veg-turnip", 22.5, 32, 7, 152.5, 0],
  ["veg-pea-shoot", 26, 18, 44, 146.5, 0], ["veg-radish", 6, 6, 40, 175, 7.5],
];
