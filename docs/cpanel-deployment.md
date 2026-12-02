# Deploying to Namecheap cPanel (Setup Node.js App)

Site: methods-consultants.com. The Vercel deployment is unaffected: the
standalone build is only switched on by `BUILD_STANDALONE=1`.

## 1. Build the package (on Linux or WSL, not Windows PowerShell)

    sudo apt install zip        # once
    ./scripts/package-cpanel.sh

Output: `methods-consultancy-cpanel.zip` (about 25 MB). It contains `server.js`,
`.next/`, `node_modules/` (only what the site needs), `public/`, `package.json`.

## 2. Upload to cPanel

1. File Manager, Settings (top right), tick "Show Hidden Files". The `.next` folder starts with a dot.
2. Create a folder `methods-app` in the home directory (next to `public_html`, not inside it).
3. Upload the zip into `methods-app` and Extract. `server.js`, `.next`, `node_modules` and `public` must sit directly in `methods-app`, not in a sub-folder.

## 3. Create the Node.js app

cPanel, Software, Setup Node.js App, Create Application:

| Field | Value |
|-------|-------|
| Node.js version | 22.x (the site needs 20.9 or newer) |
| Application mode | Production |
| Application root | `methods-app` |
| Application URL | `methods-consultants.com` (leave the path empty) |
| Application startup file | `server.js` |

Under Environment variables add `ANTHROPIC_API_KEY` with the real key. Save.
Do not press "Run NPM Install": the package already contains what it needs.
Press Start App (or Restart).

## 4. HTTPS

cPanel, SSL/TLS Status, Run AutoSSL for methods-consultants.com (or use
"Add SSL Certificate" on the home page). The domain must point at this hosting.

## 5. Check

Open https://methods-consultants.com and test: every nav page, the Dark mode
button, the contact form, and one assistant question.

## Updating the site later

Rebuild with the script, upload and extract the new zip over `methods-app`
(overwrite), then press Restart in Setup Node.js App.

## If something goes wrong

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Old or default page shows | A default `index.html` or `index.php` in `public_html` | Rename it, then Restart |
| "Cannot find module" or blank error page | Zip extracted into a sub-folder, or hidden `.next` missing | Check the folder layout in step 2 |
| Page loads, assistant says unavailable | `ANTHROPIC_API_KEY` missing or mistyped in the app's variables | Re-enter it and Restart |
| App stops after a while or 503 errors | Shared-hosting memory or process limits | Check the app log, try Node 20, ask Namecheap support about limits, or move to a VPS |
