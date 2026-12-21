# Verification record

Date: December 21, 2026. Runtime: Windows, Node v24.14.0. Scope: fictional local prototype. This record applies to the source revision containing it; later changes need affected checks.

## Automated

`npm test`: **16 tests passed**, zero failures or skips. Covers:

- Persistence and seed-only-on-first-creation behavior.
- Safe defaults, normalized email uniqueness and invalid inputs.
- Actual date validation, opt-in evidence requirement and archive/restore.
- Optimistic version conflicts.
- Non-writing import preview, repeated nonblank-email imports and opt-out preservation.
- Whole-batch validation and rollback when an insert fails.
- Activity retention and contact/activity export.
- CSV quoting and leading formula neutralization.
- HTTP create/edit/activity/import/export journey.
- Origin, Host, request header, content type, size and unsupported-route handling.
- External top-level navigation to the app shell while cross-site data requests remain blocked.
- SQLite backup/restore preserving contacts and activities and refusing destination overwrite.

`node --check public/app.js`: passed. Node emitted its built-in SQLite experimental warning; tests completed successfully.

## Rendered workflow

Chrome through the actual local HTTP server, using fictional records only:

- Created a contact with owner, next action and date; verified it appeared in the directory.
- Recorded a call and verified the activity timeline.
- Filtered Due today and found the expected record.
- Archived, displayed archived records and restored the contact with its history intact.
- Typed an unsaved activity, attempted to leave, canceled the confirmation and verified the draft remained.
- Edited the next action at **390 CSS pixels**, reloaded and verified persistence. No horizontal overflow in the observed viewport; controls and activity were readable.
- Downloaded a JSON export, previewed its reimport and applied it: all four existing nonblank-email contacts were skipped, with zero new rows.
- No browser console errors observed during the successful journeys.

The responsive browser override was reset after testing. A harmless import-summary separator/copy correction followed the journey and passed syntax checking.

## Independent review and limits

An independent reviewer inspected request boundaries, database operations, import/restore behavior, private-data exposure and documentation claims. Findings about pending edits, activity drafts, import preview races and blank-email replay documentation were fixed. Backup and HTTP protections were exercised with isolated tests.

The delayed-response import-file-switch race was reviewed in code, not exercised with injected browser network delays. Simultaneous-tab version conflict is covered through API/store tests rather than a two-tab browser run. Browser checks used Windows Chrome; macOS/Linux and other browsers were not exercised. This is not a production security audit.

No real customer data, mailbox, provider, AI model, external delivery, team authorization, hosted deployment or production migration was tested or connected. The demo does not implement those capabilities. Read `AI_BUILD_BRIEF.md` and `PRODUCTION.md` before adapting it for real use.

## Second usefulness pass

Added implementation patterns, a private decision worksheet and worked acceptance cases after further source review and an independent receiving-AI usefulness review. These are design guidance, not new runtime capabilities. Runtime code is unchanged from `a848d849cba6757aa545b4bd9414f44568479e01`, so its 16-test and browser results remain the applicable runtime evidence. Documentation links, proposed-versus-implemented claims and the publication file list were checked for this revision; the runtime suite was not needlessly repeated for documentation-only additions.
