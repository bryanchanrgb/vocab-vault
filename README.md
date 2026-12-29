# VocabVault

A lightweight, local-first Progressive Web App (PWA) for Chinese flashcard memory testing. All flashcards live privately on your device inside **IndexedDB**—no backend, accounts, or sync servers required.

## Key Features

* **English → Chinese Memory Loop:** Start draws every due card by default, keeping Missed, then New, then Known, and shuffling within each group. Customize labels or batch size only when needed.
* **Full-Screen Swipe & Flip:** Swipe left (`Forgot`) or right (`Remembered`) at any time—flipped or unflipped—or tap to reveal the Chinese translation, automatic pinyin, and notes.
* **Multiclass Labels:** Tag cards with `0` or more labels and filter study draws across multiple labels.
* **Android Share Sheet Capture:** Highlight text, long-tap, then **Share → VocabVault**. Choose manual card entry or a Gemini prompt generated from the live card schema. Gemini can return one card or many, and VocabVault imports that JSON into IndexedDB.
* **Transparent Local DB:** Built-in IndexedDB Inspector with live JSON viewer, storage quota status, bulk JSON import, and one-tap backup/restore.

## Repository Files

```text
.
├── index.html      # Complete app UI, memory test loop, and IndexedDB layer
├── manifest.json   # Android PWA install config, Share Target, and launcher shortcuts
├── sw.js           # Offline caching Service Worker and POST share-target handler
├── icon.svg        # Adaptive/maskable monochrome app icon
├── icon-192.png    # Android install icon (192×192)
├── icon-512.png    # Android install / splash icon (512×512)
├── AGENTS.md       # Agent workflow: commit directly to main, no pull requests
├── pinyin-pro.js   # Offline Chinese-to-pinyin conversion (pinyin-pro, MIT)
└── README.md
```

## Deploy to GitHub Pages

1. Push all files above to the root of a GitHub repository (`main` branch).
2. In your repo, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Wait \~60 seconds for your live URL: `https://<your-username>.github.io/<repo-name>/`.

## Install & Use on Android

1. Open the live app URL in **Chrome on Android**: `https://<your-username>.github.io/<repo-name>/`.
   The `github.com/...` repository page is the source code listing, not the installable app.
2. Tap **⋮ → Install app** (or **Add to Home screen → Install**). Wait a few seconds for Android to install the WebAPK onto your home screen.
3. **Quick-add phrases from any app:** Long-tap to highlight text in Chrome, chats, or reading apps → tap **Share** → pick **VocabVault**.
   - **Manual add:** opens the card so you can fill the remaining fields.
   - **Add with Gemini:** copies a prompt built from the current `CARD_SCHEMA`. Paste that prompt into any LLM, then paste the JSON reply back into VocabVault. The Open Gemini button remains available if you want to use Gemini. Shared text from Google results has source URLs removed first.
   - Bulk shares are sent with POST, so long phrase lists are not limited by the GitHub Pages URL length.
4. **Home screen shortcuts:** Long-press the VocabVault app icon for quick access to **Add Card** or **Start Test**.

## Card schema

`CARD_SCHEMA` in `index.html` is the source of truth for IndexedDB fields, import checks, bulk examples, and the Gemini prompt. If a field is added or renamed there, those routes pick up the change together.

## Persistence & Backups

Your cards stay intact in IndexedDB across `git push` redeployments. To guard against accidental browser data clears or switching devices, use **DB → Download JSON** occasionally to export a backup.