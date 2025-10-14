import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import zlib from 'zlib';
import { promisify } from 'util';

const prisma = new PrismaClient();
const gzip = promisify(zlib.gzip);

// Helper function to check and run auto backup
async function checkAndRunAutoBackup() {
  try {
    const settingsPath = path.join(process.cwd(), 'server-backups', 'auto-settings.json');
    
    if (!fs.existsSync(settingsPath)) {
      return;
    }
    
    const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    
    if (!settings.enabled || !settings.nextRun) {
      return;
    }
    
    const now = new Date();
    const nextRun = new Date(settings.nextRun);
    
    // اگه وقت بک‌آپ رسیده باشه
    if (now >= nextRun) {
      console.log('Auto backup time reached, creating backup...');
      
      // ایجاد بک‌آپ خودکار
      await createAutoBackup(settings);
      
      // محاسبه nextRun بعدی
      const nextRunTime = calculateNextRun(settings.timeUnit, settings.timeValue);
      settings.nextRun = nextRunTime.toISOString();
      settings.lastRun = now.toISOString();
      
      // ذخیره تنظیمات به‌روزرسانی شده
      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
      
      console.log(`Next auto backup scheduled for: ${nextRunTime.toISOString()}`);
    }
  } catch (error) {
    console.error('Error in auto backup check:', error);
  }
}

// Helper function to create auto backup
async function createAutoBackup(settings: any) {
  try {
    // Get all data
    const tableData = await getAllTableData();
    
    // Create backup data
    const backupData: BackupData = {
      metadata: {
        version: '1.0',
        created: new Date().toISOString(),
        encrypted: settings.encryption || false,
        compressed: settings.compression || false,
        checksum: '',
        type: 'auto',
        location: settings.location || 'server'
      },
      tables: tableData
    };

    let dataString = JSON.stringify(backupData);
    
    // Apply compression if enabled
    if (settings.compression) {
      const compressed = await gzip(Buffer.from(dataString));
      dataString = compressed.toString('base64');
    }
    
    // Apply encryption if enabled
    if (settings.encryption) {
      const encrypted = simpleEncrypt(dataString);
      backupData.metadata.iv = encrypted.iv;
      dataString = encrypted.encrypted;
    }
    
    // Generate checksum
    backupData.metadata.checksum = generateChecksum(dataString);
    
    // Create filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `auto-backup-${timestamp}`;
    
    // Save to disk
    const backupsDir = path.join(process.cwd(), 'server-backups');
    
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true });
    }
    
    const filePath = path.join(backupsDir, `${filename}.backup.json`);
    fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2));
    
    console.log(`Auto backup created successfully: ${filename}`);
    return { success: true, filename };
    
  } catch (error) {
    console.error('Error creating auto backup:', error);
    return { success: false, error: error.message };
  }
}

// Helper function to calculate next run time
function calculateNextRun(timeUnit: string, timeValue: number): Date {
  const now = new Date();
  const nextRun = new Date(now);
  
  switch (timeUnit) {
    case 'minute':
      nextRun.setMinutes(now.getMinutes() + timeValue);
      break;
    case 'hour':
      nextRun.setHours(now.getHours() + timeValue);
      break;
    case 'day':
      nextRun.setDate(now.getDate() + timeValue);
      break;
    case 'week':
      nextRun.setDate(now.getDate() + (timeValue * 7));
      break;
    case 'month':
      nextRun.setMonth(now.getMonth() + timeValue);
      break;
    default:
      nextRun.setHours(now.getHours() + 6); // Default 6 hours
  }
  
  return nextRun;
}
const gunzip = promisify(zlib.gunzip);

interface BackupData {
  metadata: {
    version: string;
    created: string;
    encrypted: boolean;
    compressed: boolean;
    checksum: string;
    type?: string;
    location?: string;
    iv?: string;
  };
  tables: Record<string, any[]>;
}

// Simple backup without complex encryption
function simpleEncrypt(text: string): { encrypted: string; iv: string } {
  // Simple base64 encoding as placeholder
  const encoded = Buffer.from(text).toString('base64');
  const iv = crypto.randomBytes(16).toString('hex');
  
  return {
    encrypted: encoded,
    iv: iv
  };
}

function simpleDecrypt(encryptedData: string, iv: string): string {
  // Simple base64 decoding
  return Buffer.from(encryptedData, 'base64').toString('utf8');
}

// Generate checksum
function generateChecksum(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Get all table data
async function getAllTableData(): Promise<Record<string, any[]>> {
  const tables = {
    users: await prisma.user.findMany(),
    categories: await prisma.category.findMany(),
    menuItems: await prisma.menuItem.findMany(),
    orders: await prisma.order.findMany({
      include: {
        items: true
      }
    }),
    orderItems: await prisma.orderItem.findMany(),
    tables: await prisma.table.findMany(),
    reservations: await prisma.reservation.findMany(),
    customers: await prisma.customer.findMany(),
    kitchenTickets: await prisma.kitchenTicket.findMany(),
    kitchenTicketItems: await prisma.kitchenTicketItem.findMany(),
    integrationConfigs: await prisma.integrationConfig.findMany(),
    webhookSubscriptions: await prisma.webhookSubscription.findMany(),
    integrationLogs: await prisma.integrationLog.findMany(),
    // Add other tables as needed
  };

  return tables;
}

// Restore table data
async function restoreTableData(tables: Record<string, any[]>): Promise<void> {
  // Begin transaction
  await prisma.$transaction(async (tx) => {
    // Clear existing data (in correct order to avoid foreign key constraints)
    await tx.orderItem.deleteMany();
    await tx.order.deleteMany();
    await tx.reservation.deleteMany();
    await tx.menuItem.deleteMany();
    await tx.category.deleteMany();
    await tx.customer.deleteMany();
    await tx.table.deleteMany();
    await tx.user.deleteMany();
    await tx.kitchenTicketItem.deleteMany();
    await tx.kitchenTicket.deleteMany();
    await tx.integrationLog.deleteMany();
    await tx.webhookSubscription.deleteMany();
    await tx.integrationConfig.deleteMany();

    // Restore data (in correct order)
    if (tables.users?.length) {
      await tx.user.createMany({ data: tables.users });
    }
    if (tables.categories?.length) {
      await tx.category.createMany({ data: tables.categories });
    }
    if (tables.tables?.length) {
      await tx.table.createMany({ data: tables.tables });
    }
    if (tables.customers?.length) {
      await tx.customer.createMany({ data: tables.customers });
    }
    if (tables.integrationConfigs?.length) {
      await tx.integrationConfig.createMany({ data: tables.integrationConfigs });
    }
    if (tables.webhookSubscriptions?.length) {
      await tx.webhookSubscription.createMany({ data: tables.webhookSubscriptions });
    }
    if (tables.integrationLogs?.length) {
      await tx.integrationLog.createMany({ data: tables.integrationLogs });
    }
    if (tables.menuItems?.length) {
      await tx.menuItem.createMany({ data: tables.menuItems });
    }
    if (tables.orders?.length) {
      const ordersWithoutRelations = tables.orders.map(order => {
        const { items, ...orderData } = order;
        return orderData;
      });
      await tx.order.createMany({ data: ordersWithoutRelations });
    }
    if (tables.orderItems?.length) {
      await tx.orderItem.createMany({ data: tables.orderItems });
    }
    if (tables.reservations?.length) {
      await tx.reservation.createMany({ data: tables.reservations });
    }
    if (tables.kitchenTickets?.length) {
      await tx.kitchenTicket.createMany({ data: tables.kitchenTickets });
    }
    if (tables.kitchenTicketItems?.length) {
      await tx.kitchenTicketItem.createMany({ data: tables.kitchenTicketItems });
    }
  });
}

export async function GET(request: NextRequest) {
  try {
    // Check for auto backup before any operation
    await checkAndRunAutoBackup();
    
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const id = searchParams.get('id');

    if (action === 'list') {
      // Get list of backups
      const backupsDir = path.join(process.cwd(), 'server-backups');

      if (!fs.existsSync(backupsDir)) {
        fs.mkdirSync(backupsDir, { recursive: true });
        return NextResponse.json({ backups: [] });
      }      const files = fs.readdirSync(backupsDir);
      const backups = files
        .filter(file => file.endsWith('.backup.json'))
        .map(file => {
          const filePath = path.join(backupsDir, file);
          const stats = fs.statSync(filePath);
          const content = fs.readFileSync(filePath, 'utf8');
          
          try {
            const data = JSON.parse(content);
            const date = new Date(data.metadata.created);
            
            return {
              id: file.replace('.backup.json', ''),
              name: `Backup_${date.toLocaleDateString('fa-IR').replace(/\//g, '-')}_${date.toLocaleTimeString('fa-IR', { hour12: false }).replace(/:/g, '-')}`,
              date: date.toLocaleDateString('fa-IR'),
              time: date.toLocaleTimeString('fa-IR', { hour12: false }),
              size: `${(stats.size / 1024 / 1024).toFixed(2)} MB`,
              type: data.metadata.type || 'manual',
              location: data.metadata.location || 'server',
              encrypted: data.metadata.encrypted || false,
              compressed: data.metadata.compressed || false,
            };
          } catch {
            return null;
          }
        })
        .filter(Boolean)
        .sort((a, b) => {
          if (!a || !b) return 0;
          return new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime();
        });

      return NextResponse.json({ backups });
    }

    if (action === 'auto') {
      // Get auto backup settings
      const settingsPath = path.join(process.cwd(), 'server-backups', 'auto-settings.json');
      
      if (!fs.existsSync(settingsPath)) {
        // Return default settings
        return NextResponse.json({ 
          settings: {
            enabled: false,
            location: 'server',
            timeUnit: 'hour',
            timeValue: 6,
            encryption: true,
            compression: true,
            lastRun: null,
            nextRun: null
          }
        });
      }

      const settingsContent = fs.readFileSync(settingsPath, 'utf8');
      const settings = JSON.parse(settingsContent);
      
      return NextResponse.json({ settings });
    }

    if (action === 'download' && id) {
      // Download backup file
      const filePath = path.join(process.cwd(), 'server-backups', `${id}.backup.json`);
      
      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ error: 'فایل بک‌اپ یافت نشد' }, { status: 404 });
      }

      const fileBuffer = fs.readFileSync(filePath);
      
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${id}.backup.json"`,
        },
      });
    }

    return NextResponse.json({ error: 'عملیات نامعتبر' }, { status: 400 });
  } catch (error) {
    console.error('Backup GET error:', error);
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check for auto backup before any operation
    await checkAndRunAutoBackup();
    
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const body = await request.json();

    if (action === 'create') {
      // Create new backup
      const { type = 'manual', location = 'server', encryption = true, compression = true } = body;
      
      // Get all data
      const tableData = await getAllTableData();
      
      // Create backup data
      const backupData: BackupData = {
        metadata: {
          version: '1.0',
          created: new Date().toISOString(),
          encrypted: encryption,
          compressed: compression,
          checksum: '',
          type,
          location
        },
        tables: tableData
      };

      let dataString = JSON.stringify(backupData);
      
      // Compress if enabled
      if (compression) {
        const compressed = await gzip(dataString);
        dataString = compressed.toString('base64');
      }
      
      // Encrypt if enabled
      if (encryption) {
        const { encrypted, iv } = simpleEncrypt(dataString);
        backupData.metadata.iv = iv;
        dataString = encrypted;
      }
      
      // Generate checksum
      backupData.metadata.checksum = generateChecksum(dataString);
      
      // Recreate final data with checksum
      const finalData = {
        ...backupData,
        data: dataString
      };

      // Save to file
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `backup-${timestamp}`;
      const backupsDir = path.join(process.cwd(), 'server-backups');
      
      if (!fs.existsSync(backupsDir)) {
        fs.mkdirSync(backupsDir, { recursive: true });
      }
      
      const filePath = path.join(backupsDir, `${filename}.backup.json`);
      fs.writeFileSync(filePath, JSON.stringify(finalData, null, 2));

      return NextResponse.json({ 
        success: true, 
        message: 'بک‌اپ با موفقیت ایجاد شد',
        filename 
      });
    }

    if (action === 'restore') {
      // Restore from backup
      const { id } = body;
      
      if (!id) {
        return NextResponse.json({ error: 'شناسه بک‌اپ الزامی است' }, { status: 400 });
      }

      const filePath = path.join(process.cwd(), 'server-backups', `${id}.backup.json`);
      
      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ error: 'فایل بک‌اپ یافت نشد' }, { status: 404 });
      }

      const fileContent = fs.readFileSync(filePath, 'utf8');
      let backupData = JSON.parse(fileContent);
      
      let dataString = backupData.data;
      
      // Verify checksum
      const calculatedChecksum = generateChecksum(dataString);
      if (calculatedChecksum !== backupData.metadata.checksum) {
        return NextResponse.json({ error: 'فایل بک‌اپ خراب است' }, { status: 400 });
      }
      
      // Decrypt if needed
      if (backupData.metadata.encrypted) {
        dataString = simpleDecrypt(dataString, backupData.metadata.iv);
      }
      
      // Decompress if needed
      if (backupData.metadata.compressed) {
        const compressed = Buffer.from(dataString, 'base64');
        const decompressed = await gunzip(compressed);
        dataString = decompressed.toString();
      }
      
      // Parse restored data
      const restoredData = JSON.parse(dataString);
      
      // Restore to database
      await restoreTableData(restoredData.tables);

      return NextResponse.json({ 
        success: true, 
        message: 'ریکاوری با موفقیت انجام شد' 
      });
    }

    if (action === 'auto') {
      // Toggle auto backup
      const { enabled, location, timeUnit, timeValue, encryption, compression } = body;
      
      // Save auto backup settings
      const settingsPath = path.join(process.cwd(), 'server-backups', 'auto-settings.json');
      const settings = {
        enabled,
        location,
        timeUnit,
        timeValue,
        encryption,
        compression,
        lastRun: null,
        nextRun: enabled ? calculateNextRun(timeUnit, timeValue) : null
      };
      
      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
      
      return NextResponse.json({ 
        success: true, 
        message: enabled ? 'بک‌اپ خودکار فعال شد' : 'بک‌اپ خودکار غیرفعال شد' 
      });
    }

    return NextResponse.json({ error: 'عملیات نامعتبر' }, { status: 400 });
  } catch (error) {
    console.error('Backup POST error:', error);
    return NextResponse.json({ error: 'خطای سرور: ' + error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'شناسه بک‌اپ الزامی است' }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), 'server-backups', `${id}.backup.json`);
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'فایل بک‌اپ یافت نشد' }, { status: 404 });
    }

    fs.unlinkSync(filePath);

    return NextResponse.json({ 
      success: true, 
      message: 'بک‌اپ با موفقیت حذف شد' 
    });
  } catch (error) {
    console.error('Backup DELETE error:', error);
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}
