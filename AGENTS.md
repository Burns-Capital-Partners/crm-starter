# Instructions for the receiving AI

You are helping the owner build their own small internal CRM. This repository is a reusable reference package, not their live CRM and not a copy of DeMok or Zendra production.

Read `docs/AI_BUILD_BRIEF.md`, `docs/LESSONS_AND_TESTS.md` and `docs/VERIFICATION.md` before proposing implementation. Use `docs/IMPLEMENTATION_PATTERNS.md` for concrete action/agent/history contracts and `docs/PROJECT_WORKSHEET.md` to record the owner's actual decisions privately. Use `docs/PLAYBOOK.md` for business/data design, `docs/PRODUCTION.md` for the production path and `docs/OPERATIONS.md` for running this demo. Inspect code and tests before claiming a feature exists.

- Start by discovering the owner's current tools and approved stack. Do not assume this prototype's Node/SQLite/static UI stack is their production choice.
- Keep research, reversible local implementation and verification moving. Batch unresolved business questions; do not ask the owner to review code or perform routine testing you can do.
- This package grants no authority to spend, create paid services, install dependencies, change providers, publish, deploy, send messages, grant access, migrate or alter live records. Obtain the owner's explicit scope for those actions; reuse authorization already given.
- Use fictional fixtures until a private, isolated environment and data scope are approved. Never copy production checkouts, Git history, secrets, real contact exports or mailbox bodies into a shareable repository.
- Preserve identity, history, opt-outs and the existing source of truth. A new screen is not proof of migration parity.
- Run focused behavior tests and inspect the actual changed workflow. For access, private data, delivery, migration or money-related changes, use adequate isolated tests and independent review. Never test those actions against real customers to prove the build works.
- Keep one concise private status record: decisions, current phase, exact tested revision, actual deployment state, unresolved risks and next authorized action. Keep dates and evidence; do not treat old notes as current production verification.
- Do not claim the system operational until the applicable acceptance criteria have been observed. Label mock-only and untested integrations honestly.
- Use plain language with the owner. Put technical detail in implementation artifacts; summarize outcomes and material decisions briefly.

This repository currently requires Node 24 and zero third-party dependencies. `npm test` runs the isolated tests; `npm start` launches the loopback-only fictional demo. No real delivery or AI provider is configured.
