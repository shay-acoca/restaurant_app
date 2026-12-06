// A short factual description, assembled only from verified fields.
import { CUISINES } from './cuisines.mjs';

const label = (key, lang) => CUISINES.find((c) => c.key === key)?.label[lang] || key;
const list = (items, lang) => {
  if (items.length < 2) return items.join('');
  const and = { en: 'and', fr: 'et', he: 'ו', ru: 'и' }[lang];
  return lang === 'he' ? `${items.slice(0, -1).join(', ')} ${and}${items.at(-1)}` : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`;
};

export function describe(r, city) {
  const kinds = {
    restaurant: { en: 'restaurant', fr: 'restaurant', he: 'מסעדה', ru: 'ресторан' },
    fast_food: { en: 'street-food counter', fr: 'comptoir de street food', he: 'דוכן אוכל רחוב', ru: 'заведение стритфуда' },
    cafe: { en: 'café', fr: 'café', he: 'בית קפה', ru: 'кафе' },
    ice_cream: { en: 'ice-cream parlour', fr: 'glacier', he: 'גלידרייה', ru: 'кафе-мороженое' },
  }[r.type] || { en: 'place', fr: 'adresse', he: 'מקום', ru: 'место' };
  const out = {};
  for (const lang of ['en', 'fr', 'he', 'ru']) {
    const cuisines = list(r.cuisines.slice(0, 3).map((c) => label(c, lang).toLowerCase()), lang);
    const where = [r.district, city.name[lang]].filter(Boolean).join(', ');
    const features = [];
    const F = {
      terrace: { en: 'outdoor seating', fr: 'une terrasse', he: 'ישיבה בחוץ', ru: 'места на улице' },
      access: { en: 'wheelchair access', fr: 'un accès en fauteuil roulant', he: 'נגישות לכיסא גלגלים', ru: 'доступ для инвалидных колясок' },
      veg: { en: 'vegetarian options', fr: 'des options végétariennes', he: 'אפשרויות צמחוניות', ru: 'вегетарианские блюда' },
      vegan: { en: 'vegan options', fr: 'des options véganes', he: 'אפשרויות טבעוניות', ru: 'веганские блюда' },
      takeaway: { en: 'takeaway', fr: 'la vente à emporter', he: 'טייק אוויי', ru: 'еду навынос' },
    };
    if (r.outdoorSeating) features.push(F.terrace[lang]);
    if (r.wheelchair === true) features.push(F.access[lang]);
    if (r.vegetarian) features.push(F.veg[lang]);
    if (r.vegan) features.push(F.vegan[lang]);
    if (r.takeaway) features.push(F.takeaway[lang]);
    const k = r.kosher === 'kosher' ? { en: 'It is listed as kosher', fr: 'Il est indiqué casher', he: 'המקום רשום ככשר', ru: 'Заведение указано как кошерное' }[lang]
      : r.kosher === 'not-kosher' ? { en: 'It is listed as not kosher', fr: 'Il est indiqué non casher', he: 'המקום רשום כלא כשר', ru: 'Заведение указано как некошерное' }[lang] : null;
    const s = {
      en: [`${r.name} is a ${cuisines ? `${cuisines} ` : ''}${kinds.en} in ${where}.`, k && `${k}${r.kosherCertification ? ` (${r.kosherCertification})` : ''}.`, features.length && `It offers ${list(features, 'en')}.`],
      fr: [`${r.name} est un ${kinds.fr}${cuisines ? ` de cuisine ${cuisines}` : ''} à ${where}.`, k && `${k}${r.kosherCertification ? ` (${r.kosherCertification})` : ''}.`, features.length && `On y trouve ${list(features, 'fr')}.`],
      he: [`${r.names.he || r.name} – ${kinds.he}${cuisines ? ` (${cuisines})` : ''} ב${where}.`, k && `${k}${r.kosherCertification ? ` (${r.kosherCertification})` : ''}.`, features.length && `יש במקום ${list(features, 'he')}.`],
      ru: [`${r.name} — ${kinds.ru}${cuisines ? ` (${cuisines})` : ''}, ${where}.`, k && `${k}${r.kosherCertification ? ` (${r.kosherCertification})` : ''}.`, features.length && `Есть ${list(features, 'ru')}.`],
    }[lang];
    out[lang] = s.filter(Boolean).join(' ');
  }
  return out;
}
