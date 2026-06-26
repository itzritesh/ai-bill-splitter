/**
 * Suggests an expense category based on a text query or merchant name
 * 
 * @param {string} text - Merchant name or expense title
 * @returns {string} Suggested category
 */
export function suggestCategory(text) {
  if (!text) return 'Other';
  const query = text.toLowerCase();

  const rules = [
    {
      category: 'Food',
      keywords: ['restaurant', 'cafe', 'mcdonald', 'starbucks', 'burger', 'pizza', 'food', 'dine', 'dinner', 'lunch', 'breakfast', 'eats', 'swiggy', 'zomato', 'grocery', 'supermarket', 'walmart', 'kroger', 'deli', 'bakery']
    },
    {
      category: 'Travel',
      keywords: ['uber', 'lyft', 'taxi', 'cab', 'flight', 'airline', 'train', 'metro', 'subway', 'bus', 'irctc', 'railway', 'ticket', 'travel', 'commute']
    },
    {
      category: 'Fuel',
      keywords: ['gas', 'fuel', 'petrol', 'diesel', 'shell', 'chevron', 'exxon', 'speedway', 'station', 'charging', 'ev']
    },
    {
      category: 'Hotel',
      keywords: ['hotel', 'airbnb', 'motel', 'stay', 'resort', 'hostel', 'booking.com', 'expedia', 'lodging']
    },
    {
      category: 'Shopping',
      keywords: ['amazon', 'ebay', 'target', 'clothing', 'shoes', 'mall', 'walmart', 'costco', 'store', 'apparel', 'ikea', 'decathlon', 'myntra', 'flipkart']
    },
    {
      category: 'Medical',
      keywords: ['pharmacy', 'hospital', 'doctor', 'clinic', 'medical', 'medicine', 'apollo', 'cvs', 'walgreens', 'health', 'dentist']
    },
    {
      category: 'Entertainment',
      keywords: ['netflix', 'spotify', 'movie', 'cinema', 'theater', 'concert', 'gig', 'show', 'game', 'gaming', 'steam', 'playstation', 'xbox', 'club', 'bar', 'pub', 'museum']
    }
  ];

  for (const rule of rules) {
    if (rule.keywords.some(keyword => query.includes(keyword))) {
      return rule.category;
    }
  }

  return 'Other';
}
