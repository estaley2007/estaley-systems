// DATABASE LAYER
// Stores messages in a SQLite file and reads them back.
// This is the only file that contains SQL. server.js calls the functions below.

const path = require("path");
const Database = require("better-sqlite3");

// __dirname is the folder this file is in, so messages.db is always created
// here, no matter which folder you start the server from.
const DB_PATH = path.join(__dirname, "messages.db");

// The open database connection. initializeDatabase() sets it.
let db;

// Opens messages.db (creating it if needed) and makes sure the table exists.
// Call this once, before the server starts accepting requests.
//
// Columns:
//   id          a unique number that SQLite assigns to each message
//   content     the text of the message
//   created_at  when the message was saved, filled in by SQLite (in UTC time)
function initializeDatabase() {
  try {
    db = new Database(DB_PATH);

    // IF NOT EXISTS keeps the existing table and its messages on a restart.
    db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Database ready:", DB_PATH);
  } catch (error) {
    console.error("Could not set up the database:", error.message);
    // Pass the error on so server.js can stop. The app can't work without
    // its database.
    throw error;
  }
}

// Saves one message and returns the complete new row, including the id and
// created_at values that SQLite filled in.
function saveMessage(content) {
  try {
    // The ? is a placeholder. SQLite treats the value as plain text and never
    // runs it as SQL, which prevents SQL injection.
    const result = db
      .prepare("INSERT INTO messages (content) VALUES (?)")
      .run(content);

    // lastInsertRowid is the id SQLite gave the new row.
    return db
      .prepare("SELECT id, content, created_at FROM messages WHERE id = ?")
      .get(result.lastInsertRowid);
  } catch (error) {
    console.error("Could not save the message:", error.message);
    // Pass the error on so server.js can send back a 500 response.
    throw error;
  }
}

// Returns every message as an array, oldest first.
// If there are no messages yet, the array is empty.
function getAllMessages() {
  try {
    return db
      .prepare("SELECT id, content, created_at FROM messages ORDER BY id")
      .all();
  } catch (error) {
    console.error("Could not read the messages:", error.message);
    throw error;
  }
}

// Make these functions available to server.js.
module.exports = { initializeDatabase, saveMessage, getAllMessages };
