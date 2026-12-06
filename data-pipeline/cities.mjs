// Cities covered by the catalog, with the share of restaurants aimed for
// (the brief's indicative split; accuracy comes first) and a bounding box
// [south, west, north, east] used to query OpenStreetMap.
export const CITIES = [
  { key: 'jerusalem', target: 25, bbox: [31.72, 35.15, 31.83, 35.27], name: { en: 'Jerusalem', fr: 'Jérusalem', he: 'ירושלים', ru: 'Иерусалим' } },
  { key: 'tel-aviv', target: 30, bbox: [32.03, 34.74, 32.13, 34.83], name: { en: 'Tel Aviv-Yafo', fr: 'Tel-Aviv-Jaffa', he: 'תל אביב-יפו', ru: 'Тель-Авив-Яффо' } },
  { key: 'haifa', target: 10, bbox: [32.76, 34.95, 32.84, 35.05], name: { en: 'Haifa', fr: 'Haïfa', he: 'חיפה', ru: 'Хайфа' } },
  { key: 'herzliya', target: 8, bbox: [32.15, 34.77, 32.19, 34.86], name: { en: 'Herzliya', fr: 'Herzliya', he: 'הרצליה', ru: 'Герцлия' } },
  { key: 'netanya', target: 8, bbox: [32.27, 34.83, 32.35, 34.88], name: { en: 'Netanya', fr: 'Netanya', he: 'נתניה', ru: 'Нетания' } },
  { key: 'eilat', target: 8, bbox: [29.53, 34.9, 29.58, 34.98], name: { en: 'Eilat', fr: 'Eilat', he: 'אילת', ru: 'Эйлат' } },
  { key: 'ashdod', target: 6, bbox: [31.76, 34.62, 31.84, 34.69], name: { en: 'Ashdod', fr: 'Ashdod', he: 'אשדוד', ru: 'Ашдод' } },
  { key: 'rishon-lezion', target: 5, bbox: [31.94, 34.73, 32.0, 34.83], name: { en: 'Rishon LeZion', fr: 'Rishon LeZion', he: 'ראשון לציון', ru: 'Ришон-ле-Цион' } },
  { key: 'beersheba', target: 5, bbox: [31.22, 34.76, 31.28, 34.82], name: { en: 'Beersheba', fr: 'Beer-Sheva', he: 'באר שבע', ru: 'Беэр-Шева' } },
];
