@echo off
echo Starting VirtNum Development Environment...
echo.

echo ============================================
echo VirtNum SMS Verification Platform Setup
echo ============================================
echo.

echo Step 1: Testing Database Connection...
cd backend
npm run test-db
if %errorlevel% neq 0 (
    echo.
    echo ❌ Database connection failed!
    echo Please ensure MongoDB is running and check your .env configuration.
    echo.
    pause
    exit /b 1
)

echo.
echo Step 2: Setting up Database (First time setup)...
npm run setup-db full
if %errorlevel% neq 0 (
    echo.
    echo ⚠️ Database setup had issues, but continuing...
    echo You can run 'npm run setup-db full' manually later.
)

echo.
echo Step 3: Starting Backend Server (Port 3001)...
start "VirtNum Backend" cmd /k "npm run dev"

echo.
echo Waiting 8 seconds for backend to fully start...
timeout /t 8 /nobreak > nul

echo.
echo Step 4: Starting Frontend Server (Port 5173)...
cd ../frontend
start "VirtNum Frontend" cmd /k "npm install && npm run dev"

echo.
echo ============================================
echo 🎉 VirtNum Development Environment Started!
echo ============================================
echo.
echo 🌐 Access URLs:
echo    Frontend: http://localhost:5173
echo    Backend:  http://localhost:3001
echo    Health:   http://localhost:3001/health
echo.
echo 🔑 Admin Credentials:
echo    Email: virtnum.superadmin.2024@secure.internal
echo    Password: VirtNum_SuperSecure_Admin_Pass_2024!@#$%
echo    Admin Code: VN_ULTRA_SECURE_ADMIN_CODE_2024_xyz789abc
echo.
echo 👤 Test User Credentials:
echo    Email: john.doe@example.com ^| Password: password123
echo    Email: jane.smith@example.com ^| Password: password123
echo.
echo Press any key to close this window...
pause > nul