#!/usr/bin/env node

/**
 * محافظ فایل page-simple.tsx
 * این اسکریپت از تولید مجدد فایل page-simple.tsx جلوگیری می‌کند
 */

const fs = require('fs');
const path = require('path');

const TEAM_MANAGEMENT_DIR = 'e:\\project\\A-DROP\\admin-panel\\app\\team-management';
const FORBIDDEN_FILE = 'page-simple.tsx';
const FORBIDDEN_PATH = path.join(TEAM_MANAGEMENT_DIR, FORBIDDEN_FILE);

function checkAndRemove() {
  if (fs.existsSync(FORBIDDEN_PATH)) {
    try {
      fs.unlinkSync(FORBIDDEN_PATH);
      console.log(`🗑️ REMOVED FORBIDDEN FILE: ${FORBIDDEN_FILE}`);
      
      // اطمینان از حذف کامل
      if (fs.existsSync(FORBIDDEN_PATH)) {
        console.log(`⚠️ File still exists, trying force removal...`);
        fs.unlinkSync(FORBIDDEN_PATH);
      }
    } catch (error) {
      console.log(`❌ Failed to remove ${FORBIDDEN_FILE}: ${error.message}`);
    }
  }
}

function startGuardian() {
  console.log('🛡️ PAGE-SIMPLE GUARDIAN ACTIVATED');
  console.log(`📁 Watching: ${TEAM_MANAGEMENT_DIR}`);
  console.log(`🚫 Forbidden: ${FORBIDDEN_FILE}`);
  
  // بررسی اولیه
  checkAndRemove();
  
  // نظارت مداوم
  if (fs.existsSync(TEAM_MANAGEMENT_DIR)) {
    fs.watch(TEAM_MANAGEMENT_DIR, (eventType, filename) => {
      if (filename === FORBIDDEN_FILE) {
        console.log(`🚨 DETECTED: ${filename} was ${eventType}`);
        setTimeout(checkAndRemove, 100); // کمی تاخیر برای اطمینان
      }
    });
    
    console.log('✅ Guardian is now watching...');
  } else {
    console.log(`❌ Directory not found: ${TEAM_MANAGEMENT_DIR}`);
  }
  
  // بررسی دوره‌ای هر 5 ثانیه
  setInterval(checkAndRemove, 5000);
}

// شروع محافظ
startGuardian();

// Cleanup on exit
process.on('SIGINT', () => {
  console.log('\n🛑 PAGE-SIMPLE GUARDIAN stopped');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 PAGE-SIMPLE GUARDIAN terminated');
  process.exit(0);
});
