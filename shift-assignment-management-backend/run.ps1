$ErrorActionPreference = "Stop"

Write-Host "Shift Assignment Management - Backend launcher" -ForegroundColor Cyan
Write-Host "Paste your MongoDB Atlas connection string when prompted."
Write-Host "It must begin with mongodb+srv:// or mongodb://"
$mongoUri = Read-Host "MongoDB URI"
if ([string]::IsNullOrWhiteSpace($mongoUri) -or -not ($mongoUri.StartsWith("mongodb+srv://") -or $mongoUri.StartsWith("mongodb://"))) {
    Write-Host "Invalid MongoDB URI. Copy it from MongoDB Atlas > Connect > Drivers." -ForegroundColor Red
    exit 1
}

$env:MONGODB_URI = $mongoUri
$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
Write-Host "MongoDB URI accepted. A temporary JWT secret has been generated for this terminal session." -ForegroundColor Green
Write-Host "Starting Spring Boot..." -ForegroundColor Cyan
mvn spring-boot:run
