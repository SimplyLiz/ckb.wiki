#!/usr/bin/env node
/**
 * CKB Complexity Check for lint-staged
 *
 * Usage in package.json:
 * {
 *   "lint-staged": {
 *     "*.{ts,tsx}": ["node scripts/ckb-check.js"]
 *   }
 * }
 *
 * Installation:
 *   cp examples/hooks/husky/ckb-check.js scripts/ckb-check.js
 *   chmod +x scripts/ckb-check.js
 */

const { execSync } = require('child_process');
const path = require('path');

// Configuration
const MAX_CYCLOMATIC = 15;
const MAX_COGNITIVE = 20;

// Get staged files from arguments
const files = process.argv.slice(2);

if (files.length === 0) {
  process.exit(0);
}

// Check if CKB is available
try {
  execSync('ckb --version', { stdio: 'pipe' });
} catch (e) {
  console.log('CKB not installed, skipping complexity check');
  process.exit(0);
}

let hasError = false;
let hasWarning = false;

for (const file of files) {
  try {
    const result = execSync(`ckb complexity "${file}" --format=json`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    });

    const data = JSON.parse(result);
    const maxCyclomatic = data.aggregate?.maxCyclomatic || 0;
    const maxCognitive = data.aggregate?.maxCognitive || 0;
    const functionName = data.functions?.[0]?.name || 'unknown';

    if (maxCyclomatic > MAX_CYCLOMATIC) {
      console.error(`❌ ${file}: cyclomatic complexity ${maxCyclomatic} exceeds ${MAX_CYCLOMATIC}`);
      console.error(`   Function: ${functionName}`);
      hasError = true;
    } else if (maxCognitive > MAX_COGNITIVE) {
      console.warn(`⚠️  ${file}: cognitive complexity ${maxCognitive} exceeds ${MAX_COGNITIVE}`);
      console.warn(`   Function: ${functionName}`);
      hasWarning = true;
    }
  } catch (e) {
    // CKB failed or file not analyzable, skip
    // This is fine - not all files can be analyzed
  }
}

if (hasError) {
  console.error('');
  console.error('Refactor complex functions before committing.');
  console.error('Bypass with: git commit --no-verify');
  process.exit(1);
}

if (hasWarning) {
  console.warn('');
  console.warn('Consider refactoring complex functions.');
}

process.exit(0);
