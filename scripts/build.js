// scripts/build.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.dirname(__dirname);

// Clean dist
const distPath = path.join(rootDir, 'dist');
if (fs.existsSync(distPath)) {
    fs.rmSync(distPath, { recursive: true, force: true });
    console.log('Cleaned dist directory');
}

// Create dist directory
fs.mkdirSync(distPath, { recursive: true });

// Copy all JS files from src directory to dist root (flattened)
function copyJsFilesFlattened(srcDir, destDir, relativePath = '') {
    const items = fs.readdirSync(srcDir, { withFileTypes: true });
    
    for (const item of items) {
        // Skip these directories
        if (item.name === 'node_modules' || 
            item.name === 'dist' || 
            item.name === 'scripts' ||
            item.name.startsWith('.') ||
            item.name === 'test' ||
            item.name === 'tests' ||
            item.name === '__tests__') {
            continue;
        }
        
        const srcPath = path.join(srcDir, item.name);
        const currentRelativePath = path.join(relativePath, item.name);
        
        if (item.isDirectory()) {
            // Recursively process subdirectories
            copyJsFilesFlattened(srcPath, destDir, currentRelativePath);
        } else if (item.name.endsWith('.js')) {
            // For files in src/, copy them directly to dist root
            if (relativePath.startsWith('src')) {
                const destPath = path.join(destDir, item.name);
                fs.copyFileSync(srcPath, destPath);
                console.log(`Copied: ${currentRelativePath} -> dist/${item.name}`);
            } else {
                // For root level files, copy as-is
                const destPath = path.join(destDir, item.name);
                fs.copyFileSync(srcPath, destPath);
                console.log(`Copied: ${currentRelativePath}`);
            }
        }
    }
}

// Also copy services directory structure
function copyServicesDirectory(srcDir, destDir) {
    const servicesPath = path.join(srcDir, 'src', 'services');
    if (fs.existsSync(servicesPath)) {
        const destServicesPath = path.join(destDir, 'services');
        fs.mkdirSync(destServicesPath, { recursive: true });
        
        const items = fs.readdirSync(servicesPath, { withFileTypes: true });
        for (const item of items) {
            if (item.name.endsWith('.js')) {
                const srcPath = path.join(servicesPath, item.name);
                const destPath = path.join(destServicesPath, item.name);
                fs.copyFileSync(srcPath, destPath);
                console.log(`Copied: src/services/${item.name} -> dist/services/${item.name}`);
            }
        }
    }
}

// Start copying from root directory
copyJsFilesFlattened(rootDir, distPath);

// Copy services directory structure
copyServicesDirectory(rootDir, distPath);

// Ensure main entry point exists (copy src/index.js to dist/index.js)
const srcIndex = path.join(rootDir, 'src', 'index.js');
const distIndex = path.join(distPath, 'index.js');

if (fs.existsSync(srcIndex)) {
    fs.copyFileSync(srcIndex, distIndex);
    console.log(`Copied main entry: src/index.js -> dist/index.js`);
} else {
    console.warn('Warning: No src/index.js found');
}

// List all files that were copied to dist
console.log('\nFiles in dist directory:');
function listFiles(dir, prefix = '') {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
        const itemPath = path.join(dir, item.name);
        if (item.isDirectory()) {
            console.log(`${prefix}📁 ${item.name}/`);
            listFiles(itemPath, prefix + '  ');
        } else {
            console.log(`${prefix}📄 ${item.name}`);
        }
    }
}
listFiles(distPath);

console.log('\n✅ Build completed!');