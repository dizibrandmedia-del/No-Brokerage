export const cities = ['Ghazipur', 'Varanasi', 'Lucknow'];
export const categories = { Commercial: 'Commercial', Plot: 'Plot / Land', PG: 'PG / Co-living' };

export const budgets = {
  Buy: [
    ['under50', 'Up to ₹50 lakh', 0, 5000000],
    ['50to100', '₹50 lakh – 1 cr', 5000000, 10000000],
    ['1crto3cr', '₹1 – 3 cr', 10000000, 30000000],
    ['above3cr', '₹3 cr and up', 30000000, Infinity],
  ],
  Rent: [
    ['under10k', 'Up to ₹10,000', 0, 10000],
    ['10to20k', '₹10k – 20k', 10000, 20000],
    ['20to40k', '₹20k – 40k', 20000, 40000],
    ['above40k', '₹40k and up', 40000, Infinity],
  ],
};
