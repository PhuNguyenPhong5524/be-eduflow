import {Router} from 'express';
import { register } from '../controllers/register.js';

const routerRegister = Router();

routerRegister.post('/register', register);

export default routerRegister;