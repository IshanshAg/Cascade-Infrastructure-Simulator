# Activity 02 — Authentication review

[Review journal](../code0-experience.md) · General guidance from Code0. No exact prompt was recorded.

No Cascade code is indexed on this machine, and no repository is checked out — so I can't review your actual files line-by-line yet. Below is a focused review checklist for each area you asked about, with the specific issues to look for, their impact, and minimal fixes. If you share the auth files (or add the repository so I can index it), I'll give you exact line-level feedback.

---

**1. User Model — Password Storage & Hashing**

| **Check**            | **What to look for**                                                 | **Impact if missing**                                       | **Minimal fix**                                                                           |
| :------------------- | :------------------------------------------------------------------- | :---------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| Hashing algorithm    | `bcrypt` / `bcryptjs` with `saltRounds >= 10` (or `scrypt`/`argon2`) | Fast hashes (SHA/MD5/plaintext) are crackable offline       | `await bcrypt.hash(password, 10)` before save; never store plaintext                      |
| Password field       | `select: false` in schema so it never leaks in queries               | Password returned in GET /users or login responses          | `password: { type: String, required: true, select: false }`                               |
| Password validation  | Min length (8+), no spaces-only, max length cap (DoS)                | Weak passwords; extremely long passwords can ReDoS/hash DoS | Add Mongoose validator or controller check                                                |
| Timing-safe compare  | `bcrypt.compare()` — never `===` on hashes                           | Timing attack on password hash (theoretical)                | Use `bcrypt.compare` (constant-time)                                                      |
| Password reset token | Hashed + expiry, not plaintext in DB                                 | Token leakage = account takeover                            | Store `resetPasswordToken: { type: String, select: false }`, `resetPasswordExpires: Date` |

**Minimal change:** Add `select: false` to the password field, hash with `bcrypt` (salt 10) in `pre('save')` only when `isModified('password')`, and validate length before hashing.

---

**2. JWT & Cookie Security**

| **Check**              | **What to look for**                                          | **Impact if missing**                             | **Minimal fix**                                                                    |
| :--------------------- | :------------------------------------------------------------ | :------------------------------------------------ | :--------------------------------------------------------------------------------- |
| JWT secret             | `process.env.JWT_SECRET`, not hardcoded, length ≥ 32 chars    | Token forgery if leaked or weak                   | `JWT_SECRET` in `.env`; fail fast if missing at startup                            |
| Token expiry           | Short access token (15m–1h), longer refresh if used           | Stolen token valid forever                        | `sign({ userId }, JWT_SECRET, { expiresIn: '15m' })`                               |
| Algorithm              | Explicit `algorithm: 'HS256'`                                 | `none` algorithm bypass                           | Pass algorithm explicitly                                                          |
| Cookie flags           | `httpOnly`, `secure` (HTTPS), `sameSite: 'strict'` or `'lax'` | XSS steals token; CSRF on state-changing requests | `res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'strict' })` |
| Token in response body | Avoid returning JWT in JSON body                              | XSS can read it                                   | Use cookie only, or body + cookie but prefer cookie                                |
| Logout                 | Clear cookie on logout                                        | Token remains valid until expiry                  | `res.clearCookie('token')`                                                         |

**Minimal change:** Set `httpOnly`, `secure`, `sameSite` on the auth cookie; keep access TTL short; read `JWT_SECRET` from env with a startup assertion.

---

**3. Missing Request Validations**

| **Endpoint**            | **Fields to validate**                                                | **Common gap**                                                      | **Minimal fix**                                                           |
| :---------------------- | :-------------------------------------------------------------------- | :------------------------------------------------------------------ | :------------------------------------------------------------------------ |
| `POST /register`        | email (format + trim + lowercase), password (min 8), confirm password | No email uniqueness check at controller level; no format validation | `validator.isEmail()`, `password.length >= 8`                             |
| `POST /login`           | email, password present                                               | Missing fields → 500 or vague error                                 | Required-field check before DB lookup                                     |
| `POST /forgot-password` | email                                                                 | Missing email → user enumeration (different error for exists/not)   | Return generic "If an account exists, you'll receive an email" regardless |
| `POST /reset-password`  | token, new password                                                   | No token format/expiry check                                        | Lookup token + expiry, hash compare                                       |

**Minimal change:** Add a shared validation middleware (e.g., `express-validator` or Joi) on `/register` and `/login` for required fields + email format. Return 400 with field-specific errors.

---

**4. Duplicate Email Registration & Race Conditions**

| **Issue**               | **What to look for**                                                           | **Impact**                                                     | **Minimal fix**                                                   |
| :---------------------- | :----------------------------------------------------------------------------- | :------------------------------------------------------------- | :---------------------------------------------------------------- |
| Unique index on email   | `email: { type: String, unique: true, lowercase: true, trim: true }` in schema | Duplicate accounts with same email (different case/whitespace) | Unique index + `lowercase: true`                                  |
| Application-level check | `User.findOne({ email })` before create                                        | Race: two concurrent requests both pass, both create           | Rely on DB unique index; catch `E11000` duplicate key error → 409 |
| Case sensitivity        | `foo@ex.com` vs `FOO@EX.COM` treated as different                              | Duplicate accounts                                             | Normalize to lowercase before save and before lookup              |

**Minimal change:** Add unique index on `email`, lowercase on save (`email.toLowerCase()` in `pre('save')` or schema setter), and wrap create in try/catch for `code === 11000` → return 409 "Email already registered".

---

**5. Authentication Error Handling**

| **Issue**                    | **What to look for**                                              | **Impact**                                     | **Minimal fix**                                               |
| :--------------------------- | :---------------------------------------------------------------- | :--------------------------------------------- | :------------------------------------------------------------ |
| Generic auth failures        | Same message for "user not found" and "wrong password"            | User enumeration (attacker knows valid emails) | Always return "Invalid email or password" regardless of cause |
| No generic error wrapper     | Async route handlers without try/catch or `express-async-handler` | Uncaught errors → 500 HTML or crash            | Wrap async controllers; central error middleware returns JSON |
| JWT errors not distinguished | `TokenExpiredError`, `JsonWebTokenError` all → 500                | Client can't distinguish expired vs malformed  | Catch specific JWT errors → 401 with appropriate message      |
| Middleware doesn't set user  | `req.user` not populated after verification                       | Controllers can't identify caller              | `req.user = decoded` in auth middleware                       |

**Minimal change:** Create `authMiddleware` that verifies JWT, attaches `req.user`, and returns 401 on any failure. Central error handler converts errors to JSON with status codes.

---

**6. Missing or Insufficient Test Cases**

| **Area**         | **Tests you likely need**                                          | **What they catch**  |
| :--------------- | :----------------------------------------------------------------- | :------------------- |
| Password hashing | Hash stored is not plaintext; `bcrypt.compare` matches             | Plaintext leaks      |
| Duplicate email  | Two concurrent `POST /register` with same email → one 201, one 409 | Race condition       |
| Login            | Wrong password → 401 generic message; correct → 201 + cookie set   | Enumeration + cookie |
| Auth middleware  | Missing token → 401; expired token → 401; valid token → next()     | Unprotected routes   |
| JWT util         | Tampered token → 401; missing secret → startup fail                | Token forgery        |
| Validation       | Missing email/password → 400; bad email format → 400               | Bad input            |

**Minimal change:** Add a test file per module (`auth.service.test.ts`, `auth.controller.test.ts`, `auth.middleware.test.ts`) using Jest/Vitest + supertest. Start with 6–8 tests covering the rows above; you don't need 100% coverage for 72h.

---

**Suggested Minimal File Layout (if you don't have it yet)**

```
server/src/
├── models/User.ts          # schema + unique email index + bcrypt pre-save
├── utils/jwt.ts            # sign/verify with explicit algo + expiry
├── services/authService.ts # register/login logic (no HTTP)
├── controllers/authCtrl.ts # req/res, validation, cookie set/clear
├── middleware/auth.ts      # verify JWT, attach req.user
├── middleware/validate.ts  # express-validator rules
├── routes/auth.ts          # POST /register, /login, /logout, /forgot, /reset
└── middleware/errorHandler.ts # central JSON error handler
```

---

**Next step:** Paste the contents of your `User` model, auth service, controller, JWT utility, auth middleware, validation, and routes (or add the repo so I can index it), and I'll give you exact line-by-line issues and minimal edits.
