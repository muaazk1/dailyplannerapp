/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the task.js router file. It is responsible for handling task-related routes and controllers. 
  It requires authentication for all routes.
*/

import { Router } from 'express';
import {
  createTaskController,
  getTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController
} from '../controllers/task.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);
router.get('/', getTasksController);
router.post('/', createTaskController);
router.get('/:id', getTaskByIdController);
router.put('/:id', updateTaskController);
router.delete('/:id', deleteTaskController);

export default router;
