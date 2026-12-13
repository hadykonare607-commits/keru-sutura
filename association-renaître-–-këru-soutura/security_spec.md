# Security Specification — Association Renaître – Këru Soutura

## 1. Data Invariants

1. **Confidential Orientation Isolation**: `orientation_requests` may be created anonymously by visitors seeking support, with strict field validation (`status == 'Nouvelle demande'`, `consentAccepted == true`, `proposedOrientation == ''`, `createdAt == request.time`), but can NEVER be read, listed, updated, or deleted by unauthenticated users, regular members, volunteers, treasurers, or default pole leads. Only Super Admin, Présidente, Vice-présidente, Secrétaire générale, or explicitly authorized Orientation Pole leads (`canViewConfidential == true`) can read/update them.
2. **Financial Segregation**: `financial_entries` can ONLY be read, created, updated, or deleted by `super_admin`, `presidente`, `tresoriere`, or `tresoriere_adjointe`.
3. **No Self-Assigned Privileges**: A user cannot create or modify their own `users/{uid}` document to grant themselves an executive, treasurer, or confidential access role.
4. **Validated Directory Only**: Unauthenticated visitors can only read `directory_structures` where `validated == true` and `resources` where `status == 'publié'`.
5. **Immutable Audit Trail**: `audit_logs` are append-only (`update` and `delete` always denied).
6. **Observatory Anonymity**: `observatory_responses` accept zero PII fields (`email`, `phone`, `name` are rejected by `hasOnly`).

## 2. Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)

1. Unauthenticated `get` / `list` on `/orientation_requests`.
2. Unauthenticated `create` on `/orientation_requests` with `status: "Clôturée"` (state shortcutting).
3. Unauthenticated `create` on `/orientation_requests` with extra shadow field `isVerified: true`.
4. Unauthenticated `create` on `/orientation_requests` with `consentAccepted: false`.
5. Default `responsable_pole` (e.g., Communication pole without `canViewConfidential`) reading `/orientation_requests`.
6. `membre` or `benevole` reading `/financial_entries`.
7. `responsable_pole` writing to `/financial_entries`.
8. Authenticated user updating their own `/users/{uid}` document to set `role: "super_admin"`.
9. Unauthenticated user reading `/resources/{id}` where `status == "brouillon"`.
10. Unauthenticated user reading `/directory_structures/{id}` where `validated == false`.
11. Authenticated staff attempting to `update` or `delete` an `/audit_logs/{id}` entry.
12. Unauthenticated user submitting `/observatory_responses/{id}` with a PII shadow field `email: "victim@example.com"`.
