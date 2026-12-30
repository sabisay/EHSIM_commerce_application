import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

const srcDir = fileURLToPath(new URL('./src', import.meta.url)).replace(/\\/g, '/');

// Imports are written relative to src (see baseUrl in jsconfig.json), e.g. 'ui-component/Logo'
const srcAliases = readdirSync(srcDir).map((entry) => {
    const name = entry.replace(/\.js$/, '');
    return { find: new RegExp(`^${name}(?=/|$)`), replacement: `${srcDir}/${name}` };
});

// Requests forwarded to the ASP.NET Core backend during development
const proxyPaths = ['/weatherforecast', '/musteri', '/GetMusteriaa', '/GetMusteriListGrid', '/api/Musteri/Delete'];
const proxy = Object.fromEntries(proxyPaths.map((path) => [path, { target: 'https://localhost:5273', secure: false }]));

// Components live in .js files, where Vite does not accept JSX by default
const jsxInJs = {
    name: 'jsx-in-js',
    enforce: 'pre',
    transform: {
        filter: { id: /\/src\/.*\.js$/ },
        handler: (code, id) => transformWithOxc(code, id, { lang: 'jsx', jsx: { runtime: 'automatic' } })
    }
};

export default defineConfig({
    plugins: [jsxInJs, react({ include: /\.jsx?$/ })],
    resolve: { alias: srcAliases },
    optimizeDeps: { rolldownOptions: { moduleTypes: { '.js': 'jsx' } } },
    server: { port: 3000, open: true, proxy },
    build: { outDir: 'build' }
});
