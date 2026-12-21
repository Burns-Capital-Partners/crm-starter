# CRM build playbook

The useful first version answers four questions: Who is this person? What is the relationship? What happened last? What should happen next, and who owns it?

For a small investor-relations team, start with a contact directory, a short activity history and a reliable follow-up list. Add automation after people trust those three things. The screens are usually the easy part; identity, history, permissions and reliable integrations take more care.

## Decide what deserves a custom build

Write down three real workflows before choosing features. For example: record an introduction, follow up after a conversation, and find people interested in a particular opportunity. If an existing tool already does these well, keep it while you prototype the gaps. A custom CRM becomes useful when your team's relationship workflow is distinctive enough to justify owning maintenance.

For each workflow, capture its trigger, responsible person, required facts, next step and evidence of completion. Decide who will own the system after the first build: updates, backups, failed imports and staff access still need an owner even when AI writes the code.

Use this short discovery worksheet:

| Decision | First-pass answer to establish |
| --- | --- |
| Users | One operator, shared team, or outside clients? |
| Relationships | Investors, prospects, partners; can a person be several? |
| Source today | Spreadsheet, existing CRM, inbox, portal; which holds each official fact? |
| Essential workflow | The three actions that happen every day or week |
| Next action | Who owns it, when it is due, how completion is recorded |
| Communication | Manual email only, shared history, or eventual campaigns? |
| Restricted information | Who may see investor notes and exports? |
| Success | Fewer missed follow-ups, less duplicate entry, faster history lookup |

Assumptions for this package: a small internal team, modest contact volume and ordinary relationship management. Team size, current CRM, budget, migration volume and integrations have not been established. The prototype uses fictional records so those decisions can follow experience with the workflow.

## Lessons worth carrying into the design

**One person can have several relationships.** A partner can also be an investor. Keep the person identity separate from relationship-specific progress. Do not create two unrelated people just to put them in two lists.

**Every active relationship needs an owner and a next action.** A dashboard full of stages can look impressive while nothing happens. A useful default view shows overdue items, today's follow-ups and people without a plan. Future-dated work should wait until its date.

**Interest, funding, access and consent are different facts.** A prospect moving to Active does not prove an investment was funded. An account invitation does not establish marketing permission. Record confirmed funding in the appropriate financial system, with evidence; do not turn a CRM stage into a balance.

**History needs provenance.** A manual note should identify its author and time. An imported note should preserve its original date and source ID. A summary should link to its source. An inferred fact should remain visibly uncertain until verified.

**Imports and retries need stable identity.** Preserve the previous system's IDs. Normalize email conservatively, but do not merge people just because they share a name, company or family mailbox. Imports should preview additions, updates, conflicts and rejected records before applying anything.

**Views and permissions must agree.** If someone cannot read a relationship, its notes must also stay out of search, counts, exports, autocomplete and AI retrieval. Hiding a navigation item is not an access control.

**Keep private work private.** A shared email thread may contain another investor's information. Inbox access and contact access are separate decisions. Start with a narrow, read-only capture pilot before broad synchronization.

## First-version scope

Build contacts, linked companies when needed, relationship stage, owner, notes and a next-action list. Add search and a reversible archive. Include import/export early so the team can leave the system and recover from mistakes. Use a small controlled stage list with definitions the team agrees on.

The demo stages are New, Contacted, Engaged, Active and Inactive. They describe relationship progress only. Its owner is free text, company is a text field and each person has one role; these are intentional local-demo limits, not a team authorization model.

Defer campaigns, two-way mailbox sync, custom dashboards, predictive scoring, a client portal and a general-purpose agent until the daily workflow is useful. Those are separate projects with additional access, delivery and support requirements.

## Data model to grow into

| Entity | Minimum durable facts |
| --- | --- |
| Person | Stable ID, name, contact methods, source identities, archive state |
| Organization | Stable ID, name and company-specific facts |
| Affiliation | Person, organization, title, effective dates if needed |
| Relationship | Person/organization, type, stage, responsible staff member |
| Activity | Relationship, kind, original occurrence time, author, source ID/link, content |
| Task | Relationship, assignee, action, due date, status, completion time |
| Communication preference | Address/channel/purpose, preference, evidence, timestamp |
| Integration cursor | Provider/account, last completed checkpoint, last success/error |
| Audit event | Actor, operation, target, time, request ID and relevant change |

Add a workspace ID and consistent membership checks if multiple companies share the application. For one company, do not manufacture a complex multi-tenant platform just to run a small CRM. Still use individual sign-ins and explicit permissions.

Use stable generated IDs, foreign keys, bounded text lengths and database uniqueness constraints. Store event timestamps in UTC and render them in the user's timezone. Treat a follow-up day as a calendar date, not midnight UTC; otherwise people west of UTC can see the wrong day. Store money as integer minor units or exact decimal values in a dedicated system when money becomes relevant.

For simultaneous editing, use a record version: an update must match the version the user opened. A mismatch asks the user to refresh/reconcile rather than silently overwrite another person's work. The demo implements this for contact edits.

## Build in small, useful slices

1. **Workflow prototype.** Run the demo with fictional people. Create a contact, record a call, set a follow-up, find it in the work list, archive it and find it again. Agree on stage meanings.
2. **Team foundation.** Select the production architecture, add individual authentication, role enforcement, durable database migrations and audit records. Test forbidden direct API reads and writes with two distinct users.
3. **Representative import.** Select 20–50 approved records in a private test environment, covering duplicates, missing email, shared mailboxes, archived records and opt-outs. Preserve the original export unchanged.
4. **Parallel working pilot.** Choose one owner and one workflow. Keep the old system authoritative, avoid double sending, and record defects and missing information. Compare actual follow-ups with the old system.
5. **Deliberate cutover.** Reconcile last-minute changes, counts and histories; verify backups and access; name the rollback path and owner. Only then switch that workflow's source of truth.
6. **One integration at a time.** Add inbox history or calendar lookup only when it removes repeated manual work. Observe failure/retry behavior before adding another.

These are outcome gates, not a promised delivery schedule. Estimate effort after the source data, access requirements and integration choices are known.

## Migration without losing history

Inventory contacts, organizations, tags, custom fields, notes, tasks, deals, files, owners and communication preferences. Export raw data to private storage and record source counts and export time. Decide which fields the old and new systems own during transition.

Create a mapping sheet with source column, target field, transformation, default, evidence and unresolved questions. Unknown consent stays unknown. A blank field must not erase newer information. Preserve opt-outs and restrictions even if the same contact appears in another list.

Preview a small batch. Distinguish exact source-ID matches from probable matches needing review. Keep rejected rows with reasons; do not silently drop them. Apply a batch in a transaction, save a receipt and rerun the unchanged batch to prove it adds nothing twice. Compare counts by status, sample full histories, and test attachments and owner assignments where applicable.

The supplied demo import is deliberately narrower: it accepts contact JSON, validates the whole input, skips nonblank normalized-email duplicates and never updates an existing contact. Rows without email create a new contact each time, so do not replay them. It does not migrate notes, source IDs, attachments or full CRM histories. Use it to explore the workflow, not as a production migration tool.

## Run it as a team habit

Daily: work the due list, record the outcome and set the next action before moving on. Weekly: review unassigned records, missing plans, duplicate candidates, stale opportunities, failed integrations and opt-outs. Monthly: check access, exercise a backup restore, review storage and provider usage, and remove fields or automation nobody uses.

Measure adoption through concrete results: active relationships with an owner and next action, overdue follow-ups, time needed to reconstruct a conversation, unresolved import conflicts and missed integration runs. Avoid scoring people with AI until the basic record is dependable.

## Keep the cost understandable

This local demo needs no paid service and makes no provider calls. A hosted version may incur database, hosting, email, AI and backup charges; no account or service is provisioned by this package. Confirm current pricing with the selected providers before buying. Start with a monthly budget and alerts. Count all AI calls, including failed and discarded ones, rather than assuming saved summaries equal billed usage.

The next document, [Production path](PRODUCTION.md), turns this outline into engineering acceptance criteria.
