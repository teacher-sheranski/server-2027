import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";
// Authorization
// Authentication

// בדיקת הרשאות

// אם נכנסתי למערכת
export const auth = (req, res, next) => {
    try {
        const { authorization } = req.headers;
        if (typeof authorization !== "string") {
            throw new Error("missing authorization header");
        }

        const [scheme, token, ...extra] = authorization.trim().split(/\s+/);
        if (scheme?.toLowerCase() !== "bearer" || !token || extra.length > 0) {
            throw new Error("invalid authorization header");
        }

        const JWT_SECRET = env.JWT_SECRET;
        const user = jwt.verify(token, JWT_SECRET);

        // הוספנו את האוביקט של ההרשאות - קוד משתמש ותפקיד לאוביקט הבקשה
        req.userData = user; // { _id, role }
        // מעביר למידלוואר הבא
        next();
    } catch (error) {
        throw new AppError('auth invalid', 401, 'auth');
    }
};

// האם יש הרשאת מנהל
// אם יש כמה סוגי הרשאות באתר - פעולות שמורשות למנהל, פעולות למורה, פעולות לתלמיד
// שיקבל את ההרשאה middleware creator במקום לשכפל ניצור
export const authAdmin = (req, res, next) => {
    if (req.userData?.role !== 'admin') {
        // רשום למערכת עם הרשאה אחרת
        throw new AppError('auth invalid', 403, 'auth');
    }
    next();
};