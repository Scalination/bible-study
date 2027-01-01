# The Threshold · Weekly Bible Study

A private invitation-based gathering with a custom, quiet architectural entrance, encrypted meeting details, study archive, and Microsoft Teams access. A static GitHub Pages site with no database, external scripts, tracking, or additional subscriptions.

## Publish
1. In this repository, open **Settings → Pages**. Under Build and deployment set Source to **Deploy from a branch**, select **main / (root)**, and save. Wait for the deployment. The expected address is `https://scalination.github.io/bible-study/`.
2. Visit `/host.html` on the deployed address. The host utility uses Web Crypto in your browser. Provide your recurring Teams link, the meeting time, and a strong password (the generated 192-bit password is recommended). Keep a copy in your password manager.
3. Download the four encrypted/configuration JSON files. Use GitHub's Add file → Upload files at the repository root; replace the placeholder vault and index. Commit to main. Never upload plaintext data.
4. After GitHub Pages redeploys, test the invitation password. Enable the meeting lobby and admission settings in Microsoft Teams. Share the website link and password separately.

## Weekly updates
The encrypted Teams information stays separate from the study. To publish a new study with no password, create a draft JSON **outside this repository** with:
```json
{
  "title": "A new study",
  "meetingAt": "2027-01-07T19:00:00-05:00",
  "reading": "Psalm 1",
  "summary": "A thoughtful opening reflection.",
  "questions": ["What do you notice?", "What does this passage ask of us?"],
  "preparation": "Read the passage before the meeting."
}
```
The date/time above is illustrative, not a scheduled meeting. Use the actual meeting time.
Run `node tools/seal-study.mjs /path/to/draft.json YYYY-MM-DD`, using Node 22 or newer. Commit only the generated `study-YYYY-MM-DD.enc.json` and updated `study-index.json`. Older encrypted studies remain in the archive. The most recent date in the index is the current study. Do not publish future weeks until ready to make them current.

An authorized weekly automation can create new encrypted studies using only the public RSA key in the vault. It cannot read the meeting details or decrypt the archive, and does not need the password. A separate schedule must be configured once the host confirms the meeting schedule and study approach.

## Privacy and limits
- Browser Web Crypto: PBKDF2-HMAC-SHA-256 with 600,000 iterations and random salt; AES-256-GCM protecting the RSA private key; 3072-bit RSA-OAEP SHA-256 wrapping a fresh AES-256-GCM key for each encrypted document.
- The password is never uploaded or persisted by the page. Locking clears the displayed content and drops live key references. Refreshing requires re-entry.
- Public repository contents, the entrance, the archive date identifiers and encrypted files remain accessible to the public. This is **client-side encryption**, not identity-based access control. Strong passwords are essential because offline guessing is possible. Anyone with the password can share decrypted content or the meeting URL.
- The host page is only an encryption utility; it cannot publish files or read visitors' information.
- GitHub remains the trusted code host. Anyone able to change served scripts could undermine privacy; protect the account and review changes. Never put confidential personal prayer requests in the repository, even encrypted, without consent.
- Generating a replacement vault creates a new RSA key; older studies will no longer decrypt with it. Old ciphertext in Git history cannot be made inaccessible by changing the password. Store a safe backup of the initial vault and password and use a new Teams link if access needs to be revoked.
- Calendar downloads include the decrypted Teams URL; share them only with intended participants. Meetings are not automatically scheduled by this website; Microsoft Teams manages them.
- No scheduled automation has been enabled yet; the meeting day/time and study direction must be confirmed.

## Files
- `index.html`, `style.css`, `app.js`: invitation and member room.
- `doorway.png`: original generated entrance photograph.
- `crypto.js`: Web Crypto helpers.
- `host.html`, `host.js`: one-time local encryption setup.
- `tools/seal-study.mjs`: public-key weekly study encryption utility.
- `vault.json`, `study-index.json`: placeholder configuration and index.
