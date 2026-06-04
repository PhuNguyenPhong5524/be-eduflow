import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import routerUser from './routes/user.js';
import routerLogin from './routes/auth/login.js';
import routerRegister from './routes/auth/register.js';
import routerChangePassword from './routes/auth/changePassword.js';

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

// Kêt nối MongoDB
mongoose.connect(
    `mongodb://127.0.0.1:27017/web-course`,
)
  .then(() => {
    console.log('kết nối MongoDB thành công!');
  })
  .catch((error) => {
    console.error('Lỗi kết nối MongoDB:', error);
  });


// Tài khoản
  app.use('/', routerUser);
// Đăng nhập
  app.use('/', routerLogin)
// Đăng ký
  app.use('/', routerRegister)
// Đổi mật khẩu
  app.use('/', routerChangePassword)

app.get('/', (req, res) => {
  res.send('Hello World!');
});






app.listen(PORT, (req, res) => {
  console.log(`Server is running on port ${PORT}`);
});