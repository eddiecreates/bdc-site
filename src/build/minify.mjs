// Compress the finished pages: every inline <style> and <script> is minified with esbuild.
// usage: node build/minify.mjs FILE.html ...   (esbuild comes from src/node_modules; build.sh installs it)
import { createRequire } from 'module';
import fs from 'fs';
const esbuild = createRequire(import.meta.url)('esbuild');
for (const f of process.argv.slice(2)) {
  let s = fs.readFileSync(f, 'utf8'); const before = s.length;
  s = s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_, a, css, b) => a + esbuild.transformSync(css, { loader: 'css', minify: true }).code.trim() + b);
  s = s.replace(/(<script(?![^>]*\bsrc=)[^>]*>)([\s\S]*?)(<\/script>)/g, (_, a, js, b) => a + esbuild.transformSync(js, { loader: 'js', minify: true, target: 'es2020', legalComments: 'none' }).code.trim().replace(/<\/script/gi, '<\\/script') + b);
  fs.writeFileSync(f, s);
  console.log(f.split('/').pop(), Math.round(before / 1024) + ' KB ->', Math.round(s.length / 1024) + ' KB');
}
