const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
const out=process.argv[2]||'.';
const bundle=esbuild.buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false,format:'iife',target:'chrome100',legalComments:'inline'}).outputFiles[0].text;
let html=fs.readFileSync('arena.html','utf8').replace('ICON_DATA',fs.readFileSync('pulso.ico','base64'));
for(const [token,file] of Object.entries({ITALIC:'barlow-condensed-latin-900-italic',UPRIGHT:'barlow-condensed-latin-900-normal',GROTESK:'space-grotesk-latin-700-normal'})){
  const font=file.split('-latin-')[0];
  html=html.replace(token,fs.readFileSync(`node_modules\\@fontsource\\${font}\\files\\${file}.woff2`,'base64'));
}
const licenses=['three','@fontsource\\barlow-condensed','@fontsource\\space-grotesk'].map(m=>fs.readFileSync(`node_modules\\${m}\\LICENSE`,'utf8')).join('\n');
html=html.replace('GAME_BUNDLE',()=>bundle.replace(/<\/script/gi,'<\\/script'))+'\n<!--\n'+licenses+'\n-->';
fs.writeFileSync(path.join(out,'Pulso 2.html'),html);
