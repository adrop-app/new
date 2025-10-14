#!/usr/bin/env node

/**
 * 🔍 اسکریپت تحلیل فایل‌های خالی و دوپلیکیت
 * گزارش کامل وضعیت پروژه
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PROJECT_ROOT = 'e:\\project\\A-DROP\\admin-panel';

// نتایج گزارش
const report = {
  emptyFiles: [],
  duplicates: {},
  suspiciousFiles: [],
  totalScanned: 0,
  statistics: {}
};

// محاسبه MD5 برای یافتن دوپلیکیت‌ها
function getFileHash(filePath) {
  try {
    const content = fs.readFileSync(filePath);
    return crypto.createHash('md5').update(content).digest('hex');
  } catch (error) {
    return null;
  }
}

// بررسی فایل
function analyzeFile(filePath) {
  try {
    const stats = fs.statSync(filePath);
    const relativePath = path.relative(PROJECT_ROOT, filePath);
    const ext = path.extname(filePath);
    
    report.totalScanned++;
    
    // فایل‌های خالی
    if (stats.size === 0) {
      report.emptyFiles.push({
        path: relativePath,
        fullPath: filePath,
        extension: ext
      });
    }
    
    // فایل‌های کوچک مشکوک (کمتر از 50 بایت)
    else if (stats.size < 50 && ['.tsx', '.ts', '.js', '.jsx'].includes(ext)) {
      report.suspiciousFiles.push({
        path: relativePath,
        fullPath: filePath,
        size: stats.size,
        extension: ext
      });
    }
    
    // دوپلیکیت‌ها (فایل‌های بزرگتر از 100 بایت)
    else if (stats.size > 100 && ['.tsx', '.ts', '.js', '.jsx'].includes(ext)) {
      const hash = getFileHash(filePath);
      if (hash) {
        if (!report.duplicates[hash]) {
          report.duplicates[hash] = [];
        }
        report.duplicates[hash].push({
          path: relativePath,
          fullPath: filePath,
          size: stats.size
        });
      }
    }
    
  } catch (error) {
    console.log(`❌ Error analyzing ${filePath}: ${error.message}`);
  }
}

// اسکن پوشه به صورت بازگشتی
function scanDirectory(dirPath) {
  try {
    const items = fs.readdirSync(dirPath);
    
    items.forEach(item => {
      const itemPath = path.join(dirPath, item);
      const stat = fs.statSync(itemPath);
      
      if (stat.isFile()) {
        analyzeFile(itemPath);
      } else if (stat.isDirectory() && 
                !item.includes('node_modules') && 
                !item.includes('.next') && 
                !item.includes('.git')) {
        scanDirectory(itemPath);
      }
    });
  } catch (error) {
    console.log(`❌ Error scanning ${dirPath}: ${error.message}`);
  }
}

// فیلتر دوپلیکیت‌های واقعی
function filterRealDuplicates() {
  const realDuplicates = {};
  
  Object.keys(report.duplicates).forEach(hash => {
    if (report.duplicates[hash].length > 1) {
      realDuplicates[hash] = report.duplicates[hash];
    }
  });
  
  report.duplicates = realDuplicates;
}

// آنالیز فایل‌های خاص مشکوک
function analyzeSpecificFiles() {
  const specificFiles = [
    'app\\_document.tsx',
    'components\\customers\\CreateCustomerFormNew.tsx',
    'app\\api\\inventory\\categories\\[id]\\route.ts'
  ];
  
  console.log('\n🎯 تحلیل فایل‌های خاص مشکوک:');
  console.log('=' .repeat(50));
  
  specificFiles.forEach(file => {
    const fullPath = path.join(PROJECT_ROOT, file);
    console.log(`\n📁 ${file}:`);
    
    if (fs.existsSync(fullPath)) {
      const stats = fs.statSync(fullPath);
      console.log(`   ✅ وجود دارد - سایز: ${stats.size} بایت`);
      
      if (stats.size === 0) {
        console.log(`   🚨 فایل خالی است!`);
      } else if (stats.size < 50) {
        console.log(`   ⚠️ فایل کوچک مشکوک (${stats.size} بایت)`);
      }
    } else {
      console.log(`   ❌ وجود ندارد`);
    }
  });
}

// چاپ گزارش نهایی
function printReport() {
  console.log('\n📊 گزارش کامل تحلیل پروژه');
  console.log('=' .repeat(50));
  
  console.log(`\n📈 آمار کلی:`);
  console.log(`   • تعداد فایل‌های اسکن شده: ${report.totalScanned}`);
  console.log(`   • فایل‌های خالی: ${report.emptyFiles.length}`);
  console.log(`   • فایل‌های مشکوک: ${report.suspiciousFiles.length}`);
  console.log(`   • دوپلیکیت‌ها: ${Object.keys(report.duplicates).length} گروه`);
  
  // فایل‌های خالی
  if (report.emptyFiles.length > 0) {
    console.log(`\n🗂️ فایل‌های خالی (${report.emptyFiles.length}):`);
    report.emptyFiles.forEach(file => {
      console.log(`   ❌ ${file.path}`);
    });
  }
  
  // فایل‌های مشکوک
  if (report.suspiciousFiles.length > 0) {
    console.log(`\n⚠️ فایل‌های کوچک مشکوک (${report.suspiciousFiles.length}):`);
    report.suspiciousFiles.forEach(file => {
      console.log(`   🔍 ${file.path} (${file.size} بایت)`);
    });
  }
  
  // دوپلیکیت‌ها
  if (Object.keys(report.duplicates).length > 0) {
    console.log(`\n🔄 دوپلیکیت‌ها (${Object.keys(report.duplicates).length} گروه):`);
    Object.values(report.duplicates).forEach((group, index) => {
      console.log(`\n   گروه ${index + 1}:`);
      group.forEach(file => {
        console.log(`     📄 ${file.path} (${file.size} بایت)`);
      });
    });
  }
  
  // توصیه‌ها
  console.log(`\n💡 توصیه‌ها:`);
  
  if (report.emptyFiles.length > 0) {
    console.log(`   🗑️ ${report.emptyFiles.length} فایل خالی قابل حذف`);
  }
  
  if (report.suspiciousFiles.length > 0) {
    console.log(`   🔍 ${report.suspiciousFiles.length} فایل نیاز به بررسی دارد`);
  }
  
  if (Object.keys(report.duplicates).length > 0) {
    console.log(`   🔄 ${Object.keys(report.duplicates).length} گروه دوپلیکیت نیاز به بازبینی دارد`);
  }
  
  if (report.emptyFiles.length === 0 && report.suspiciousFiles.length === 0 && Object.keys(report.duplicates).length === 0) {
    console.log(`   ✅ پروژه تمیز است!`);
  }
}

// شروع تحلیل
console.log('🔍 شروع تحلیل فایل‌های پروژه...');
console.log(`📁 مسیر: ${PROJECT_ROOT}`);

analyzeSpecificFiles();
scanDirectory(PROJECT_ROOT);
filterRealDuplicates();
printReport();

console.log('\n✅ تحلیل کامل شد!');
