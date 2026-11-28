# ADR-0002: Service-Specific Workflow Coordinators

- **Status:** Accepted product/architecture direction; service-specific state models remain to be designed and reviewed
- **Decision date:** 2026-10-21; scope clarified 2026-10-22

## Context

QuickErrand serves different customer-visible flows: vendor food commerce, grocery catalog/inquiries, package delivery, custom errands, gated Gas Refill, and later Laundry. These have different validation, provider confirmation, eligibility, custody, timing, and fulfillment states. One universal order state would create invalid combinations. Fully duplicated services would repeat pricing, payment, dispatch, notifications, support, and accounting logic.

## Decision

Use service-specific workflow coordinators with shared platform capabilities. Food and groceries may reuse vendor/catalog/cart foundations but retain service rules. Package and custom errand share dispatch but keep distinct forms/eligibility. Gas is a separate specialist workflow with a hard activation gate and a distinct runner capability; Laundry later has separate collection and return legs. Keep commercial request, payment, dispatch, provider confirmation, and fulfillment histories separate and derive customer status. Use a transactional outbox and durable idempotent jobs; do not introduce full event sourcing or a generic workflow engine in MVP.

## Alternatives and trade-offs

- **One universal state machine:** fewer initial coordinators, but status conditionals and invalid service transitions proliferate.
- **One isolated implementation per service:** maximum local clarity but duplicates finance/dispatch/recovery and risks inconsistent behavior.
- **Service-specific workflows with shared domain modules (selected):** explicit service rules and reusable infrastructure, requiring clear module contracts and integration tests.

## Consequences and revisit conditions

Each new service defines eligibility, states, cancellation/compensation and support path before activation. Adding a service card cannot activate it. Consider a workflow engine only if durable long-running orchestration becomes demonstrably difficult to operate with outbox/jobs.
