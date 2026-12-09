/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the user.js file. It is responsible for handling user-related database operations.
*/

import pool from './db.js';

/** Creates a new user in the database.
 * @param {string} username - The username of the new user.
 * @param {string} passwordHash - The hashed password of the new user.
 * @returns {Promise<Object>} The newly created user object.
 */
async function createUser(username, passwordHash) {
  const result = await pool.query(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, password_hash',
    [username, passwordHash]
  );
  return result.rows[0];
}

/** Retrieves a user by their username from the database.
 * @param {string} username - The username of the user to retrieve.
 * @returns {Promise<Object|null>} The user object if found, otherwise null.
 */
async function getUserByUsername(username) {
  const result = await pool.query(
    'SELECT id, username, password_hash FROM users WHERE username = $1',
    [username]
  );
  return result.rows[0];
}

export { createUser, getUserByUsername };
