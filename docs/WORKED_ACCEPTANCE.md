# Worked acceptance cases for the receiving AI

These are **proposed production requirements to confirm with the owner**, not a description of additional demo features. They turn the build lessons into concrete examples. Do not feed the multi-relationship example into the demo importer; its contact-only schema cannot represent it.

## Work-list precedence

Suggested order: enforce current access; exclude archived relationships; distinguish resolved from open; then determine task readiness and date. Keep “needs attention” distinct from “contact this person now.” Missing assignment is operational work, not permission for arbitrary staff to reach out.

| State | Proposed group / reason | Expected behavior |
| --- | --- | --- |
| Archived relationship | Archived | Excluded from active queues; history retained |
| Confirmed resolved relationship, no open service task | Resolved | Not automatically reactivated by old overdue prospect tasks; review/close those tasks deliberately |
| Open, dated future action, assigned owner | Scheduled | Wait until due, including when no personal outreach is recorded |
| Open, future date but blank action | Needs a plan | Date alone is not a usable plan; do not infer a task or send |
| Open, action and date today, assigned owner | Due today | Show actionable task and why it is due |
| Open, action and earlier date, assigned owner | Overdue | Order oldest due first; show timezone/date basis |
| Open, action but no date | Needs scheduling | Do not guess a date from vague timing |
| Open, no owner | Needs assignment | Show to authorized triage; not every staff member's outreach list |
| Incoming email only, no plan | Needs a plan | Incoming activity does not count as personal outbound outreach |
| No outreach, valid future plan | Scheduled | Lack of outreach does not override the future plan |
| Background note, existing future action | Scheduled | Note preserves task/date and does not complete it |
| Status review explicitly changes next action/date | Group from new plan | Record plan change without inventing personal outreach |

Ask the owner whether resolved relationships can have ongoing service tasks; if yes, place those in a separate service queue rather than reopening an investment funnel. Multiple reasons can coexist. Choose and document a primary group while retaining secondary warnings. The supplied demo implements simpler date filters, not this queue classifier.

## Migration conflict decisions

These are conservative starting policies, subject to the agreed authoritative-field map. Record source account/ID, source and target versions/timestamps, input batch and operator resolution. An address match is evidence to consider, not proof of identity.

| Incoming evidence | Proposed decision | What to retain |
| --- | --- | --- |
| Exact source identity; unchanged data; earlier receipt exists | Skip | Prior receipt and mapping version |
| Exact source identity; changed email | Hold email change for review | Previous address, provenance, address-level preferences and affected login/portal links; do not automatically retarget access or delivery |
| Two source people share a mailbox | Hold identity merge | Separate source IDs and original person records; a shared mailbox may be legitimate |
| Source blank, target has a value | Preserve target | Treat blank as unknown unless the source has an explicit authorized deletion event |
| Target has a newer manual correction | Preserve target / hold conflict | Both values and field authority; wall-clock time alone does not establish authority |
| Source authoritative ordinary field changed; no target conflict | Update through reviewed batch | Before/after values, batch receipt and target version |
| Source opt-out, target opt-in on same confirmed address/purpose | Preserve suppression | Restriction evidence and scope; never discard it during an uncertain person match |
| Identity uncertain but an address has a confirmed opt-out | Suppress that address/purpose; hold person merge | Do not resolve identity uncertainty by ignoring the restriction |
| Note with old occurrence date imported today | Append once with original timing | Source note ID, occurrence precision and separate import/save time |
| Source record removed | Hold deletion/archive decision | Source tombstone, linked history and retention requirements; absence from one export is not proof of deletion |

For real migration, source-ID matching must cover no-email records; the demo deliberately does not have that facility. A replay test must include blank-email people before claiming a migration is idempotent.

## Worked fictional relationship

Facts for an isolated acceptance fixture:

- Morgan Example is one person with a partner relationship and a prospective-investor relationship. Both belong to Example Ventures.
- Two confirmed addresses belong to Morgan: `morgan@example.com` and `morgan.work@example.org`. A recorded opt-out applies to investor marketing at the first address. The second address has unknown permission; it is not a workaround for the opt-out.
- Partner-only staff can read partner activities; investor staff can read investor activities. A dual-authorized owner can read both. Export requires a separate permission.
- An incoming investor email occurred on January 4, 2027. A personal outbound call occurred on January 5; only the day is known. It was recorded January 6.
- The open investor task is “Discuss the proposed timeline,” due January 15 in the owner's agreed timezone, assigned to Demo Owner. Interest is expressed, but no funding is confirmed and no portal access has been granted.
- A legacy import maps to stable person and activity source IDs. The same batch is applied again after a local manual company-name correction.

Expected outcomes:

1. One person, two relationships and retained aliases; no duplicate people from the two roles.
2. Partner-only search/count/detail/export/AI retrieval never exposes investor notes. Dual access does not automatically authorize export or send.
3. Investor marketing is not made eligible by changing stage, importing the person again or choosing the other address. Evaluate actual preference scope; unknown remains unknown.
4. The incoming email does not count as outbound outreach. The call counts as a day-only personal interaction, not a precisely timed event. It is excluded from an exact response-time average, with incomplete precision reported.
5. January 10 shows Scheduled; January 15 shows Due today; January 16 shows Overdue if uncompleted. A new background note does not erase or complete the task.
6. An accepted outcome that explicitly completes the task and creates a replacement commits both together. A stale version or transaction failure commits neither. Repeating the same accepted operation produces one receipt and one history entry.
7. Reimport creates no second person or duplicate call, preserves the local correction under the field-ownership rule, and retains suppression evidence. Conflicts remain reviewable.
8. CRM interest does not produce a funded amount, account access or any message. Financial facts remain in the designated official system.

## Crash after external acceptance

In an isolated fake-provider test, persist an approved delivery attempt, have the provider accept it, then terminate the worker before its success receipt is written. Let the lease expire. Expected: the recovery worker reconciles that exact attempt with the fake provider and stores the existing receipt; no second delivery occurs. If the provider cannot establish the outcome, the attempt remains unknown for review rather than automatically resubmitting. Also test the provider's idempotency window expiring before recovery; do not assume an old key still prevents duplicates.

## Minimal role matrix to decide before team use

| Operation | Viewer | Editor | Administrator |
| --- | --- | --- | --- |
| Read/search within assigned scope | Yes | Yes | Only within granted scope |
| Add notes/edit workflow within assigned scope | No | Yes | Only with edit grant |
| Export | Separate grant | Separate grant | Separate grant |
| Send / campaign enrollment | Separate grant and applicable approval | Separate grant and applicable approval | Separate grant and applicable approval |
| Merge people / reassign relationship scope | No | Separate restricted grant | Separate restricted grant |
| Manage staff permissions | No | No | Explicit access-admin grant |
| Financial/portal actions | Outside this CRM slice | Outside this CRM slice | Outside this CRM slice |

This is a proposed permission design, not an instruction to grant access. Confirm record scope and sensitive relationship visibility separately from role names. Do not let a frontend role label substitute for server authorization.
