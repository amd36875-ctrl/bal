# For Tithi — ASCII Eyes

A static, GitHub Pages-ready website made from the supplied eye video and MP3.

## Behaviour
- The eye video starts automatically, muted, and is rendered as coloured ASCII characters.
- A short coding-screen intro appears first, followed by the “But:” transition and ASCII portrait.
- The prompt below the visual reads **Tap on Screen, Tithi**. Tapping it starts the supplied music; tapping again pauses it.
- The page is responsive and designed for a phone-sized 9:16 presentation.

## Publish with GitHub Pages
1. Create a new **public** repository on GitHub.
2. Upload `index.html`, `style.css`, `script.js`, the `assets` folder, and this README.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select **main** and **/(root)**, then press **Save**.
6. Wait for GitHub Pages to publish, then open the URL shown on the Pages screen.

Keep the `assets` folder beside `index.html`; do not rename the two media files unless you also update their paths in `index.html`.

## Note
Browsers commonly block autoplay with sound. This project intentionally starts the video muted and starts the music only after the visitor taps the prompt. Keep the video and audio files in the repository's `assets` folder.
