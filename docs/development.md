# Document service development

## Local document workflow (2026-10-03)

This mirrors the assessment repositories, using document-specific ports and data.
Prerequisite: MongoDB listening on 127.0.0.1:27017. After npm ci in each repository,
run these commands in separate terminals:

```bash
# service-document
npm run start:local
```

```bash
# mfe-user-journey-admin-document-editor
npm run dev:bundle
```

Open the MFE Orchestrator at https://admin.ngx-workshop.io/list-mfe-remotes. For the
document editor, open the code-icon Dev Mode Options, enable Dev Mode, and set
Remote Entry Point to http://localhost:4202/remoteEntry.js. Then open
https://admin.ngx-workshop.io/document-editor and reload after changes. The override
applies only to your browser; the global registry is unchanged. The document API is http://localhost:3007; data is stored
only in mongodb://127.0.0.1:27017/document_local. Port 4202 avoids the assessment
remote on 4201. This database starts empty; use Create Section, then Create New
Workshop. No production records are copied or required.

The local service sets DOCUMENT_LOCAL_DEV=true and NODE_ENV=development, overrides
MONGODB_URI/PORT, binds only to loopback and supplies local-document-admin. It rejects
other database URIs, non-loopback peers and unapproved origins. CORS allows
https://admin.ngx-workshop.io, http://localhost:4202 and http://127.0.0.1:4202.
Production mode and normal start:dev retain the platform authentication guard and
public-route metadata. Do not tunnel or reverse-proxy local auth mode.

The signed-in hosted shell owns routing and authentication. The root App remains
empty and the exported Routes retain userAuthenticatedGuard. Development bundles
use environment.development.ts for localhost:3007; production bundles use
/api/documents. Port 4202 serves assets, not a standalone editor.
Build production into a separate folder while the bundle watcher runs:
npm run build -- --output-path /tmp/document-editor-production-check.

All navigation, content, mutation and upload requests use the environment API base.
The service has no uploader endpoint: image URL entry works, local file uploads
require the external uploader and are outside this setup.

Verified: 29 service tests, 8 browser unit/component tests, production builds,
production API URL isolation and live browser/HTTP checks against local MongoDB.
See [local setup handoff](../specs/002-local-development/handoff.md) for scope and limits.

## Setup

CI and Docker use Node 22. Install locked dependencies with npm ci. Runtime needs
MONGODB_URI and a reachable MongoDB instance; PORT defaults to 3007. Configure
AUTH_BASE_URL for the external auth client/deployment and verify the package's
runtime expectations. Never copy real credentials into documentation.
Use a separate test database for CRUD validation. Compose expects .env and an
external ngx-net network; it does not supply MongoDB or the auth service.

| Command | Purpose / caveat |
| --- | --- |
| npm run start:dev | Runtime watch server; MongoDB/auth configuration required |
| npm run start:prod | node dist/main; build first |
| GENERATE_OPENAPI=true npm run build | Compile then run postbuild OpenAPI generation; Nest build passes (direct tsc config issue remains) |
| GENERATE_OPENAPI=true npm run openapi | Generate openapi.json from existing dist; build it from current source first |
| npm run contracts:document:gen | Generate types/models from local openapi.json |
| npm run contracts:document:build | Compile generated package |
| npm test -- --runInBand | Jest suite; section CRUD HTTP/guard/validation and local auth checks |
| npm run test:e2e -- --runInBand | Inherited root-route test; not representative of document API |
| npm run lint:check | Read-only lint gate with explicit inherited ESLint suppression baseline; npm run lint applies fixes |
| npm run format:check | Read-only supported-code/config formatting gate; generated artifacts and historical prose/Compose excluded |
| npm run test:maintenance | Six disposable Git/hook/negative-gate and offline clean-install checks; uses local npm cache |
| ./node_modules/.bin/tsc --noEmit --incremental false -p tsconfig.build.json | Read-only service typecheck |
| ./node_modules/.bin/tsc --noEmit -p contracts/document/tsconfig.build.json | Read-only contract typecheck |

Generation and contracts commands modify tracked artifacts. Review changes and
compatibility before publishing. Install contracts/document dependencies when
needed for its tooling. npm run contracts:document:publish and CI on main publish
a package; they are release actions, not verification steps.

## OpenAPI environment ordering

Set GENERATE_OPENAPI=true in the process environment before starting build/generation.
The assignment inside swagger.ts happens after importing AppModule, while module
DB selection runs during import. The launch-time variable is necessary for reliable
DB-free generation. Never set it on a normal server: models/RemoteAuthGuard are
replaced with generation-only stubs. Do not claim real guard verification in that mode.

## Migration checks — 2026-10-01

- FAIL (existing): service typecheck above exits 2 with TS5023, unknown compiler
  option deleteOutDir in tsconfig.build.json. It is already correctly present as
  a Nest option in nest-cli.json but is invalid in TypeScript compilerOptions.
- FAIL (existing): contract typecheck above exits 2 with TS2307; src/index.ts exports
  ./models/Workshop, which does not exist in the checked-in generated package.
- INVENTORY: ./node_modules/.bin/jest --listTests --runInBand exits 0 and returns no
  tests. This is discovery only, not a passing unit suite.
- Source review: test/app.e2e-spec.ts expects Hello World at /, but AppModule has no
  root controller. It also imports real database/auth modules and lacks production
  pipe setup; it cannot be treated as a document API acceptance test.
- PASS: 37 local documentation links resolve; all four feature templates exist,
  constitution gates are present and plan metadata fields match the legacy parser.
- NOT RUN: dependency installation, build/OpenAPI regeneration, contract publication,
  full tests/lint, MongoDB/auth integration, container build or deployment.

## Next implementation verification

After selecting and fixing a scoped finding, verify DTO validation, auth roles,
missing IDs/parents, cross-workshop access, block round-trip and partial failures.
Use focused mocked service tests plus an isolated MongoDB integration suite for
relationship/cascade behavior. Check public and authenticated requests through the
gateway separately. A TCP startup probe does not establish API correctness.
See [readiness](document-readiness.md) and [HTTP contracts](api-contracts.md).

## Section creation verification — 2026-10-03

Both production builds, service OpenAPI/contract generation and contract compilation
pass. Service tests: 15 passing; editor ChromeHeadless tests: 6 passing. Service tests
mock persistence and remote identity while exercising real validation/schema defaults
and role enforcement. Editor tests mock HTTP. No live database, auth or gateway test
was performed. See [feature handoff](../specs/001-create-sections/handoff.md).
Earlier migration results above are historical; generated-contract compilation now
passes, while the direct TypeScript deleteOutDir configuration issue remains separate
from the successful Nest production build.

## Section CRUD verification — 2026-10-05

- PASS: 71 tests in section-crud.spec.ts, section-creation.spec.ts and
  document-auth.guard.spec.ts with `npm test -- --runInBand --runTestsByPath
  src/navigation/section-crud.spec.ts src/navigation/section-creation.spec.ts
  src/local-development/document-auth.guard.spec.ts`.
- PASS: `GENERATE_OPENAPI=true npm run build`, contract generation and compilation;
  generated path/status/parameter/response checks preserve create/list shapes.
- PASS: focused ESLint for the new CRUD suite, DTOs, schema and controller.
  Wider changed-file lint finds one inherited no-unnecessary-type-assertion in
  NavigationService.toWorkshopDto; confirmed unchanged from HEAD and not repaired.
- PASS: direct service calls against real local MongoDB in a uniquely named
  `document_section_crud_check_*` database verify create/read/update/delete,
  ObjectId and legacy string keys, persisted updates, list compatibility, missing
  records and 409 for nonempty sections. Fixture records were removed and the
  connection closed; no existing document_local data was changed.
- NOT RUN: real external auth, gateway or editor UI integration, and concurrent
  workshop creation/deletion coordination. HTTP tests use real validation/role
  guards but isolated model and identity doubles; the MongoDB check uses real
  service/model calls, not HTTP.

See [section CRUD handoff](../specs/003-section-crud/handoff.md). The built-in test
tool did not discover these Jest files; the repository Jest runner was used.

## Section description verification - 2026-10-05

- PASS: 87 tests across section-creation.spec.ts, section-crud.spec.ts and
  document-auth.guard.spec.ts using the focused Jest command above. The VS Code
  runTests tool discovered no tests, so Jest supplied the actual results.
- PASS: service build/OpenAPI generation, contract generation/compilation and
  exact generated description optionality/type/default checks.
- PASS: focused ESLint on section DTOs, schema and section-crud.spec.ts.
  Wider changed-source lint retains inherited creation test harness and
  NavigationService errors, confirmed against HEAD.
- PASS: direct service calls against isolated local MongoDB verify description
  create/read/list/update/clear, omission preservation, defaults and legacy string
  keys without backfilling. Three fixture records were removed. Initial ad hoc
  probe issues (database name length and Mixed-ID lookup) were corrected.
- NOT RUN: real gateway/external auth/editor journey, publication or deployment.

See [section description handoff](../specs/004-section-description/handoff.md)
for exact consumer delivery order and verification limits.

## Code Maintenance - 2026-11-22

`npm ci` installs pinned Husky 9.1.7/lint-staged 16.2.7 and enables local hooks.
Pre-commit invokes the installed binary (no network fallback) and runs Prettier
only on staged TS/JS/CJS/MJS/JSON/YAML files. Keep lint-staged's default stash and
partial-staging behavior; do not pass `--no-stash` or `--no-hide-partially-staged`.
Invalid syntax blocks commits and restores original staged/unstaged changes.

The manifest's self-contained prepare skips CI, HUSKY=0, production, omitted dev
dependencies and absent .git. It does not need a script copied before Docker's
package-only `npm ci`, and real developer installation errors remain fatal.
Generated contracts/OpenAPI/lockfiles, output, vendored dependencies and historical
prose are excluded in .prettierignore. Existing docker-compose.yml formatting
drift is explicitly excluded rather than incidentally rewritten.

ESLint 9 bulk suppressions record only 13 inherited errors in main.ts,
section-creation.spec.ts, workshop-level.spec.ts and swagger.ts. Rules remain
enabled: new files/rules or increased per-file/rule counts fail the gate. This is
a count baseline, not a line-specific guarantee; replace/prune entries as those
areas are intentionally repaired. Fourteen inherited warnings remain visible.
To inspect raw debt without changing files, use
`./node_modules/.bin/eslint 'src/**/*.ts' 'test/**/*.ts' --suppressions-location /tmp/document-no-suppressions.json`
with a nonexistent location. Do not refresh the baseline to hide new errors.

The PR/main checks workflow runs locked install, formatting, lint, Jest,
maintenance fixtures, build and direct typecheck without publication/deployment.
Publishing also runs format/lint/Jest before generating/publishing contracts.
No workflow has been remotely executed by this task.

Local verification: 176 Jest tests, six maintenance fixtures, build, direct
service typecheck, format gate and baselined lint pass. The invalid TypeScript
deleteOutDir option was removed; Nest retains it in nest-cli.json.
The existing isolated MongoDB journey check passed and removed its dedicated
database. Developer, CI, package-only/no-Git and production/no-dev `npm ci`
fixtures passed on macOS/Node 24.9.0; Linux-targeted dependency dry run passed.
Actual Docker execution is unavailable (daemon not running); Node 22 CI,
external auth/gateway and live Grafana receipt remain separate checks.
Production-only installation success does not certify startup: the existing
runtime auth client is still declared as a devDependency.

See [handoff](../specs/010-code-maintenance/handoff.md) for exact evidence,
transient check failures and external-owner next steps.

## Mixed workshop journey verification — 2026-10-05

- PASS: 125 tests in four Jest suites, including 38 new mixed-journey HTTP/service/
  schema checks. Identity and persistence in HTTP tests use isolated doubles.
- PASS: `npm run test:journey:mongo` against local MongoDB. Uses a unique
  `document_journey_check_*` database and drops only that database in finally.
  Verifies mixed round-trip, eight concurrent appends with distinct IDs/positions,
  repeated and dollar-prefixed resource IDs, reorder and revision conflict, rename,
  external unlink, subsequent document append and owned-page cascade.
- PASS: service build/OpenAPI generation, contract generation/build, discriminator
  mapping and union request/response assertions, focused ESLint on changed DTOs,
  controller, service, workshop schema and new Jest suite.
- Corrected during verification: exact embedded-document compare-and-set produced
  a false conflict due to BSON field order; revision compare-and-set passed MongoDB.
  Concurrent append test initially assumed arrival order; it now checks stored IDs.
- Generated codegen WorkshopDto has an extra terminal blank line reported by
  `git diff --check`; generated models were not hand-edited.
- NOT RUN: gateway/external auth/browser integration, publication or deployment.

See [005 handoff](../specs/005-mixed-workshop-journey/handoff.md).

2026-10-06 editor adoption: 126 Jest tests and focused lint pass after correcting
untyped existing document references to PAGE; real local MongoDB journey check
passes. See the 005 handoff correction.

## Section creation artwork verification — 2026-10-09

- PASS: 101 tests across section-creation.spec.ts, section-crud.spec.ts and
  document-auth.guard.spec.ts. Includes the exact Rust payload, omitted/empty/
  populated path persistence/listing, invalid types and update/auth regressions.
  HTTP tests use real validation/roles/schema with isolated model/identity doubles.
- PASS: service build/OpenAPI generation, contract generation/build, DTO lint and
  generated optional string schema checks.
- NOT RUN: live MongoDB, hosted editor/gateway/auth, publication or deployment.

See [006 handoff](../specs/006-section-creation-artwork/handoff.md).

## Workshop level verification — 2026-10-10

153 service tests and 28 focused ChromeHeadless workshop-authoring tests passed. Service production build, OpenAPI regeneration, generated contract compilation and editor production build passed. Whitespace checks passed.
No live MongoDB/gateway/hosted UI checks, publication or deployment.
See [handoff](../specs/007-workshop-level/handoff.md).

## Deployment storage policy

See [deployment cleanup](deployment-cleanup.md) for success-only image/container retention and local verification.

## Service observability

See [logging and heartbeat](observability.md) for operational endpoint semantics, JSON logging, collector ownership and actual validation.

Deployment and npm publication now follow [deployment-workflows](deployment-workflows.md).

For linked activity editing, run the workshop journey Jest suite, Nest build and OpenAPI generation, then contracts:document:gen and contracts:document:build. Verify a relink preserves the same entry ID and position against an isolated database before a live authoring test.
