// BACKEND LAYER
// Receives requests from the browser, checks them, calls the database
// functions, and sends back responses.
//
// How a request moves through this file:
//   1. The browser sends a request, such as POST /messages.
//   2. The logger prints it in the terminal.
//   3. express.json() turns a JSON body into a JavaScript object (req.body).
//   4. express.static() responds if the request is for a file in public/.
//   5. Otherwise, the matching route runs and sends a response.
//   6. If something goes wrong in step 3, 4 or 5, the error handler at the
//      bottom of this file can send the response instead.

const path = require("path");
const express = require("express");
const { initializeDatabase, saveMessage, getAllMessages } = require("./database");

const app = express();
const PORT = 3000;

// ---------- Middleware: runs in order, before the routes ----------

// Log each request, for example: [2026-01-15T18:30:00.000Z] GET /messages
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next(); // Continue to the next step. Without this, the request would hang.
});

// Read JSON request bodies and put the result in req.body.
app.use(express.json());

// Serve the files in public/. A request for / gets public/index.html.
// Only public/ is shared, so the browser can't download messages.db.
app.use(express.static(path.join(__dirname, "public")));

// ---------- Routes ----------

// GET /messages: send back all messages.
// Request:  no body
// Response: 200 and a JSON array, which is [] if there are no messages
app.get("/messages", (req, res) => {
  const messages = getAllMessages();
  res.json(messages); // The status code is 200 unless we set another one.
});

// POST /messages: save a new message.
// Request:  a JSON body such as {"content": "Hello"}
// Response: 201 and the saved message, or 400 and an error message
app.post("/messages", (req, res) => {
  // req.body is undefined if the request had no JSON body. The ?. makes
  // content undefined in that case, instead of causing an error.
  const content = req.body?.content;

  // Reject anything that isn't text, is empty, or is only spaces. The browser
  // checks for empty messages too, but requests can be sent without using our
  // page, so the server has to check for itself.
  if (typeof content !== "string" || content.trim() === "") {
    // return stops here, so the invalid message is never saved.
    return res.status(400).json({ error: "Message content cannot be empty." });
  }

  // trim() removes spaces from the start and end before saving.
  const savedMessage = saveMessage(content.trim());
  res.status(201).json(savedMessage);
});

// ---------- Error handling ----------

// Express sends errors here, including errors from the database functions.
// The four parameters tell Express that this is an error handler, so keep
// "next" even though it isn't used.
app.use((error, req, res, next) => {
  // Problems with the request itself have a 4xx code. For example, invalid
  // JSON is 400 and a body that is too large is 413.
  if (error.status >= 400 && error.status < 500) {
    return res
      .status(error.status)
      .json({ error: "The server could not read that request." });
  }

  // Anything else is a problem on our side. Print the details here in the
  // terminal, but send the browser only a general message.
  console.error("Server error:", error.message);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// ---------- Start the app ----------

// Set up the database first, so the table exists before any requests arrive.
try {
  initializeDatabase();
} catch {
  // database.js has already printed the reason.
  process.exit(1);
}

app.listen(PORT, (error) => {
  if (error) {
    // The usual cause is another program already using port 3000.
    console.error(`Could not start on port ${PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`Message wall is running at http://localhost:${PORT}`);
  console.log("Press Control+C to stop it.");
});
