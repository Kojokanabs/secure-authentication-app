# Session Management Security Testing

## 1. Objective
To verify that the application securely manages user sessions, regenerates session IDs after login, and invalidates sessions after logout.

## 2. Test Results

| Test | Expected Result | Actual Result | Status |
|---|---|---|---|
| Session ID regeneration | New session ID after successful login | Request cookie and response `Set-Cookie` values were different | PASS |
| HttpOnly cookie | Cookie should include HttpOnly | HttpOnly attribute present | PASS |
| SameSite cookie | Cookie should include SameSite=Lax | SameSite=Lax present | PASS |
| Cookie path | Cookie should use Path=/ | Path=/ present | PASS |
| Secure cookie | Secure attribute enabled in HTTPS production | Not present in local HTTP environment (`secure: false`) | NOT TESTED |
| Logout | Protected route should reject access after logout | `/profile` returned HTTP 401 | PASS |
| Session replay after logout | Previously captured session ID should no longer authenticate | Replayed cookie returned HTTP 401 | PASS |

## 3. Tools Used
- Firefox Developer Tools (Network and Storage)
- Ubuntu terminal
- curl
- Node.js and Express

## 4. Observations
- The application generated a new session ID after successful login.
- HttpOnly and SameSite=Lax cookie attributes were present.
- Logging out destroyed the active session.
- Replaying the old session cookie after logout did not restore authenticated access.
- The Secure cookie attribute is disabled for local HTTP development and should be enabled when deployed over HTTPS.

## 5. Conclusion
The tests demonstrated that session regeneration and logout invalidation work as expected in the tested environment. Previously captured session cookies were rejected after logout.

Further production hardening should include HTTPS, secure cookie configuration, and a persistent session store.