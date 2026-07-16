# Zamfara Cultural Language Archive

## Running locally
Because the JavaScript uses ES modules (`type="module"`), opening
`index.html` directly via `file://` will be blocked by the browser's
CORS rules. Run a tiny local server from the project root instead:

    python3 -m http.server 8000

Then open http://localhost:8000 in your browser.
(Any static server works — Live Server in VS Code, `npx serve`, etc.)

## Structure
See the project tree in the delivery notes / chat message.

## Demo accounts
There are none by default — register a new account on
`pages/register.html`, then sign in on `pages/login.html` to reach
the protected profile and admin pages. All accounts are stored in
this browser's localStorage only.

## Notes
- Audio files in assets/audio/ and images in assets/images/gallery/
  are generated placeholders — see the README.txt in each folder.
- auth.js is structured so Firebase Authentication can replace the
  localStorage calls later without touching other files.
