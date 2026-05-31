import { Router } from 'express';
import { login } from '../controllers/login.js'


const routerLogin = Router();

routerLogin.post('/login', login );

export default routerLogin;
