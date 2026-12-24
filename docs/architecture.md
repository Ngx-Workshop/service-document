# Document service architecture

Source baseline: ec50bd0 · Mixed workshop journey updated 2026-10-05.

## Responsibility and stack

NestJS 11 REST service for sections, workshop metadata, ordered page references
and serialized page blocks. Mongoose 8 persists data in MongoDB. The service uses
class-validator/class-transformer, Swagger and @tmdjr/ngx-auth-client 0.0.21.
TypeScript is ~5.7.3 with strictNullChecks but noImplicitAny disabled.

## Source map

| Area | Local source | Responsibility |
| --- | --- | --- |
| Runtime | src/main.ts | Cookie parser, global validation, port 3007 default |
| Composition | src/app.module.ts | Global config, Mongo connection and feature modules |
| Navigation | src/navigation/navigation.controller.ts, navigation.service.ts | Sections and workshop/page reference CRUD/sort |
| Metadata | src/navigation/dto/, schemas/ | Request/response DTOs, Section and Workshop schemas |
| Page content | src/workshop-page/workshop-page.controller.ts, workshop-page.service.ts | Page reads, content saves and persistence helpers |
| Page schema | src/workshop-page/dto/, schemas/ | Page payloads and JSON block defaults |
| Auth wiring | src/local-development/document-auth.module.ts, document-auth.guard.ts | One global authentication/roles registration; loopback-only local wrapper |
| Observability | src/observability/ | JSON HTTP/domain outcomes, request context, safe instrumented-route failures and liveness |
| Contracts | src/swagger.ts, openapi.json, contracts/document/ | Schema generation and publishable types |
| Operations | Dockerfile, docker-compose.yml, .github/workflows/deploy.yml | Build, contract publication and deployment |

## Data and operations

Section stores sectionTitle, string sectionDescription, numeric summary, icon paths
and categoriesLastUpdated. Description is optional on creation, defaults to an
empty string and is returned as an empty string for legacy records without it.
Its mixed _id schema accepts legacy string keys and defaults new values to
ObjectIds; existing keys are unchanged.
Admin POST /navigation/section/create-section accepts a trimmed sectionTitle (1–120
characters) and optional sectionDescription, menuSvgPath and headerSvgPath strings.
Omitted description/artwork fields default to empty strings; supplied artwork paths
are persisted, with numeric summary 0 and a server timestamp.
Public GET /navigation/section/:id returns one SectionDto. Admin PATCH on the
same path accepts title, description, numeric summary and both SVG paths, preserving
omitted fields and setting a server timestamp. Description accepts empty strings
to clear it and preserves whitespace; null and non-string values are rejected.
Admin DELETE removes an empty section,
returning DeleteResultDto; nonempty sections return 409 and missing sections 404.
The workshop existence check and deletion are separate operations: concurrent
workshop creation is not coordinated and may race deletion. No cascade occurs.
Workshop stores sectionId, slug, metadata, sortId, embedded mixed-kind workshopDocuments and
workshopDocumentsLastUpdated. A pre-save hook creates the name-derived slug; rename
sets it explicitly. No uniqueness declaration protects this slug.
WorkshopPage stores parent workshopGroupId, name, sortId, pageType, lastUpdated and
html. Defaults create a Page with one header block stored as JSON text.

Creating a workshop creates its first page and then writes the reference. Creating
another page checks the parent, creates a record and compensates failed linking. These are separate writes
without a transaction. Page rename and reorder update only embedded references;
content save updates only html, without refreshing lastUpdated. Deletion updates
parent references and page records separately. The readiness review records the
consequences and verification needs rather than claiming atomicity.

## API, authentication and validation

See [HTTP contracts](api-contracts.md). DocumentAuthModule registers global auth/role
guards once. DocumentAuthGuard delegates to AuthenticationGuard normally; explicit local
mode is restricted to loopback/document_local and injects a synthetic admin. Sections, workshop lists and individual page reads explicitly allow public
access; writes require Admin. Health is not explicitly public. The listing of all
pages remains protected by the global DocumentAuthGuard. External auth integration is not verified here.

NavigationModule imports WorkshopModule instead of registering page persistence
again. WorkshopModule owns the WorkshopPage model and exports only
WorkshopDocumentService; navigation owns Section/Workshop models and coordinates
journey writes. DocumentAuthModule imports the auth client's own HTTP adapter
wiring and exports no providers. Dependencies are acyclic. Controllers retain
their transport metadata/delegation and existing authorization/response behavior.
The private page-update helper preserves rename before-images, content-save
after-images, duplicate-key conflicts and untouched timestamps/block text.
See [maintenance audit](../specs/010-code-maintenance/audit.md).

ValidationPipe uses whitelist and forbidNonWhitelisted, but that does not validate
inline object bodies or array elements automatically. Transformation is not globally
enabled. IDs and relationship checks are uneven across operations.

## Generation and release

GENERATE_OPENAPI=true skips Mongo imports and supplies fake models/RemoteAuthGuard
for schema generation. It must be set before importing AppModule; swagger.ts sets it
after its static import, so launch-time configuration is necessary. Do not use this
mode to serve traffic or as evidence of real authorization/persistence.
Deployment generates OpenAPI, generates/builds/publishes contracts with a CI run
number patch version, then deploys the container. Its startup check is a TCP probe,
not a complete document or authorization check. No release was run in this migration.

## Mixed workshop journey

workshopDocuments is an explicit embedded PAGE/ASSESSMENT_TEST/CODING_LAB union.
External resources use an entry ID distinct from their opaque resourceId; the service
never imports foreign DTOs, fetches resources or deletes remote content. Admin
add-reference atomically appends; mixed reorder validates a full permutation and
uses __v compare-and-set to prevent concurrent lost updates. Every journey mutation
increments the revision. Removal checks entry membership; cascade filters PAGE
entries only. WorkshopDto/OpenAPI/contracts expose the union on all workshop
responses. Frontend adoption remains pending; see
[005 handoff](../specs/005-mixed-workshop-journey/handoff.md).

Existing stored references with no kind default to PAGE on hydration/projection
(2026-10-06 editor adoption correction); explicit external kinds retain resourceId.

## Workshop level — 2026-10-10

Workshop metadata includes level (default 1, range 1–20). The service validates
integer payloads, preserves omitted edit values and returns 1 for legacy records.
The administrator form requires level on create/edit and loads saved values.
See [007 handoff](../specs/007-workshop-level/handoff.md) for contract delivery order.

Generated deployment orchestration is centrally managed by the Node CLI; see [deployment-workflows](deployment-workflows.md).

### Linked activity editing

POST /navigation/page/update-reference is an admin operation. The workshop ID, embedded entry ID and existing activity kind must match together. Only the resource ID, label, revision and modification time change. Resource IDs remain opaque and are resolved by their respective services.


## Entry assessments

Section creation requires `entryAssessmentId`. The server verifies the selection with the admin session at `GET /assessment-test/entry-options` on `DOCKER_NET_NAME_ASSESSMENT` (default `http://service-nestjs-assessment-test:3005`). The reserved subject ID becomes the section ID. PATCH accepts only matching entry tests and preserves the link when omitted. Legacy reads still work.
