#!/usr/bin/env node
/**
 * Generates stills.json with all PNG filenames in the repo root.
 * Run from repo root: node scripts/generate-stills-json.js
 */
const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..');
const stillsPath = path.join(repoRoot, 'stills.json');

const files = fs.readdirSync(repoRoot);
const pngs = files
  .filter((f) => f.endsWith('.png'))
  .sort((a, b) => {
    const numA = parseInt((a.match(/\d+/) || [0])[0], 10);
    const numB = parseInt((b.match(/\d+/) || [0])[0], 10);
    return numA - numB;
  });

fs.writeFileSync(stillsPath, JSON.stringify(pngs, null, 2), 'utf8');
console.log(`Wrote ${pngs.length} filenames to stills.json`);
