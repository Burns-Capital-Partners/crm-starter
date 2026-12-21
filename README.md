# CRM starter

A practical handoff for the AI helping you build a CRM, from Burns Capital Partners. It packages lessons from DeMok and Zendra CRM work, an executable reference implementation, and an acceptance-driven build plan.

**AI agents: start with [AGENTS.md](AGENTS.md), then [the build brief](docs/AI_BUILD_BRIEF.md) and [the lessons and regression cases](docs/LESSONS_AND_TESTS.md).** Do not mistake the demo's small data model for the intended production architecture. Use the code to inspect behavior, then adapt the approved workflow in the owner's stack.

Give your AI the repository and this prompt:

> Read AGENTS.md and follow docs/AI_BUILD_BRIEF.md. Use the DeMok/Zendra lessons and regression cases to design our smallest useful CRM. Inspect our existing tools before recommending changes. Ask me only the unresolved business decisions, keep private records private, and build/test in small approved slices. Begin by reporting the implemented capabilities, missing production foundations and your proposed first slice.

**Fictional data only.** This is a local, single-operator prototype, with no sign-in or team permissions. It is not a hosted production CRM. Do not load real contacts or expose it through a tunnel, reverse proxy, or public server. The [production path](docs/PRODUCTION.md) describes the work needed before real use.

## Run it

Install Node.js 24.14 or a later supported Node 24 release. No npm packages, API keys, accounts, or paid services are needed.

```sh
node --version
npm test
npm start
```

Open **http://127.0.0.1:4317**. Three fictional contacts appear on the first run. Changes persist in the local SQLite database under `data/`, which Git ignores. Stop the server with Ctrl+C.

You can download this repository as a ZIP using GitHub's **Code → Download ZIP**, extract it, open a terminal in the extracted folder, and run the commands above. Or clone it:

```sh
git clone https://github.com/Burns-Capital-Partners/crm-starter.git
cd crm-starter
```

## Included

- Contacts, search, relationship role, stage, owner, archive, next action and follow-up date.
- Notes, calls and meetings on a contact timeline.
- Explicit marketing preference and consent evidence fields, separate from relationship stage.
- JSON contact import with preview and duplicate skipping; JSON export and spreadsheet-safe CSV export.
- Local persistence, input validation, stale-edit protection, backup/restore tooling and focused tests.
- A build sequence, data model, migration plan, integration guidance and ready-to-use coding prompts.

There is no email sending, inbox sync, AI provider, background reminder, investor portal, capital ledger, multiuser login, or production deployment. A date becoming due changes the work list when refreshed; it does not send a notification. The role field allows one role in this demo; the production model explains overlapping relationships.

## Read in this order

1. [AI build brief](docs/AI_BUILD_BRIEF.md) and [lessons/test cases](docs/LESSONS_AND_TESTS.md): agent entrypoint, scope, invariants and acceptance.
2. [Playbook](docs/PLAYBOOK.md): scope, data model, build order, migration and daily use.
3. [Implementation patterns](docs/IMPLEMENTATION_PATTERNS.md) and [private worksheet template](docs/PROJECT_WORKSHEET.md): concrete action contracts and decisions for the receiving AI. [Production path](docs/PRODUCTION.md): team access, hosting, integrations, AI and release acceptance.
4. [Coding assistant prompts](docs/PROMPTS.md): discovery, implementation, review and handoff.
5. [Demo operations](docs/OPERATIONS.md): import format, backup, restore and troubleshooting.
6. [Verification](docs/VERIFICATION.md): what was actually checked and remaining limits.

## Reuse

Code and documentation are [MIT licensed](LICENSE). This is a new implementation, not an export of a private CRM, customer list, or production Git history. Examples are fictional. See [provenance](PROVENANCE.md).

Keep real records, credentials, database files, exports and screenshots of customer information out of this repository, issues and pull requests. Copying this repository is a starting point for your own build, not an instruction to migrate an existing business system immediately.
