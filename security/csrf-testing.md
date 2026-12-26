# CSRF Protection – Security Testing Report

## 1. Objective
Test whether the Secure Authentication App protects state-changing POST requests against Cross-Site Request Forgery (CSRF).

## 2. Implementation
Implemented synchronizer-token CSRF protection using:
- Node.js `crypto` module to generate random tokens.
- Express sessions to store CSRF tokens.
- `/csrf-token` endpoint to provide tokens to the browser.
- `verifyCsrfToken` middleware to validate tokens.
- `X-CSRF-Token` request header to transmit tokens.

CSRF validation was applied to:
- `POST /register`
- `POST /login`
- `POST /logout`

## 3. Test Results

| Test | Expected result | Actual result |
|---|---|---|
| Register with valid token | 201 Created | Passed |
| Register without token | 403 Forbidden | Passed |
| Login with valid token | 200 OK | Passed |
| Login without token | 403 Forbidden | Passed |
| Logout with valid token | 200 OK | Passed |
| Logout without token | 403 Forbidden | Passed |
| Access profile after logout | 401 Unauthorized | Passed |

## 4. Observations
- Requests containing valid CSRF tokens were accepted.
- Requests without CSRF tokens were rejected with HTTP 403.
- An invalid logout request did not destroy the authenticated session.
- A legitimate logout successfully destroyed the session.
- Accessing the protected profile after logout returned HTTP 401.

## 5. Security Conclusion
The tests confirmed that the application validates CSRF tokens on all three tested state-changing POST endpoints.

The implementation provides synchronizer-token protection against common CSRF attack scenarios. These tests do not establish immunity to all possible CSRF attacks.

## 6. Tools
- Firefox Developer Tools – Network and Console
- Node.js and Express
- Browser Fetch API