# API Specification

All backend endpoints are prefixed with `/api` and expect/return JSON payloads. Protected endpoints require a valid JWT in the HTTP Authorization header as `Bearer <token>`.

## Authentication

### `POST /api/auth/register`
- **Request**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "message": "User registered successfully",
    "user_id": 1
  }
  ```

### `POST /api/auth/login`
- **Request**:
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "token": "jwt-token-string",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "User"
    }
  }
  ```

### `GET /api/auth/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "User",
    "created_at": "2026-07-28 12:00:00"
  }
  ```

### `POST /api/auth/password-reset/request`
- **Request**: `{ "email": "john@example.com" }`
- **Response**: Generic confirmation. In local demo mode, includes `demo_reset_token` for manual entry; the one-time token expires after 20 minutes.

### `POST /api/auth/password-reset/confirm`
- **Request**: `{ "token": "one-time-token", "password": "new-password" }`
- **Response**: Confirmation that the password changed. Tokens can be used once.

---

## Logs

### `POST /api/logs/upload`
- **Headers**: `Authorization: Bearer <token>`
- **Request**: Multipart/form-data with file payload.
- **Response (200 OK)**:
  ```json
  {
    "message": "Logs uploaded and processed successfully",
    "total_processed": 142,
    "threats_detected": 4
  }
  ```

### `GET /api/logs`
- **Headers**: `Authorization: Bearer <token>`
- **Query Params**: `log_type` (optional), `status` (optional), `limit` (default 50)
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 12,
      "timestamp": "2026-07-28 15:30:12",
      "source": "192.168.1.105",
      "log_type": "auth",
      "raw_log": "Jul 28 15:30:12 server sshd[1234]: Failed password for root from 192.168.1.105 port 54321 ssh2",
      "parsed_data": {
        "ip": "192.168.1.105",
        "user": "root",
        "port": "54321"
      },
      "status": "Processed"
    }
  ]
  ```

### `GET /api/logs/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**: Detailed log event object.

---

## Alerts

### `GET /api/alerts`
- **Headers**: `Authorization: Bearer <token>`
- **Query Params**: `status` (optional), `severity` (optional)
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 4,
      "event_id": 12,
      "threat_name": "SSH Brute Force",
      "severity": "High",
      "status": "New",
      "detected_at": "2026-07-28 15:31:00",
      "raw_log": "..."
    }
  ]
  ```

### `PATCH /api/alerts/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Request**:
  ```json
  {
    "status": "Acknowledged",
    "severity": "Critical"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Alert updated successfully",
    "alert": { "id": 4, "status": "Acknowledged", "severity": "Critical" }
  }
  ```

### `DELETE /api/alerts/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
  ```json
  {
    "message": "Alert deleted successfully"
  }
  ```

---

## Incident Reports

### `POST /api/reports/generate`
- **Headers**: `Authorization: Bearer <token>`
- **Request**:
  ```json
  {
    "alert_ids": [4, 5, 8],
    "summary": "Summary of events and investigation details..."
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "PDF Report generated successfully",
    "report_url": "/reports/incident_report_1688942.pdf"
  }
  ```

### `GET /api/reports`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**: List of generated PDF report URLs, file sizes, and creation dates.

---

## Rules Management

### `GET /api/rules`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**: Array of rules.

### `POST /api/rules`
- **Headers**: `Authorization: Bearer <token>` (Admin only; enforced by the API)
- **Request**:
  ```json
  {
    "rule_name": "SQL Injection payload detection",
    "pattern": "(UNION SELECT|SELECT.*FROM.*WHERE|OR 1=1)",
    "severity": "Critical"
  }
  ```
- **Response (201 Created)**: Created rule object.

### `PUT /api/rules/:id`
- **Headers**: `Authorization: Bearer <token>` (Admin only; enforced by the API)
- **Request**: Update name, pattern, severity, or enabled status.
- **Response (200 OK)**: Updated rule object.

### `DELETE /api/rules/:id`
- **Headers**: `Authorization: Bearer <token>` (Admin only; enforced by the API)
- **Response (200 OK)**: Success message.
