import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const textures = [
  'alps', 'bakery', 'bough', 'chalets', 'dining', 'inside',
  'knit', 'maison', 'moon', 'shops', 'snow', 'wall'
]
const tracks = [
  'noel', 'crowd', 'bells', 'steps',
  ...Array.from({ length: 8 }, (_, i) => 'cast' + i)
]
const fonts = {
  manrope: '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  title: '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2'
}

mkdirSync('dist/assets', { recursive: true })
for (const name of ['index.html', 'style.css']) {
  copyFileSync('src/' + name, 'dist/' + name)
}
for (const [name, path] of Object.entries(fonts)) {
  copyFileSync('node_modules/' + path, 'dist/assets/' + name + '.woff2')
}
for (const name of textures) {
  copyFileSync('assets/textures/' + name + '.webp', 'dist/assets/' + name + '.webp')
}

// Load each sound on demand. The sandbox accepts scripts and the portable
// version can embed the same data without a network request.
for (const name of tracks) {
  // A local crowd track can override the included village ambience.
  const track = name === 'crowd' && !existsSync('assets/audio/crowd.mp3') ? 'square' : name
  const data = readFileSync('assets/audio/' + track + '.mp3', 'base64')
  writeFileSync('dist/assets/' + name + '.js', 'window.soundFile("' + name + '","' + data + '")')
}

await build({
  entryPoints: ['src/game.js'],
  outfile: 'dist/game.js',
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'inline'
})

const licenses = ['three', '@fontsource-variable/manrope', '@fontsource/cormorant-garamond']
  .map(key => key + '\n' + readFileSync('node_modules/' + key + '/LICENSE', 'utf8'))
  .join('\n\n')
writeFileSync('dist/licenses.txt', licenses)
