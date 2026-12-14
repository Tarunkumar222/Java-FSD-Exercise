# Shift Assignment Management System - Backend

Spring Boot 3.5.7, Java 21, MongoDB, Spring Security, JWT.

## Requirements
- JDK 21 or later
- Maven 3.9+
- MongoDB Atlas cluster (or local MongoDB)

## Run on Windows PowerShell (recommended)
1. Open PowerShell in this project folder.
2. Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` if PowerShell blocks scripts. This affects only the current terminal.
3. Run `./run.ps1`.
4. Paste the MongoDB connection string copied from Atlas > Connect > Drivers. The launcher validates its prefix and generates a temporary JWT secret automatically.
5. When startup succeeds, open `http://localhost:8080/swagger-ui.html`.

The launcher does not save your database password or JWT secret in source files. The generated JWT secret lasts only for the current PowerShell session; restarting the app logs out tokens created with the previous secret.

## Manual run
```powershell
$env:MONGODB_URI = "mongodb+srv://<db-user>:<db-password>@<cluster-host>/shift_management?retryWrites=true&w=majority"
$env:JWT_SECRET = "replace-with-a-random-secret-at-least-32-characters-long"
mvn spring-boot:run
```
Replace all placeholders. If the database password contains reserved URI characters, URL-encode them. Never commit real credentials.

## Main endpoints
- `POST /api/auth/register` - register STAFF
- `POST /api/auth/login` - login and receive JWT
- `POST /api/shifts` - MANAGER creates a shift
- `GET /api/shifts` - authenticated users list shifts
- `POST /api/assignments` - MANAGER assigns a shift
- `GET /api/assignments` - MANAGER lists assignments
- `GET /api/assignments/my` - STAFF lists own assignments

Manager provisioning is intentionally not exposed through public registration. Create/provision a MANAGER account through a trusted administrative process before testing manager-only endpoints.

## Important
- The overlap check is enforced in the service layer for the same staff member and date. For production use with concurrent assignment requests, add a database-level locking/transaction strategy.
- The project is a backend starter. Configure Atlas network access and a database user before running.
