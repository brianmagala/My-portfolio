# Security Specification — Portfolio Admin Command Center

## 1. Data Invariants
1. **Admin-Only Configuration Control (`/siteConfig/profile`, `/siteConfig/settings`, `/siteConfig/theme`, `/siteConfig/portrait`)**: Only the verified portfolio administrator (`brianmagala80@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, or delete `/siteConfig/profile`, `/siteConfig/settings`, `/siteConfig/theme`, and `/siteConfig/portrait`. Visitors may only read those specific document IDs (`get`), and `list` on `/siteConfig` is strictly denied.
2. **Admin-Only Lab Authoring (`/labs/{labId}`)**: Only the verified administrator may create, update, or delete documents in `/labs/{labId}`. Every lab binds `authorUid == request.auth.uid`, preserves immutable `authorUid` and `createdAt`, validates `category in ['Network Forensics', 'Web Security', 'Linux & PrivEsc', 'Penetration Testing', 'Packet Analysis', 'Scripting & Automation', 'Hardware & ICS']`, and enforces server timestamps (`request.time`).
3. **Admin-Only Project Metadata Management (`/projects/{projectId}`)**: Only the verified administrator may create, update, or delete project metadata documents in `/projects/{projectId}`. Unauthenticated and non-admin visitors may only read/list projects where `archived == false`.
4. **Admin-Only Certificate Studio & Publishing (`/certificates/{certId}`)**: Only the verified administrator may create, update, or delete certificate documents in `/certificates/{certId}` (including uploaded certificate images, live notes, border/lightning/screenColor customization). Unauthenticated and non-admin visitors may only read/list certificates where `status == 'Published'`.
5. **Public Visitor Read Scope**: Non-admins cannot read `Archived` labs, `archived == true` projects, `Draft`/`Archived` certificates, and cannot read `/admins/{uid}` for other UIDs.
6. **Strict Payload & Type Boundaries**: All document IDs match `^[a-zA-Z0-9_-]+$` (<= 128 chars). All strings and bounded arrays (`tools <= 8`, `commands <= 10`, `techStack <= 10`, `keyFeatures <= 8`, `specializations <= 12`, `roles <= 8`, `effects <= 6`) enforce strict min/max limits. Hex colors enforce `^#[0-9a-fA-F]{6}$`, and hero visual theme sliders (`heroGlowIntensity`, `heroMatrixSpeed`, `heroCharDensity`, `heroCircuitOpacity`, `heroAnimationIntensity`) enforce integer bounds (`0..100` or `10..100`). Shadow/ghost fields are blocked via `hasAll` + `hasOnly` and `affectedKeys().hasOnly(...)`.
7. **Monotonic Visitor Telemetry (`/siteTelemetry/visitorStats`)**: Visitors may only `get` `/siteTelemetry/visitorStats` (`list` is denied), initialize it once at `totalVisitors == 1`, or increment `totalVisitors` strictly by `+1` (`incoming().totalVisitors == existing().totalVisitors + 1`) with `lastUpdatedAt == request.time`. Arbitrary count jumps or shadow fields are denied.
8. **Ephemeral Active Connection Heartbeats (`/visitorSessions/{sessionId}`)**: Unauthenticated visitors may register/update ephemeral session heartbeats containing only `lastSeen == request.time` and `status in ['online', 'offline']` with strict ID validation (`16..64` alphanumeric/hyphen/underscore chars), zero PII, bounded `list` queries (`limit <= 100`), and admin-only deletion.

## 2. "Dirty Dozen" Adversarial Test Payloads
1. Unauthenticated `setDoc` to `/siteConfig/settings` -> `PERMISSION_DENIED`
2. Authenticated non-admin (`visitor@example.com`) `updateDoc` to `/siteConfig/settings` -> `PERMISSION_DENIED`
3. Unverified email spoof (`brianmagala80@gmail.com` with `email_verified: false`) writing `/projects/custom-1` -> `PERMISSION_DENIED`
4. Admin writing `/siteConfig/unknown` (invalid configId) -> `PERMISSION_DENIED`
5. Admin creating `/siteConfig/settings` with ghost field `superUser: true` -> `PERMISSION_DENIED`
6. Admin creating `/siteConfig/settings` with oversized `specializations` array (15 items) -> `PERMISSION_DENIED`
7. Admin creating `/projects/custom-1` with invalid `demoType: 'shell'` -> `PERMISSION_DENIED`
8. Admin creating `/projects/custom-1` with mismatched `authorUid` -> `PERMISSION_DENIED`
9. Admin updating `/projects/custom-1` while mutating immutable `createdAt` or `authorUid` -> `PERMISSION_DENIED`
10. Non-admin querying `/projects` without `where('archived', '==', false)` or `/certificates` without `where('status', '==', 'Published')` -> `PERMISSION_DENIED`
11. Non-admin `get` on `/certificates/draft-cert` where `status: 'Draft'` -> `PERMISSION_DENIED`
12. Admin creating `/certificates/cert-1` with invalid hex color `borderColor: 'gold'` or shadow field `verified: true` -> `PERMISSION_DENIED`
13. Visitor updating `/siteTelemetry/visitorStats` with `totalVisitors: 999999` (non-unit jump) or ghost field `spoof: true` -> `PERMISSION_DENIED`
14. Visitor calling `list` on `/siteTelemetry` or `get` on `/siteTelemetry/otherDoc` -> `PERMISSION_DENIED`
15. Visitor creating `/visitorSessions/short` (ID < 16 chars) or injecting PII field `ipAddress: '1.2.3.4'` -> `PERMISSION_DENIED`
16. Visitor calling unbounded `list` on `/visitorSessions` without `limit <= 100` -> `PERMISSION_DENIED`

