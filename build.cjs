const fs = require('node:fs');
fs.mkdirSync('dist',{recursive:true});
for (const name of ['assets','legacy','index.html','interface.js','community.js','programmes.js','access.js','interface.css','tipografia.css']) {
  fs.cpSync(name,'dist/'+name,{recursive:true});
}
