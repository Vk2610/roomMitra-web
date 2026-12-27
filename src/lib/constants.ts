export const MESS_TIMING_PRESETS = [
  '12:00 PM - 3:00 PM · 7:30 PM - 10:00 PM',
  '11:30 AM - 3:30 PM · 7:00 PM - 10:30 PM',
  '8:00 AM - 10:00 PM (All Day)',
];

export const FILTER_ROOM_TYPES = [
  'Room / 1 RK',
  '1 BHK Flat',
  '2 BHK Flat',
  'Single PG',
  'Double Sharing',
  'Triple Sharing',
];

export const FILTER_PREFERRED = ['Any', 'Boys', 'Girls', 'Co-living', 'Family'];

export const FILTER_FURNISHING = ['Fully Furnished', 'Semi-Furnished', 'Unfurnished'];

export const FILTER_DISTANCES = [
  { label: 'Within 1 km', val: 1 },
  { label: 'Within 3 km', val: 3 },
  { label: 'Within 5 km', val: 5 },
  { label: 'Any', val: 'Any' },
];

export const FILTER_AMENITIES = [
  'Wi-Fi',
  'Attached Bath',
  'Tiffin / Mess',
  '24x7 Water',
  'Parking',
  'Power Backup',
];

export const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

export const RATING_PROMPTS = {
  1: { heading: 'What fell short?', tone: 'negative' },
  2: { heading: 'What could be improved?', tone: 'negative' },
  3: { heading: 'What stood out or felt average?', tone: 'neutral' },
  4: { heading: 'What went well?', tone: 'positive' },
  5: { heading: 'What made it stand out?', tone: 'positive' },
};

export const RATING_TAGS_BY_STARS = {
  ROOM: {
    1: [
      'Unclean Room',
      'Water Shortage',
      'Overpriced',
      'Noisy Area',
      'Unresponsive Host',
      'Misleading Photos',
    ],
    2: [
      'Needs Maintenance',
      'Irregular Water',
      'High Deposit',
      'Average Locality',
      'Low Ventilation',
      'Slow Response',
    ],
    3: [
      'Decent Stay',
      'Basic Amenities',
      'Fair Rent',
      'Helpful Host',
      'Moderate Noise',
      'Convenient Area',
    ],
    4: [
      'Clean Room',
      'Responsive Host',
      '24×7 Water',
      'Safe Locality',
      'Value for Money',
      'Good Connectivity',
    ],
    5: [
      'Spotless Room',
      'Verified & Helpful',
      '24×7 Water',
      'Safe Locality',
      'Great Value',
      'Quiet Area',
    ],
  },
  MESS: {
    1: [
      'Unhygienic',
      'Stale Food',
      'Poor Taste',
      'Overpriced',
      'Small Portions',
      'Irregular Timings',
    ],
    2: [
      'Too Oily / Spicy',
      'Limited Variety',
      'Average Hygiene',
      'Delayed Service',
      'Inconsistent Food',
      'Pricey Tiffin',
    ],
    3: [
      'Decent Taste',
      'Clean Dining',
      'Fair Tiffin Rate',
      'Filling Portions',
      'On-Time Meals',
      'Simple Menu',
    ],
    4: [
      'Homestyle Taste',
      'Hygienic Kitchen',
      'Fresh Rotis',
      'On-Time Service',
      'Value for Money',
      'Polite Staff',
    ],
    5: [
      'Gharghuti Taste',
      'Spotless Hygiene',
      'Fresh & Hot',
      'Generous Portions',
      'Great Value',
      'Consistent Quality',
    ],
  },
};

export const RATING_TAGS = RATING_TAGS_BY_STARS.ROOM[5];
