# בדיקות יחידה בפרויקט

## סביבת הבדיקות

הפרויקט משתמש ב-Vitest. קובצי הבדיקה מסתיימים ב-`.test.js` ונמצאים לצד קובץ
המקור שהם בודקים. התקנת התלויות נעשית באמצעות `npm ci`; הרצת כל הבדיקות:

```bash
npm test
```

הבדיקות אינן מפעילות את `app.js`, שרת Express או חיבור MongoDB. בדיקות
controllers מבודדות את מודלי Mongoose ב-mocks, ובדיקות המודלים קוראות למטא-נתונים
של הסכמות או למתודות בלי לשמור מסמכים במסד.

GitHub Actions מריץ את `npm ci` ואת `npm test` בכל push ובכל pull request
באמצעות [workflow הבדיקות](./.github/workflows/tests.yml).

## היקף הכיסוי

הבדיקות מכסות:

- סכמות Joi של מוצרים, משתמשים והזמנות, לרבות קלט תקין/שגוי, שדות חובה,
  גבולות מספריים, ברירות מחדל והשוואת סיסמאות חוזרות.
- `AppError` ויצירת token שניתן לאמת מקומית.
- middlewares של אימות והרשאת מנהל, ולידציית Joi, טיפול בשגיאות ונתיב לא קיים.
- controllers של מוצרים, הזמנות ומשתמשים: דפדוף, תוצאות, שגיאות, יצירה,
  עדכון ומחיקה, הרשמה והתחברות.
- סכמות Mongoose וערכי enum/default, וכן מתודת השוואת הסיסמה ללא חיבור למסד.

ה-hook לשמירת סיסמה ב-`user.model.js` אינו נבדק: בדיקה מבודדת ואמינה שלו דורשת
גישה ל-hook של Mongoose, ובנוסף קיימת אי-התאמה בין הערך שמועבר ל-`bcrypt.genSalt`
לבין `SALT_ROUNDS`. גם `updatePassword` אינו נבדק משום שהוא stub ריק.

## פערים מול החוזה המבוקש

הבדיקות הנוכחיות כבר מכסות את כלל ההתחברות המחייב בדיוק אחד מבין `username`
ו-`email`, ואת ספירת ההזמנות לפי המשתמש המחובר.

מספר פערים בקוד ובכיסוי עדיין אינם מטופלים:

- `config/env.js` עלול לחשב `NaN` עבור `SALT_ROUNDS` כאשר משתנה הסביבה חסר.
- ה-hook לשמירת הסיסמה ב-`user.model.js` אינו נבדק באופן ישיר.
- `updatePassword` ב-user controller אינו ממומש כרגע.
- אין עדיין בדיקות HTTP, Routes או מסד נתונים אמיתי.
- ה-hook לשמירת הסיסמה והפונקציה `updatePassword` עדיין אינם מכוסים.

המלצות מפורטות נמצאות ב-[TEST_RECOMMENDATIONS_HE.md](./TEST_RECOMMENDATIONS_HE.md).

## תוצאת הרצה בפועל

בהרצה האחרונה של `npm test`:

```text
Test Files  14 passed (14)
Tests       55 passed (55)
```

## תוצאת מדידת הכיסוי

הרצת `npm run test:coverage` הניבה:

```text
Statements   : 94.07% (127/135)
Branches     : 89.47% (51/57)
Functions    : 91.66% (22/24)
Lines        : 94.69% (125/132)
```

פירוט לפי שכבות:

- Controllers: 96.29% Statements, 92.10% Branches
- Config: 100% Statements, 87.50% Branches
- Models: 66.66% Statements, 0% Branches
- כיסוי כולל נמוך במיוחד ב-`user.model.js`, בעיקר עבור hook ההצפנה והמתודות.

מסמך GitHub Actions מריץ את הבדיקות עם כיסוי ומעלה את תיקיית הדוח כ-artifact.

בדיקות HTTP, routes/app ומסד נתונים אמיתי נדחות לשלב אינטגרציה נפרד.
