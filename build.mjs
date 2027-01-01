import { readFileSync } from 'node:fs';
import { build, context } from 'esbuild';

const filename = 'booru-layout-upgrade.user.js';
const options = {
    entryPoints: ['script.js'],
    outfile: 'dist/' + filename,
    bundle: true,
    format: 'iife',
    loader: { '.css': 'text' },
    banner: { js: readFileSync('userscript.meta', 'utf8').trimEnd() },
    logLevel: 'info',
};

if (process.argv.includes('--serve')) {
    const builder = await context(options);
    const { port } = await builder.serve({ servedir: 'dist', host: '127.0.0.1', port: 6868 });
    console.log(`Install: http://127.0.0.1:${port}/${filename}`);
} else {
    await build(options);
}
