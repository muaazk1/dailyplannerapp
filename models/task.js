/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the task.js file. It is responsible for managing tasks in the database.
*/

import pool from './db.js';

const columns = `id, title, notes, to_char(due_date, 'YYYY-MM-DD') AS due_date, completed`;

/**
 * Creates a new task for the specified user.
 * @param {number} userId - The ID of the user.
 * @param {Object} taskData - The data for the new task.
 * @param {string} taskData.title - The title of the task.
 * @param {string} taskData.notes - The notes for the task.
 * @param {string} taskData.due_date - The due date of the task in 'YYYY-MM-DD' format.
 * @param {boolean} taskData.completed - Whether the task is completed.
 * @returns {Promise<Object>} The newly created task.
 */
async function createTask(userId, { title, notes, due_date, completed }) {
  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, notes, due_date, completed)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${columns}`,
    [userId, title, notes, due_date, completed]
  );
  return result.rows[0];
}

/** Retrieves tasks for the specified user, optionally filtered by due date.
 * @param {number} userId - The ID of the user.
 * @param {string} [date] - Optional due date to filter tasks (in 'YYYY-MM-DD' format).
 * @returns {Promise<Array>} An array of tasks for the user.
 */
async function getTasks(userId, date) {
  const params = [userId];
  let where = 'user_id = $1';
  if (date) {
    params.push(date);
    where += ' AND due_date = $2';
  }
  const result = await pool.query(
    `SELECT ${columns} FROM tasks WHERE ${where} ORDER BY due_date, id`,
    params
  );
  return result.rows;
}

/**
 * Retrieves a task by its ID for the specified user.
 * @param {number} userId - The ID of the user.
 * @param {number} id - The ID of the task.
 * @returns {Promise<Object>} The task if found, otherwise null.
 */
async function getTaskById(userId, id) {
  const result = await pool.query(
    `SELECT ${columns} FROM tasks WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return result.rows[0];
}

/** Updates a task for the specified user.
 * @param {number} userId - The ID of the user.
 * @param {number} id - The ID of the task to update.
 * @param {Object} taskData - The updated data for the task.
 * @param {string} taskData.title - The updated title of the task.
 * @param {string} taskData.notes - The updated notes for the task.
 * @param {string} taskData.due_date - The updated due date of the task in 'YYYY-MM-DD' format.
 * @param {boolean} taskData.completed - Whether the task is completed.
 * @returns {Promise<Object>} The updated task if found, otherwise null.
 */
async function updateTask(userId, id, { title, notes, due_date, completed }) {
  const result = await pool.query(
    `UPDATE tasks SET title = $1, notes = $2, due_date = $3, completed = $4
     WHERE id = $5 AND user_id = $6 RETURNING ${columns}`,
    [title, notes, due_date, completed, id, userId]
  );
  return result.rows[0];
}

/** Deletes a task for the specified user.
 * @param {number} userId - The ID of the user.
 * @param {number} id - The ID of the task to delete.
 * @returns {Promise<Object>} The deleted task if found, otherwise null.
 */ 
async function deleteTask(userId, id) {
  const result = await pool.query(
    `DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING ${columns}`,
    [id, userId]
  );
  return result.rows[0];
}

export { createTask, getTasks, getTaskById, updateTask, deleteTask };
