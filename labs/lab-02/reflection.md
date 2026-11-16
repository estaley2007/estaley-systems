# Lab 2 Reflection
Live URL: https://problem-tracker-beta.vercel.app/ 
Part A: One-shot build
Things it built that I didn't want:
1. It built a section that said if I was working on it currently or not. However, all the tasks I'm putting in ar eone's I am currently working on so the "in process" scetion is not needed.
2. Also, all teh tasks I am putting into this site are ones that I am working on, so having a section for me to say who is working on it is unneeded.

Things I wanted that it didn't build:
1. I want to build somewhere where I can put a link so direct me to the site or page I need to be wokring on. Such as the textbook for homeowkr or a google doc for an essay.
2. I also want to add a section for me to put a time that the task is needed to be done by. currectly it is only by days.

Part A: Step-by-step build
- Timestamp prompt: it already had one, so Claude made no change
- My own change: added a link field

Part B: CLAUDE.md test
- I asked for a search box and told it to "use whatever library you think is best."
- In a fresh session, it read CLAUDE.md and skipped the library because of my "no frameworks, everything in index.html" rule. It built the search with plain JavaScript instead.

Part C: Plan mode
- Asked for a plan to add status + filter. I asked it to change: new problems start as "open" and show a colored badge.
- Approved it, and Claude built it.

Part C: Permission rule
- Claude added a deny rule for rm -rf and git push --force to .claude/settings.json.
- In a fresh session I created test-folder and asked Claude to run rm -rf test-folder. It was blocked by the rule, and Claude couldn't override it. It told me to run it myself with ! or change the settings.

Part D: Deploy
- Deployed to Vercel. My data didn't show up on my phone because localStorage is per browser.
- Changed the title, pushed, and Vercel redeployed automatically.

### 1. One-shot vs. step-by-step: which would I rather maintain, and why?
The one-shot version added things that I did not want like status and an assignee feild and did not put in things I wanted like links and a due time. In the step-by-step version I added the link feild and checked each peice I built. I would rather maintain the step-by-step version because it allowed me to check and change the things I did not like.

### 2. Did the fresh session follow my CLAUDE.md? What does that tell me about where to write down decisions?
It actually ended up skipping the library and said that it was because of my CLAUDE.md. A fresh session remembers nothing that I said previosuly in chat. So, the only way to keep a memory of my past sessions, I need to write them down.

### 3. What's the difference between a rule in CLAUDE.md and a rule in settings.json? When would I need the second kind?
A CLAUDE.md rule is advice that claude reads and chooses to follow. A settings.json rule is enforced, and through this, I watched rm -rf get blocked. CLAUDE.md would not be helpful for things that I can not undo liek deleting files or overwring GitHub history. Due to that, using the second kind is important.