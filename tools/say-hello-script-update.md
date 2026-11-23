# say hello: updating the guestbook apps script (about 3 minutes)

The site's say-hello popup now posts to the guestbook Apps Script with `action=hello`.
Until the script is updated, every say-hello send shows "it did not send. your words are kept here."
Nothing is lost, and nothing lands in the guestbook.

1. Open the Google Sheet "Otla Pages guestbook notes".
2. Go to Extensions > Apps Script.
3. Select all of the code in the editor and delete it. Paste the whole of `tools/guestbook-sheet.gs` from the about-page branch, then press save.
   - The guestbook part is unchanged. A send with action=hello goes to the new `sayHello_` function.
4. Deploy > Manage deployments. Pick the existing web app deployment (the one whose URL ends in `...yINMaU/exec`) and press the pencil (edit).
5. Under Version, choose "New version". Leave "execute as: me" and "who has access: anyone" as they are, then press Deploy.
   - Do NOT use "New deployment". That would make a new URL, and the site wouldn't reach it.
6. If Google asks for permission again, allow it. It only needs the same spreadsheet access as before.
7. Done. On the first say-hello send, the script creates a tab called "say hello" with the headers timestamp, name, email, topic and message.

To check: open the preview, send a say hello marked "test from garu", and look for the new row in the "say hello" tab.
Sends are accepted only from the live site (otlapages.com, plus its workers.dev and old vercel.app addresses). There is a cap of 30 per hour, counted separately from the guestbook.
