import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import routerUser from './routes/user.js';
import routerLogin from './routes/auth/login.js';
import routerRegister from './routes/auth/register.js';
import routerChangePassword from './routes/auth/changePassword.js';
import routerCategory from './routes/category.js';
import routerProvider from './routes/provider.js';
import routerCourse from './routes/course.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('Thiếu MONGODB_URI trong file .env');
  process.exit(1);
}

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log('Kết nối MongoDB thành công!');
  })
  .catch((error) => {
    console.error('Lỗi kết nối MongoDB:', error);
    process.exit(1);
  });

// Tài khoản
app.use('/', routerUser);

// Đăng nhập
app.use('/', routerLogin);

// Đăng ký
app.use('/', routerRegister);

// Đổi mật khẩu
app.use('/', routerChangePassword);

// Danh mục
app.use('/', routerCategory);

// Nhà cung cấp
app.use('/', routerProvider);

// Khóa học
app.use('/', routerCourse);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});