@echo off
echo Resetting database...
del /Q backend\database\food_delivery.db 2>nul
if exist backend\database\food_delivery.db (
    echo Error: Could not delete database file
) else (
    echo Database file deleted successfully!
    echo Restart your backend server to recreate the database with default data.
)
pause
