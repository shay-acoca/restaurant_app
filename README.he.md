<div dir="rtl">

# Flavors of Israel

[English](README.md) · [Français](README.fr.md) · **עברית**

[![CI](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml)

מדריך ל-103 מסעדות אמיתיות ו-35 בתי קפה ב-9 ערים בישראל, שנבנה מנתונים פתוחים, עם מפה, עוזר שמבין בקשות בשפה רגילה ומתכנן ערב.

**דמו חי:** https://flavors-of-israel.onrender.com (אתר סטטי, זמין תמיד)
**API:** https://restaurant-app-wm0p.onrender.com/api/health (שרת חינמי: הקריאה הראשונה עשויה לקחת עד דקה)

## למה בניתי את זה

זה התחיל כפרויקט המסעדות שלי ב-HackerU. אחר כך בניתי אותו מחדש סביב נתונים אמיתיים, כי דמו מלא במסעדות מומצאות לא מראה הרבה. גרסה 3 משתמשת ברשומות של OpenStreetMap, בודקת כל קישור לאתר ואומרת בבירור מה מוערך.

## יכולות עיקריות

- **קטלוג וחיפוש**: עיר, מטבח, כשרות, טווח תקציב, מרפסת, נגישות ועוד, באנגלית, צרפתית או עברית. כל מסנן נשמר בכתובת.
- **מפה**: ‏Leaflet עם אריחי OpenStreetMap, קיבוץ, "חיפוש באזור הזה", ומסלולים ב-Google Maps, ‏Waze או Apple Maps.
- **Flavors AI**: עוזר מקומי מבוסס חוקים שקורא בקשה ("ארוחת ערב ל-4 בתל אביב, כשר, 600 ₪") ואומר לכל הצעה אילו קריטריונים היא עומדת בהם ומה עוד צריך לבדוק. בלי מודל שפה.
- **תכנון הערב**, השוואה של עד 4 מקומות, ו**הדגמת הזמנת שולחן** שמוצגת בבירור כסימולציה.
- **מצב אורח**: מועדפים, רשימות והיסטוריה בדפדפן, בלי חשבון. חשבונות, תפקידים ופיקוח עוברים דרך ה-API.
- אנגלית, צרפתית ועברית (מימין לשמאל).

## טכנולוגיות

- **ווב:** React 19, ‏Vite, ‏React Router 7, ‏Tailwind CSS, ‏Zustand, ‏i18next, ‏Framer Motion, ‏Leaflet
- **API:** Node.js 22, ‏Express 4, ‏Mongoose 8, ‏JWT, ‏bcrypt, ‏Joi, ‏Helmet, ‏express-rate-limit, ‏Cloudinary
- **נתונים:** MongoDB Atlas; הקטלוג נבנה מ-OpenStreetMap ‏(ODbL)
- **בדיקות:** Jest + Supertest, ‏Vitest, ‏Playwright
- **אירוח:** Render (אתר סטטי + שירות ווב), ‏GitHub Actions

## איך זה עובד

- `frontend/src/data` הוא מקור האמת של הקטלוג. הוא מגיע עם האתר, כך ששום דף לא מחכה ל-API ולא נשאר ריק כשה-API ישן.
- `data-pipeline/` בונה מחדש את הקטלוג מתוך קובץ OpenStreetMap (‏GitHub Action).
- ה-API ‏(`backend/`) מטפל בחשבונות, תפקידים, פיקוח (מסעדה חדשה ממתינה עד שמנהל מאשר אותה) וסשן דמו שמתאפס מעצמו.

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

אפליקציית הווב עובדת גם בלי ה-API, עם הקטלוג המובנה.

## בדיקות

</div>

```bash
cd backend && npm test
cd frontend && npm run test:unit
cd frontend && npm run test:e2e
```

<div dir="rtl">

ה-CI מריץ lint, בדיקות יחידה, בדיקות API ובדיקות קצה לקצה, וגם CodeQL.

## מגבלות ידועות

- התקציבים הם הערכות לפי סוג המקום ומסומנים ככאלה. אין דירוגים או ביקורות.
- המרחקים הם בקו אווירי.
- הזמנת השולחן היא סימולציה: להזמנה אמיתית פונים לטלפון או לאתר הרשמי של המסעדה.
- נתוני OpenStreetMap עלולים להיות חסרים. שדות חסרים מסומנים "לבדיקה".

## איך עבדתי

בחרתי את גישת הנתונים ואת היכולות. עוזרי קוד מבוססי AI ‏(Claude) עזרו לכתוב את הקוד והבדיקות. אני עובר על האפליקציה, מעלה אותה לאוויר ומתחזק אותה.

© Shay Acoca. נתוני המסעדות © תורמי OpenStreetMap ‏(ODbL); קרדיטים לתמונות בכל דף.

</div>
