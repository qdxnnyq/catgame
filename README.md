# Danai's Cat House

A cozy little 3D browser game set in a Greek island flat. Danai lives there with **Ash**, a cinnamon ticked tabby with olive-green eyes and a white chin. Explore four rooms (living room, kitchen, bedroom and bathroom) — drag to turn each room and see it from every side — help Danai look after Ash, scoop his cat toilet, and fill the house with furniture.

## Play

Once GitHub Pages is enabled (see below), the game is live at:

**https://qdxnnyq.github.io/catgame/**

Anyone with that link can play — progress is saved in each visitor's own browser, so every friend gets their own home.

You can also run it locally: no build step is needed. Serve the `public/` folder with any static file server, for example:

```bash
npx serve public
```

…or open `public/index.html` through a local web server (ES modules need `http://`, not `file://`).

## What's in the game

- **Living room** — blue bench with cushions, potted olive tree, amphora, bougainvillea, evil-eye charms (a basket of mati charms once bought), a framed photo of Ash on the wall, meander (Greek key) band.
- **Kitchen** — blue-and-white checker floor, tiled backsplash, lemons on the counter, a plate of cupcakes, basil on the window sill, food and water bowls.
- **Bedroom** — whitewashed bed with an Aegean-blue headboard, evil eye above it, reading chair, moon lamp, framed illustrations, and Danai's gaming PC corner (desk, glowing reticle neon, RGB tower, Valorant poster). Tap the gaming corner to play **Valorant Match** — a tactical memory game with six pairs: spike, crosshair, smoke, flash, operator and defuse kit.
- **Bathroom** — Aegean checker tiles, marble washstand, bubble bath, litter tray, plants and a shelf of toiletries.
- **Ash** — always named Ash. Click him for a fuss; he gets hungry, thirsty, bored, sleepy and scruffy. He pads around at a steady walking pace, pauses, and hops onto the furniture (including Danai's desk while she games).
- **Danai** — walks around on her own: she wipes counters, fills the blue watering can at the sink, waters the olive tree and basil, sweeps and mops by the blue door, fluffs cushions, cooks and serves dinner, answers her phone, takes a shower or a trip to the bathroom, reads, stretches, and comes over to pet or brush Ash. When you feed, water, treat, brush, tuck in, read a story or watch the window, she walks over and does it with you.
- **Danny the visitor** — on day 1 a friendly neighbour, Danny, rings the doorbell, comes in for a chat and leaves a gift: a blue evil-eye **mati charm**. Tap the room to set it down, and move it again whenever you like from the dock.
- **Pause & restart** — the clock and Ash's needs can be paused at any time; restarting asks for confirmation first. Care needs show gentle alerts as they run low.
- **Danai lives her own life** — when nothing is asked of her she finishes a chore and wanders off through the blue door to another room to wipe, water, sweep, read, stretch or potter about there; the view swaps rooms with her and the camera always follows her around the flat. Tapping a room tab still takes her (and the camera) there straight away.
- **Ash uses the furniture** — sofa cuddles happen on the sofa, window-watching happens up on the perch, naps and bedtime stories happen on the bed with Danai reading beside it, and the reading chair and cat tree are climbable.
- **Clickable furniture in 3D** — sofa (snuggle), bed / daybed (nap), window perch (watch the world), reading chair, cat tree (climb and swat the pom-pom), vinyl player (spins and plays a tune), water fountain (toggle the jet), treat jar, lamps and fairy lights (toggle), olive tree and fiddle-leaf fig. New furniture bought in the market is placed in the room and becomes clickable straight away.
- **Time of day** — sunlight, shadows, sky through the window, window light and lamps all shift between early morning, day, dusk and night.
- **Play** — 3D feather-wand chase, treat toss, couch cuddle, bedtime stories, snapshots in the album, a market with furniture, daily moments, and saving in the browser.
- **No WebGL?** A friendly fallback keeps the care buttons, market and chase playable.

## Tech

- Plain ES modules, no build step.
- [three.js](https://threejs.org/) 0.160.0, vendored at `public/vendor/three.module.min.js` (no network needed at runtime).
- All art is drawn in code (Canvas textures and inline SVG) — no external images, fonts or trackers.
- `src/worker.js` is a tiny Cloudflare Worker that serves `public/` as static assets, if you prefer Cloudflare instead of GitHub Pages.

## Project layout

```
public/            the game (index.html, css/, js/, vendor/)
  js/scene3d.js    three.js diorama: rooms, Ash, Danai and her activities
  js/app.js        game logic, UI, saving
  js/data.js       rooms, foods, toys, furniture, lines, tips
  js/art.js        inline SVG icons and avatars
src/worker.js      Cloudflare Worker static entry
uploads/           reference photos of Ash (local only, git-ignored, never shown in game)
```

## Deploying

### GitHub Pages (recommended, free for public repos)

1. Push this project to `main` (see below).
2. On GitHub open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The included workflow `.github/workflows/pages.yml` publishes the `public/` folder on every push.
4. When the action finishes, the game is at **https://qdxnnyq.github.io/catgame/**.

Make sure the repository is **Public** so friends can open the link.

### Back up to GitHub from the live site (one button)

The published Worker has an unlisted backup page: **`/backup.html`**.

1. On GitHub create a **fine-grained personal access token** limited to the repository `qdxnnyq/catgame` with **Contents: Read and write** (optionally **Actions: Read-only** to show the Pages deploy status).
2. Save it as the Worker secret `GITHUB_TOKEN` in Project Secrets (never in a file or in chat).
3. Publish the site, open `/backup.html` and tap **Back up to GitHub**. It commits the whole project to `main`; the included workflow then deploys GitHub Pages.

The token stays on the server. Before publishing after code changes, run `node scripts/bundle-repo.mjs` so the embedded source files are current.

### Cloudflare Workers (optional)

```bash
npx wrangler deploy
```

`wrangler.jsonc` serves `public/` through the `ASSETS` binding.

## Pushing to GitHub

### One command (recommended)

Unzip the downloaded project, then push this exact version to `qdxnnyq/catgame` with the helper script:

- **Windows:** double-click `scripts\push-to-github.cmd` (or run `powershell -ExecutionPolicy Bypass -File scripts\push-to-github.ps1`).
- **macOS / Linux:** run `bash scripts/push-to-github.sh`.

It clones the repo into a temporary folder (your own clone is untouched), copies `public/`, `src/`, `scripts/`, `.github/`, `wrangler.jsonc`, `README.md`, `AGENTS.md` and `.gitignore` in, shows you what changed, asks once, then commits and pushes to `main`. `uploads/` and `artifacts/` are never copied. Files removed from `public/` here are removed on GitHub too. When GitHub Actions finishes, the game is at **https://qdxnnyq.github.io/catgame/**.

It uses your normal git sign-in (Git Credential Manager opens a browser window). If git asks for a password over https, GitHub no longer accepts account passwords there — install the GitHub CLI, run `gh auth login` and `gh auth setup-git`, then run the script again. Add `--dry-run` to preview the file list without pushing.

### By hand

From the folder that contains `README.md` and `public/`:

```bash
git init
git add .
git commit -m "Danai's Cat House: Greek island home, Ash and active Danai"
git branch -M main
git remote add origin https://github.com/qdxnnyq/catgame.git
git push -u origin main
```

If the repository already has commits, use `git remote add origin …` only if no `origin` exists yet, then `git pull --rebase origin main` before pushing.
