var express = require('express');
var router = express.Router();
var User = require('../model/User.js');
var bcrypt = require('bcryptjs');
var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;

// --- CẤU HÌNH PASSPORT STRATEGY ---
passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password'
}, async function(username, password, done) {
    try {
        // Luôn chuyển email về chữ thường để so khớp chính xác
        const user = await User.findOne({ email: username.toLowerCase() });
        if (!user) {
            return done(null, false, { message: 'Tài khoản không tồn tại.' });
        }
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            return done(null, user); // Đăng nhập thành công
        } else {
            return done(null, false, { message: 'Mật khẩu không đúng.' });
        }
    } catch (err) {
        return done(err);
    }
}));

// QUAN TRỌNG: Lưu _id của MongoDB vào Session
passport.serializeUser((user, done) => {
    done(null, user._id); 
});

// QUAN TRỌNG: Lấy lại thông tin user từ _id đã lưu trong Session
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// --- CÁC ROUTES ---

// 1. Trang chủ Admin (Chỉ vào được khi đã login)
router.get('/', checkAdmin, function(req, res) {
    res.render('admin/main/index', { user: req.user });
});

// 2. Giao diện Đăng nhập
router.get('/login', function(req, res) {
    res.render('admin/login/index', { 
        error: req.flash('error'), // Hiển thị lỗi từ Passport
        layout: false 
    });
});

// 3. Xử lý Đăng nhập
router.post('/login',
    passport.authenticate('local', { 
        successRedirect: '/admin',      
        failureRedirect: '/admin/login', 
        failureFlash: true               
    })
);

// 4. Giao diện Đăng ký
router.get('/register', function(req, res) {
    res.render('admin/login/register', { 
        layout: false, 
        errors: req.flash('error') 
    });
});

// 5. Xử lý Đăng ký
router.post('/register', async function(req, res) {
    try {
        const { fullname, email, password, repassword } = req.body;

        if (password !== repassword) {
            req.flash('error', 'Mật khẩu nhập lại không khớp!');
            return res.redirect('/admin/register');
        }

        const userExist = await User.findOne({ email: email.toLowerCase() });
        if (userExist) {
            req.flash('error', 'Email này đã được đăng ký!');
            return res.redirect('/admin/register');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            fullname,
            email: email.toLowerCase(),
            password: hashedPassword,
            img: "default.png"
        });

        await newUser.save();
        req.flash('success_msg', 'Đăng ký thành công! Hãy đăng nhập.');
        res.redirect('/admin/login');

    } catch (err) {
        req.flash('error', 'Lỗi hệ thống khi đăng ký.');
        res.redirect('/admin/register');
    }
});

// 6. Đăng xuất
router.get('/dang-xuat.html', function (req, res, next) {
    req.logout(function(err) {
        if (err) return next(err);
        res.redirect('/admin/login');
    });
});

// --- MIDDLEWARE KIỂM TRA QUYỀN ---
function checkAdmin(req, res, next) {
    if (req.isAuthenticated()) {
        return next(); // Cho phép vào trang Admin
    }
    // Nếu chưa đăng nhập, đá về trang Login
    res.redirect('/admin/login');
}

module.exports = router;