import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { build, context } from 'esbuild';

function git(...args) {
    return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function userscriptHeader() {
    const header = readFileSync('userscript.meta', 'utf8').trimEnd();
    const version = header.match(/^\/\/ @version[ \t]+(\d+\.\d+)\.(\d+)$/m);
    if (!version) throw new Error('Expected @version major.minor.patch in userscript.meta');
    if (!existsSync('.git')) return header;

    // The metadata selects the release series. Only published tags advance its patch number.
    const [, series, minimum] = version;
    const latest = git('tag', '--merged', 'HEAD', '--sort=-version:refname', '--list', `v${series}.*`)
        .split('\n').find(tag => /^v\d+\.\d+\.\d+$/.test(tag));
    if (!latest) return header;

    // Every main push can create a release. Ignore only the generated bundle itself.
    const rebuild = git('tag', '--points-at', 'HEAD', '--list', latest) &&
        !git('diff', '--name-only', 'HEAD', '--', '.', ':(exclude)dist/**');
    const patch = Math.max(Number(minimum), Number(latest.split('.')[2]) + (rebuild ? 0 : 1));
    return header.replace(version[0], `// @version      ${series}.${patch}`);
}

const filename = 'booru-layout-upgrade.user.js';
const options = {
    entryPoints: ['script.js'],
    outfile: 'dist/' + filename,
    bundle: true,
    format: 'iife',
    loader: { '.css': 'text' },
    banner: { js: userscriptHeader() },
    logLevel: 'info',
};

if (process.argv.includes('--serve')) {
    const builder = await context(options);
    const { port } = await builder.serve({ servedir: 'dist', host: '127.0.0.1', port: 6868 });
    console.log(`Install: http://127.0.0.1:${port}/${filename}`);
} else {
    await build(options);
}
