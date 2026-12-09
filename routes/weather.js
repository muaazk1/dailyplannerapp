/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the weather.js file. It is responsible for handling weather-related routes and controllers.
*/

import { Router } from 'express';
import { getWeatherController } from '../controllers/weather.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();
router.get('/', requireAuth, getWeatherController);

export default router;
