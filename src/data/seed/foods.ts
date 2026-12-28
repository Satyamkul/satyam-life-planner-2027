import type { DayMealPlanTemplate, FoodItem, SupplementItem } from '../../types';

/**
 * 80 budget-friendly Indian foods with approximate macros and Delhi retail cost per serving.
 * All values are editable in the Nutrition Tracker.
 */
export const SEED_FOODS: FoodItem[] = [
  // --- Grains & Carbs ---
  { id: 'f01', name: 'Whole Wheat Roti (medium)', serving: '1 roti (35g flour)', calories: 105, proteinG: 3.5, carbsG: 20, fatG: 1, costInr: 2.5, isVeg: true, category: 'grain' },
  { id: 'f02', name: 'Steamed White Rice', serving: '1 katori cooked (150g)', calories: 195, proteinG: 4, carbsG: 42, fatG: 0.5, costInr: 5, isVeg: true, category: 'grain' },
  { id: 'f03', name: 'Brown Rice', serving: '1 katori cooked (150g)', calories: 170, proteinG: 4, carbsG: 35, fatG: 1.5, costInr: 7, isVeg: true, category: 'grain' },
  { id: 'f04', name: 'Rolled Oats (dry)', serving: '50g', calories: 190, proteinG: 6.5, carbsG: 33, fatG: 3.5, costInr: 10, isVeg: true, category: 'grain' },
  { id: 'f05', name: 'Poha (cooked w/ peas & peanuts)', serving: '1 plate (200g)', calories: 280, proteinG: 6.5, carbsG: 45, fatG: 8, costInr: 14, isVeg: true, category: 'grain' },
  { id: 'f06', name: 'Suji Upma (cooked)', serving: '1 bowl (200g)', calories: 250, proteinG: 6, carbsG: 40, fatG: 7, costInr: 12, isVeg: true, category: 'grain' },
  { id: 'f07', name: 'Dalia (Broken Wheat, sweet/salted)', serving: '1 bowl (200g)', calories: 210, proteinG: 6.5, carbsG: 38, fatG: 3.5, costInr: 10, isVeg: true, category: 'grain' },
  { id: 'f08', name: 'Whole Wheat Bread', serving: '2 slices (60g)', calories: 155, proteinG: 6, carbsG: 29, fatG: 2, costInr: 7, isVeg: true, category: 'grain' },
  { id: 'f09', name: 'Plain Paratha (less oil)', serving: '1 paratha (60g)', calories: 210, proteinG: 5, carbsG: 30, fatG: 7.5, costInr: 6, isVeg: true, category: 'grain' },
  { id: 'f10', name: 'Aloo Paratha', serving: '1 large paratha', calories: 290, proteinG: 6.5, carbsG: 42, fatG: 10, costInr: 14, isVeg: true, category: 'grain' },
  { id: 'f11', name: 'Idli (steamed)', serving: '2 medium idlis', calories: 130, proteinG: 4, carbsG: 26, fatG: 0.8, costInr: 10, isVeg: true, category: 'grain' },
  { id: 'f12', name: 'Plain Dosa', serving: '1 medium dosa', calories: 165, proteinG: 4, carbsG: 28, fatG: 4, costInr: 15, isVeg: true, category: 'grain' },
  { id: 'f13', name: 'Bajra Roti', serving: '1 roti (40g flour)', calories: 125, proteinG: 4, carbsG: 23, fatG: 2, costInr: 4, isVeg: true, category: 'grain' },
  { id: 'f14', name: 'Jowar Roti', serving: '1 roti (40g flour)', calories: 120, proteinG: 3.8, carbsG: 24, fatG: 1.2, costInr: 4, isVeg: true, category: 'grain' },
  { id: 'f15', name: 'Boiled Potato (Aloo)', serving: '150g', calories: 130, proteinG: 3, carbsG: 30, fatG: 0.2, costInr: 5, isVeg: true, category: 'grain' },
  { id: 'f16', name: 'Sweet Potato (Shakarkandi)', serving: '150g boiled', calories: 135, proteinG: 2.5, carbsG: 31, fatG: 0.2, costInr: 9, isVeg: true, category: 'grain' },
  { id: 'f17', name: 'Cornflakes w/ minimal sugar', serving: '40g dry', calories: 150, proteinG: 3, carbsG: 33, fatG: 0.4, costInr: 11, isVeg: true, category: 'grain' },
  { id: 'f18', name: 'Vermicelli (Seviyan, savory)', serving: '1 bowl cooked', calories: 220, proteinG: 5.5, carbsG: 38, fatG: 5, costInr: 10, isVeg: true, category: 'grain' },
  { id: 'f19', name: 'Makhana (Fox Nuts, dry roasted)', serving: '30g', calories: 105, proteinG: 3, carbsG: 22, fatG: 0.3, costInr: 22, isVeg: true, category: 'grain' },
  { id: 'f20', name: 'Boiled Sweet Corn', serving: '1 cup (140g)', calories: 135, proteinG: 4.5, carbsG: 29, fatG: 1.8, costInr: 15, isVeg: true, category: 'grain' },

  // --- Core Cheap Protein Sources ---
  { id: 'f21', name: 'Soya Chunks (Nutrela, dry weight)', serving: '50g dry', calories: 172, proteinG: 26, carbsG: 16.5, fatG: 0.3, costInr: 8, isVeg: true, category: 'protein' },
  { id: 'f22', name: 'Soya Granules (dry weight)', serving: '50g dry', calories: 172, proteinG: 26, carbsG: 16.5, fatG: 0.3, costInr: 9, isVeg: true, category: 'protein' },
  { id: 'f23', name: 'Whole Boiled Egg', serving: '1 large egg', calories: 74, proteinG: 6.3, carbsG: 0.5, fatG: 5, costInr: 7, isVeg: false, isEgg: true, category: 'protein' },
  { id: 'f24', name: 'Egg Whites (boiled)', serving: '3 whites', calories: 51, proteinG: 10.8, carbsG: 0.6, fatG: 0.2, costInr: 18, isVeg: false, isEgg: true, category: 'protein' },
  { id: 'f25', name: '2-Egg Masala Omelette', serving: '2 eggs + 1 tsp oil', calories: 190, proteinG: 12.8, carbsG: 2, fatG: 14.5, costInr: 16, isVeg: false, isEgg: true, category: 'protein' },
  { id: 'f26', name: 'Paneer (full-cream)', serving: '100g', calories: 265, proteinG: 18, carbsG: 3.5, fatG: 20, costInr: 36, isVeg: true, category: 'protein' },
  { id: 'f27', name: 'Low-Fat Paneer', serving: '100g', calories: 195, proteinG: 21, carbsG: 3.5, fatG: 10, costInr: 42, isVeg: true, category: 'protein' },
  { id: 'f28', name: 'Tofu (firm)', serving: '100g', calories: 120, proteinG: 13, carbsG: 2.5, fatG: 6.5, costInr: 32, isVeg: true, category: 'protein' },
  { id: 'f29', name: 'Sattu (Roasted Chana Flour)', serving: '50g', calories: 185, proteinG: 10.5, carbsG: 29, fatG: 2.8, costInr: 9, isVeg: true, category: 'protein' },
  { id: 'f30', name: 'Roasted Chana (Bhuna Chana)', serving: '50g', calories: 180, proteinG: 10, carbsG: 28, fatG: 3, costInr: 8, isVeg: true, category: 'protein' },
  { id: 'f31', name: 'Kala Chana (boiled)', serving: '1 katori (150g)', calories: 220, proteinG: 12, carbsG: 37, fatG: 3, costInr: 10, isVeg: true, category: 'protein' },
  { id: 'f32', name: 'Kabuli Chole (cooked)', serving: '1 katori (150g)', calories: 230, proteinG: 10, carbsG: 35, fatG: 5, costInr: 12, isVeg: true, category: 'protein' },
  { id: 'f33', name: 'Rajma (cooked)', serving: '1 katori (150g)', calories: 210, proteinG: 10.5, carbsG: 34, fatG: 3.5, costInr: 12, isVeg: true, category: 'protein' },
  { id: 'f34', name: 'Moong Dal (yellow, cooked)', serving: '1 katori (150g)', calories: 165, proteinG: 9.5, carbsG: 27, fatG: 2, costInr: 10, isVeg: true, category: 'protein' },
  { id: 'f35', name: 'Masoor Dal (cooked)', serving: '1 katori (150g)', calories: 160, proteinG: 9, carbsG: 26, fatG: 2, costInr: 9, isVeg: true, category: 'protein' },
  { id: 'f36', name: 'Toor / Arhar Dal (cooked)', serving: '1 katori (150g)', calories: 170, proteinG: 8.5, carbsG: 27, fatG: 3, costInr: 11, isVeg: true, category: 'protein' },
  { id: 'f37', name: 'Urad Dal / Dal Makhani (home)', serving: '1 katori (150g)', calories: 210, proteinG: 9.5, carbsG: 29, fatG: 6, costInr: 14, isVeg: true, category: 'protein' },
  { id: 'f38', name: 'Moong Sprouts (steamed/raw)', serving: '1 cup (100g)', calories: 95, proteinG: 7, carbsG: 15, fatG: 0.6, costInr: 8, isVeg: true, category: 'protein' },
  { id: 'f39', name: 'Lobia (Black-eyed peas, cooked)', serving: '1 katori (150g)', calories: 190, proteinG: 11, carbsG: 32, fatG: 1.5, costInr: 11, isVeg: true, category: 'protein' },
  { id: 'f40', name: 'Besan Chilla (2 medium)', serving: '2 chillas (~75g besan)', calories: 295, proteinG: 16.5, carbsG: 42, fatG: 7, costInr: 14, isVeg: true, category: 'protein' },
  { id: 'f41', name: 'Moong Dal Chilla (2 medium)', serving: '2 chillas', calories: 270, proteinG: 17, carbsG: 38, fatG: 5, costInr: 15, isVeg: true, category: 'protein' },
  { id: 'f42', name: 'Egg Bhurji (3 eggs)', serving: '3 eggs + onion/tomato', calories: 280, proteinG: 19.5, carbsG: 5, fatG: 20, costInr: 25, isVeg: false, isEgg: true, category: 'protein' },
  { id: 'f43', name: 'Chicken Breast (cooked, optional)', serving: '100g', calories: 165, proteinG: 31, carbsG: 0, fatG: 3.6, costInr: 30, isVeg: false, category: 'protein' },
  { id: 'f44', name: 'Whey Protein Scoop (optional)', serving: '1 scoop (30g)', calories: 120, proteinG: 24, carbsG: 3, fatG: 1.5, costInr: 55, isVeg: true, category: 'protein' },

  // --- Dairy ---
  { id: 'f45', name: 'Full-Cream Milk', serving: '1 glass (250 ml)', calories: 165, proteinG: 8, carbsG: 12, fatG: 9.5, costInr: 17, isVeg: true, category: 'dairy' },
  { id: 'f46', name: 'Toned Milk', serving: '1 glass (250 ml)', calories: 135, proteinG: 8, carbsG: 12, fatG: 6, costInr: 14, isVeg: true, category: 'dairy' },
  { id: 'f47', name: 'Double-Toned Milk', serving: '1 glass (250 ml)', calories: 110, proteinG: 8, carbsG: 12, fatG: 3.5, costInr: 13, isVeg: true, category: 'dairy' },
  { id: 'f48', name: 'Curd / Dahi (plain)', serving: '1 bowl (150g)', calories: 95, proteinG: 5.5, carbsG: 7, fatG: 4.5, costInr: 11, isVeg: true, category: 'dairy' },
  { id: 'f49', name: 'Hung Curd / Thick Dahi', serving: '100g', calories: 115, proteinG: 9, carbsG: 5, fatG: 6, costInr: 16, isVeg: true, category: 'dairy' },
  { id: 'f50', name: 'Chaach / Buttermilk (salted)', serving: '1 glass (300 ml)', calories: 55, proteinG: 3.2, carbsG: 5, fatG: 2, costInr: 8, isVeg: true, category: 'dairy' },
  { id: 'f51', name: 'Desi Ghee', serving: '1 tsp (5g)', calories: 45, proteinG: 0, carbsG: 0, fatG: 5, costInr: 4, isVeg: true, category: 'dairy' },
  { id: 'f52', name: 'Amul Cheese Slice', serving: '1 slice (20g)', calories: 62, proteinG: 4, carbsG: 0.5, fatG: 5, costInr: 10, isVeg: true, category: 'dairy' },
  { id: 'f53', name: 'Skimmed Milk Powder', serving: '2 tbsp (20g)', calories: 72, proteinG: 7, carbsG: 10, fatG: 0.3, costInr: 10, isVeg: true, category: 'dairy' },

  // --- Nuts, Seeds & Fats ---
  { id: 'f54', name: 'Peanuts (raw or roasted)', serving: '30g', calories: 175, proteinG: 7.5, carbsG: 5, fatG: 14.5, costInr: 5, isVeg: true, category: 'nut_seed' },
  { id: 'f55', name: 'Peanut Butter (unsweetened)', serving: '2 tbsp (32g)', calories: 190, proteinG: 8, carbsG: 6, fatG: 16, costInr: 12, isVeg: true, category: 'nut_seed' },
  { id: 'f56', name: 'Almonds (Badam)', serving: '10 almonds (14g)', calories: 82, proteinG: 3, carbsG: 3, fatG: 7, costInr: 12, isVeg: true, category: 'nut_seed' },
  { id: 'f57', name: 'Walnuts (Akhrot)', serving: '4 halves (14g)', calories: 92, proteinG: 2, carbsG: 2, fatG: 9, costInr: 18, isVeg: true, category: 'nut_seed' },
  { id: 'f58', name: 'Chia / Flax Seeds', serving: '1 tbsp (12g)', calories: 60, proteinG: 2.2, carbsG: 4, fatG: 4, costInr: 5, isVeg: true, category: 'nut_seed' },
  { id: 'f59', name: 'Sunflower / Pumpkin Seeds', serving: '20g', calories: 115, proteinG: 5, carbsG: 3, fatG: 9.5, costInr: 10, isVeg: true, category: 'nut_seed' },
  { id: 'f60', name: 'Peanut Chikki (jaggery)', serving: '1 bar (30g)', calories: 150, proteinG: 4.5, carbsG: 16, fatG: 8, costInr: 10, isVeg: true, category: 'nut_seed' },
  { id: 'f61', name: 'Mustard / Cooking Oil', serving: '1 tbsp (14g)', calories: 124, proteinG: 0, carbsG: 0, fatG: 14, costInr: 3, isVeg: true, category: 'nut_seed' },

  // --- Fruits ---
  { id: 'f62', name: 'Banana (medium)', serving: '1 banana (110g)', calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.3, costInr: 5, isVeg: true, category: 'fruit' },
  { id: 'f63', name: 'Apple (medium)', serving: '1 apple (150g)', calories: 80, proteinG: 0.4, carbsG: 21, fatG: 0.2, costInr: 20, isVeg: true, category: 'fruit' },
  { id: 'f64', name: 'Papaya', serving: '1 bowl (150g)', calories: 65, proteinG: 0.7, carbsG: 16, fatG: 0.2, costInr: 10, isVeg: true, category: 'fruit' },
  { id: 'f65', name: 'Guava (Amrood)', serving: '1 medium (100g)', calories: 68, proteinG: 2.5, carbsG: 14, fatG: 1, costInr: 8, isVeg: true, category: 'fruit' },
  { id: 'f66', name: 'Dates (Khajoor)', serving: '3 dates (24g)', calories: 68, proteinG: 0.5, carbsG: 18, fatG: 0.1, costInr: 8, isVeg: true, category: 'fruit' },
  { id: 'f67', name: 'Raisins (Kishmish)', serving: '2 tbsp (25g)', calories: 75, proteinG: 0.8, carbsG: 19, fatG: 0.1, costInr: 8, isVeg: true, category: 'fruit' },
  { id: 'f68', name: 'Orange / Mosambi', serving: '1 medium', calories: 62, proteinG: 1.2, carbsG: 15, fatG: 0.2, costInr: 10, isVeg: true, category: 'fruit' },
  { id: 'f69', name: 'Jaggery (Gur)', serving: '20g', calories: 76, proteinG: 0.1, carbsG: 19, fatG: 0, costInr: 2, isVeg: true, category: 'fruit' },

  // --- Everyday Sabzis & Combos ---
  { id: 'f70', name: 'Mix Veg Sabzi (home)', serving: '1 katori (150g)', calories: 115, proteinG: 3, carbsG: 14, fatG: 5, costInr: 12, isVeg: true, category: 'sabzi' },
  { id: 'f71', name: 'Aloo Gobhi Sabzi', serving: '1 katori (150g)', calories: 140, proteinG: 3, carbsG: 18, fatG: 6, costInr: 12, isVeg: true, category: 'sabzi' },
  { id: 'f72', name: 'Palak Paneer (home)', serving: '1 katori (150g)', calories: 225, proteinG: 11, carbsG: 8, fatG: 16, costInr: 28, isVeg: true, category: 'sabzi' },
  { id: 'f73', name: 'Bhindi Masala (home)', serving: '1 katori (120g)', calories: 110, proteinG: 2.5, carbsG: 11, fatG: 6, costInr: 12, isVeg: true, category: 'sabzi' },
  { id: 'f74', name: 'Lauki / Tori Sabzi', serving: '1 katori (150g)', calories: 85, proteinG: 2, carbsG: 9, fatG: 4.5, costInr: 10, isVeg: true, category: 'sabzi' },
  { id: 'f75', name: 'Green Salad (cucumber, tomato, onion)', serving: '1 plate (150g)', calories: 35, proteinG: 1.5, carbsG: 7, fatG: 0.2, costInr: 8, isVeg: true, category: 'sabzi' },
  { id: 'f76', name: 'Soya Pulao (50g soya + rice)', serving: '1 large plate', calories: 410, proteinG: 30, carbsG: 58, fatG: 6, costInr: 22, isVeg: true, category: 'meal' },
  { id: 'f77', name: 'Moong Dal Khichdi + Ghee', serving: '1 large bowl (300g)', calories: 360, proteinG: 13.5, carbsG: 58, fatG: 8, costInr: 18, isVeg: true, category: 'meal' },
  { id: 'f78', name: 'High-Calorie Banana PB Oats Shake', serving: '50g oats + 250ml milk + 2 bananas + 2tbsp PB', calories: 725, proteinG: 25, carbsG: 105, fatG: 26, costInr: 46, isVeg: true, category: 'meal' },
  { id: 'f79', name: 'Sattu Protein Drink (savory/sweet)', serving: '60g sattu + water + lemon', calories: 222, proteinG: 12.6, carbsG: 35, fatG: 3.4, costInr: 11, isVeg: true, category: 'snack' },
  { id: 'f80', name: 'Roasted Peanuts + Chana Mix', serving: '40g chana + 30g peanuts', calories: 319, proteinG: 15.5, carbsG: 27, fatG: 17, costInr: 12, isVeg: true, category: 'snack' },
];

export const SEED_MEAL_PLAN_7DAY: DayMealPlanTemplate[] = [
  {
    day: 'Mon',
    slots: {
      breakfast: [{ foodId: 'f78', quantity: 1 }, { foodId: 'f23', quantity: 3 }],
      lunch: [{ foodId: 'f01', quantity: 3 }, { foodId: 'f02', quantity: 1 }, { foodId: 'f34', quantity: 1 }, { foodId: 'f48', quantity: 1 }],
      snack: [{ foodId: 'f80', quantity: 1 }, { foodId: 'f62', quantity: 1 }],
      dinner: [{ foodId: 'f21', quantity: 1 }, { foodId: 'f01', quantity: 3 }, { foodId: 'f70', quantity: 1 }],
    },
  },
  {
    day: 'Tue',
    eggFreeNote: 'Egg-free day (veg high protein via paneer + soya + sattu)',
    slots: {
      breakfast: [{ foodId: 'f78', quantity: 1 }, { foodId: 'f26', quantity: 0.5 }],
      lunch: [{ foodId: 'f01', quantity: 3 }, { foodId: 'f02', quantity: 1 }, { foodId: 'f33', quantity: 1 }, { foodId: 'f48', quantity: 1 }],
      snack: [{ foodId: 'f79', quantity: 1 }, { foodId: 'f54', quantity: 1 }, { foodId: 'f62', quantity: 1 }],
      dinner: [{ foodId: 'f21', quantity: 1.2 }, { foodId: 'f01', quantity: 3 }, { foodId: 'f74', quantity: 1 }],
    },
  },
  {
    day: 'Wed',
    slots: {
      breakfast: [{ foodId: 'f25', quantity: 1 }, { foodId: 'f08', quantity: 1 }, { foodId: 'f45', quantity: 1 }, { foodId: 'f62', quantity: 2 }],
      lunch: [{ foodId: 'f01', quantity: 3 }, { foodId: 'f02', quantity: 1 }, { foodId: 'f32', quantity: 1 }, { foodId: 'f48', quantity: 1 }],
      snack: [{ foodId: 'f80', quantity: 1 }, { foodId: 'f66', quantity: 1 }],
      dinner: [{ foodId: 'f76', quantity: 1 }, { foodId: 'f48', quantity: 1 }, { foodId: 'f23', quantity: 2 }],
    },
  },
  {
    day: 'Thu',
    slots: {
      breakfast: [{ foodId: 'f04', quantity: 1 }, { foodId: 'f45', quantity: 1 }, { foodId: 'f55', quantity: 1 }, { foodId: 'f23', quantity: 3 }],
      lunch: [{ foodId: 'f01', quantity: 3 }, { foodId: 'f36', quantity: 1.5 }, { foodId: 'f71', quantity: 1 }, { foodId: 'f02', quantity: 1 }],
      snack: [{ foodId: 'f79', quantity: 1 }, { foodId: 'f54', quantity: 1 }, { foodId: 'f62', quantity: 1 }],
      dinner: [{ foodId: 'f21', quantity: 1 }, { foodId: 'f01', quantity: 3 }, { foodId: 'f73', quantity: 1 }, { foodId: 'f48', quantity: 1 }],
    },
  },
  {
    day: 'Fri',
    slots: {
      breakfast: [{ foodId: 'f78', quantity: 1 }, { foodId: 'f23', quantity: 3 }],
      lunch: [{ foodId: 'f01', quantity: 3 }, { foodId: 'f31', quantity: 1 }, { foodId: 'f02', quantity: 1 }, { foodId: 'f48', quantity: 1 }],
      snack: [{ foodId: 'f80', quantity: 1 }, { foodId: 'f62', quantity: 1 }],
      dinner: [{ foodId: 'f42', quantity: 1 }, { foodId: 'f01', quantity: 3 }, { foodId: 'f34', quantity: 1 }],
    },
  },
  {
    day: 'Sat',
    eggFreeNote: 'Egg-free day (veg protein via besan chilla + soya + paneer)',
    slots: {
      breakfast: [{ foodId: 'f40', quantity: 1 }, { foodId: 'f45', quantity: 1 }, { foodId: 'f62', quantity: 2 }],
      lunch: [{ foodId: 'f76', quantity: 1 }, { foodId: 'f72', quantity: 1 }, { foodId: 'f48', quantity: 1 }],
      snack: [{ foodId: 'f79', quantity: 1 }, { foodId: 'f54', quantity: 1 }, { foodId: 'f60', quantity: 1 }],
      dinner: [{ foodId: 'f21', quantity: 1 }, { foodId: 'f01', quantity: 3 }, { foodId: 'f37', quantity: 1 }],
    },
  },
  {
    day: 'Sun',
    slots: {
      breakfast: [{ foodId: 'f05', quantity: 1 }, { foodId: 'f23', quantity: 3 }, { foodId: 'f45', quantity: 1 }],
      lunch: [{ foodId: 'f77', quantity: 1 }, { foodId: 'f26', quantity: 0.75 }, { foodId: 'f48', quantity: 1 }],
      snack: [{ foodId: 'f78', quantity: 0.5 }, { foodId: 'f30', quantity: 1 }],
      dinner: [{ foodId: 'f21', quantity: 1 }, { foodId: 'f01', quantity: 3 }, { foodId: 'f70', quantity: 1 }, { foodId: 'f23', quantity: 1 }],
    },
  },
];

export const SEED_SUPPLEMENTS: SupplementItem[] = [
  {
    id: 'sup_creatine',
    name: 'Creatine Monohydrate (Unflavored)',
    dose: '3–5g daily w/ water',
    optional: true,
    costNote: 'Optional — ~₹450 for 2.5 months (~₹180/mo). Best value-for-money supplement.',
    monthlyCostInr: 180,
    takenDates: {},
  },
  {
    id: 'sup_whey',
    name: 'Whey Protein (Raw/Unflavored)',
    dose: '1 scoop (24g protein)',
    optional: true,
    costNote: 'Optional — skip if budget is tight! Soya + eggs + chana are 3x cheaper per gram.',
    monthlyCostInr: 1650,
    takenDates: {},
  },
  {
    id: 'sup_vitd',
    name: 'Vitamin D3 (weekly sachet if deficient)',
    dose: 'Consult doctor first',
    optional: true,
    costNote: 'Optional — get sunlight 15 min/day free; check blood test once a year (~₹30/mo).',
    monthlyCostInr: 30,
    takenDates: {},
  },
  {
    id: 'sup_electrolyte',
    name: 'Pinch of Salt + Lemon Water (Pre-Workout)',
    dose: '500 ml morning',
    optional: false,
    costNote: 'Near free (~₹20/mo) — replaces overpriced pre-workout & BCAAs.',
    monthlyCostInr: 20,
    takenDates: {},
  },
];
