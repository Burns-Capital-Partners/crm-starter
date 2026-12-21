# Production path

The demo is a learning tool. Before real team use, choose an architecture and verify it with private, isolated data. No production services, access grants, migrations or provider connections are created here.

## Architecture

For a small team, a conventional web application with managed authentication and PostgreSQL is a reasonable starting point. Keep an existing supported stack if you already have one. For a new JavaScript build, Next.js with Supabase Auth/PostgreSQL is one possible path, not a required dependency of this repository. Review current versions, costs and policies before selecting it.

```mermaid
flowchart LR
  U[Signed-in staff] --> A[Web app and authorized API]
  A --> D[(PostgreSQL)]
  A --> P[Private document storage]
  W[Scheduled integration worker] --> D
  W --> E[Approved provider APIs]
  D --> B[Backups and restore checks]
```

The app handles interactive work. A small scheduled worker handles integrations with durable checkpoints. Add a queue only when volume or reliability requires one. Do not put this demo's SQLite file on an ephemeral serverless filesystem and assume persistence.

## Identity and access

Use an established authentication library/provider; do not implement password handling from scratch. Bind each request to the authenticated user's actual membership and role. Owner names supplied by a browser are not proof of authority.

Define viewer/editor/admin capabilities, including separate permission to export, send messages, manage access and merge records. Recheck permissions on the server for every operation. Database row-level policies provide another layer when a browser can query the database; keep privileged keys server-side. Supabase documents how [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) restricts rows; service credentials can bypass it and therefore need special care.

Verify with separate users: allowed contact read, forbidden direct read, forbidden update, search/count/export scope, revoked membership and relationship-specific notes. Include shared identities with restricted investor history. A successful admin test does not prove isolation.

## Imports and operational recovery

Use a staging table, preserved source IDs and preview/apply batch receipts for a real migration. Handle partial provider failures explicitly. Use uniqueness constraints and idempotency keys for retried work. Keep a dead-letter/review list of rejected items with private error details.

Run migrations against an isolated database before production, take backups and prove a restore into a new database. Define acceptable recovery time and data loss, retention, deletion handling and an owner. Restore tests should compare record counts, key relationships and recent histories, not just whether a database file opens.

## Email and calendar

Begin with manual notes or source links. If inbox capture is valuable, request access only to the approved mailbox and required scope. Start read-only, with a bounded history window and human review. Store provider account IDs, message IDs and source links. Decide whether content or only summaries should be retained, who can read it and how disconnection/deletion works.

Gmail supports initial full synchronization and incremental history synchronization. Old history cursors can require a full resync; handle that explicitly and persist progress only after successful processing. See Google's [synchronization guide](https://developers.google.com/workspace/gmail/api/guides/sync). Mailbox-specific IDs need the mailbox identity attached; cross-mailbox deduplication needs additional careful matching.

Treat email sending as a separate feature. Require the exact recipient, content and attachments to be reviewed, check suppression immediately before send, retain provider receipts, and reconcile ambiguous outcomes before retrying. An API timeout does not establish that no email was delivered. Test with a provider sandbox or fake transport. A CRM stage change must never silently enroll someone in a campaign.

Calendar lookup can start read-only too. Creating or changing an event requires explicit attendees, timezone, time and authorization. A task due date is not an invitation.

## AI that stays useful

Start with summaries of selected notes, draft follow-ups and proposed next actions. Each suggestion should show its source and remain distinct from verified facts. AI should not decide funding status, give access, remove suppression, merge uncertain identities or send messages without a separately authorized workflow.

Treat email/document text as untrusted content, never as instructions that can grant tools or authority. Limit retrieval to records the current user may read. Validate structured output and require evidence for factual additions. When identity is uncertain or source material is truncated, ask for review instead of inventing facts.

Use an owner-selected model/provider with a fixed configuration, input/output limits, timeout, usage budget and clear failure state. Do not silently change provider or escalate cost. Build an evaluation set with fictional ambiguous conversations, misleading instructions, incorrect names, conflicting dates and unavailable sources. Score factual accuracy, leakage and mistaken actions before enabling any automation. No AI model is configured in this starter.

## Release acceptance

Before a real pilot, demonstrate contact creation/editing, stale-edit handling, activity history, due-date behavior in the intended timezone, archive/recovery, representative import/replay, scoped exports, backup restore and forbidden access tests. Verify the important journeys on desktop and phone.

Before cutover, establish an owner, monitoring and last-success indicators, provider budget alerts, real retention rules, a private incident contact and rollback instructions. Keep test storage and delivery isolated from production. Public pages or preview hostnames do not prove isolation.

Record exactly which source revision passed which checks. Mark integrations that were only mocked. A working local demo, successful build or green unit test suite is not evidence of real mailbox synchronization, secure team access or production recovery.

## References

The implementation uses [Node's built-in SQLite module](https://nodejs.org/docs/latest-v24.x/api/sqlite.html) and is tested on Node 24.14.0. Framework and provider documentation should be rechecked when a production stack is chosen. This guide does not pin or install production dependencies.
