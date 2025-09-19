@echo off
echo 🚀 Starting Todo & Chat Backend
echo ===============================
echo.

echo 💾 This version uses in-memory storage
echo 📝 No MongoDB installation required
echo 🔄 Data will be reset when server restarts
echo.

echo Starting server on port 5000...
echo Press Ctrl+C to stop the server
echo.

cd /d "%~dp0"
node server-standalone.js