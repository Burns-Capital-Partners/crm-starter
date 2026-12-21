# Implementation patterns from the CRM builds

Audience: the AI implementing the next CRM. These are design contracts and pseudocode, **not additional implemented demo features**. Apply only the patterns needed for the owner's current slice. Keep business rules in ordinary code and transactions; a model interprets or drafts, but does not become the authority.

## 1. Preserve what happened, when, and how well you know it

Store `recorded_at` separately from `occurred_at` or `occurred_on`. Add an explicit precision enum: `exact`, `day`, `unknown`. An imported note saved today about an old call is not a call today. A date-only interaction is not an invented midnight timestamp. Retain source reference, evidence excerpt and author alongside extracted facts.

For ambiguous or same-day conflicting stage evidence, create a review item instead of silently overwriting newer accepted evidence. Resolving a review item need not change the stage. Unknown history must remain unknown in metrics.

Do date arithmetic deterministically after interpretation: use the agreed business timezone, calendar-day semantics for due dates, month-end clamping for calendar months and explicit handling of daylight-saving transitions. A phrase such as “after their refinance” is a condition, not a date. If the owner chooses a default reminder interval, label it as application policy, not a promise from the contact. Do not copy another company's interval or timezone without asking.

## 2. Save an outcome and its replacement action together

Changing a task's wording does not complete it. A status review can update a plan without claiming a new outreach event. A background note should preserve the existing pending task. After a real touchpoint, preserve an existing future plan unless the accepted outcome replaces it.

```text
begin transaction
  authenticate actor; authorize relationship and requested operation
  check existing operation_id under current authorization
  if receipt exists: verify same actor and exact payload; return prior receipt
  if operation_id belongs to different actor/payload: reject reuse
  for a new operation: load contact/workflow at expected version; reject stale version
  append accepted interaction with timing precision and source evidence
  if explicit task completion: complete that exact open task
  if accepted replacement: create new task with date or explicit unresolved timing
  apply only the separately accepted stage transition, if any
  write audit event, increment version, save operation receipt
commit
```

Recheck authorization for replayed receipts; do not leak a previously accessible record after access is revoked. Resolve an authorized replay before comparing its old expected version: the first successful save already incremented that version. Enforce a unique operation key and serialize concurrent claims transactionally; if another transaction wins, resolve its committed receipt under the same actor/payload rules. A failed transaction leaves no half-completed task. A repeated save returns the committed receipt rather than appending the same interaction twice. External provider delivery is outside this database transaction and needs the separate pattern below.

## 3. Put UI and agents on one action layer

Browser, conversational chat and eventual MCP/API tools should call the same authorized application actions. Do not give the AI a second path that writes database tables directly. Keep model/provider choice outside domain logic so changing a parser does not rewrite permission checks.

For a conversational mutation, create a server-stored proposal bound to the actor, selected contact/relationship, conversation, exact payload, record version and expiry. Show what will change. Editing or dictating a correction invalidates the old unsaved proposal before interpretation starts. “Save” must refer to the current displayed proposal, not whichever background interpretation finished last.

The worker may propose and execute an approved operation; it must not fabricate or grant its own human approval. Verify approval identity through the authenticated approval channel, not an asserted human ID in model output. Current credential scope and the bound person's current authority both apply at execution time. Revocation, expiry and permission changes still take effect if a client cached an older tool catalog.

Initially, keep it simpler: manual UI plus authorized actions is enough. Add conversational access only after those actions are dependable. If a remote tool catalog is introduced, make refresh behavior and supported client versions explicit; document a connector upgrade as part of the release instead of leaving copied local wrappers silently stale.

## 4. Separate database saves from delivery

For an integration, commit the business change and a durable work item together, then let a worker process that item. Track `pending`, `running`, `succeeded`, `failed` and `unknown` distinctly. Use a lease/expiry if workers can overlap. Save attempts and last successful completion separately. Keep a stable provider operation ID or idempotency key when the provider supports it.

```text
claim work item with lease
recheck current eligibility, suppression, target identity and approval
submit the exact approved payload
if confirmed success: store provider receipt and completion time
if explicit rejection: store bounded reason; retry only when appropriate
if outcome ambiguous: mark unknown; reconcile provider before any repeat
```

Persist the attempt identity and submission intent before calling the provider. A worker can die after provider acceptance but before saving the receipt. Expiry of that worker's lease does not prove delivery failed: reconcile using the stable provider identity, or hold the item as unknown. Resubmit only after proving the prior attempt did not take effect, or under a verified provider idempotency guarantee that still covers the same payload and key.

Retries are not proof of exactly-once external delivery. Limit retries and backoff, classify revoked access separately from temporary errors, and surface terminal/unknown outcomes for review. A scheduled job is not operational until an unattended run and its receipts are observed. CRM contact creation can succeed even while provider synchronization is pending; do not silently roll back the contact or claim sync completed.

## 5. Keep drafts editable without losing their evidence

Use bounded context for the selected contact, with source timestamps and freshness checks. Distinguish a subject line from a conversation summary. Preserve edits and feedback when refreshing context. Each draft revision should keep the source facts it actually used; Undo restores that revision and its facts, not newer facts pasted into old wording.

A draft or opening a messaging app does not establish a sent message or complete a follow-up. Record delivery only from appropriate evidence. Reject unsupported factual claims; a model checking another model is still probabilistic. Have the operator review recipient and content before an authorized send.

For optional dictation: release microphone tracks on close, bound duration/size, preserve transcription when saving fails, and specify whether audio/transcripts persist. No-store flags on an individual API call are not a provider-wide retention guarantee. Confirm provider data handling before transmitting real contact information.

## 6. Make operational metrics honest

First-response measurements require precisely timed, qualifying personal outreach. Report measured, awaiting and incomplete-history populations separately; do not assign zero response time to missing history. Define business hours/timezone and whether holidays count before computing the metric.

Follow-up health should distinguish overdue, no action, no date, due today and future plans. Nurture can still have a next action. Decision metrics should distinguish explicit intent, verified funding, decline, stopped pursuit and historical unknown. Silence or deferral is not a decision. Keep denominators and capture boundaries visible; avoid a universal health score that hides missing evidence.

## 7. Preserve a path out of the old system

Inventory integrations as well as tables: signup forms, newsletters, portal access, document links, schedules, source IDs and staff habits. Assign an authoritative system per field while migration is partial. Keep the old system until the specific workflow has verified parity and approved cutover. A new directory is not a complete CRM replacement.

Record each schema migration and rehearse it against an isolated copy of the structure. Inspect build/deploy scripts for hidden migration hooks before running them. Test rollback compatibility with new data semantics: an older app that assumes every interaction has an exact timestamp may not safely read newly introduced day-only/unknown values. Rolling back application code is not always enough.

## 8. Keep retention and disclosure explicit

Separate durable business history, temporary proposal context, source email, audio, provider logs and audit receipts. Give each an owner, visibility and retention rule. Disconnecting a mailbox is not the same as deleting captured history. Clearing temporary worker data is not the same as clearing the external provider or chat platform's retained copies.

Keep diagnostics useful through operation IDs, timestamps and bounded error categories. Do not dump raw provider responses, customer messages or credentials into shared logs. Export permission is separate from ordinary viewing. These controls belong to production adaptation, not the fictional demo's unauthenticated local files.
