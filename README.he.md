# Flavors of Israel

[English](README.md) · [Français](README.fr.md) · **עברית**

[![CI](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml)

<div dir="rtl">

מדריך ל-103 מסעדות אמיתיות ו-35 בתי קפה ב-9 ערים בישראל, שנבנה מנתונים פתוחים, עם מפה, עוזר בשפה פשוטה ומתכנן ערב.

<a href="https://flavors-of-israel.onrender.com"><img src="docs/screenshot.jpg" alt="דף הבית של Flavors of Israel: חיפוש בשפה פשוטה עם Flavors AI" width="100%"></a>

**[הדגמה חיה ← flavors-of-israel.onrender.com](https://flavors-of-israel.onrender.com)** · אתר סטטי, תמיד זמין

## סקירה

זה התחיל כפרויקט המסעדות שלי ב-HackerU. דמו מלא במסעדות מומצאות לא מראה הרבה, אז בניתי אותו מחדש סביב מקומות אמיתיים. הקטלוג מגיע היום מ-OpenStreetMap, כל קישור לאתר נבדק, וכל מה שמוערך מסומן כהערכה.

## יכולות עיקריות

- **חיפוש וסינון**: עיר, מטבח, כשרות, טווח תקציב, מרפסת, נגישות ועוד. כל סינון נשמר ב-URL.
- **מפה**: Leaflet עם אריחי OpenStreetMap, קיבוץ נקודות, "חפש באזור הזה", וניווט ב-Google Maps, Waze או Apple Maps.
- **Flavors AI**: עוזר מקומי שמבוסס על כללים. הוא קורא בקשה כמו "ארוחת ערב ל-4 בתל אביב, כשר, 600 ₪" ואומר אילו קריטריונים כל הצעה עומדת בהם ומה עוד צריך לבדוק. בלי מודל שפה.
- **תכנון ערב**, השוואה של עד 4 מקומות, ודמו הזמנת שולחן שמסומן כהדמיה.
- **מצב אורח**: מועדפים, רשימות והיסטוריה נשמרים בדפדפן, בלי חשבון. חשבונות, תפקידים ופיקוח עוברים דרך ה-API.
- אנגלית, צרפתית ועברית (מימין לשמאל).

## טכנולוגיות

</div>

<p><img src="https://skillicons.dev/icons?i=js,react,vite,tailwind,nodejs,express,mongodb,jest,vitest,githubactions" alt="JavaScript, React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, GitHub Actions" height="40"></p>

<div dir="rtl">

| שכבה | טכנולוגיות |
| --- | --- |
| ווב | React 19, Vite, React Router 7, Tailwind CSS, Zustand, i18next, Framer Motion, Leaflet |
| API | Node.js 22, Express 4, Mongoose 9, JWT, bcrypt, Joi, Helmet, express-rate-limit, Cloudinary |
| נתונים | MongoDB Atlas; קטלוג שנבנה מ-OpenStreetMap ‏(ODbL) |
| בדיקות ואחסון | Jest + Supertest, Vitest, Playwright, GitHub Actions, Render |

## איך זה עובד

1. **בניית הנתונים.** `data-pipeline/osm-extract.mjs` מוריד מסעדות ובתי קפה מ-OpenStreetMap. `build-catalog.mjs` מנקה אותם, מוסיף מטבח ועיר, וכותב את `frontend/src/data/v3/catalog.json`. GitHub Action יכול להריץ את כל התהליך.
2. **גלישה.** הקטלוג מגיע עם האתר, כך שהדפים אף פעם לא מחכים ל-API ולא נשארים ריקים כשהשרת החינמי ישן. `filterRestaurants` ו-`sortRestaurants` ‏(`features/discovery/search.js`) מפעילים את הסינונים שנקראים מה-URL.
3. **שאלה לעוזר.** `interpret()` ‏(`features/discovery/assistant.js`) הופך את המשפט לקריטריונים: עיר, מספר אנשים, תקציב, כשרות, אירוע. `recommend()` מדרג כל מקום לפי הקריטריונים ומחזיר את הנימוקים.
4. **חשבונות.** הרשמה והתחברות עוברות דרך ה-API של Express, שמחזיר JWT. מסעדות שמשתמשים מוסיפים נשמרות ב-MongoDB *בהמתנה* עד שמנהל מאשר אותן. במצב דמו, ה-API מאפס את נתוני הדמו בהפעלה, פעם ביום (`lib/demoSeed.js`).

## ארכיטקטורה

</div>

```
frontend/src/
├── data/v3/             the catalogue (generated, committed)
├── features/discovery/  search, map, assistant, evening planner, booking demo
├── pages/, components/  screens and shared UI
├── store/               Zustand stores (sign-in, favourites)
└── i18n/                English, French, Hebrew
backend/
├── routes/              auth, users, restaurants, dishes, recipes, posts, admin, demo
├── controllers/, services/, middleware/
└── models/              Mongoose schemas
data-pipeline/           OpenStreetMap extract → catalogue
```

<div dir="rtl">

## הרצה מקומית

</div>

```bash
npm run install:all
cp backend/.env.example backend/.env          # MONGODB_URI, JWT_SECRET (32+ characters), CLIENT_URL
cp frontend/.env.example frontend/.env.local
npm run seed:demo
npm run dev:api     # http://localhost:5000
npm run dev:web     # http://localhost:5173
```

<div dir="rtl">

האתר עובד גם בלי ה-API, על הקטלוג המובנה.

## בדיקות

</div>

```bash
cd backend && npm test               # 60 API tests (database tests need MongoDB; CI starts one)
cd frontend && npm run test:unit     # 32 unit tests
cd frontend && npm run test:e2e      # 23 Playwright tests on the production build
```

<div dir="rtl">

ה-CI מריץ lint ואת שלוש הסוויטות בכל push, וגם CodeQL.

## מצב הפרויקט

**אפליקציה עובדת עם נתונים פתוחים אמיתיים, באוויר.** בחרתי את גישת הנתונים ואת היכולות; עוזרי קוד מבוססי AI עזרו לכתוב את הקוד ואת הבדיקות. אני עובר על הכול, מעלה לאוויר ומתחזק את האפליקציה.

מגבלות ידועות: התקציבים הם הערכות לפי סוג המקום, המרחקים בקו אווירי, ההזמנה היא הדמיה, ונתוני OpenStreetMap יכולים להיות חלקיים (שדות חסרים מוצגים כ"לבדיקה"). האפליקציה לא מציגה דירוגים או ביקורות.

## דמו חי

- אתר: **https://flavors-of-israel.onrender.com** (אתר סטטי, תמיד זמין)
- API: https://restaurant-app-wm0p.onrender.com/api/health (הקריאה הראשונה יכולה לקחת עד דקה)

© Shay Acoca. נתוני המסעדות © תורמי OpenStreetMap ‏(ODbL); קרדיטים לתמונות בכל דף.

</div>
