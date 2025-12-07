#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

const sourceDir = path.resolve(__dirname);
const distDir = path.join(sourceDir, 'dist');
const tempDir = path.join(sourceDir, 'temp_build');

const builds = {
  store: { name: 'fast-paste-extension-v1.1.0-store.zip', obfuscate: false },
  protected: { name: 'fast-paste-extension-v1.1.0-protected.zip', obfuscate: true }
};

const buildType = process.argv[2] || 'store';
const buildConfig = builds[buildType];

if (!buildConfig) {
  console.error(`❌ অজানা বিল্ড ধরন: ${buildType}`);
  console.error(`ব্যবহার: node build.js [store|protected]`);
  process.exit(1);
}

console.log(`\n📦 ${buildType === 'store' ? 'Chrome Web Store' : 'সুরক্ষিত বিতরণ'} বিল্ড শুরু করছি...\n`);

try {
  // ডিরেক্টরি তৈরি
  if (fs.existsSync(distDir) === false) fs.mkdirSync(distDir, { recursive: true });
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true });
  fs.mkdirSync(tempDir, { recursive: true });

  // স্টেজিং ফাইল কপি করা
  console.log('📋 ফাইল স্টেজ করছি...');
  
  const filesToCopy = [
    'manifest.json',
    'activation.js',
    'activation-strict.js',
    'popup.js',
    'popup.html',
    'popup.css',
    'background.js',
    'content.js',
    'CODE-TRACKER.md'
  ];

  filesToCopy.forEach(file => {
    const src = path.join(sourceDir, file);
    const dest = path.join(tempDir, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`  ✓ ${file}`);
    }
  });

  // ডিরেক্টরি কপি করা
  const dirsToCopy = ['images', 'calculator', 'store'];
  dirsToCopy.forEach(dir => {
    const src = path.join(sourceDir, dir);
    const dest = path.join(tempDir, dir);
    if (fs.existsSync(src)) {
      copyDirSync(src, dest);
      console.log(`  ✓ ${dir}/`);
    }
  });

  // If protected build, prefer strict activation implementation — merge activation-strict into activation
  if (buildConfig.obfuscate) {
    const asSrc = path.join(tempDir, 'activation-strict.js');
    const aDst = path.join(tempDir, 'activation.js');
    if (fs.existsSync(asSrc)) {
      fs.copyFileSync(asSrc, aDst);
      console.log('  ✓ activation-strict merged into activation.js for protected build');
    }
  }

  // obfuscate করা যদি প্রয়োজন — সব স্টেজ করা .js ফাইল রিকার্সিভভাবে
  if (buildConfig.obfuscate) {
    console.log('\n🔐 কোড obfuscate করছি...');

    // প্রথমে স্টেজ করা সব .js ফাইলের SHA-256 হ্যাশ তৈরি করে EXPECTED_CHECKSUMS inject করব
    const jsForHash = [];
    function walkForHash(dir) {
      const items = fs.readdirSync(dir);
      items.forEach(item => {
        const p = path.join(dir, item);
        const st = fs.statSync(p);
        if (st.isDirectory()) {
          walkForHash(p);
        } else if (p.endsWith('.js')) {
          jsForHash.push(p);
        }
      });
    }

    walkForHash(tempDir);

    const hashMap = {};
    jsForHash.forEach(p => {
      const rel = path.relative(tempDir, p).replace(/\\\\/g, '/');
      const content = fs.readFileSync(p);
      const h = crypto.createHash('sha256').update(content).digest('hex');
      hashMap[rel] = h;
    });

    // Inject EXPECTED_CHECKSUMS into activation-strict.js if present
    const asPath = path.join(tempDir, 'activation-strict.js');
    if (fs.existsSync(asPath)) {
      let asText = fs.readFileSync(asPath, 'utf8');
      if (asText.indexOf('__EXPECTED_CHECKSUMS__') !== -1) {
        asText = asText.replace('__EXPECTED_CHECKSUMS__', JSON.stringify(hashMap));
        fs.writeFileSync(asPath, asText, 'utf8');
        console.log('  ✓ EXPECTED_CHECKSUMS injected into activation-strict.js');
      } else {
        // If placeholder not found, prepend a const
        const prepend = `const EXPECTED_CHECKSUMS = ${JSON.stringify(hashMap)};\n`;
        fs.writeFileSync(asPath, prepend + asText, 'utf8');
        console.log('  ✓ EXPECTED_CHECKSUMS prepended to activation-strict.js');
      }
    }

    // এখন obfuscate করা — সমস্ত .js ফাইল রিকার্সিভ
    const jsFiles = jsForHash.slice();
    jsFiles.forEach(filePath => {
      try {
        const rel = path.relative(tempDir, filePath);
        const cmd = `npx terser "${filePath}" -c -m --comments false -o "${filePath}"`;
        execSync(cmd, { cwd: sourceDir, stdio: 'pipe' });
        console.log(`  ✓ ${rel} obfuscated`);
      } catch (e) {
        const rel = path.relative(tempDir, filePath);
        console.log(`  ⚠ ${rel} obfuscate করতে পারেনি`);
      }
    });
  }

  // ZIP তৈরি করা
  console.log('\n📦 ZIP তৈরি করছি...');
  const zipPath = path.join(distDir, buildConfig.name);

  // Windows tar কমান্ড ব্যবহার করা (Windows 10+ এ আছে)
  try {
    const tarCmd = `tar -a -c -f "${zipPath}" -C "${tempDir}" .`;
    execSync(tarCmd, { stdio: 'inherit' });
  } catch (e) {
    // tar না থাকলে PowerShell দিয়ে করা
    const psCmd = `
Import-Module Microsoft.PowerShell.Archive
Compress-Archive -Path "${tempDir}/*" -DestinationPath "${zipPath}" -Force
`;
    execSync(`powershell -Command "${psCmd}"`, { stdio: 'inherit' });
  }

  // পরিষ্কার করা
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true });
  }

  // ফলাফল দেখা
  const maxWait = Date.now() + 5000;
  while (!fs.existsSync(zipPath) && Date.now() < maxWait) {}

  if (!fs.existsSync(zipPath)) {
    throw new Error(`ZIP তৈরি ব্যর্থ: ${zipPath}`);
  }
  
  const size = (fs.statSync(zipPath).size / 1024 / 1024).toFixed(2);
  console.log(`\n✅ সফল: ${buildConfig.name}`);
  console.log(`   অবস্থান: ${zipPath}`);
  console.log(`   আকার: ${size} MB\n`);

} catch (err) {
  console.error(`\n❌ ত্রুটি: ${err.message}\n`);
  if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true });
  process.exit(1);
}

// সহায়ক ফাংশন: ডিরেক্টরি রিকার্সিভ কপি
function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const files = fs.readdirSync(src);
  files.forEach(file => {
    const srcPath = path.join(src, file);
    const destPath = path.join(dest, file);
    const stat = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  });
}
