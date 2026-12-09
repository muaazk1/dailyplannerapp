/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the task.js controller page. It is responsible for handling task-related requests.
*/

import { createTask, getTasks, getTaskById, updateTask, deleteTask } from '../models/task.js';

/** Creates an HTTP error with the specified status code and message.
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - The error message.
 * @returns {Error} The created error object with the specified status code and message.
 */
function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/** Validates if the provided value is a valid date string in the format YYYY-MM-DD.
 * @param {string} value - The value to validate.
 * @returns {boolean} True if the value is a valid date string, false otherwise.
 */
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Validates the task data in the request body.
 * @param {Object} body - The request body containing task data.
 * @returns {Object} An object containing either the validated task data or an error message.
 */
function validateTask(body = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 200) return { error: 'Title is required (max 200 characters)' };
  if (!isValidDate(body.due_date)) return { error: 'due_date must be a valid date (YYYY-MM-DD)' };

  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (notes.length > 1000) return { error: 'Notes must be 1000 characters or fewer' };

  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    return { error: 'completed must be true or false' };
  }

  return { value: { title, notes, due_date: body.due_date, completed: body.completed ?? false } };
}

/** Parses the provided raw value as an integer ID.
 * @param {string} raw - The raw value to parse.
 * @returns {number|null} The parsed integer ID or null if invalid.
 */ 
function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Handles the creation of a new task.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
async function createTaskController(req, res, next) {
  try {
    const { error, value } = validateTask(req.body);
    if (error) return next(createHttpError(400, error));
    const task = await createTask(req.session.user.id, value);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

/** Handles the retrieval of tasks for the authenticated user.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
async function getTasksController(req, res, next) {
  try {
    const { date } = req.query;
    if (date !== undefined && !isValidDate(date)) {
      return next(createHttpError(400, 'date must be a valid date (YYYY-MM-DD)'));
    }
    const tasks = await getTasks(req.session.user.id, date);
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
}

/** Handles the retrieval of a specific task by ID for the authenticated user.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
async function getTaskByIdController(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(createHttpError(400, 'Invalid task id'));
    const task = await getTaskById(req.session.user.id, id);
    if (!task) return next(createHttpError(404, 'Task not found'));
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
}

/** Handles the update of a specific task by ID for the authenticated user.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
async function updateTaskController(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(createHttpError(400, 'Invalid task id'));
    const { error, value } = validateTask(req.body);
    if (error) return next(createHttpError(400, error));
    const task = await updateTask(req.session.user.id, id, value);
    if (!task) return next(createHttpError(404, 'Task not found'));
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
}

/** Handles the deletion of a specific task by ID for the authenticated user.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 */
async function deleteTaskController(req, res, next) {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(createHttpError(400, 'Invalid task id'));
    const task = await deleteTask(req.session.user.id, id);
    if (!task) return next(createHttpError(404, 'Task not found'));
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
}

export {
  createTaskController,
  getTasksController,
  getTaskByIdController,
  updateTaskController,
  deleteTaskController
};
