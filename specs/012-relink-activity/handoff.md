# Linked activity editing

The admin document editor can replace a coding lab or assessment in place via POST /navigation/page/update-reference. The update matches both the workshop and the embedded reference and preserves the kind, ID and ordering. The resource ID is opaque. Resource availability remains the responsibility of the respective gallery.

## Verification

The Nest build, OpenAPI generation, generated contract build and all 180 tests across 10 Jest suites passed. Lint reported 14 existing warnings and zero errors. Route tests cover authorization, validation, mismatches and both reference types using a model double. A live MongoDB write and gateway rollout were outside local verification.

## Delivery

Deploy service-document before the admin document editor. No schema migration or immediate npm release is required. The published add-reference DTO plus the embedded _id covers the request until the next manual contract release. For an integration check, use an isolated workshop and verify the returned and reloaded entries retain the same position and ID while the selected resource changes.
