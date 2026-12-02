# Latent

A small Node.js (Express) site for Latent, an Events-as-a-Service organization for AI safety.

## Run

```sh
npm install
npm start          # http://localhost:3000
npm run dev        # restarts on file changes
```

## Structure

- `server.js` serves `public/` and handles `POST /api/interest` (the event proposal form on `/propose/`; `/jobs/` redirects there). Submissions are appended to `data/interest.json`, which is gitignored.
- `public/index.html` is the homepage, `public/propose/index.html` the proposal page, `public/style.css` the shared styles.
- `public/img/` holds the card illustrations.

## To do before launch

- Add team photos in the People section (`<img class="portrait" src="/img/edmund.jpg" alt="Edmund Bu">` in place of the initials).
- Replace `hello@example.com` in the footers.
- Update the Upcoming cards as events are confirmed.
