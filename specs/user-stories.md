# User stories: Movie night picker

These stories cover the MVP in `discovery/requirements.md`: pick services, type what you want, get 10 suggestions.

Acceptance criteria use EARS format (Easy Approach to Requirements Syntax): **WHEN** something happens, **THE SYSTEM SHALL** respond in a specific, testable way. Criteria marked **(goes wrong)** describe a failure or bad input.

## S1: Select my streaming services

**Requirement:** FR-1 (Must)

**Story:** As someone choosing what to watch, I want to select the streaming services I have, so that the app starts from what I already pay for.

**Acceptance criteria:**

- **S1-AC1:** WHEN a user who is not signed in opens the app, THE SYSTEM SHALL require them to sign in before showing the list of streaming services. WHEN a signed-in user opens the app, THE SYSTEM SHALL show a list of streaming services that includes Netflix (NFR-2).
- **S1-AC2:** WHEN the user selects a service, THE SYSTEM SHALL visibly mark that service as selected.
- **S1-AC3:** WHEN the user clicks a selected service again, THE SYSTEM SHALL remove it from the selection.
- **S1-AC4 (goes wrong):** WHEN the user tries to continue with no services selected, THE SYSTEM SHALL keep the user on this step and show the message "Pick at least one service."
- **S1-AC5:** WHEN a signed-in user with saved services returns to the app, THE SYSTEM SHALL pre-select those services and let the user change them. WHEN the user submits a valid search, THE SYSTEM SHALL save any changes to their selected services (Decision 13).

## S2: Type what I'm in the mood for

**Requirement:** FR-2 (Must)

**Story:** As someone who would rather type than talk to an app, I want to describe what I'm in the mood for in my own words, so that I don't have to browse categories.

**Acceptance criteria:**

- **S2-AC1:** WHEN the user has selected at least one service, THE SYSTEM SHALL show a text box asking what they are in the mood for.
- **S2-AC2:** WHEN the user submits text describing a genre, plot, mood, or anything else, THE SYSTEM SHALL accept it and request suggestions.
- **S2-AC3:** WHEN a signed-in user submits valid text, THE SYSTEM SHALL save the search, including that text, to the database, and SHALL only let each user see their own saved data. THE SYSTEM SHALL NOT write submitted text to an application log (NFR-2).
- **S2-AC4 (goes wrong):** WHEN the user submits an empty box or only spaces, THE SYSTEM SHALL NOT request suggestions and SHALL show the message "Tell us what you're in the mood for."
- **S2-AC5 (goes wrong):** WHEN the user submits more than 500 characters, THE SYSTEM SHALL NOT request suggestions and SHALL tell the user the 500-character limit, keeping their text in the box (NFR-3).
- **S2-AC6:** WHEN the system shows the text box, THE SYSTEM SHALL show the notices "Don't enter personal information. Your text is sent to Google's AI." and "Your searches are saved to your account, including what you type. Other users can't see them." on the same screen, before the user submits (NFR-2).
- **S2-AC7:** WHEN the system shows the text box, THE SYSTEM SHALL show clickable suggested phrases. WHEN the user clicks a phrase, THE SYSTEM SHALL add it to the text box, keep any text already there, and not add a phrase the box already contains (usability test 1).

## S3: Get 10 suggestions

**Requirements:** FR-3 and FR-6 (Must)

**Story:** As someone who usually gives up and rewatches something, I want 10 movie or show suggestions based on what I typed, so that I can start something new within a few minutes.

**Acceptance criteria:**

- **S3-AC1:** WHEN the user submits a valid request, THE SYSTEM SHALL show a loading indicator until suggestions or an error appear.
- **S3-AC2:** WHEN the system requests suggestions from the AI, THE SYSTEM SHALL send the user's selected services as a preference.
- **S3-AC3:** WHEN suggestions are ready, THE SYSTEM SHALL show 10 different titles based on what the user typed, which may be movies or TV shows, each labeled as a movie or show with its title and release year, within 30 seconds of the request (NFR-1, FR-6).
- **S3-AC4:** WHEN suggestions are shown, THE SYSTEM SHALL state that availability on the user's selected services has not been checked.
- **S3-AC5 (goes wrong):** WHEN the suggestion service fails or does not respond within 30 seconds, THE SYSTEM SHALL show a plain-language error and a "Try again" button, keeping the user's selected services and typed text.
- **S3-AC6 (goes wrong):** WHEN fewer than 10 usable suggestions come back, THE SYSTEM SHALL show the ones it has and tell the user how many it found. WHEN 0 usable suggestions come back, THE SYSTEM SHALL tell the user it found 0 suggestions and return them to the text box with their text kept.

## Scope decisions

1. **Availability (FR-4) stays out of the MVP.** Selected services are sent to the AI as a preference, but the app does not verify availability and tells the user so.
2. **TV shows (FR-6) are in the MVP.** Both interviewees talked about shows.
3. **Limits are set.** Suggestions time out after 30 seconds, and typed input is limited to 500 characters.
