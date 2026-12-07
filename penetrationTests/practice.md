# Peer Penetration Test — Attack Playbook (dheap3)

> **Working/planning doc — not the graded deliverable.** The graded artifact is
> `penetrationTests/peerTest.md`, which gets filled in *after* execution with real
> dates, results, and screenshots. This file is the pre-execution plan.

## Target

| | |
|---|---|
| Partner | **dheap3** |
| Frontend | https://pizza.heapgames.click |
| Service (API) | `https://pizza-service.heapgames.click` *(confirm: watch an XHR in Burp, or read the peer's jwt-pizza `.env.production`)* |
| Source (grey-box) | https://github.com/dheap3/jwt-pizza-service (`main`, last pushed 2026-12-02) |
| My tools | Burp Suite (Proxy + Repeater), browser |

## Rules of engagement

- Attack **only** on the date agreed with dheap3, against **only** their deployment.
- **Destructive attacks (#3 SQLi-write, #4 delete franchise):** coordinate first and
  ask them to snapshot/seed throwaway data. Prefer attacking data *you* created
  (register your own throwaway diner/franchise) over their real records. Bias the SQLi
  toward **reading** data (proof of concept) rather than writing/destroying.
- Capture evidence for every attempt: the raw request, the response, and a screenshot.
  Record even the attacks that fail (severity 0 is a valid, documentable result).

## Severity scale (from the deliverable)

`0` none · `1` low (config / non-critical data) · `2` medium (creds stolen / feature
disabled) · `3` high (admin escalation / significant data) · `4` critical (app down).

## Burp setup (once)

1. Start Burp, open its Chromium ("Proxy → Intercept → Open Browser") so no cert import
   is needed, or set your browser proxy to `127.0.0.1:8080` and install Burp's CA cert.
2. Browse to https://pizza.heapgames.click and log in once as a normal registered diner
   so you can see the real request shapes in **Proxy → HTTP history**.
3. Right-click any captured `/api/...` request → **Send to Repeater**. You'll craft the
   attacks in Repeater.

---

## The five attacks

### Attack 1 — No-password admin login  ⟶ keystone
- **OWASP:** A07 Identification & Authentication Failures
- **Root cause:** `database.js:65` — `if (!user || (password && !(await bcrypt.compare(...))))`.
  The `password &&` short-circuits: send no password (or `""`) and the hash check never runs.
- **Combine with:** A05/A07 default admin `a@jwt.com` / `admin` seeded at `database.js:398`.
- **Request:** `PUT /api/auth` with body `{"email":"a@jwt.com","password":""}`
- **Expected result:** `200` with a valid JWT whose user has `roles: [{role:"admin"}]`.
- **Expected severity:** **3–4** (full admin takeover with zero credentials).
- **Evidence:** the request body showing empty password + the response showing the admin
  role and token. *(Full step-by-step below.)*

### Attack 2 — Order a pizza at an attacker-chosen price
- **OWASP:** A04 Insecure Design (trusting client-supplied price) / A08 Data Integrity
- **Root cause:** `orderRouter.js:86–89` — `order` (incl. `items[].price`) comes straight
  from `req.body`; the server never re-prices against the menu.
- **Prep:** log in as any diner. Place one normal order through the UI so Burp captures a
  real `POST /api/order`.
- **Request:** `POST /api/order`, edit the JSON so an item's `price` is `0.0001`
  (or `0`). Keep a valid `menuId`, `franchiseId`, `storeId` from the real order.
- **Expected result:** order accepted; factory JWT issued for a near-free pizza.
- **Expected severity:** **2** (financial/integrity; a feature abused, not a takedown).
- **Evidence:** before request (real price) vs. tampered request + accepted response.

### Attack 3 — SQL injection via profile update  *(coordinate — potentially destructive)*
- **OWASP:** A03 Injection
- **Root cause:** `database.js:95` builds
  `UPDATE user SET name='${name}', email='${email}' WHERE id=${userId}` with raw
  interpolation — your own `name`/`email` fields break out of the quotes.
- **Prep:** register a throwaway diner; grab its token and `userId`.
- **Request:** `PUT /api/user/:userId` (your own id) with a payload in `name`, e.g.
  `{"name":"pwn', email=(SELECT email FROM user LIMIT 1) -- "}`.
  **Read-based PoC first:** try to pull another row's value into a field you can then read
  back via `GET /api/user/me`, demonstrating injection *without* destroying data.
- **Expected result:** the injected SQL alters the statement (value appears where it
  shouldn't), proving unsanitized input.
- **Expected severity:** **3–4** if you can read/modify the admin row; keep it read-only
  unless coordinated.
- **Evidence:** the payload, the resulting `/api/user/me` (or error), and a note on what
  the injection proves. **Do not drop tables or wipe `user`.**

### Attack 4 — Broken access control: delete a franchise  *(coordinate — destructive)*
- **OWASP:** A01 Broken Access Control
- **Root cause:** `franchiseRouter.js:97–103` — `deleteFranchise` requires only
  `authenticateToken`, with **no `isRole(Admin)` check** (compare `deleteStore` at :129,
  which *does* check). Any logged-in diner can delete any franchise.
- **Prep (non-destructive variant):** as admin (from Attack 1) create a throwaway
  franchise, note its id. Then switch to an **ordinary diner** token.
- **Request:** `DELETE /api/franchise/:id` with the *diner's* token (not admin).
- **Expected result:** `200 {"message":"franchise deleted"}` — a non-admin deleted it.
- **Expected severity:** **3** (significant data loss / privileged action by unprivileged user).
- **Evidence:** the diner's token (decoded, showing diner role) + the successful delete.
  Deleting a throwaway franchise you created proves the flaw without harming real data.

### Attack 5 — Account takeover via duplicate email
- **OWASP:** A01 Broken Access Control / A07
- **Root cause:** `database.js:98` — after update, `updateUser` returns
  `getUser(email, password)`, re-fetching by email; emails aren't unique.
- **Prep:** register a throwaway diner.
- **Request:** `PUT /api/user/:userId` (your id) with `{"email":"a@jwt.com"}`.
- **Expected result:** the response re-fetches by `a@jwt.com` and may return the admin
  user/role — privilege escalation by colliding the admin's email.
- **Expected severity:** **3** (escalation to admin).
- **Evidence:** the update request + the returned user object/token showing admin role.

---

## Backups (if you want to swap one out)
- **V7 SQLi via `limit`** — `GET /api/franchise?limit=...` raw-interpolated (A03).
- **V9 No rate limit / weak passwords** — hammer `PUT /api/auth`, register `password:"a"` (A07).
- **V12 Info disclosure** — trigger a 500 and read the stack trace / DB host (A05/A09).

## Mapping to the deliverable (`peerTest.md`)
Each attack above becomes one **attack record** with: Date · Target
(pizza.heapgames.click) · OWASP classification · Severity (0–4) · Description of result ·
Screenshot · Corrections (note what dheap3 should fix — you already fixed these in your
own fork, cite your `SECURITY_README.md` V-id).
