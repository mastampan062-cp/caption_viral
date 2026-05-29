# Security Specification: Caption Viral

This document outlines the security invariants, simulated adversarial attacks ("Dirty Dozen" payloads), and rules design to secure the Firestore database for the **Caption Viral** application.

## 1. Data Invariants

1. **Owner-Only Authentication**: A user cannot read, create, update, or delete captions belonging to other users. The `userId` property must match the authenticated `request.auth.uid`.
2. **Branding Profile Safety**: A user profile in the `users` collection can only be read, created, or updated by the corresponding owner (`userId == request.auth.uid`). No user can elevate their privileges or modify another user's business metadata.
3. **Data Shape Integrity**:
   - Captions must include strict keys upon creation (`id`, `userId`, `eventType`, `tone`, `platform`, `captionText`, `createdAt`).
   - Creation timestamps (`createdAt`) must be equal to `request.time` (Server Time), preventing client-side spoofing.
   - Updates to user branding must enforce that `updatedAt` is synchronized to `request.time`.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following payloads attempt to bypass identity, integrity, data types, and temporal rules:

### Collection: `captions`

1. **Identity Spoofing (Save Caption for Another User)**:
   - *Attack*: Logged in as `user_A` but writing `userId` as `user_B`.
   - *Target*: Create `captions/cap_123` with `{ userId: 'user_B', ... }`.
   - *Expected*: `PERMISSION_DENIED`.

2. **Temporal Spoofing (Manipulate Creation Date)**:
   - *Attack*: Injecting a historic or future date into `createdAt` instead of using the server timestamp gateway.
   - *Target*: `{ createdAt: '2020-01-01T00:00:00Z', ... }` (instead of `request.time`).
   - *Expected*: `PERMISSION_DENIED`.

3. **Overriding Immutable Fields**:
   - *Attack*: Attempting to change `userId` or `id` during a caption update.
   - *Target*: Update `captions/cap_123` with `{ userId: 'user_B', updatedText: '...' }`.
   - *Expected*: `PERMISSION_DENIED`.

4. **Resource Poisoning (Junk Field Injection / Shadow Fields)**:
   - *Attack*: Injecting an unmapped field to save malicious metadata (e.g., `isVerified` backdoor).
   - *Target*: `{ id: '1', userId: 'user_A', ..., malware_backdoor: true }`.
   - *Expected*: `PERMISSION_DENIED`.

5. **Resource Poisoning (Huge ID Strings / Denial of Wallet)**:
   - *Attack*: Creating a caption document where the doc ID is a 2KB junk string.
   - *Target*: Document path `captions/verylongjunkstring...`
   - *Expected*: `PERMISSION_DENIED`.

6. **PII Reading Violation**:
   - *Attack*: Reading another user's caption list.
   - *Target*: Read `captions` where `userId != request.auth.uid`.
   - *Expected*: `PERMISSION_DENIED`.

---

### Collection: `users`

7. **Zero-Trust Bypass (Creating profile for another user)**:
   - *Attack*: Logged in as `user_A` but writing a business metadata doc to `users/user_B`.
   - *Target*: Doc ID `user_B` with `{ userId: 'user_B', businessName: 'Hacker Biz' }`.
   - *Expected*: `PERMISSION_DENIED`.

8. **Privilege Escalation (Injecting Roles)**:
   - *Attack*: Injecting a role field like `role: 'admin'` or `isAdmin: true` into their profile.
   - *Target*: Document `users/user_A` with `{ businessName: 'A', isAdmin: true }`.
   - *Expected*: `PERMISSION_DENIED`.

9. **Data Type Poisoning (Value Poisoning)**:
   - *Attack*: Saving a non-string or enormous data chunks into `whatsappNumber`.
   - *Target*: `{ whatsappNumber: 1234567890 }` (type number instead of string) or a 1MB string.
   - *Expected*: `PERMISSION_DENIED`.

10. **Unauthenticated Profile Access**:
    - *Attack*: Editing or viewing user branding profiles without being logged in.
    - *Target*: An anonymous request reading `users/user_A`.
    - *Expected*: `PERMISSION_DENIED` (unless explicitly public or matching own user).

11. **Shadow Update / Key Leak**:
    - *Attack*: Sending a schema update containing unwhitelisted keys.
    - *Target*: Update `users/user_A` with `{ businessName: 'New name', someUnallowedKey: 'malicious' }`.
    - *Expected*: `PERMISSION_DENIED`.

12. **Bypassing Verification Rule**:
    - *Attack*: Trying to write data when `email_verified` is false (if strict email verification is required).
    - *Target*: Authentication token shows `email_verified` as false.
    - *Expected*: `PERMISSION_DENIED`.

---

## 3. Test Runner Configuration (`firestore.rules.test.ts`)

A typical test runner suite for these invariants using Firestore emulator:

```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

// Standard security tests checking that each of the Dirty Dozen payloads fails and proper owner operations succeed.
// It verifies that data schemas, IDs, and ownership rules protect all paths.
```
