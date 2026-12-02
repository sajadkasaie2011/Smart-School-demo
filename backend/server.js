require("dotenv").config();

const express = require("express");
const session = require("express-session");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

// اتصال Frontend به Backend
app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// مدیریت نشست کاربران (مناسب محیط توسعه)
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 1000 * 60 * 60 * 2
    }
}));

// تست سلامت سرور
app.get("/", (req, res) => {
    res.json({
        message: "Smart School Backend is running!",
        status: "OK"
    });
});

// ثبت نام
app.post("/api/auth/register", async (req, res) => {
    try {
        const {
            fullname,
            username,
            password,
            role,
            school_code
        } = req.body;

        if (!fullname || !username || !password || !role) {
            return res.status(400).json({
                message: "لطفاً فیلدهای ضروری را تکمیل کنید."
            });
        }

        if (username.trim().length < 3) {
            return res.status(400).json({
                message: "نام کاربری باید حداقل ۳ کاراکتر باشد."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "رمز عبور باید حداقل ۸ کاراکتر باشد."
            });
        }

        if (!["student", "teacher"].includes(role)) {
            return res.status(400).json({
                message: "نقش کاربری معتبر نیست."
            });
        }

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE username = ?"
        ).get(username.trim());

        if (existingUser) {
            return res.status(409).json({
                message: "این نام کاربری قبلاً ثبت شده است."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = db.prepare(`
            INSERT INTO users
            (fullname, username, password, role, school_code)
            VALUES (?, ?, ?, ?, ?)
        `).run(
            fullname.trim(),
            username.trim(),
            hashedPassword,
            role,
            school_code || null
        );

        res.status(201).json({
            message: "ثبت‌نام با موفقیت انجام شد.",
            userId: result.lastInsertRowid
        });

    } catch (error) {
        console.error("Register error:", error);

        res.status(500).json({
            message: "خطای سرور هنگام ثبت‌نام."
        });
    }
});

// ورود
app.post("/api/auth/login", async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: "نام کاربری و رمز عبور را وارد کنید."
            });
        }

        const user = db.prepare(
            "SELECT * FROM users WHERE username = ?"
        ).get(username.trim());

        if (!user) {
            return res.status(401).json({
                message: "نام کاربری یا رمز عبور اشتباه است."
            });
        }

        const passwordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordValid) {
            return res.status(401).json({
                message: "نام کاربری یا رمز عبور اشتباه است."
            });
        }

        if (user.role !== role) {
    return res.status(403).json({
        message: "نوع حساب کاربری انتخاب‌شده با حساب شما مطابقت ندارد."
            });
        }

        req.session.user = {
            id: user.id,
            fullname: user.fullname,
            username: user.username,
            role: user.role
        };

        res.json({
            message: "ورود موفقیت‌آمیز بود.",
            user: req.session.user
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "خطا هنگام ورود به سامانه."
        });
    }
});

// بررسی نشست کاربر
app.get("/api/auth/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "وارد حساب کاربری نشده‌اید."
        });
    }

    res.json({
        user: req.session.user
    });
});

// خروج از حساب
app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "خطا هنگام خروج."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "با موفقیت خارج شدید."
        });
    });
});

// اجرای سرور
app.listen(PORT, () => {
    console.log(`Smart School backend running at http://localhost:${PORT}`);
});