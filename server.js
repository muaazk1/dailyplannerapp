/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the server.js file. It is responsible for setting up the Express server, configuring middleware, and defining routes for the Daily Planner app.
*/

import express from 'express';
import session from 'express-session';
import errorHandler from './middleware/errorHandler.js';
import logger from './middleware/logger.js';
import authRouter from './routes/auth.js';
import taskRouter from './routes/task.js';
import weatherRouter from './routes/weather.js';

/* Check if SESSION_SECRET is set in the environment variables. If not, throw an error. */
if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set');
}

const app = express();

app.set('trust proxy', 1);
app.use(logger);
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));

app.use(express.static('public'));
app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/weather', weatherRouter);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
