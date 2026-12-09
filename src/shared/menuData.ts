import type { MenuItem, TableInquiry } from './types.ts';

export const RESTAURANT_INFO = {
  name: 'Urban Spoon',
  tagline: 'Wood-fired seasonal plates, stone-milled grains, and botanical pours.',
  welcomeMessage:
    'Rooted in neighborhood hospitality, Urban Spoon pairs open-hearth cooking with market produce harvested within ninety miles of our kitchen.',
  cuisineType: 'Contemporary Seasonal Bistro & Wood-Fired Kitchen',
  addressLine1: '418 Mercer Street, Suite 1B',
  addressLine2: 'Portland, OR 97209',
  neighborhood: 'Pearl District',
  phone: '(503) 555-0194',
  email: 'reservations@urbanspoonbistro.com',
  hoursSummary: 'Tue–Sun · 11:30 AM – 10:30 PM',
  hoursSchedule: [
    { days: 'Tuesday – Thursday', hours: '11:30 AM – 10:00 PM', service: 'Lunch & Dinner' },
    { days: 'Friday – Saturday', hours: '11:30 AM – 11:00 PM', service: 'Lunch, Dinner & Late Bar' },
    { days: 'Sunday', hours: '11:00 AM – 9:30 PM', service: 'Brunch & Supper' },
    { days: 'Monday', hours: 'Closed', service: 'Kitchen Prep & Market Sourcing' },
  ],
  aboutHighlights: [
    {
      label: '01. Wood-Hearth Kitchen',
      detail:
        'White oak and applewood embers give our roasted vegetables, heritage poultry, and flatbreads a subtle, clean smoke.',
    },
    {
      label: '02. Local Harvest Sourcing',
      detail:
        'Our menu shifts weekly alongside partner farms across the Willamette Valley for peak-ripeness greens and stone fruit.',
    },
    {
      label: '03. House Botanical Bar',
      detail:
        'Small-batch syrups, cold-steeped teas, and zero-proof garden infusions crafted daily without artificial sweeteners.',
    },
  ],
};

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Starters
  {
    id: 'starter-1',
    name: 'Charred Heirloom Cauliflower',
    category: 'Starters',
    price: 14,
    description:
      'Roasted tri-color florets over whipped sesame tahini, ruby pomegranate, toasted dukkah, and grilled sourdough.',
    dietary: 'Vegetarian',
    featured: true,
  },
  {
    id: 'starter-2',
    name: 'Burrata & Smoked Peach Salad',
    category: 'Starters',
    price: 16,
    description:
      'Creamy Pugliese burrata, charred orchard stone fruit, wild arugula, aged balsamic reduction, and flaky sea salt.',
    dietary: 'Gluten-Free',
  },
  {
    id: 'starter-3',
    name: 'Crispy Wild Mushroom Arancini',
    category: 'Starters',
    price: 15,
    description:
      'Chanterelle and aged parmesan risotto spheres served with roasted garlic herb aioli and pickled shallots.',
    dietary: 'Vegetarian',
  },
  {
    id: 'starter-4',
    name: 'Wood-Fired Rosemary Flatbread',
    category: 'Starters',
    price: 13,
    description:
      '48-hour fermented heritage wheat dough, caramelized sweet onions, thyme butter, and cave-aged gruyere.',
    dietary: 'Vegetarian',
  },

  // Main Course
  {
    id: 'main-1',
    name: 'Pan-Seared Atlantic Salmon',
    category: 'Main Course',
    price: 32,
    description:
      'Crisp-skin wild salmon, charred broccolini, saffron fennel broth, preserved Meyer lemon, and herb oil.',
    dietary: 'Chef Signature',
    featured: true,
  },
  {
    id: 'main-2',
    name: 'Wood-Roasted Half Heritage Chicken',
    category: 'Main Course',
    price: 29,
    description:
      'Brined in rosemary and garlic, roasted over white oak embers with crushed fingerling potatoes and pan jus.',
    dietary: 'Gluten-Free',
    featured: true,
  },
  {
    id: 'main-3',
    name: 'Handmade Saffron Tagliatelle',
    category: 'Main Course',
    price: 26,
    description:
      'Fresh egg ribbon pasta tossed with blistered cherry tomatoes, roasted zucchini, basil butter, and pecorino.',
    dietary: 'Vegetarian',
  },
  {
    id: 'main-4',
    name: 'Braised Short Rib & Creamy Polenta',
    category: 'Main Course',
    price: 36,
    description:
      'Twelve-hour red wine braised beef short rib over stone-milled heirloom corn polenta with gremolata.',
    dietary: 'Chef Signature',
  },
  {
    id: 'main-5',
    name: 'Miso-Glazed King Oyster Steak',
    category: 'Main Course',
    price: 24,
    description:
      'Seared king oyster mushrooms, black sesame forbidden rice, gingered bok choy, and scallion crisp.',
    dietary: 'Vegetarian',
  },

  // Beverages
  {
    id: 'bev-1',
    name: 'Smoked Rosemary Citrus Spritz',
    category: 'Beverages',
    price: 11,
    description:
      'Torched garden rosemary, blood orange reduction, botanical tonic, and dehydrated grapefruit wheel.',
    dietary: 'Non-Alcoholic',
    featured: true,
  },
  {
    id: 'bev-2',
    name: 'Hibiscus & Green Cardamom Cooler',
    category: 'Beverages',
    price: 10,
    description:
      'Cold-steeped organic hibiscus petals, crushed cardamom pods, fresh lime, and sparkling mineral water.',
    dietary: 'Non-Alcoholic',
  },
  {
    id: 'bev-3',
    name: 'Single-Origin Cold Brew Tonic',
    category: 'Beverages',
    price: 8,
    description:
      'Eighteen-hour Ethiopian light roast cold brew layered over artisanal quinine tonic and expressed orange peel.',
    dietary: 'Non-Alcoholic',
  },
  {
    id: 'bev-4',
    name: 'Ginger Mint Orchard Fizz',
    category: 'Beverages',
    price: 9,
    description:
      'Cold-pressed ginger root, muddled garden spearmint, Honeycrisp apple cider, and crushed ice.',
    dietary: 'Non-Alcoholic',
  },
];

export function createSeedInquiries(baseDateIso: string): TableInquiry[] {
  return [
    {
      id: 'inq-seed-1',
      referenceCode: 'US-2041',
      name: 'Elena Rostova',
      phone: '(503) 555-0142',
      date: baseDateIso,
      timeSlot: '7:00 PM',
      guests: 4,
      notes: 'Corner banquette preferred for anniversary dinner.',
      status: 'Confirmed',
      createdAt: '2026-12-08T16:20:00.000Z',
    },
    {
      id: 'inq-seed-2',
      referenceCode: 'US-2042',
      name: 'Marcus Vance',
      phone: '(503) 555-0188',
      date: baseDateIso,
      timeSlot: '8:00 PM',
      guests: 2,
      notes: 'One guest is gluten-free.',
      status: 'Pending',
      createdAt: '2026-12-08T18:05:00.000Z',
    },
    {
      id: 'inq-seed-3',
      referenceCode: 'US-2043',
      name: 'Priya Nair',
      phone: '(503) 555-0167',
      date: baseDateIso,
      timeSlot: '6:00 PM',
      guests: 6,
      notes: 'Family celebration, high chair needed.',
      status: 'Seated',
      createdAt: '2026-12-08T14:40:00.000Z',
    },
  ];
}
