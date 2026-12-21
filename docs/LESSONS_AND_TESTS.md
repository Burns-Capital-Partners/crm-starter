# DeMok / Zendra lessons and regression cases

These are sanitized design lessons grounded in inspected CRM plans, workflow guides and shared investor policy code. They are not a claim that every private feature is live or that this starter implements them. The receiving AI should translate the applicable rows into tests in the owner's approved stack.

| Lesson from the builds | Required invariant | Acceptance example |
| --- | --- | --- |
| Unifying screens is easier than unifying identity | A person has one identity and can hold several scoped relationships | A partner/investor appears in both authorized views without duplicate people; investor notes stay hidden from partner-only staff |
| Contact categories are not workflow stages | Identity, relationship type, stage and product interest are separate | Changing a category does not silently close another relationship or rewrite product interest |
| Investor states are easy to conflate | Interest, intent, confirmed funding, portal access and communication eligibility are independent | Ready-to-fund or an invitation creates no balance; importing an old audience label does not establish funding |
| Activity-based work lists are more useful than decorative boards | Only qualifying personal outreach changes outreach grouping | Incoming mail, a system welcome email, failed send and an imported vague note do not count as personal outbound contact |
| Future plans should suppress premature reminders | A valid future-dated task waits until due; missing plans remain visible | Uncontacted prospect with a future plan stays out of Due now; overdue and missing-action cases appear correctly |
| Resolved history needs evidence | Closure/reopening uses explicit accepted events; ambiguous legacy outcomes stay unknown | Old Closed label without an outcome is not presented as Declined or Funded |
| Imports rarely cover the whole old CRM | Data migration includes histories, organizations, owners, restrictions and source IDs | Equal contact counts with missing notes/tasks fails acceptance; shared mailbox/name-only match goes to review |
| Provider state and database state can diverge | Local save is durable before provider work; retries reconcile without overwriting preferences | Provider outage leaves contact saved and unsynced; later pass succeeds without resetting unsubscribe |
| Suppression can live under aliases and multiple sources | Most restrictive applicable preference survives reconciliation | Alternate-address opt-out blocks eligibility; missing authoritative roster evidence leaves reconciliation pending |
| A background job needs operational evidence | Last attempt differs from last success/completed coverage | A failed pass retains its cursor and reports failure; next pass resumes; a button click is not proof of unattended operation |
| Capture and contact creation are different permissions | Mail capture cannot quietly create people, enroll them, send, change stages or grant access | A two-person ambiguous thread remains held; enabling capture does not enable automatic contact creation |
| Summaries require source grounding | Preserve links, timestamps, participant identity and uncertainty | A model's unsupported claim is held; quoted old text does not establish a new event; newer pending summary does not erase accepted history |
| Duplicate emails cross mailbox boundaries | Provider IDs include mailbox context; repeated capture is idempotent | The same conversation seen in two approved inboxes does not produce duplicate history; uncertain similarity never deletes notes |
| Access applies beyond record pages | Search/counts/exports/notes/AI retrieval obey current scope | A restricted user cannot infer a hidden investor through search suggestions or totals, including after permission revocation |
| External actions can finish after timeouts | Unknown delivery outcome is reconciled before any resend | Provider accepts then times out: record unknown, inspect provider receipt, do not blindly retry |
| Browser latency exposes hidden data loss | Pending edits and submission targets remain stable | Switch contacts with an unsaved note; submit twice; change import file while preview is pending; verify no silent discard or wrong-file apply |

For explicit queue precedence, migration conflict decisions, a role matrix and one cross-cutting fictional fixture, use [worked acceptance cases](WORKED_ACCEPTANCE.md). For atomic saves, temporal precision, conversational approval and delivery recovery contracts, use [implementation patterns](IMPLEMENTATION_PATTERNS.md).

## Transfer the principles, not private defaults

The private builds have business-specific enrollment rules, stage names, schedules, provider choices, scopes and source systems. Do not copy those values as the new owner's defaults. In particular, this starter begins marketing preference at **unknown**, does not enroll anyone, and has no AI provider or delivery integration.

Work-list semantics from the private builds are proposed requirements, not present features here: the demo filters calendar dates and stages, but does not infer outreach, funding, outcome evidence or independent relationship tasks. Extend only after the owner agrees those distinctions are useful.

## Prioritize the tests

For the initial local demo, use the existing store/server/backup tests and inspect the changed UI journey. Before real team use, prioritize forbidden access, corrupted/lost history, duplicate imports, suppression preservation, source-of-truth conflicts and recovery. Before real delivery, test approvals, exact recipients, provider receipts and ambiguous outcomes with an isolated transport. Do not make an unrelated integration a release gate for a simple contact-screen change.
