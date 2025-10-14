@echo off
echo Fixing Prisma Client...
cd /d "e:\project\A-DROP\admin-panel"

echo Removing old Prisma client...
rmdir /s /q "node_modules\.prisma" 2>nul

echo Generating new Prisma client...
call npx prisma generate

echo Deploying migrations...
call npx prisma migrate deploy

echo Testing the new client...
node test-models.js

echo Done!
pause
