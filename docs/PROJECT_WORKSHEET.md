# Receiving AI: private project worksheet

Copy this into the owner's **private** project workspace. Complete it from evidence and a short owner interview. Do not commit customer records or filled private answers to this shareable repository. Blank values are unresolved, not permission to assume.

## Decision record

| Question | Decision / evidence | Owner / unresolved action |
| --- | --- | --- |
| What three workflows justify the build? | | |
| Who uses it; who maintains it? | | |
| Current tools and approved production stack? | | |
| Which relationships overlap on the same person? | | |
| Meaning and allowed transition for every stage? | | |
| What counts as personal outreach and task completion? | | |
| Timezone, work hours and reminder policy? | | |
| View/edit/export/send/access-admin permissions? | | |
| Current data volume, source IDs and missing histories? | | |
| Required integrations versus later conveniences? | | |
| Data retention, backups and recovery expectations? | | |
| Approved monthly budget and provider/model choices? | | |

For each of the three workflows, fill in: actor, trigger, authoritative facts/system, allowed changes, completion evidence and unresolved business decision. Use the proposed [role matrix and worked cases](WORKED_ACCEPTANCE.md) to turn ambiguous expectations into owner-confirmed examples.

## Source-of-truth map

For each dataset or field family record: current authoritative system; source/account/record IDs; allowed writers during transition; proposed target; conflict rule; completeness evidence; cutover approver; rollback strategy. Cover identity, relationships, tasks, notes, communication preferences and any links to financial/portal systems. Never infer funding from contact labels.

## First-slice contract

```text
Goal:
Users and workflow:
Included:
Excluded:
Input facts and provenance:
Allowed side effects:
Acceptance examples (Given / When / Then):
Data/access risks and isolated checks:
Owner decisions still needed:
Code revision and test results:
Deployment and external actions authorized:
Observed outcome and next authorized action:
```

## Migration mapping

| Source field / stable ID | Target | Transform | Blank/conflict rule | Evidence / unresolved issue |
| --- | --- | --- | --- | --- |
| | | | | |

Attach a private batch receipt: input identity, mapping version, preview counts, applied additions/updates/skips/rejects, full-history sample checks, unchanged-rerun result and rollback evidence. Record concurrent edits and the final reconciliation window.

## Agent handoff prompt

> Read this worksheet and the current private status record. Verify the referenced code revision and source evidence. Work only on the approved slice; use IMPLEMENTATION_PATTERNS.md and LESSONS_AND_TESTS.md as applicable acceptance criteria. Ask for missing business decisions in one short batch. Keep routine testing and review with the agent. Update the evidence and next authorized action when finished.
