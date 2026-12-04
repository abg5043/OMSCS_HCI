import { legacyWindows, completeRange } from "./dates.mjs";

export const neighborhoods = [
  { id: "ballard", label: "Ballard", x: 36.8, y: 14.3 },
  { id: "fremont", label: "Fremont", x: 55.5, y: 27.1 },
  { id: "queen-anne", label: "Queen Anne", x: 50.3, y: 40 },
  { id: "capitol-hill", label: "Capitol Hill", x: 74, y: 47.1 },
  { id: "belltown", label: "Belltown", x: 56, y: 56 },
  { id: "west-seattle", label: "West Seattle", x: 36.8, y: 90 },
];

export const amenities = [
  { id: "wifi", phrase: "Wi-Fi", label: "Wi-Fi", icon: "wifi" },
  { id: "parking", phrase: "free parking", label: "Free parking", icon: "car" },
  { id: "kitchen", phrase: "a full kitchen", label: "Full kitchen", icon: "kitchen" },
  { id: "laundry", phrase: "a washer and dryer", label: "Washer and dryer", icon: "laundry" },
  { id: "workspace", phrase: "a dedicated workspace", label: "Dedicated workspace", icon: "desk" },
  { id: "outdoor", phrase: "outdoor space", label: "Outdoor space", icon: "sun" },
  { id: "ac", phrase: "air conditioning", label: "Air conditioning", icon: "snow" },
  { id: "tv", phrase: "a TV", label: "TV", icon: "tv" },
  { id: "pets", phrase: "a pet-friendly stay", label: "Pets allowed", icon: "paw" },
  { id: "coffee", phrase: "a coffee maker", label: "Coffee maker", icon: "coffee" },
];

export const sleepingOptions = [
  { id: "room", phrase: "a private bedroom", label: "My own bedroom", icon: "door" },
  { id: "bed", phrase: "a separate bed", label: "My own bed", icon: "bed" },
  { id: "share", phrase: "to share a bed", label: "I can share a bed", icon: "doubleBed" },
];

const sleepingIds = new Set(sleepingOptions.map(({ id }) => id));

export function keepLatestSleepingMustHave(mustHave) {
  const latest = mustHave.findLastIndex(id => sleepingIds.has(id));
  return mustHave.filter((id, index) => !sleepingIds.has(id) || index === latest);
}

export const groupSize = 4;
export const starterResponses = [
  { name: "Maya", initials: "M", color: "peach", budget: 245, sleep: ["bed"], mustHave: ["bed", "wifi"], amenities: ["wifi"], areas: ["capitol-hill", "fremont"], dates: [{ start: "2027-03-01", end: "2027-03-24" }] },
  { name: "Liam", initials: "L", color: "green", budget: 225, sleep: [], mustHave: ["parking"], amenities: ["parking"], areas: ["ballard", "queen-anne"], dates: [{ start: "2027-03-16", end: "2027-04-30" }] },
  { name: "Priya", initials: "P", color: "lavender", budget: 270, sleep: ["room"], mustHave: ["room", "kitchen"], amenities: ["kitchen"], areas: ["capitol-hill", "belltown"], dates: [{ start: "2027-02-26", end: "2027-04-25" }] },
];

export const emptyResponse = {
  name: "You", initials: "Y", color: "blue",
  budget: null, sleep: [], mustHave: [], amenities: [], areas: [], maxNights: null, dates: [],
};

export const initialSaved = ["capitol-hill", "ballard", "queen-anne"];

// Each room contains one or more beds, with their capacities.
export const listings = [
  { id: "capitol-hill", name: "Capitol Hill Retreat", rating: "4.97", comments: [["Maya", "Love the patio for breakfast together."], ["Liam", "I’d need to find parking nearby."]], area: "capitol-hill", type: "Entire home", rooms: [[2], [2], [1, 1]], baths: 2, rate: { mar12: 872, mar19: 912 }, amenities: ["wifi", "kitchen", "laundry", "outdoor", "ac", "tv", "coffee"], up: 2, down: 0, photo: "A bright living area with natural wood and cream furnishings", note: "A light-filled home with a roomy kitchen and a patio for slow mornings." },
  { id: "ballard", name: "Ballard Garden House", rating: "4.94", comments: [["Liam", "The free parking works for me."]], area: "ballard", type: "Entire home", rooms: [[2], [1], [1]], baths: 2, rate: { mar12: 796, mar19: 828, mar26: 796 }, amenities: ["wifi", "parking", "kitchen", "laundry", "outdoor", "tv", "pets", "coffee"], up: 1, down: 0, photo: "A welcoming living room with a large sofa and natural textures", note: "A quiet spot for the group, with free parking and a garden out back." },
  { id: "queen-anne", name: "Queen Anne View Loft", rating: "4.91", comments: [["Priya", "The kitchen looks great for a group dinner."]], area: "queen-anne", type: "Entire loft", rooms: [[2], [2, 1]], baths: 2, rate: { mar12: 1040, mar19: 1080 }, amenities: ["wifi", "kitchen", "workspace", "ac", "tv"], up: 1, down: 1, photo: "An elevated living room with a large sofa and expansive windows", note: "An airy loft with room to gather and a dedicated workspace." },
  { id: "fremont", name: "Fremont Courtyard Home", rating: "4.98", comments: [], area: "fremont", type: "Entire home", rooms: [[2], [2], [1], [1]], baths: 2, rate: { mar12: 848, mar18Three: 1320 }, amenities: ["wifi", "parking", "kitchen", "laundry", "workspace", "outdoor", "ac", "pets", "coffee"], up: 0, down: 0, photo: "A bright contemporary home with neutral furnishings", note: "Four separate bedrooms give everyone space, and the courtyard gives the group a place to catch up." },
  { id: "west-seattle", name: "West Seattle Bungalow", rating: "4.89", comments: [], area: "west-seattle", type: "Entire home", rooms: [[2], [2]], baths: 1, rate: { mar12: 728, mar25Three: 1128 }, amenities: ["wifi", "parking", "kitchen", "outdoor", "tv", "pets"], up: 0, down: 0, photo: "A cozy living area with soft seating and houseplants", note: "A laid-back bungalow with a lower nightly cost and free parking." },
  { id: "belltown", name: "Belltown Corner Loft", rating: "4.95", comments: [], area: "belltown", type: "Entire loft", rooms: [[2], [2], [1]], baths: 2, rate: { mar19: 940, mar25Four: 1848 }, amenities: ["wifi", "kitchen", "laundry", "workspace", "ac", "tv", "coffee"], up: 0, down: 0, photo: "A modern rental with polished surfaces and warm wood", note: "A central loft with room to cook, work, or head out together." },
  {
    id: "capitol-hill-rowhouse", name: "Capitol Hill Row House", area: "capitol-hill", type: "Entire home", rating: "4.96",
    rooms: [[2], [2], [1], [1]], baths: 2, rate: { mar12: 892, mar19: 896 },
    amenities: ["wifi", "parking", "kitchen", "workspace", "ac", "tv", "coffee"], comments: [], up: 0, down: 0,
    photo: "A bright living room with a wide sofa and arched windows", note: "Four separate bedrooms and a dedicated workspace, a short walk from the neighborhood’s cafes.",
  },
  {
    id: "ballard-bungalow", name: "Ballard Porch Bungalow", area: "ballard", type: "Entire home", rating: "4.92",
    rooms: [[2], [1], [1]], baths: 1, rate: { mar19: 728, mar26: 764 },
    amenities: ["wifi", "parking", "kitchen", "outdoor", "pets", "coffee"], comments: [], up: 0, down: 0,
    photo: "A cozy living room with soft seating", note: "A pet-friendly bungalow with a porch and a small yard.",
  },
  {
    id: "queen-anne-carriage", name: "Queen Anne Carriage House", area: "queen-anne", type: "Entire home", rating: "4.97",
    rooms: [[2], [1], [1, 1]], baths: 2, rate: { mar12: 768, mar19: 832 },
    amenities: ["wifi", "parking", "kitchen", "laundry", "workspace", "ac", "tv"], comments: [], up: 0, down: 0,
    photo: "A bright sitting room with modern furnishings", note: "Three bedrooms, in-unit laundry, and a workspace for anyone who needs to log on.",
  },
  {
    id: "fremont-garden-flat", name: "Fremont Garden Flat", area: "fremont", type: "Entire apartment", rating: "4.91",
    rooms: [[2], [1], [1]], baths: 1, rate: { mar26: 804 },
    amenities: ["wifi", "parking", "kitchen", "laundry", "pets", "coffee"], comments: [], up: 0, down: 0,
    photo: "A comfortable furnished apartment with greenery", note: "A pet-friendly garden-level flat with a full kitchen and laundry.",
  },
  {
    id: "belltown-townhome", name: "Belltown Brick Townhome", area: "belltown", type: "Entire home", rating: "4.95",
    rooms: [[2], [1], [1], [1]], baths: 2, rate: { mar19: 876, mar25Four: 896 },
    amenities: ["wifi", "parking", "kitchen", "laundry", "ac", "tv", "coffee"], comments: [], up: 0, down: 0,
    photo: "A living area with warm finishes", note: "A central stay with four bedrooms and a four-night option at the end of March.",
  },
  {
    id: "west-seattle-sound-house", name: "West Seattle Sound House", area: "west-seattle", type: "Entire home", rating: "4.93",
    rooms: [[2], [1], [1], [1]], baths: 2, rate: { mar12: 704, mar25Three: 792 },
    amenities: ["wifi", "parking", "kitchen", "workspace", "outdoor", "pets", "tv"], comments: [], up: 0, down: 0,
    photo: "A sunlit living room with room for the group", note: "Four bedrooms and an outdoor area, with free parking for trips across town.",
  },
  {
    id: "capitol-hill-terrace", name: "Capitol Hill Terrace House", area: "capitol-hill", type: "Entire home", rating: "4.90",
    rooms: [[1], [1], [1], [1]], baths: 2, rate: { mar18Three: 864 },
    amenities: ["wifi", "parking", "kitchen", "outdoor", "pets", "coffee"], comments: [], up: 0, down: 0,
    photo: "A light-filled lounge with plants and simple furnishings", note: "Four single bedrooms and a terrace for a mid-March stay.",
  },
  {
    id: "belltown-warehouse", name: "Belltown Warehouse Loft", area: "belltown", type: "Entire loft", rating: "4.98",
    rooms: [[2], [2], [2]], baths: 2, rate: { mar26: 884 },
    amenities: ["wifi", "parking", "kitchen", "workspace", "ac", "tv"], comments: [], up: 0, down: 0,
    photo: "A modern bedroom with floor-to-ceiling windows", note: "An open living area and three bedrooms, close to the waterfront.",
  },
];

// Earlier responses stored one sleeping arrangement and treated every amenity as essential.
export function upgradeResponse(response) {
  const dates = (response.dates ?? []).map(value => typeof value === "string" ? legacyWindows[value] : value).filter(completeRange);
  const { nights, ...current } = response;
  const maxNights = current.maxNights ?? (nights?.length ? Math.max(...nights) : null);
  if (Array.isArray(response.sleep)) {
    return { ...current, dates, maxNights, mustHave: keepLatestSleepingMustHave(response.mustHave ?? []) };
  }
  const { sleep, sleepRequired, ...fields } = current;
  const arrangements = sleep ? [sleep] : [];
  return { ...fields, dates, maxNights, sleep: arrangements, mustHave: [...fields.amenities, ...(sleepRequired ? arrangements : [])] };
}
