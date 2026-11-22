# Main flow: pick services, type what you want, get suggestions

This flow covers stories S1 to S3 in `specs/user-stories.md`. Labels such as `S1-AC4` point to the acceptance criterion behind each step.

**Key:** rounded boxes are the start and end, rectangles are screens or system steps, diamonds are decisions, red boxes are errors or empty states, and the amber box is a partial result.

```mermaid
flowchart TD
    Start([User opens the app]) --> Services["Service list with Netflix, no sign-in<br/>S1-AC1"]

    Services -->|Clicks a service| Toggle["Mark selected, or remove if already selected<br/>S1-AC2, S1-AC3"]
    Toggle --> Services
    Services -->|Clicks Continue| HasService{"At least one service selected?"}
    HasService -->|No| NoService["Show: Pick at least one service.<br/>S1-AC4"]
    NoService -->|Back to service list| Services

    HasService -->|Yes| TextBox["Text box: what are you in the mood for?<br/>Notice: Don't enter personal information. Your text is sent to Google's AI.<br/>S2-AC1, S2-AC6"]
    TextBox -->|Submits text| IsEmpty{"Empty or only spaces?"}
    IsEmpty -->|Yes| EmptyText["No AI request. Show: Tell us what you're in the mood for.<br/>S2-AC4"]
    EmptyText -->|Back to text box| TextBox

    IsEmpty -->|No| TooLong{"More than 500 characters?"}
    TooLong -->|Yes| LongText["No AI request. Show the 500-character limit, keep the text<br/>S2-AC5"]
    LongText -->|Back to text box| TextBox

    TooLong -->|No| Loading["Show loading indicator<br/>S2-AC2, S3-AC1"]
    Loading --> AskAI["Send text and selected services as a preference<br/>Do not save the text<br/>S3-AC2, S2-AC3"]
    AskAI --> AIOk{"AI responded successfully within 30 seconds?"}
    AIOk -->|"No: failed or timed out"| AIError["Show plain-language error and Try again<br/>Keep services and text<br/>S3-AC5"]
    AIError -->|Clicks Try again| Loading

    AIOk -->|Yes| Count{"How many usable suggestions?"}
    Count -->|10| Full["Show 10 different titles<br/>Movie or show, title, release year<br/>S3-AC3"]
    Count -->|1 to 9| Partial["Show the titles found and how many<br/>S3-AC6"]
    Count -->|0| NoResults["Show: found 0 suggestions, keep the text<br/>S3-AC6"]
    NoResults -->|Back to text box| TextBox

    Full --> Warning["State that availability was not checked<br/>S3-AC4"]
    Partial --> Warning
    Warning --> Done([User chooses something to watch])

    classDef error fill:#fde2e2,stroke:#b42318,color:#7a1610
    classDef partial fill:#fef0c7,stroke:#b54708,color:#7a2e0e
    class NoService,EmptyText,LongText,AIError,NoResults error
    class Partial partial
```

## Where each error or empty state sends the user

| Situation | Criterion | What the user sees | Where they go next |
|---|---|---|---|
| No services selected | S1-AC4 | "Pick at least one service." | Service list |
| Empty text or only spaces | S2-AC4 | "Tell us what you're in the mood for." | Text box |
| More than 500 characters | S2-AC5 | The 500-character limit, with their text kept | Text box |
| AI fails or takes over 30 seconds | S3-AC5 | Plain-language error and "Try again" | Loading, then a new AI request with the same services and text |
| 1 to 9 suggestions | S3-AC6 | The titles found and how many | Stays on results, with the availability warning |
| 0 suggestions | S3-AC6 | A message that 0 suggestions were found | Text box, with their text kept |
