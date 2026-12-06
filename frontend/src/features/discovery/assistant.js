// Flavors AI: a local, rule-based assistant. It reads a request written in
// English, French, Hebrew or Russian, extracts criteria with plain keyword
// rules, then ranks the real catalog and explains every match. No language
// model and no paid API: `interpret` is the module a future LLM could replace.
import { distanceKm } from './geo';

const fold = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');

const CITY_WORDS = {
  jerusalem: ['jerusalem', 'jerusalem', 'yerushalayim', 'ירושלים', 'иерусалим'],
  'tel-aviv': [
    'tel aviv',
    'tel-aviv',
    'telaviv',
    'jaffa',
    'yafo',
    'תל אביב',
    'יפו',
    'тель-авив',
    'тель авив',
    'яффо',
  ],
  haifa: ['haifa', 'haïfa', 'חיפה', 'хайфа'],
  herzliya: ['herzliya', 'herzlia', 'הרצליה', 'герцлия'],
  netanya: ['netanya', 'natanya', 'נתניה', 'нетания'],
  eilat: ['eilat', 'אילת', 'эйлат'],
  ashdod: ['ashdod', 'אשדוד', 'ашдод'],
  'rishon-lezion': ['rishon', 'rishon lezion', 'ראשון לציון', 'ришон'],
  beersheba: ['beersheba', 'beer sheva', 'beer-sheva', "be'er sheva", 'באר שבע', 'беэр-шева'],
};
const CUISINE_WORDS = {
  japanese: ['sushi', 'japan', 'japon', 'ramen', 'סושי', 'יפני', 'суши'],
  italian: ['italian', 'italien', 'pasta', 'pâtes', 'pates', 'איטלקי', 'פסטה', 'итальян', 'паста'],
  pizza: ['pizza', 'פיצה', 'пицц'],
  'street-food': [
    'street food',
    'falafel',
    'shawarma',
    'sabich',
    'hummus',
    'houmous',
    'פלאפל',
    'שווארמה',
    'חומוס',
    'סביח',
    'фалафель',
    'шаурма',
    'хумус',
  ],
  'middle-eastern': ['middle eastern', 'oriental', 'moyen-orient', 'mizrahi', 'מזרחי', 'восточн'],
  israeli: ['israeli', 'israélien', 'israelien', 'ישראלי', 'израильск'],
  seafood: ['fish', 'seafood', 'poisson', 'fruits de mer', 'דגים', 'рыб', 'морепродукт'],
  steak: ['steak', 'meat', 'grill', 'viande', 'בשר', 'סטייק', 'мяс', 'стейк'],
  burger: ['burger', 'המבורגר', 'бургер'],
  asian: [
    'asian',
    'asiatique',
    'chinese',
    'chinois',
    'thai',
    'indian',
    'indien',
    'אסייתי',
    'סיני',
    'тайск',
    'азиат',
    'индийск',
  ],
  french: ['french', 'français', 'francais', 'bistro', 'צרפתי', 'франц'],
  vegetarian: [
    'vegetarian',
    'végétarien',
    'vegetarien',
    'vegan',
    'végan',
    'צמחוני',
    'טבעוני',
    'вегетариан',
    'веган',
  ],
  'dairy-cafe': [
    'brunch',
    'breakfast',
    'petit-déjeuner',
    'petit dejeuner',
    'dairy',
    'laitier',
    'בראנץ',
    'ארוחת בוקר',
    'חלבי',
    'завтрак',
    'бранч',
  ],
  'fine-dining': [
    'gastronomique',
    'fine dining',
    'gourmet',
    'tasting menu',
    'menu dégustation',
    'גורמה',
    'изысканн',
  ],
};
const OCCASIONS = {
  romantic: {
    words: [
      'romantic',
      'romantique',
      'date',
      'rendez-vous',
      'amoureux',
      'couple',
      'רומנטי',
      'דייט',
      'романтич',
      'свидани',
    ],
    prefers: {
      cuisines: ['fine-dining', 'french', 'italian', 'mediterranean', 'seafood', 'japanese'],
      features: ['terrace'],
    },
  },
  birthday: {
    words: ['birthday', 'anniversaire', 'יום הולדת', 'день рождения'],
    prefers: { features: ['phone'], cuisines: ['steak', 'italian', 'mediterranean', 'israeli'] },
  },
  family: {
    words: ['family', 'famille', 'kids', 'enfants', 'משפחה', 'ילדים', 'семь', 'дет'],
    prefers: { features: ['accessible'], cuisines: ['pizza', 'italian', 'israeli', 'burger'] },
  },
  friends: {
    words: ['friends', 'amis', 'חברים', 'друз'],
    prefers: { cuisines: ['street-food', 'burger', 'middle-eastern', 'israeli'] },
  },
  business: {
    words: ['business', 'professionnel', 'client', 'meeting', 'עסקי', 'делов'],
    prefers: {
      features: ['website', 'phone'],
      cuisines: ['fine-dining', 'french', 'mediterranean', 'seafood'],
    },
  },
  brunch: { words: ['brunch', 'בראנץ', 'бранч'], prefers: { cuisines: ['dairy-cafe'] } },
};
const FEATURE_WORDS = {
  terrace: [
    'terrace',
    'terrasse',
    'outdoor',
    'outside',
    'dehors',
    'מרפסת',
    'בחוץ',
    'террас',
    'на улице',
  ],
  accessible: ['wheelchair', 'accessible', 'fauteuil', 'נגיש', 'доступн'],
  vegan: ['vegan', 'végan', 'טבעוני', 'веган'],
  vegetarian: ['vegetarian', 'végétarien', 'vegetarien', 'צמחוני', 'вегетариан'],
};
const NUMBER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six_fr: 6,
  שניים: 2,
  שתיים: 2,
  שלושה: 3,
  ארבעה: 4,
  двое: 2,
  трое: 3,
  четверо: 4,
};

const has = (text, words) => words.some((w) => text.includes(fold(w)));

export function interpret(input) {
  const raw = String(input || '');
  const t = fold(raw);
  const c = {
    people: null,
    city: null,
    budgetTotal: null,
    budgetPerPerson: null,
    cuisines: [],
    kosher: null,
    occasion: null,
    features: [],
    time: null,
    notes: [],
  };

  for (const [key, words] of Object.entries(CITY_WORDS))
    if (has(t, words)) {
      c.city = key;
      break;
    }
  for (const [key, words] of Object.entries(CUISINE_WORDS)) if (has(t, words)) c.cuisines.push(key);
  for (const [key, o] of Object.entries(OCCASIONS))
    if (has(t, o.words)) {
      c.occasion = key;
      break;
    }
  for (const [key, words] of Object.entries(FEATURE_WORDS)) if (has(t, words)) c.features.push(key);
  if (/(non[ -]?casher|not kosher|non[ -]?kosher|לא כשר|некошер)/.test(t)) c.kosher = false;
  else if (/(casher|kosher|cacher|כשר|кошер)/.test(t)) c.kosher = true;

  // People: "2 personnes", "for 4", "nous sommes 3", "4 אנשים", "couple".
  const people =
    t.match(
      /(\d{1,2})\s*(people|persons|personnes|pers|guests|convives|אנשים|סועדים|человек|чел)/
    ) || t.match(/(?:for|pour|nous sommes|we are|table for|table pour)\s+(\d{1,2})\b/);
  if (people) c.people = Number(people[1]);
  else {
    for (const [w, n] of Object.entries(NUMBER_WORDS)) {
      const word = fold(w.replace('_fr', ''));
      if (
        new RegExp(`(^|\\s)${word}\\s+(people|persons|personnes|personnes?|אנשים|человек)`).test(t)
      ) {
        c.people = n;
        break;
      }
    }
    if (!c.people && /(couple|à deux|a deux|for two|pour deux|זוג|вдвоем|вдвоём)/.test(t))
      c.people = 2;
  }

  // Budget: "250 ₪", "350 shekels", "moins de 150 par personne", "budget 400".
  const money = [...t.matchAll(/(\d{2,5})\s*(₪|nis|ils|shekels?|sh|ש"ח|שח|шекел)/g)].map((m) =>
    Number(m[1])
  );
  const budgetWord = t.match(
    /(?:budget|moins de|under|less than|max(?:imum)?|jusqu'a|up to|עד|до)\s*(\d{2,5})/
  );
  const amount = money[0] ?? (budgetWord ? Number(budgetWord[1]) : null);
  if (amount) {
    const perPerson =
      /(par personne|per person|each|chacun|לאדם|לסועד|на человека|с человека)/.test(t);
    if (perPerson) c.budgetPerPerson = amount;
    else {
      c.budgetTotal = amount;
      if (c.people) c.budgetPerPerson = Math.round(amount / c.people);
    }
  }
  const time = t.match(/\b([01]?\d|2[0-3])[:h]([0-5]\d)?\b/);
  if (time && !money.includes(Number(time[1])))
    c.time = `${time[1].padStart(2, '0')}:${time[2] || '00'}`;
  if (c.budgetTotal && !c.people) c.notes.push('budget-total-without-people');
  return c;
}

// Ranking: each satisfied criterion is one point; nothing is invented. A
// request the data cannot settle (kosher unknown, no price data) is kept as
// "to confirm" instead of being counted as a match.
export function recommend(list, c, { origin = null, limit = 8 } = {}) {
  const prefs = c.occasion ? OCCASIONS[c.occasion].prefers : { cuisines: [], features: [] };
  const results = [];
  candidates: for (const r of list) {
    const matched = [];
    const unknown = [];
    if (c.city) {
      if (r.city !== c.city) continue;
      matched.push({ key: 'city' });
    }
    if (c.kosher === true) {
      if (r.kosher === 'not-kosher') continue;
      if (r.kosher === 'kosher') matched.push({ key: 'kosher' });
      else unknown.push('kosher');
    }
    if (c.kosher === false && r.kosher === 'kosher') continue;
    if (c.cuisines.length) {
      const hit = c.cuisines.filter((k) => r.cuisines.includes(k));
      if (!hit.length) continue;
      matched.push({ key: 'cuisine', values: hit });
    }
    if (c.budgetPerPerson) {
      const [low] = r.priceTier.range;
      if (low > c.budgetPerPerson) continue;
      matched.push({ key: 'budget', estimated: true, values: [r.priceTier.key] });
    }
    for (const f of c.features) {
      const ok =
        f === 'terrace'
          ? r.outdoorSeating
          : f === 'accessible'
            ? r.wheelchair === true
            : f === 'vegan'
              ? r.vegan
              : r.vegetarian || r.vegan || r.cuisines.includes('vegetarian');
      if (ok === true) matched.push({ key: 'feature', values: [f] });
      else if (ok == null) unknown.push(f);
      else continue candidates;
    }
    if (c.occasion) {
      const occHit =
        (prefs.cuisines || []).some((k) => r.cuisines.includes(k)) ||
        (prefs.features || []).some(
          (f) =>
            (f === 'terrace' && r.outdoorSeating) ||
            (f === 'accessible' && r.wheelchair === true) ||
            (f === 'phone' && r.phone) ||
            (f === 'website' && r.website)
        );
      if (occHit) matched.push({ key: 'occasion', values: [c.occasion], editorial: true });
    }
    if (!r.openingHours) unknown.push('hours');
    const km = origin ? distanceKm(origin, r.coordinates) : null;
    results.push({
      restaurant: r,
      matched,
      unknown,
      km,
      points:
        matched.length + (r.website ? 0.3 : 0) + (r.phone ? 0.2 : 0) - r.missing.length * 0.05,
    });
  }
  results.sort((a, b) => b.points - a.points || (a.km ?? 0) - (b.km ?? 0));
  return results.slice(0, limit);
}

export const OCCASION_KEYS = Object.keys(OCCASIONS);
