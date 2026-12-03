# Lab 6 Reflection

## 1. What did normalization change in my design?
When I checked my ERD for normal forms, I found that there was a suggestions table, and each suggestion had a user ID, but each suggestion also belongs to a search, and the search also has a user ID. So technically, the owner was stored twice, and Claude Code called this a 3NF problem. I fixed this by keeping the user ID, but I had Claude Code add a composite foreign key rule so that a suggestion's user ID has to match its search's user ID. If I hadn't, the two could have been different later, which could cause suggestions to get mixed up between users.

## 2. What could user B see with RLS off? Why doesn't hiding a button protect data?
A and B were the two test users I used throughout this lab. When I turned RLS off on the searches table, my test script signed in as A saw 5 searches instead of 3, which included 2 of user B's searches. My app doesn't even have a screen for viewing past searches, but the database still gave B's rows to anyone signed in with the public key. Hiding something in the interface doesn't protect the data, because my script never used the app's screens at all. It went straight to the database, so the only real protection is RLS in the database.

## 3. Which file holds my secret keys, and how do I know it's not on GitHub?
My keys are in app/.env.local. I know it's not on GitHub because it's listed in .gitignore, and I had Claude Code check that no .env files were committed. I also checked myself by opening my repo on GitHub, going to the app folder, and confirming that .env.local wasn't listed.

## Something that went wrong
When I was testing my app, the real AI suggestions returned a 502 error, both locally and on the live site, even though the Gemini key is in Vercel, which was confusing. I've been working on it and haven't figured it out yet, but I'll keep working on it. Also, Open-Meteo actually timed out on my Wi-Fi around 3 p.m. My 5-second timeout showed a clear message instead of breaking the page, so the error handling worked on a real outage, not just my tests.