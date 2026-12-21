# AI build brief

## Objective and input facts

Build the smallest useful internal relationship CRM for the receiving owner's team. The owner has experience building apps with AI and expects simple functional needs. Exact users, data volume, source systems, access rules, budget and preferred stack remain unknown. Resolve them from available private context first, then ask a short batch of business questions.

This package shares transferable lessons from DeMok and Zendra: unified relationship identities, action-based work lists, investor-state separation, scoped access, migration fidelity and controlled email capture. Those systems evolved beyond a simple directory. Apply their lessons; do not reproduce their lending, servicing, investment-accounting or portal complexity unless this owner actually needs it.

## Required first response from the receiving AI

1. State what you inspected and distinguish this demo from the owner's real systems.
2. Summarize implemented versus missing capabilities using the table below.
3. Identify three business workflows, the source of truth for each dataset and material unknowns.
4. Recommend one bounded first slice and its acceptance examples. Offer a stack choice only if the owner has none; explain ongoing ownership/cost before requesting approval.
5. Start authorized local tests and source inspection while business questions are pending. Do not create external side effects.

## Capability truth table

| Capability | Present in reference code | What production still needs |
| --- | --- | --- |
| Contacts | Local SQLite, validation, optimistic versions | Authenticated ownership, richer source identity |
| Relationships | One role, one stage per contact | Multiple relationships and independent workflow scope where needed |
| Companies | Text field | Distinct organizations and affiliations if the workflow needs them |
| Work list | Search, stage and follow-up date filters | Agreed Needs action semantics, assignees and completion history |
| Activities | Append-only note/call/meeting with creation time | Author identity, occurrence/source timestamps, source references and scope |
| Preferences | Unknown/opted-in/opted-out plus evidence text | Channel/purpose history, immutable suppression evidence and provider reconciliation |
| Import | Preview, atomic contact insert, duplicate nonblank-email skipping | Source-ID matching, updates/conflicts, histories, receipts and cutover reconciliation |
| Export/recovery | JSON, CSV, SQLite backup/restore | Scoped export permission, protected backups, retention and scheduled restore drills |
| Team security | Local request boundaries only | Authentication, membership, least privilege and API/database authorization |
| Inbox/email/AI | None | Separately approved integrations, scope, review and operational controls |
| Investment records | None | Reuse official financial source; do not derive balances from stages |

## Code map and contracts

`lib/store.mjs`: schema, allowed fields/enums, validation, transactions and deduplication. `server.mjs`: HTTP routes, 1 MB request limit, Origin/Host checks and static-file allowlist. `public/app.js`: UI state, local-calendar follow-up comparison, versioned writes, activity recording and import preview. `scripts/backup.mjs` and `scripts/restore.mjs`: SQLite snapshots and restore to a new destination. `test/`: behavioral regression tests.

The exact implemented API contract is executable in server/store tests. Contact IDs are local numeric IDs. Contact PATCH requires the last-read `version`; mismatch returns 409. Other error responses use `{ "error": "message" }`. Successful create/update returns the contact. Contact list and activity list are arrays. Activities accept `{kind,body}`. Import takes `{contacts:[...]}` and returns `{total,inserted,skipped,duplicates:[{row,email}]}`. JSON export includes `schema_version`, `exported_at`, `contacts` and `activities`; importing that JSON processes contacts only.

Never promote these numeric IDs to cross-system identity. Use a unique `(source_system, source_account, source_record_id)` mapping when importing an existing CRM. The demo's blank-email rows are not replay-safe; adding source identity is a prerequisite for reliable real migration.

Before adapting the code, fill out [the private project worksheet](PROJECT_WORKSHEET.md). Use [implementation patterns](IMPLEMENTATION_PATTERNS.md) for timing precision, atomic outcome/task saves, shared UI/agent actions, approval separation, delivery recovery, honest metrics and retention. These patterns are production design guidance, not hidden demo capabilities.

## Proposed implementation sequence

**Slice A — validate daily work.** Run the fictional demo; establish stage definitions, relationship overlap, owner and next-action rules. Acceptance: a new introduction becomes a dated follow-up, a recorded outcome updates the plan, and a later revisit reconstructs the history. No integrations.

**Slice B — team and data foundation.** In the approved stack, implement individual sign-in, membership, actual data scope, organizations/relationships only as required, versioned changes and audit events. Acceptance: two users can collaborate without overwriting changes, and unauthorized direct endpoints/search/exports reveal nothing.

**Slice C — private representative migration.** Preserve raw source exports and IDs, stage mappings, preview conflicts, retain history and opt-outs. Acceptance: representative records reconcile, an unchanged rerun makes no extra records, rollback and restore work, and a newer target edit is preserved.

**Slice D — one real workflow pilot.** With explicit approval, run one bounded workflow with a named owner; keep a documented source of truth and prevent double outreach. Acceptance: observed follow-ups, actual access controls, recovery and monitoring. A staging hostname alone proves none of these.

**Slice E — optional automation.** Add selected read-only inbox capture, calendar lookup or AI draft proposals after the manual workflow is useful. Acceptance: all applicable cases in `LESSONS_AND_TESTS.md`, observed provider behavior and budget/retention decisions. Sending remains a separately authorized operation.

Keep infrastructure proportional. Do not introduce multiple services, queues, vector databases or autonomous workers merely because this document discusses them. An agent interface can come later; implement authorization in a reusable service boundary so UI/API/AI actions obey the same rules.

## Durable handoff format

Maintain a private `STATUS.md` with: objective; current scope and exclusions; known facts versus assumptions; decisions and approval scope; data owners; code revision; test command/results; deployed revision/URL if any; last observed integration run; unresolved defects; and the next action. Exclude private records and secrets from any public counterpart.

For each slice, produce a small reviewable change and acceptance evidence. Do not bury a material blocker in a long narrative or ask the owner to certify code correctness.
