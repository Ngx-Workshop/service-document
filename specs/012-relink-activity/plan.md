# Plan

Add POST /navigation/page/update-reference accepting the existing add-reference fields plus the entry _id. Use a single MongoDB positional update scoped by parent ID and an element match on ID and kind. Return WorkshopDto. No migration. Deploy service-document before the authoring remote. Existing callers are unaffected.

## Constitution Check

Preserve guards and validation, regenerate OpenAPI and the contract locally. Verify route authorization, validation, missing entry and scoped update with Nest and Jest.
