const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Install sharp locally if not present
try {
  require.resolve('sharp');
} catch (e) {
  console.log('Installing sharp...');
  execSync('npm install sharp', { stdio: 'inherit' });
}

const sharp = require('sharp');

const dir = 'assets/images';

async function optimizeImages(dirPath) {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            await optimizeImages(fullPath);
        } else if (file.match(/\.(jpg|jpeg|png)$/i)) {
            if (stat.size > 200 * 1024) { // Only optimize images > 200KB
                console.log(`Optimizing ${fullPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)...`);
                const tmpPath = fullPath + '.tmp';
                try {
                    const image = sharp(fullPath);
                    const metadata = await image.metadata();
                    
                    if (metadata.format === 'jpeg' || metadata.format === 'jpg') {
                        await image.jpeg({ quality: 70, progressive: true }).toFile(tmpPath);
                    } else if (metadata.format === 'png') {
                        await image.png({ quality: 70, compressionLevel: 9 }).toFile(tmpPath);
                    }
                    
                    fs.renameSync(tmpPath, fullPath);
                } catch (e) {
                    console.error(`Error optimizing ${fullPath}:`, e);
                    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
                }
            }
        }
    }
}

optimizeImages(dir).then(() => console.log('Done!'));
