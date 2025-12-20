// 1. Khai báo thư viện
var express = require('express');
var path = require('path');
var favicon = require('serve-favicon');
var logger = require('morgan');
var cookieParser = require('cookie-parser');
var session = require('express-session');
var bodyParser = require('body-parser');
var mongoose = require('mongoose'); 
var passport = require('passport');
var flash = require('connect-flash');

var app = express();

// 2. View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// 3. Database
const dbUrl = process.env.MONGODB_URI || "mongodb+srv://dzar03:datpro2003@cluster0.s3y9moz.mongodb.net/webbanhang";
mongoose.connect(dbUrl)
  .then(() => console.log("=> Kết kết nối Database thành công!"))
  .catch(err => console.error("=> Lỗi kết nối DB:", err));

// 4. Middleware hệ thống
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

// 5. Cấu hình Session & Passport
app.use(session({
  secret: 'chauminhthien',
  resave: false,
  saveUninitialized: false
}));

app.use(flash()); // Flash phải đặt TRƯỚC Passport và Route
app.use(passport.initialize());
app.use(passport.session());

// Biến toàn cục
app.use(function(req, res, next){
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error'); 
    res.locals.errors = res.locals.error; 
    res.locals.user = req.user || null;
    next();
});

// 6. Routes
app.use('/admin/cate', require('./routes/cate'));
app.use('/admin/product', require('./routes/product'));
app.use('/admin/cart', require('./routes/cart'));
app.use('/admin', require('./routes/admin')); 
app.use('/users', require('./routes/users'));
app.use('/', require('./routes/index'));

// 7. Xử lý lỗi
app.use(function(req, res, next) {
  var err = new Error('Not Found');
  err.status = 404;
  next(err);
});

app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;