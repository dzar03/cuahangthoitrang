// 1. Khai báo các thư viện
var express = require('express');
var path = require('path');
var favicon = require('serve-favicon');
var logger = require('morgan');
var cookieParser = require('cookie-parser');
var session = require('express-session');
var bodyParser = require('body-parser');
var mongoose = require('mongoose'); 
var passport = require('passport');
var expressValidator = require('express-validator');
var flash = require('connect-flash');

// 2. Khởi tạo ứng dụng App
var app = express();

// 3. Cấu hình view engine (Đưa lên trên trước khi nạp Route)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// 4. Kết nối Database
// Đảm bảo dbUrl trỏ đúng vào database 'webbanhang' nếu dùng cục bộ
const dbUrl = process.env.MONGODB_URI || "mongodb+srv://dzar03:datpro2003@cluster0.s3y9moz.mongodb.net/webbanhang";
mongoose.connect(dbUrl)
  .then(() => console.log("=> Kết nối MongoDB thành công!"))
  .catch(err => console.error("=> Lỗi kết nối DB:", err));

// 5. CÁC MIDDLEWARE HỆ THỐNG (QUAN TRỌNG: Thứ tự phục vụ file tĩnh)

// ƯU TIÊN PHỤC VỤ FILE TĨNH ĐẦU TIÊN
// Điều này giúp trình duyệt tìm thấy /css/style.css, /js/jquery.js ngay lập tức
app.use(express.static(path.join(__dirname, 'public')));

app.use(logger('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());

// Cấu hình Session trước Passport
app.use(session({
  secret: 'chauminhthien',
  resave: true,
  key: 'user',
  saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());

// Express Validator
app.use(expressValidator({
  errorFormatter: function(param, msg, value) {
    var namespace = param.split('.'),
        root = namespace.shift(),
        formParam = root;
    while(namespace.length) {
      formParam += '[' + namespace.shift() + ']';
    }
    return { param : formParam, msg : msg, value : value };
  }
}));

app.use(flash());

// Biến toàn cục cho giao diện
app.use(function(req, res, next){
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.user || null;
  next();
});

// 6. Định nghĩa các đường dẫn (Routes)
// Nạp các route vào biến
var index = require('./routes/index');
var admin = require('./routes/admin');
var users = require('./routes/users');
var cate = require('./routes/cate');
var product = require('./routes/product');
var cart = require('./routes/cart');

// Khai báo sử dụng Route - Đưa các route cụ thể lên TRƯỚC route '/'
app.use('/admin/cate', cate);
app.use('/admin/product', product);
app.use('/admin/cart', cart);
app.use('/admin', admin); 
app.use('/users', users);

// Route mặc định phải nằm cuối cùng
app.use('/', index);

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