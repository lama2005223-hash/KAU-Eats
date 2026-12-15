// Central enumerations used across the app, rules, and import scripts.
// Keep these in sync with firestore.rules and scripts/importUtils.js.

export const PLACE_CATEGORIES = ['foodTruck', 'cafeteria', 'cafe'];

export const PRODUCT_CATEGORIES = [
  'hotDrinks', 'coldDrinks', 'coffee', 'matcha', 'meals', 'sandwiches', 'snacks', 'desserts', 'other',
];

export const AVAILABILITY = ['available', 'unavailable', 'seasonal', 'unknown'];
export const OPERATING_STATUS = ['open', 'closed', 'temporarilyClosed', 'unknown'];

/**
 * Campus zones. These are generic placeholders — edit the labels once the team
 * has agreed how to divide the female campus. Place/building documents store the id.
 */
export const ZONES = [
  { id: 'zone-1', en: 'Zone 1', ar: 'المنطقة ١' },
  { id: 'zone-2', en: 'Zone 2', ar: 'المنطقة ٢' },
  { id: 'zone-3', en: 'Zone 3', ar: 'المنطقة ٣' },
  { id: 'zone-4', en: 'Zone 4', ar: 'المنطقة ٤' },
];

export const CORRECTION_TYPES = [
  'incorrectPrice', 'productUnavailable', 'missingProduct', 'incorrectHours',
  'incorrectLocation', 'closedOrRelocated', 'outdatedMenu', 'other',
];

export const SUGGESTION_STATUSES = ['pending', 'underReview', 'approved', 'rejected'];
export const REVIEW_STATUSES = ['published', 'hidden'];

/** Weather recommendation thresholds (°C). Application rules, not scientific advice. */
export const WEATHER_THRESHOLDS = { hot: 30, mild: 22 };
export const WEATHER_CACHE_MS = 15 * 60 * 1000;

export const RECENT_SEARCH_LIMIT = 6;
export const REVIEW_MAX_LENGTH = 1000;
export const SUGGESTION_MIN_LENGTH = 10;
export const SUGGESTION_MAX_LENGTH = 1000;
export const MAX_IMAGE_MB = 5;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ADMIN_PAGE_SIZE = 10;
export const COMPARE_LIMIT = 6;

/** Synonyms that let users find categories in either language. */
export const CATEGORY_SYNONYMS = {
  foodTruck: ['food truck', 'food trucks', 'truck', 'trucks', 'عربة', 'عربات', 'عربيه', 'فود ترك', 'فود تراك'],
  cafeteria: ['cafeteria', 'cafeterias', 'canteen', 'كافتيريا', 'كافيتيريا', 'مقصف', 'بوفيه'],
  cafe: ['cafe', 'café', 'cafes', 'cafés', 'coffee shop', 'مقهى', 'مقاهي', 'كافيه', 'كوفي'],
  hotDrinks: ['hot drinks', 'hot drink', 'مشروبات ساخنة', 'مشروب حار'],
  coldDrinks: ['cold drinks', 'cold drink', 'juice', 'مشروبات باردة', 'عصير'],
  coffee: ['coffee', 'قهوة', 'كوفي'],
  matcha: ['matcha', 'ماتشا'],
  meals: ['meals', 'meal', 'lunch', 'وجبات', 'وجبة', 'غداء'],
  sandwiches: ['sandwiches', 'sandwich', 'ساندويتش', 'سندويتش', 'ساندوتش'],
  snacks: ['snacks', 'snack', 'سناك', 'وجبات خفيفة'],
  desserts: ['desserts', 'dessert', 'sweets', 'حلى', 'حلويات'],
  other: [],
};
