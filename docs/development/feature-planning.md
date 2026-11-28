# Feature Planning Conventions

Plan work as vertical slices that deliver an observable buyer, vendor, runner, or operations outcome. A feature brief should state:

1. **Decision status:** approved requirement, technical recommendation, assumption, or open decision.
2. **User outcome and scope:** service, roles, supported zone, explicit in/out scope, release phase, feature-flag behavior.
3. **Workflow/state changes:** normal transitions, actors, permissions, quote versions, timeouts, cancellation, retries, compensations, and derived display status.
4. **Data/API effects:** snapshots, schema/API updates, idempotency, migration/backfill, compatibility, retention and deletion.
5. **Financial effects:** amount/currency source, fee and payout calculation, ledger postings, PSP operations, refund/reversal, reconciliation and accounting owner—or “none.”
6. **Safety/privacy:** sensitive data, exact-location disclosure, task/provider/runner eligibility, prohibited content, incident and escalation path.
7. **Failure examples:** vendor timeout, no runner, double acceptance, stale quote, duplicate/out-of-order webhook, partial failure, offline/retry and support resolution as relevant.
8. **Acceptance criteria:** externally observable given/when/then cases, including authorization and adversarial/concurrency cases.
9. **Operations and release:** metrics/logging/alerts, support runbook, cohort/zone rollout, kill switch, rollback and accountable owner.
10. **Dependencies and approval:** upstream provider/campus/legal/policy decisions, ADRs needed, who must approve and evidence required.

Keep technical pilot scope distinct from public MVP. Never mark Gas Refill orderable from runner interest alone. An opt-in is not specialist qualification. Wallet work must distinguish buyer refunds/credits from runner earnings/payouts. No implementation begins until the relevant user-approved decisions and launch gates are documented.

For cross-domain changes, write/update an ADR with context, considered alternatives, decision status, trade-offs, consequences, and revisit conditions. Update the scope, UX, workflow, API/data, security, testing, and roadmap docs as applicable without maintaining conflicting copies. Refer to [standards](standards.md) and [roadmap](../operations/roadmap.md).
