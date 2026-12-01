# Lab 5 – Part C: Tracing one request

## Persistence test
I posted 3 messages, restarted the server, and reloaded the page. The messages were still there, because they are saved in messages.db (a file on disk), not in the server's memory or in the browser.

## What DevTools showed (posting "Tracing this one")
- **Method:** POST
- **URL:** http://localhost:3000/messages
- **Status code:** 201 Created
- **Request body (what the browser sent):** `{"content": "Tracing this one"}`
- **Response body (what the server sent back):** `{"id":4,"content":"Tracing this one","created_at":"2026-12-01 05:30:54"}`
- Right after the POST, a second request appeared: a GET to /messages, which reloaded the full list.
- The response headers included `Content-Type: application/json` and `X-Powered-By: Express`, so the backend is the Express server.

## What the code did (from Claude Code)

File paths below start from `labs/lab-05/message-wall/`. Line numbers match the code at the time of this trace and may change if the files are edited.

### 1. Frontend: send the message (`public/index.html`)
1. Line 222 connects the form's `submit` event to `handleSubmit()` (lines 178–219). Submitting the form ran that function.
2. Line 180 stopped the browser from refreshing the page. Line 181 cleared any old error.
3. Line 183 read the text from `messageInput` and removed spaces from the start and end. The text wasn't empty, so the check on lines 184–187 let it continue. Line 191 turned off the Post button while the message was being sent.
4. Lines 194–200 used `fetch` to send `POST /messages`. Line 197 set the request's `Content-Type` header to `application/json`, and line 199 turned the message into JSON: `{"content":"Tracing this one"}`. Because the page came from `http://localhost:3000`, the full URL was `http://localhost:3000/messages`.

### 2. Backend: receive and check the message (`server.js`)
1. The logger (lines 24–27) printed `[2026-12-01T05:30:54.877Z] POST /messages` in the server log.
2. `express.json()` (line 30) turned the JSON body into a JavaScript object, `req.body`.
3. `express.static()` (line 34) only serves files for GET and HEAD requests, so it passed this POST along.
4. The `POST /messages` route (lines 49–65) handled the request. Line 52 read `content`, and the check on lines 57–60 passed because it was text and wasn't empty.
5. Line 63 trimmed the text again and called `saveMessage()`.

### 3. Database: save the message (`database.js`)
`saveMessage()` (lines 46–63) ran two SQL commands on `messages.db`:

1. **Save the new row (lines 50–52):**
   ```sql
   INSERT INTO messages (content) VALUES (?)
   ```
   The `?` was filled with `Tracing this one`. SQLite set `id` to 4 and `created_at` to `2026-12-01 05:30:54` (UTC), using the column rules on lines 29 and 31.
2. **Get the saved row (lines 55–57):**
   ```sql
   SELECT id, content, created_at FROM messages WHERE id = ?
   ```
   The `?` was filled with the new row's ID, 4. The function returned that row to `server.js`.

### 4. Backend: send the response (`server.js`)
Line 64 set the status code to 201 and sent the saved row as JSON:

```json
{"id":4,"content":"Tracing this one","created_at":"2026-12-01 05:30:54"}
```

### 5. Reload the list (all three layers)
1. **Frontend:** in `public/index.html`, the 201 response passed the check on line 202. Line 209 cleared the input, and line 210 called `loadMessages()` (lines 158–174). Line 161 sent `GET /messages`.
2. **Backend:** the logger in `server.js` (lines 24–27) printed `[2026-12-01T05:30:54.936Z] GET /messages`. `express.static()` (line 34) found no file called `messages` in `public/`, so it passed the request to the `GET /messages` route (lines 41–44). Line 42 called `getAllMessages()`.
3. **Database:** `getAllMessages()` in `database.js` (lines 67–76) ran this SQL on lines 69–71:
   ```sql
   SELECT id, content, created_at FROM messages ORDER BY id
   ```
4. **Backend:** line 43 of `server.js` sent all the messages back as a JSON array. `res.json()` uses status code 200 by default.
5. **Frontend:** in `public/index.html`, line 169 read the array and passed it to `displayMessages()` (lines 130–154). Line 132 cleared the old list, and lines 139–153 added each message to `messageList`. Finally, lines 216–217 turned the Post button back on and put the cursor back in the input.

## Do they agree?

Yes. All five details match, and there are two small formatting differences, explained below the table. Claude Code compared the DevTools notes with the code, the server log, and the message saved in the database. It didn't look at DevTools directly.

| Detail | DevTools notes | Code trace | Match? |
|---|---|---|---|
| Method | POST | POST (`public/index.html`, line 195) | Yes |
| URL | `http://localhost:3000/messages` | `/messages` on the same server as the page (`public/index.html`, line 194) | Yes |
| Status code | 201 Created | 201 (`server.js`, line 64) | Yes |
| Request body | `{"content": "Tracing this one"}` | `{"content":"Tracing this one"}` (`public/index.html`, line 199) | Same data, different spacing |
| Response body | Message 4, with its text and time | The saved row (`database.js`, lines 55–57; `server.js`, line 64) | Yes |

The log also shows the GET about 0.06 seconds after the POST, which matches the second request in the notes. A separate `GET /messages` check, made after the original post, returned message 4 with the same ID, text, and time as the response body in the notes.

**Small differences:**
- **Space in the request body:** the notes have a space after the colon, but `JSON.stringify()` (`public/index.html`, line 199) doesn't add one. The space may come from how DevTools displayed the JSON or how it was written down. Spaces between parts of JSON don't change the data.
- **Content-Type response header:** the notes say `application/json`. Express's `res.json()` uses `application/json; charset=utf-8` by default, and the separate GET check returned that full value. Both mean JSON; `charset=utf-8` also says how the text is encoded. The original POST response's headers weren't rechecked.
