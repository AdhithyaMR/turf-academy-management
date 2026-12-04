$ErrorActionPreference = "Stop"
$env:JAVA_HOME = "C:\Program Files\Java\jdk-23"

Write-Host "Starting ArenaPro Spring Boot Backend on http://localhost:8080 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\backend'; `$env:JAVA_HOME='C:\Program Files\Java\jdk-23'; .\mvnw.cmd spring-boot:run"

Write-Host "Starting ArenaPro Angular Frontend on http://localhost:4200 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\frontend'; npm start"

Write-Host "Both servers launched! Open http://localhost:4200 in your browser." -ForegroundColor Yellow
