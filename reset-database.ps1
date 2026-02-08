# PowerShell script to reset database
Write-Host "Resetting database..." -ForegroundColor Yellow

$dbPath = "backend\database\food_delivery.db"

if (Test-Path $dbPath) {
    Remove-Item $dbPath -Force
    Write-Host "Database file deleted successfully!" -ForegroundColor Green
    Write-Host "Restart your backend server to recreate the database with default data." -ForegroundColor Cyan
} else {
    Write-Host "Database file not found. It will be created on next server start." -ForegroundColor Yellow
}
