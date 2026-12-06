// Display cuisines, with the OpenStreetMap `cuisine=*` values each one covers.
export const CUISINES = [
  { key: 'israeli', label: { en: 'Israeli', fr: 'Israélienne', he: 'ישראלית', ru: 'Израильская' }, osm: ['israeli', 'jewish', 'kosher'] },
  { key: 'middle-eastern', label: { en: 'Middle Eastern', fr: 'Moyen-orientale', he: 'מזרח תיכונית', ru: 'Ближневосточная' }, osm: ['middle_eastern', 'arab', 'lebanese', 'palestinian', 'syrian', 'turkish', 'kurdish', 'yemeni', 'iraqi', 'persian', 'moroccan', 'north_african', 'tunisian', 'druze'] },
  { key: 'street-food', label: { en: 'Street food', fr: 'Street food', he: 'אוכל רחוב', ru: 'Стритфуд' }, osm: ['falafel', 'shawarma', 'hummus', 'sabich', 'kebab', 'burek', 'street_food', 'fast_food'] },
  { key: 'mediterranean', label: { en: 'Mediterranean', fr: 'Méditerranéenne', he: 'ים תיכונית', ru: 'Средиземноморская' }, osm: ['mediterranean', 'greek', 'spanish', 'tapas', 'balkan'] },
  { key: 'italian', label: { en: 'Italian', fr: 'Italienne', he: 'איטלקית', ru: 'Итальянская' }, osm: ['italian', 'pasta', 'italian_pizza'] },
  { key: 'pizza', label: { en: 'Pizza', fr: 'Pizza', he: 'פיצה', ru: 'Пицца' }, osm: ['pizza'] },
  { key: 'japanese', label: { en: 'Japanese & sushi', fr: 'Japonaise et sushis', he: 'יפנית וסושי', ru: 'Японская и суши' }, osm: ['japanese', 'sushi', 'ramen', 'noodle'] },
  { key: 'asian', label: { en: 'Asian', fr: 'Asiatique', he: 'אסייתית', ru: 'Азиатская' }, osm: ['asian', 'chinese', 'thai', 'vietnamese', 'korean', 'indian', 'noodle_bar', 'poke'] },
  { key: 'seafood', label: { en: 'Fish & seafood', fr: 'Poissons et fruits de mer', he: 'דגים ופירות ים', ru: 'Рыба и морепродукты' }, osm: ['seafood', 'fish', 'fish_and_chips'] },
  { key: 'steak', label: { en: 'Grill & steak', fr: 'Grill et viandes', he: 'גריל ובשרים', ru: 'Гриль и стейки' }, osm: ['steak_house', 'grill', 'bbq', 'meat', 'barbecue'] },
  { key: 'burger', label: { en: 'Burgers', fr: 'Burgers', he: 'המבורגר', ru: 'Бургеры' }, osm: ['burger', 'american'] },
  { key: 'french', label: { en: 'French', fr: 'Française', he: 'צרפתית', ru: 'Французская' }, osm: ['french', 'bistro', 'brasserie'] },
  { key: 'fine-dining', label: { en: 'Fine dining', fr: 'Gastronomique', he: 'גורמה', ru: 'Высокая кухня' }, osm: ['fine_dining', 'gourmet', 'tasting_menu'] },
  { key: 'vegetarian', label: { en: 'Vegetarian & vegan', fr: 'Végétarienne et végane', he: 'צמחונית וטבעונית', ru: 'Вегетарианская' }, osm: ['vegetarian', 'vegan', 'healthy', 'salad'] },
  { key: 'dairy-cafe', label: { en: 'Dairy & brunch', fr: 'Laitier et brunch', he: 'חלבי ובראנץ׳', ru: 'Молочная кухня и бранч' }, osm: ['breakfast', 'brunch', 'dairy', 'coffee_shop', 'cafe'] },
  { key: 'bakery', label: { en: 'Bakery & desserts', fr: 'Boulangerie et desserts', he: 'מאפה וקינוחים', ru: 'Выпечка и десерты' }, osm: ['bakery', 'dessert', 'ice_cream', 'cake', 'pastry', 'chocolate', 'bagel', 'crepe', 'donut', 'frozen_yogurt'] },
  { key: 'sandwich', label: { en: 'Sandwiches', fr: 'Sandwichs', he: 'כריכים', ru: 'Сэндвичи' }, osm: ['sandwich', 'deli', 'toast'] },
  { key: 'international', label: { en: 'International', fr: 'Internationale', he: 'בינלאומית', ru: 'Интернациональная' }, osm: ['international', 'regional', 'fusion', 'mexican', 'latin_american', 'european', 'russian', 'ukrainian', 'georgian', 'ethiopian', 'eritrean', 'brazilian', 'argentinian', 'empanada'] },
];

const INDEX = Object.fromEntries(CUISINES.flatMap((c) => c.osm.map((o) => [o, c.key])));
export function cuisineKey(value, amenity) {
  const v = String(value || '').toLowerCase().replace(/\s+/g, '_');
  if (!v) return null;
  return INDEX[v] || (amenity === 'fast_food' ? 'street-food' : 'international');
}
