# Provenance

Prepared December 21, 2026 as a reusable Burns Capital Partners learning package.

The application is a fresh, dependency-free implementation with fictional examples. No private application source files, repository history, customer records, email correspondence, production configuration or credentials were copied into this repository.

The guidance generalizes design lessons from internal CRM work: relationship identity, action-oriented work lists, original-source history, conservative imports, scoped visibility, separate consent and portal access, and bounded email capture. These lessons do not establish that this starter has the private system's features or deployment history.

The packaging follows the public [AI bookkeeper](https://github.com/Burns-Capital-Partners/ai-bookkeeper): start-here documentation, an executable example, clear scope and verification limits, and a separate path to real operations. The two projects are independent and share no live connections.

Public technical references are linked beside the corresponding guidance. Recheck provider behavior and pricing before a production build. The demo has no provider integration and makes no AI or delivery calls.

## Coverage of the source review

The second pass additionally inspected the private builds' investor workflow implementation, focused follow-up/dictation design, conversational CRM adapter and agent connection guidance. Sanitized lessons appear in `docs/IMPLEMENTATION_PATTERNS.md`: occurrence precision, atomic task replacement, incomplete-history metrics, proposal invalidation, current-authority checks, worker/approver separation, durable jobs, retained evidence and temporary-data retention.

`docs/WORKED_ACCEPTANCE.md` adds new fictional examples and proposed policies to make the lessons implementable. These examples are not copied customer cases or claims about the private systems' current deployment. No claim is made to capture every historical lesson; the scope is the relevant CRM artifacts inspected for this handoff, plus the owner's build/review guidance. Provider-specific defaults and lending/financial workflows are intentionally not transplanted.
