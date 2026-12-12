## Authentication API

Base URL: `/api/v1/auth`

Authentication uses signed JWT tokens stored in HTTP-only cookies. Passwords are hashed using bcrypt with 12 salt rounds.

| Method | Endpoint | Description |
|---|---|---|
| POST | /register | Create a user account and session |
| POST | /login | Authenticate an existing user |
| GET | /me | Retrieve the authenticated user |
| POST | /logout | Clear the authentication cookie |

### Registration Request

```json
{
    "name": "Example User",
    "email": "user@example.com",
    "password": "ExamplePassword123"
}
```

### Login Request

```json
{
    "email": "user@example.com",
    "password": "ExamplePassword123"
}
```

### Successful Authentication Response

```json
{
    "success": true,
    "data": {
        "user": {
            "id": "user_id",
            "name": "Example User",
            "email": "user@example.com",
            "createdAt": "timestamp"
        }
    }
}
```

### Error Codes

| Status | Code | Description |
|---|---|---|
| 400 | VALIDATION_ERROR | Invalid request data |
| 401 | INVALID_CREDENTIALS | Incorrect email or password |
| 401 | UNAUTHORIZED | Authentication required |
| 401 | INVALID_SESSION | Invalid or expired token |
| 403 | INVALID_ORIGIN | Request origin is not allowed |
| 409 | EMAIL_EXISTS | Email is already registered |
| 429 | TOO_MANY_REQUESTS | Authentication rate limit exceeded |

### Security Measures

- Password hashing using bcrypt.
- HTTP-only authentication cookies.
- Secure cookies in production.
- SameSite cookie restrictions.
- Request origin validation.
- Authentication rate limiting.
- Zod request validation.
- Password hashes excluded from API responses.

### Limitations

Password recovery, email verification, refresh-token rotation and server-side token revocation are outside the current implementation scope.