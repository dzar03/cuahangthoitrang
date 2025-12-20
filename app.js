// 1. Khai báo các thư viện (PHẢI LUÔN Ở TRÊN CÙNG)
var express = require('express');
var path = require('path');
var favicon = require('serve-favicon');
var logger = require('morgan');
var cookieParser = require('cookie-parser');
var session = require('express-session');
var bodyParser = require('body-parser');
var mongoose = require('mongoose'); 
var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;
var bcrypt = require('bcryptjs');
var expressValidator = require('express-validator');
var flash = require('connect-flash');

// 2. Khởi tạo ứng dụng App (PHẢI TRƯỚC KHI SỬ DỤNG app.use)
var app = express();

// 3. Khai báo các Routes
var index = require('./routes/index');
var users = require('./routes/users');
var admin = require('./routes/admin');
var cate = require('./routes/cate');
var product = require('./routes/product');
var cart = require('./routes/cart');

// 4. Cấu hình view engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// 5. Kết nối Database (Đã dọn dẹp đoạn trùng lặp)
const dbUrl = process.env.MONGODB_URI;

if (!dbUrl) {
    console.error("LỖI: Chưa có biến MONGODB_URI trên Vercel Settings!");
} else {
    mongoose.connect(dbUrl, { 
        useNewUrlParser: true, 
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000 
    })
    .then(() => console.log("=> Kết nối MongoDB Atlas thành công!"))
    .catch(err => console.error("=> Lỗi kết nối DB:", err));
}

// 6. Các Middleware cấu hình hệ thống
// Chỉ sử dụng favicon nếu file tồn tại để tránh lỗi 404/500
try {
    app.use(favicon(path.join(__dirname, 'public', 'favicon.ico')));
} catch (e) {
    console.log("Favicon không tìm thấy, bỏ qua...");
}

app.use(logger('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(expressValidator({
  errorFormatter: function(param, msg, value) {
      var namespace = param.split('.')
      , root    = namespace.shift()
      , formParam = root;

    while(namespace.length) {
      formParam += '[' + namespace.shift() + ']';
    }
    return {
      param : formParam,
      msg   : msg,
      value : value
    };
  }
}));

app.use(session({
  secret: 'chauminhthien',
  resave: true,
  key: 'user',
  saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());

app.use(flash());
app.use(function(req, res, next){
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  next();
});

// 7. Định nghĩa các đường dẫn (Routes)
app.use('/', index);
app.use('/users', users);
app.use('/admin', admin);
app.use('/admin/cate', cate);
app.use('/admin/product', product);
app.use('/admin/cart', cart);

// 8. Xử lý lỗi 404
app.use(function(req, res, next) {
  var err = new Error('Not Found');
  err.status = 404;
  next(err);
});

// 9. Xử lý lỗi hệ thống 500
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

// 10. Xuất app để Vercel sử dụng
module.exports = app;