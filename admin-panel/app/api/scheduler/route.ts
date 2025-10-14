import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

// POST - مدیریت scheduler (start/stop/status)
export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();
    
    const batchPath = path.join(process.cwd(), 'scheduler-manager.bat');
    
    switch (action) {
      case 'start':
        try {
          // Start scheduler in background using batch file
          const { stdout, stderr } = await execAsync(`"${batchPath}" start`);
          return NextResponse.json({ 
            success: true, 
            message: 'زمان‌بند بک‌آپ شروع شد',
            output: stdout,
            error: stderr
          });
        } catch (error: any) {
          return NextResponse.json({ 
            success: false, 
            error: `خطا در شروع زمان‌بند: ${error.message}` 
          }, { status: 500 });
        }
        
      case 'stop':
        try {
          const { stdout, stderr } = await execAsync(`"${batchPath}" stop`);
          return NextResponse.json({ 
            success: true, 
            message: 'زمان‌بند بک‌آپ متوقف شد',
            output: stdout,
            error: stderr
          });
        } catch (error: any) {
          return NextResponse.json({ 
            success: false, 
            error: `خطا در توقف زمان‌بند: ${error.message}` 
          }, { status: 500 });
        }
        
      case 'status':
        try {
          const { stdout, stderr } = await execAsync(`"${batchPath}" status`);
          let status;
          try {
            status = JSON.parse(stdout);
          } catch {
            // If JSON parse fails, assume scheduler is not running
            status = { running: false };
          }
          return NextResponse.json({ 
            success: true, 
            status,
            output: stdout,
            error: stderr
          });
        } catch (error: any) {
          return NextResponse.json({ 
            success: true, 
            status: { running: false },
            error: `خطا در دریافت وضعیت: ${error.message}` 
          });
        }
        
      case 'run-now':
        try {
          const { stdout, stderr } = await execAsync(`"${batchPath}" run-now`);
          return NextResponse.json({ 
            success: true, 
            message: 'بک‌آپ فوری اجرا شد',
            output: stdout,
            error: stderr
          });
        } catch (error: any) {
          return NextResponse.json({ 
            success: false, 
            error: `خطا در اجرای بک‌آپ فوری: ${error.message}` 
          }, { status: 500 });
        }
        
      default:
        return NextResponse.json({ 
          error: 'عملیات نامعتبر' 
        }, { status: 400 });
    }
    
  } catch (error: any) {
    return NextResponse.json({ 
      error: `خطای سرور: ${error.message}` 
    }, { status: 500 });
  }
}
