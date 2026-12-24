/* Puts the whole trainer into one HTML file, for sharing or offline use.   node gdc/tools/bundle.js <out.html> */
var fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
var h = fs.readFileSync(root + '/gdc.html', 'utf8');
h = h.replace(/<link rel="stylesheet" href="([^"]+)">/, function (m, f) { return '<style>' + fs.readFileSync(root + '/' + f, 'utf8') + '</style>'; }).replace(/<script src="([^"]+)"><\/script>/g, function (m, f) { return '<script>' + fs.readFileSync(root + '/' + f, 'utf8').replace(/<\/script/g, '<\\/script') + '</script>'; });
fs.writeFileSync(process.argv[2], h); console.log(process.argv[2], Math.round(h.length / 1024) + ' KB');
