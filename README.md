# Astronaut Ducky Rampage

A browser arcade runner/shooter built with plain HTML, CSS, and JavaScript.

## Run locally

Open `index.html` directly in a browser, or start the local server:

```cmd
"%SystemRoot%\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\\DEV\\arcade astronaut jump\\serve.ps1" -Port 3000
```

Then open `http://localhost:3000`.

## Publish to GitHub Pages

1. Create a new GitHub repository.
2. Upload all files from this folder to the repository root.
3. In GitHub, open `Settings` -> `Pages`.
4. Under `Build and deployment`, choose:
   - `Source`: `Deploy from a branch`
   - `Branch`: `main`
   - `Folder`: `/ (root)`
5. Save, then wait for GitHub Pages to publish the site.

Your game will be available at:

`https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY_NAME/`

## Files to include

- `index.html`
- `styles.css`
- `game.js`
- all `.png` asset files
- `.nojekyll`
