var express = require('express');
var path = require('path');
var favicon = require('serve-favicon');
app.use(favicon(path.join(__dirname, 'public', 'favicon.ico')));
var logger = require('morgan');
var cookieParser = require('cookie-parser');
var session = require('express-session');
var bodyParser = require('body-parser');
var mongoose = require('mongoose'); // <--- Khai báo lần 1 (Dùng var cho đồng bộ code cũ)
var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;
var bcrypt = require('bcryptjs');
var expressValidator = require('express-validator');
var flash = require('connect-flash');

var index = require('./routes/index');
var users = require('./routes/users');
var admin = require('./routes/admin');
var cate = require('./routes/cate');
var product = require('./routes/product');
var cart = require('./routes/cart');

var app = express();

// --- PHẦN KẾT NỐI DATABASE (Đã sửa lỗi trùng lặp) ---
// Không dùng "const mongoose" ở đây nữa vì đã có "var mongoose" ở trên đầu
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
mongoose.connect(dbUrl, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000 // Tự ngắt sau 5s nếu ko kết nối được để tránh treo web
})
.then(() => console.log("=> Kết nối MongoDB Atlas thành công!"))
.catch(err => console.error("=> Lỗi kết nối DB:", err));
// ---------------------------------------------------

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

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

app.use('/', index);
app.use('/users', users);
app.use('/admin', admin);
app.use('/admin/cate', cate);
app.use('/admin/product', product);
app.use('/admin/cart', cart);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  var err = new Error('Not Found');
  err.status = 404;
  next(err);
});

// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;