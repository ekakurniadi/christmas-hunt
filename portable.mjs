import fs from 'node:fs'
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const encoded=f=>fs.readFileSync('dist/assets/'+f).toString('base64')
const data={}
for(let f of fs.readdirSync('dist/assets')){
 if(f.endsWith('.webp'))data[f.slice(0,-5)]='data:image/webp;base64,'+encoded(f)
 if(f.endsWith('.js'))data[f.slice(0,-3)]=read('assets/'+f).split('"')[3]
}
let css=read('style.css').replaceAll(/\.\/assets\/(\w+\.woff2)/g,(_,file)=>'data:font/woff2;base64,'+encoded(file))
let html=read('index.html').replace(/<link rel="stylesheet".*\n<link rel="preload".*\n<script .*?<\/script>/,'<style>'+css+'</style>')
html=html.replace('</head>',()=>'<!--'+read('licenses.txt').replaceAll('--','—')+'-->\n</head>')
let script='window.noelPack='+JSON.stringify(data)+';'+read('game.js').replaceAll('</script','<\\/script')
fs.writeFileSync('Christmas-Hunt.html',html.replace('</body>',()=>'<script>'+script+'</script></body>'))
