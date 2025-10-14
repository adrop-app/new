#!/usr/bin/env node

/**
 * Backup Scheduler Service
 * این فایل سرویس زمان‌بندی بک‌اپ‌های خودکار را مدیریت می‌کند
 */

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const SETTINGS_FILE = path.join(__dirname, 'server-backups', 'auto-settings.json');
const SCHEDULER_LOG = path.join(__dirname, 'server-backups', 'scheduler.log');

function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] SCHEDULER: ${message}\n`;
  
  console.log(logMessage.trim());
  
  if (!fs.existsSync(path.dirname(SCHEDULER_LOG))) {
    fs.mkdirSync(path.dirname(SCHEDULER_LOG), { recursive: true });
  }
  
  fs.appendFileSync(SCHEDULER_LOG, logMessage);
}

function loadSettings() {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      return null;
    }
    
    const content = fs.readFileSync(SETTINGS_FILE, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    log(`Error loading settings: ${error.message}`);
    return null;
  }
}

function getIntervalMs(timeUnit, timeValue) {
  const multipliers = {
    minute: 60 * 1000,
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000
  };
  
  return multipliers[timeUnit] * timeValue;
}

function runAutoBackup() {
  return new Promise((resolve, reject) => {
    const autoBackupPath = path.join(__dirname, 'auto-backup.js');
    
    exec(`node "${autoBackupPath}"`, (error, stdout, stderr) => {
      if (error) {
        log(`Auto backup execution error: ${error.message}`);
        reject(error);
        return;
      }
      
      if (stderr) {
        log(`Auto backup stderr: ${stderr}`);
      }
      
      if (stdout) {
        log(`Auto backup stdout: ${stdout}`);
      }
      
      resolve();
    });
  });
}

class BackupScheduler {
  constructor() {
    this.interval = null;
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) {
      log('Scheduler is already running');
      return;
    }

    this.isRunning = true;
    log('Starting backup scheduler...');
    
    // Check settings every minute
    this.interval = setInterval(async () => {
      try {
        const settings = loadSettings();
        
        if (!settings || !settings.enabled) {
          return;
        }
        
        if (settings.nextRun) {
          const nextRun = new Date(settings.nextRun);
          const now = new Date();
          
          if (now >= nextRun) {
            log('Running scheduled backup...');
            await runAutoBackup();
          }
        }
      } catch (error) {
        log(`Scheduler error: ${error.message}`);
      }
    }, 60 * 1000); // Check every minute
    
    log('Backup scheduler started');
  }

  stop() {
    if (!this.isRunning) {
      log('Scheduler is not running');
      return;
    }

    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    
    this.isRunning = false;
    log('Backup scheduler stopped');
  }

  restart() {
    this.stop();
    setTimeout(() => this.start(), 1000);
  }

  status() {
    const settings = loadSettings();
    
    const status = {
      running: this.isRunning,
      settings: settings,
      nextCheck: this.isRunning ? 'Within 1 minute' : 'Not scheduled'
    };
    
    if (settings && settings.enabled && settings.nextRun) {
      const nextRun = new Date(settings.nextRun);
      status.nextBackup = nextRun.toLocaleString('fa-IR');
    }
    
    return status;
  }
}

// Global scheduler instance
const scheduler = new BackupScheduler();

// Handle process signals
process.on('SIGINT', () => {
  log('Received SIGINT, shutting down gracefully...');
  scheduler.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  log('Received SIGTERM, shutting down gracefully...');
  scheduler.stop();
  process.exit(0);
});

// Command line interface
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'start':
      scheduler.start();
      // Keep the process running
      process.stdin.resume();
      break;
      
    case 'stop':
      scheduler.stop();
      break;
      
    case 'restart':
      scheduler.restart();
      // Keep the process running
      process.stdin.resume();
      break;
      
    case 'status':
      const status = scheduler.status();
      console.log(JSON.stringify(status, null, 2));
      break;
      
    case 'run-now':
      runAutoBackup()
        .then(() => {
          log('Manual backup execution completed');
          process.exit(0);
        })
        .catch(error => {
          log(`Manual backup execution failed: ${error.message}`);
          process.exit(1);
        });
      break;
      
    default:
      console.log('Usage: node backup-scheduler.js [start|stop|restart|status|run-now]');
      console.log('');
      console.log('Commands:');
      console.log('  start     - Start the backup scheduler');
      console.log('  stop      - Stop the backup scheduler');
      console.log('  restart   - Restart the backup scheduler');
      console.log('  status    - Show scheduler status');
      console.log('  run-now   - Run backup immediately (for testing)');
      process.exit(1);
  }
}

module.exports = BackupScheduler;
