# Document feature specifications

## Next task: Code Maintenance

Status: Implemented and locally verified; Node 22/Docker/Grafana integration pending.
Selected on 2026-11-22.

[Spec](010-code-maintenance/spec.md) · [Plan](010-code-maintenance/plan.md) ·
[Tasks](010-code-maintenance/tasks.md) · [Handoff](010-code-maintenance/handoff.md) ·
[Reusable Copilot prompt](../.github/prompts/code-maintenance.prompt.md)

T001–T010 local evidence is recorded in the audit and handoff. Pending external
checks are not deployment authorization. Older unfinished work retains its
recorded status below.

Follow the local [workflow](../.specify/README.md).

| Feature                               | Status                                    | Artifacts                                                                                                                                                                                      |
| ------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 001 Create sections                   | Implemented; integration pending          | [Spec](001-create-sections/spec.md), [plan](001-create-sections/plan.md), [tasks](001-create-sections/tasks.md), [handoff](001-create-sections/handoff.md)                                     |
| 002 Local development                 | Implemented and locally verified          | [Spec](002-local-development/spec.md), [plan](002-local-development/plan.md), [tasks](002-local-development/tasks.md), [handoff](002-local-development/handoff.md)                             |
| 003 Section CRUD                      | Implemented; integration pending          | [Spec](003-section-crud/spec.md), [plan](003-section-crud/plan.md), [tasks](003-section-crud/tasks.md), [handoff](003-section-crud/handoff.md)                                                 |
| 004 Section description               | Implemented; integration pending          | [Spec](004-section-description/spec.md), [plan](004-section-description/plan.md), [tasks](004-section-description/tasks.md), [handoff](004-section-description/handoff.md)                     |
| 005 Mixed workshop journey            | Implemented; frontend integration pending | [Spec](005-mixed-workshop-journey/spec.md), [plan](005-mixed-workshop-journey/plan.md), [tasks](005-mixed-workshop-journey/tasks.md), [handoff](005-mixed-workshop-journey/handoff.md)         |
| 006 Optional section creation artwork | Implemented; hosted integration pending   | [Spec](006-section-creation-artwork/spec.md), [plan](006-section-creation-artwork/plan.md), [tasks](006-section-creation-artwork/tasks.md), [handoff](006-section-creation-artwork/handoff.md) |
| 007 Workshop level                    | Implemented and locally verified          | [Spec](007-workshop-level/spec.md), [plan](007-workshop-level/plan.md), [tasks](007-workshop-level/tasks.md), [handoff](007-workshop-level/handoff.md)                                         |

- [008-deployment-cleanup](008-deployment-cleanup/spec.md): Deployment cleanup; implemented and locally verified.

- [009-service-observability](009-service-observability/spec.md): Implemented and locally verified; Grafana ingestion authorization pending.

- [011-deployment-management](011-deployment-management/spec.md): Implemented locally; automatic verification/deployment, manual publication.

- [012 Replace a linked activity](012-relink-activity/spec.md) · [Local verification](012-relink-activity/handoff.md)

- [Entry assessments](013-entry-assessments/spec.md)
