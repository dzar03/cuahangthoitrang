var express = require('express');
var router = express.Router();
var Cate = require('../model/Cate.js');
var User = require('../model/User.js');
var bcrypt = require('bcryptjs');
var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;

// --- CẤU HÌNH PASSPORT STRATEGY ---
// Chuyển sang dùng async/await để phù hợp với Mongoose mới
passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password'
}, async function(username, password, done) {
    try {
        const user = await User.findOne({ email: username });
        if (!user) {
            return done(null, false, { message: 'Tài khoản không tồn tại.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (isMatch) {
            return done(null, user);
        } else {
            return done(null, false, { message: 'Mật khẩu không đúng.' });
        }
    } catch (err) {
        return done(err);
    }
}));

passport.serializeUser(function(user, done) {
    done(null, user.id);
});

passport.deserializeUser(async function(id, done) {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// --- CÁC ROUTES ---

// 1. Trang chủ Admin (Yêu cầu đăng nhập)
router.get('/', checkAdmin, function(req, res) {
    res.render('admin/main/index', { user: req.user });
});

// 2. Giao diện Đăng nhập
router.get('/dang-nhap.html', function(req, res) {
    // Hiển thị flash message nếu đăng nhập sai
    res.render('admin/login/index', { 
        errors: req.flash('error'),
        layout: false // Thường trang login không dùng chung header/footer với admin
    });
});

// 3. Xử lý Đăng nhập
router.post('/dang-nhap.html',
    passport.authenticate('local', { 
        successRedirect: '/admin',
        failureRedirect: '/admin/dang-nhap.html',
        failureFlash: true 
    })
);

// 4. Đăng xuất
router.get('/dang-xuat.html', function (req, res, next) {
    req.logout(function(err) {
        if (err) { return next(err); }
        res.redirect('/admin/dang-nhap.html');
    });
});

// API lấy thông tin user hiện tại
router.post('/getUser', checkAdmin, function (req, res) {
    res.json(req.user);
});

// --- MIDDLEWARE KIỂM TRA QUYỀN ---
function checkAdmin(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/admin/dang-nhap.html');
}

module.exports = router;