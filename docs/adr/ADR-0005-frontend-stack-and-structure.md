# ADR-0005: Production frontend stack and structure

## Status

Accepted for frontend Phase 1.

## Context

QuickErrand needs a production web frontend that can serve buyer, vendor, and
operations experiences without copying the HTML mockup's implementation. The
approved Phase 1 scope is limited to shared foundations, the Welcome page, and
the Buyer Home page. The existing mockup remains a visual and workflow
reference. Backend, database, real authentication, and payment integrations are
outside this phase.

## Decision

- Place the production web application in `apps/web` within a pnpm workspace.
- Use Next.js App Router, strict TypeScript, React, and Tailwind CSS.
- Organize UI by feature with shared primitives and layout components.
- Keep mock data behind typed repository interfaces so an HTTP implementation
  can replace it when the NestJS API is available.
- Use semantic design tokens and solid-colour production UI surfaces. Do not use
  CSS gradients or gradient utilities.
- Keep the existing `mockup/` directory unchanged as a reference prototype.

## Alternatives and trade-offs

- **Styled-components:** previously proposed, but replaced by the explicitly
  approved Tailwind direction. Tailwind removes the runtime CSS-in-JS layer but
  requires discipline to prevent duplicated or arbitrary utility combinations.
- **Separate buyer, vendor, and operations web apps:** stronger deployment
  isolation, but unnecessary duplication for the current team and phase.
- **Copying the mockup:** faster initially, but would retain prototype-level
  state and structure and make later API integration harder.

## Consequences

- Shared components must encode common variants and accessibility behavior.
- Pages must not import large inline fixtures or authoritative business rules.
- Later role areas may share the application shell while retaining distinct
  feature boundaries and server-enforced authorization once the API exists.
- The finalized brand assets are used as supplied; new UI styling remains
  solid-colour.

## Revisit conditions

Revisit if independent teams require separate deployments, Tailwind creates
measurable maintainability problems, or the runner-native token strategy needs
a dedicated cross-platform package.
