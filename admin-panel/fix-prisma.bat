@echo off
cd "e:\project\A-DROP\admin-panel"
echo Running Prisma commands to fix marketing models...
npx prisma db push
npx prisma generate
echo Done!
pause
