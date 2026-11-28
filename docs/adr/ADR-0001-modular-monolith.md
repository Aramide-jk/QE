# ADR-0001: Modular Monolith for the Initial Platform

- **Status:** Accepted
- **Decision date:** 2026-10-21

## Context

QuickErrand needs shared identity, vendor commerce, custom tasks, pricing, dispatch, payments, and operations. The first deployment is a small campus pilot and the team must keep operational overhead low while protecting domain boundaries.

## Decision

Use one TypeScript backend deployment organized into domain modules with explicit interfaces and owned write paths. Use PostgreSQL/PostGIS as the transactional source of truth and durable asynchronous processing for side effects.

## Alternatives and trade-offs

- **Microservices:** stronger independent deployment/scaling, but premature network failure modes, distributed transactions, and operations burden for a small pilot.
- **Unstructured monolith:** easiest initial code, but creates hidden coupling between payments, dispatch, catalog, and order state.
- **Accepted modular monolith:** preserves simple deployment and transactions while making ownership and extraction boundaries explicit; requires discipline around module APIs and database ownership.

## Consequences and revisit conditions

Domain modules share one process/database initially. Extract a service only when measured scaling, reliability isolation, or independent team ownership justifies it. Do not split merely because a module name exists.
