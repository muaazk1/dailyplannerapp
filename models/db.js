/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the db.js file. It is responsible for managing the database connection.
*/

import pg from 'pg';

/**
 * Creates a new PostgreSQL connection pool using the connection string from the environment variable DATABASE_URL.
 * @type {pg.Pool}
 */
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * Creates the necessary tables in the database if they do not already exist.
 * This function is executed immediately after the pool is created.
 */
await pool.query(`CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
)`);

/** Creates the tasks table in the database if it does not already exist.
 * The tasks table has a foreign key reference to the users table.
 */
await pool.query(`CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  due_date DATE NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`);

export default pool;
