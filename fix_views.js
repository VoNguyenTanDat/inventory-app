const fs = require('fs');
const path = require('path');

const viewsDir = path.join(__dirname, 'src', 'views');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file === 'layouts' || file === 'partials') continue;
            processDir(fullPath);
        } else if (fullPath.endsWith('.ejs') && !['403.ejs', '404.ejs', '500.ejs'].includes(file)) {
            let content = fs.readFileSync(fullPath, 'utf8');
            if (content.includes('<!DOCTYPE html>')) {
                console.log('Fixing ' + fullPath);
                if (fullPath.includes(path.sep + 'auth' + path.sep)) {
                    const startIdx = content.indexOf('<div class="w-full max-w-md">');
                    const endIdx = content.lastIndexOf('</body>');
                    if (startIdx !== -1 && endIdx !== -1) {
                         let inner = content.substring(startIdx, endIdx).trim();
                         let newContent = "<% locals.layout = false; %>\n" + 
                                          "<!DOCTYPE html>\n<html lang=\"vi\">\n<head>\n" +
                                          "  <meta charset=\"UTF-8\" />\n" +
                                          "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n" +
                                          "  <title><%= title %> — Inventory</title>\n" +
                                          "  <link rel=\"stylesheet\" href=\"/stylesheets/output.css\" />\n" +
                                          "</head>\n<body class=\"bg-gray-50 min-h-screen flex items-center justify-center\">\n" +
                                          inner + "\n</body>\n</html>\n";
                         fs.writeFileSync(fullPath, newContent);
                    }
                } else {
                    const mainStart = content.indexOf('<main');
                    if (mainStart === -1) continue;
                    const mainContentStart = content.indexOf('>', mainStart) + 1;
                    const mainEnd = content.indexOf('</main>');
                    
                    let mainStr = content.substring(mainContentStart, mainEnd).trim();
                    
                    let extraStr = "";
                    const footerEnd = content.indexOf('</footer>');
                    if(footerEnd !== -1) {
                         const divEnd = content.indexOf('</div>', footerEnd);
                         const bodyEnd = content.lastIndexOf('</body>');
                         if(divEnd !== -1 && bodyEnd !== -1) {
                             extraStr = content.substring(divEnd + 6, bodyEnd).trim();
                         }
                    }
                    
                    let newContent = mainStr + (extraStr ? "\n\n" + extraStr : "");
                    fs.writeFileSync(fullPath, newContent);
                }
            }
        }
    }
}

const errorFiles = ['403.ejs', '404.ejs', '500.ejs'];
for(const f of errorFiles) {
    const fullPath = path.join(viewsDir, f);
    if (!fs.existsSync(fullPath)) continue;
    let content = fs.readFileSync(fullPath, 'utf8');
    if (content.includes('<!DOCTYPE html>')) {
         const startIdx = content.indexOf('<div class="');
         const endIdx = content.lastIndexOf('</body>');
         if (startIdx !== -1 && endIdx !== -1) {
              let inner = content.substring(startIdx, endIdx).trim();
              let newContent = "<% locals.layout = false; %>\n" + 
                                          "<!DOCTYPE html>\n<html lang=\"vi\">\n<head>\n" +
                                          "  <meta charset=\"UTF-8\" />\n" +
                                          "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\n" +
                                          "  <title><%= title %> — Inventory</title>\n" +
                                          "  <link rel=\"stylesheet\" href=\"/stylesheets/output.css\" />\n" +
                                          "</head>\n<body class=\"bg-gray-50 min-h-screen flex flex-col items-center justify-center p-6\">\n" +
                                          inner + "\n</body>\n</html>\n";
              fs.writeFileSync(fullPath, newContent);
         }
    }
}

processDir(viewsDir);
console.log('Done rendering views');
