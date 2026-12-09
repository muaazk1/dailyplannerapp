/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the auth.js file. It is responsible for handling authentication-related routes and controllers.
*/

import { Router } from 'express';
import {
  getCurrentUserController,
  loginController,
  logoutController,
  signupController
} from '../controllers/auth.js';

const router = Router();

router.post('/signup', signupController);
router.post('/login', loginController);
router.post('/logout', logoutController);
router.get('/me', getCurrentUserController);

export default router;
