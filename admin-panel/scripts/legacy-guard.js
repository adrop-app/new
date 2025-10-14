#!/usr/bin/env node
// Guard to prevent legacy folders from being recreated
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const LEGACY_DIRS = [
  path.join(ROOT, 'backups'),
  path.join(ROOT, 'components', 'backup')
];

function removeDirIfExists(dirPath) {
  try {
    if (fs.existsSync(dirPath)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`🗑️ Removed legacy directory: ${path.relative(ROOT, dirPath)}`);
    }
  } catch (err) {
    console.log(`⚠️ Failed to remove ${dirPath}: ${err.message}`);
  }
}

function guardLoop() {
  LEGACY_DIRS.forEach(removeDirIfExists);
  setTimeout(guardLoop, 3000);
}

// Initial cleanup
LEGACY_DIRS.forEach(removeDirIfExists);

// Lightweight interval-based guard (fs.watch can miss recursive creations across platforms)
guardLoop();

process.on('SIGINT', () => {
  console.log('\n🛑 legacy-guard stopped');
  process.exit(0);
});
