# Scripture Library — Phase 1

The Threshold's private gathering remains separate. The public reading room contains no participant details, invitation password or Teams link.

## Implemented
- 66-book chapter/passages navigation, full-translation word/phrase concordance, and public-domain translation comparison (BSB, KJV, WEB Updated; additional eligible English translations from the live catalog).
- Curated direct-reading classic commentaries, live catalog and license links. Exact range match where available; otherwise chapter-level notes. In-app content only for verified public-domain editions. Link-only modern commentaries and unreviewed editions.
- Berean original-language interlinear, clickable Strong's IDs and STEPBible lexicon (CC BY 4.0).
- OpenBible.info cross-references, chapter research and a curated interpretation map.
- Mike Winger/BibleThinker series and direct video links, separately filterable teaching, sermon and Q&A records, and original discussion questions.
- Browser-local notebook and Markdown export. Notes are not encrypted or synced; do not use this for confidential material.

## Data acquisition and provenance
All Bible and commentary content is retrieved on demand from the documented, CORS-enabled Free Use Bible API: https://bible.helloao.org/docs/reference/. Public data requests send Scripture references but no passwords, notes, Teams details or other private gathering content. Public-domain text can be retained locally; other material must follow its specific license. The app first checks the repository's local `data/` path and falls back to the live API. A few KJV excerpts serve as a clearly labeled emergency fallback, not full offline coverage.

Use `tools/import-open-data.mjs` to mirror approved public-domain editions by book/chapter range. Do not mass-copy protected editions or modern sermon transcripts, titles are linked to original publishers. The entire remote corpus is **not** bundled into this first release. A complete mirror requires a later acquisition/validation pass and size planning within free hosting limits.

Rights references:
- https://www.bereanbible.com/bsb-book.pdf (public-domain statement)
- https://ebible.org/engwebp/copyright.htm
- https://crosswire.org/sword/modules/ModInfo.jsp?modName=MHC
- https://crosswire.org/sword/modules/ModInfo.jsp?modName=Clarke
- https://crosswire.org/sword/modules/ModInfo.jsp?modName=Barnes
- https://crosswire.org/sword/modules/ModInfo.jsp?modName=KD
- https://crosswire.org/sword/modules/ModInfo.jsp?modName=TSK
- https://ccel.org/c/calvin/commentaries/home.html
- https://bible.helloao.org/docs/reference/datasets/ (STEPBible.org / Tyndale House Cambridge lexicon CC BY 4.0; rendering converts data to readable text, with attribution)
- https://biblethinker.org/ (copyright retained; external link catalog only)
- https://www.spurgeon.org/ and https://www.desiringgod.org/ (external links only)

## Interpretation safeguards
The current standard is historic Nicene creedal orthodoxy; labels apply to specific doctrinal propositions, not people, denominations or every disputed interpretation. Historical heresies should have explicit primary/historical theological evidence, and disputed cases remain open or unreviewed. Every view contains Scripture references and an explanation. The first 9 comparison topics are an editorial starting point, not an exhaustive theological verdict. Kyle may choose a narrower confessional filter later, without replacing the historical baseline.

## Roadmap
1. Verified corpus import (selected public-domain Bibles, commentaries, dictionaries and cross-reference datasets) and source-by-source license registry.
2. Full Bible/verse indexing, concordance, morphological and semantic search, book introductions, original-language search.
3. More topic-specific sermon records, individual Mike Winger videos and question timestamps, linked rather than scraped.
4. More diverse Christian perspectives and cited primary sources, review status and correction workflow.
5. Study plans, personal tagged notes, bookmarks, visual timelines, maps and passage workspaces.
6. Weekly gathering study bundles and integration with the encrypted portal, after host supplies recurring schedule/Teams configuration.


## Study pages update
Use Notebook (#studio) for new studies. Guest changes are temporary. Local profiles use Web Crypto AES-GCM with a random IV and PBKDF2-SHA256 (600,000 iterations, random salt). The local profile name is visible in browser storage. Sign out on shared computers. No recovery without the password. Download backups regularly and restore under a new name. Old plain-text notes remain separate. Links between verses follow reflow. Ink is stored as relative horizontal and absolute vertical coordinates and can shift when the layout changes.

Online mode is disabled. For a dedicated Supabase project, apply tools/studies.sql, configure auth redirects and email confirmation, set cloud to the project origin and publishable to the public key in desk.js, and add only that origin to library.html connect-src. Never publish privileged keys. Verify separate users, confirmation, session expiration and conflicting saves before enabling. A login password change requires re-encryption. Online mode does not yet implement automatic token refresh.
