# Setting Up a County's Cemetery Map

This guide takes a county from nothing to a working, published cemetery map. It is written for someone who has never set up a website. Steps 1 to 4 make the map. Step 5, the survey inbox, is optional and only needed once for all counties.

Everything here uses free accounts.

---

## What You Need

- A **GitHub** account (free) to hold the county's map. Sign up at github.com.
- About an hour for Steps 1 to 4.
- Only for the survey inbox (Step 5): a **Cloudflare** account (free), plus another hour.

**Important: everything in the map's files is public.** GitHub's free plan only publishes sites from public repositories, and anyone can download a public repository's files. That includes cemeteries marked Hide, notes, hazard details and grave records. Keep private information (landowner phone numbers, sites kept secret to prevent vandalism) out of the map files entirely. Survey submissions are different: they wait in the inbox (Step 5), which is private, until a lead approves them.

---

## Step 1: Put the Files on GitHub

1. Sign in to GitHub. Press **+** (top right), then **New repository**.
2. Name it after the county, for example `FayetteCemeteries`. Choose **Public**. Press **Create repository**.
3. On the new repository's page, press **uploading an existing file**.
4. Drag in every file and folder from this package **except the `server-setup` folder**, which is not part of the website. Press **Commit changes**.

## Step 2: Turn the Website On

1. In the repository, open **Settings**, then **Pages** (left side).
2. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**. Press **Save**.
3. After a minute or two, the page shows the address, like `https://yourname.github.io/FayetteCemeteries/`. That is the public map.
4. The editor is the same address with `editor.html` on the end. Bookmark it.

At this point the map is blank. That's expected.

## Step 3: Make a Key for the Editor (a GitHub Token)

The editor's **Publish** button needs permission to save to the repository. Each person who publishes makes their own key, so one can be turned off without affecting the others.

1. In GitHub: your picture (top right) → **Settings** → **Developer settings** (bottom left) → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Name it, for example `Fayette map editor`. Set an expiration date (a year is reasonable; you'll make a new one when it runs out).
3. **Repository access**: choose **Only select repositories** and pick the county's repository.
4. **Permissions** → **Repository permissions** → **Contents**: set to **Read and write**. Nothing else is needed.
5. Press **Generate token** and copy it. GitHub shows it only once. Treat it like a password.

## Step 4: Set Up the County in the Editor

1. Open the editor (`.../editor.html`) in Chrome or Edge on a computer.
2. Open **File** → **New County** and type the map's name.
3. Press **Help** → **Start the Tutorial**. It walks through each step in order, points at the real buttons, and ticks each one off:
   - **Map Name** and **Short Name** (for phones).
   - **Cemetery ID Letters**: the county's letters, like `FC`. Every cemetery ID starts with them. Pick them once and don't change them.
   - **County Outline**: choose County, the state, type the county name and press Find.
   - **Allowed Area** and **Starting View**.
   - **Colors**.
   - **Contact and Notices**: who visitors contact with questions and corrections. Use a group or office email if you can; it is shown to the public. Laws and Reporting can stay blank.
4. Press the **gear** next to Publish. Choose **GitHub**, enter the account or organization name (the `yourname` part of the address) and the repository name. Paste the token from Step 3 when asked.
5. Press **Publish**. The editor checks the data first, then sends everything in one go. Wait a minute or two, then reload the public map.

From here on, adding cemeteries and graves works the same way: change things in the editor, then Publish.

---

## Step 5 (Optional): The Survey Inbox

The inbox lets invited volunteers send surveys from their phones, and lets the public share stories and suggest corrections. Everything waits there until a lead approves it in the editor's **Review** tab. **One inbox serves every county**, so this is done once.

### 5a. Make the Database

1. Sign in to Cloudflare (dash.cloudflare.com).
2. Go to **Storage & Databases** → **D1 SQL Database** → **Create**. Name it `survey-inbox`.
3. Open the new database, go to its **Console**, paste the whole contents of `server-setup/schema.sql`, and run it.

### 5b. Make the Worker

1. Go to **Workers & Pages** → **Create** → **Create Worker**. Name it `survey-inbox`. Press **Deploy** (the sample code is replaced next).
2. Press **Edit code**. Delete everything, paste the whole contents of `server-setup/worker.js`, and press **Deploy**.
3. Go back to the Worker → **Settings** → **Bindings** → **Add** → **D1 database**. Variable name: `DB`. Database: `survey-inbox`. Save.

### 5c. Add the Secret Keys

In the Worker → **Settings** → **Variables and Secrets** → **Add**, choose type **Secret** each time:

| Name | Value | Needed? |
|---|---|---|
| `LEAD_KEYS` | Each county's code and its manager phrase, like `{"FC":"a long phrase only the manager knows"}`. For two counties: `{"FC":"phrase one","HC":"phrase two"}`. A county can have two managers: `{"FC":["phrase one","phrase two"]}` | **Yes** |
| `TURNSTILE_SECRET` | The secret key from a Cloudflare Turnstile widget (Cloudflare → Turnstile → Add widget, with the map's address as the domain) | Before going public |
| `NTFY_TOPIC` | A private, hard-to-guess topic name on ntfy.sh, for a phone alert when something new arrives | No |
| `EDITOR_URL` | The editor's address, so tapping the alert opens it | No |

The county code **must exactly match** the map's **Cemetery ID Letters** (capital letters and numbers only).

Manager phrases should be long (five or more words) and not used anywhere else. Anyone with a manager phrase can approve changes and add leads for that county.

### 5d. Connect the Map to the Inbox

1. The Worker's address is shown on its page, like `https://survey-inbox.yourname.workers.dev`.
2. In the editor: **Setup** → **Map and Look** → **Survey Inbox** → paste that address.
3. If you set up Turnstile, paste its **site key** (not the secret) into **Spam Check Site Key**.
4. Publish.
5. Open the **Review** tab and type the manager phrase when asked. From there you can add leads (each gets their own key, shown once) and invite surveyors (each gets a link to send them).

### Adding Another County Later

Edit the `LEAD_KEYS` secret and add the new county's code and phrase. Nothing else in Cloudflare changes.

---

## Alternative: The County's Own Server

If the county's IT department would rather host the map themselves than use GitHub, `server-setup/county-server.mjs` serves the site and accepts Publish from the editor. Instructions are at the top of that file. It needs Node.js 18 or newer and HTTPS in front of it. In the editor's gear, choose **A county server** instead of GitHub.

---

## Before Telling the Public

- [ ] The map has a name, outline, allowed area and starting view.
- [ ] **Contact and Notices** has a contact.
- [ ] **File → Check Data** shows nothing under "Needs fixing".
- [ ] Open the public map on a phone. Read the Notices. Open a cemetery, search for a name.
- [ ] If the inbox is set up: Turnstile is on (both the secret in Cloudflare and the site key in the editor). Send yourself a test story and approve it.
- [ ] No private information is in the map files (see "What You Need").

---

## Updating the Map's Pages Later

When a newer version of these files comes out, replace only the **program files**. Never overwrite the **data files**, or the county's cemeteries and graves will be lost.

- **Program files (safe to replace):** every `.html`, `.js` and `.css` file, the icons, `manifest.json` and `survey-manifest.json`.
- **Data files (keep the county's own):** `settings.json`, `cemlist.csv`, `interments.csv`, `cemetery-boundaries.geojson`, `county.geojson`, `stories.csv`, `motifs.json`, `survey.json`, and the `photos` folder.

After replacing program files, phones that saved the map for offline use pick up the new version the next time they open it with signal.
