# Lab 5 Reflection

## 1. What happens between clicking "Post" and seeing the message appear?
When I typed "Tracing this one", it would send it to the server (I could watch it happen in DevTools) and it saved it in messages.db. Then 201 is the reply which means it is saved and sends a message back with id 4 and a timestamp. This shows how a program runs through a computer and stores the messages.

## 2. One thing in my app that runs in the browser but shouldn't be trusted there
Something that runs in my app that shouldn't be trusted is the API key. In order to get the suggestions, it needs to be attached to gemini and for that to work, my app needs an API key which is like a password. However, anything that is run in the browser can be seen by anyone who uses a tool like DevTools. That's why my app keeps the key on the server. In DevTools, my browser only sent a request to /api/suggestions on my own site and never contacted Google directly.

## 3. What the large site's teardown suggested about how big systems are assembled
The Amazon teardown showed me that big websites are not one program but many different requests that are pieces of a bigger system that keeps it running. There were 268 different requests, which are separate pieces for search suggestions, ads, or other things that need to be pulled up when searching. But for my smaller app, I only need 1 request since it's a smaller system.
