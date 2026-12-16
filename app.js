import express from 'express';
import cors from 'cors';

import { connectDB } from './config/db.js';
import productRouter from './routes/product.router.js';
import orderRouter from './routes/order.router.js';
import userRouter from './routes/user.router.js';
import { printMsg } from './middlewares/custom.middleware.js';
import { errorHandler, pathNotFound } from './middlewares/errors.middleware.js';
import { env } from './config/env.js';

// 1. יצירת שרת אקספרס
const app = express();

connectDB();

// הגדרות על השרת

// מקבל באדי מסוג אוביקט גייסון - { ... }
app.use(express.json());
// מקבל באדי מסוג טופס, אם רוצים להעלות תמונה/קובץ - FormData
app.use(express.urlencoded({ extended: true }));

// הרשאה לכל קליינט
app.use(cors());
// הרשאה לקליינט ספציפי
// app.use(cors({ origin: 'http://localhost:5173' }));

// 2. מה לעשות בכל ניתוב
app.get('/', (req, res) => {
    res.send('Hello From Server!!!!!!!!!!')
});

// יפעיל רק על מה שבא אח"כ
app.use(printMsg);

app.use('/products', productRouter);
app.use('/orders', orderRouter);
app.use('/users', userRouter);

// כתובת לא נמצאה
app.use(pathNotFound);

// catch - יתפוס את כל השגיאות
// חייב להיות בסוף
app.use(errorHandler);

// 3. הרצת השרת
// ?? - null/undefined כמו || עבור
const port = env.PORT;
app.listen(port, () => {
    // בפעם הראשונה שהשרת עולה
    console.log(`Server is running on http://localhost:${port}`);
});