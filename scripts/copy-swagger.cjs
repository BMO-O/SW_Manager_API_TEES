const fs = require('node:fs');
fs.mkdirSync('dist/main/config', { recursive: true });
fs.copyFileSync('src/main/config/swagger-output.json', 'dist/main/config/swagger-output.json');
