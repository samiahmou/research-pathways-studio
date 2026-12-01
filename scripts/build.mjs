import fs from 'node:fs/promises';
const types={json:'application/json',html:'text/html',css:'text/css',js:'text/javascript',md:'text/markdown'};
const assets={};
for(const name of await fs.readdir('public')){
  const mime=types[name.split('.').pop()];
  if(!mime)throw Error('Unrecognized public asset: '+name);
  assets['/'+name]=[mime+'; charset=utf-8',await fs.readFile('public/'+name,'utf8')];
}
const worker=await fs.readFile('worker/index.js','utf8');
await fs.mkdir('dist/server',{recursive:true});
await fs.writeFile('dist/server/index.js','const ASSETS = '+JSON.stringify(assets)+';\n'+worker);
