Encrypted Creator Business Hub

This repository now contains a minimal client-side demo app that lets you create an encrypted contact payload and decrypt it in the browser. Everything runs locally in the user's browser using the Web Crypto API (AES-GCM + PBKDF2). No data is sent to any server.

How to view
- Pages URL: https://kingkfire2011-del.github.io/Encrypted-Creator-Business-Hub/
- It may take a minute for GitHub Pages to reflect the changes after this commit. Hard-refresh if you see an older page.

How it works
- Fill in the contact fields and choose a password.
- Click "Encrypt & Generate Payload" — a base64 payload appears which you can copy or download.
- To decrypt, paste the payload and enter the same password, then click "Decrypt Payload".

Next steps (suggestions)
- Replace or extend the UI, add save/load features, or add optional public-key encryption.
- If you have a framework (React/Vue), I can add a build workflow so Pages builds from source instead of serving static files.

Committed by GitHub Copilot at your request.
