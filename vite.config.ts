import { defineConfig } from 'vite';
import { resolve } from 'path';
import { build } from 'esbuild';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { visualizer } from 'rollup-plugin-visualizer';

function inlineWorkerPlugin() {
	return {
		name: 'inline-worker',
		resolveId(source) {
			if (source === 'virtual:worker') return source;
		},
		async load(id) {
			if (id === 'virtual:worker') {
				const result = await build({
					entryPoints: [resolve(__dirname, 'src/engine/worker.ts')],
					bundle: true,
					format: 'iife',
					minify: true,
					write: false,
				});
				return (
					'export default ' +
					JSON.stringify(result.outputFiles[0].text)
				);
			}
		},
	};
}

export default defineConfig({
	plugins: [
		inlineWorkerPlugin(),
		viteSingleFile(),

		visualizer({ open: false }),
	],
	define: {
		'process.env': '{}',
		'process.platform': '"browser"',
	},
	build: {
		outDir: 'dist',
		target: 'es2020',
		minify: `esbuild`,
		sourcemap: false,
		lib: {
			entry: resolve(__dirname, 'src/run.ts'),
			formats: ['iife'],
			fileName: () => 'run.js',
			name: 'EconomicIndices',
		},
		rollupOptions: {
			external: [
				'fs',
				'fs/promises',
				'path',
				'os',
				'util',
				'process',
			],
			output: {
				inlineDynamicImports: true,
				compact: true,
				manualChunks: undefined,
			},
		},
	},
	esbuild: {
		minifyIdentifiers: true,
		minifySyntax: true,
		minifyWhitespace: true,
		target: 'es2020',
	},
	optimizeDeps: {
		esbuildOptions: {
			minifyIdentifiers: true,
			minifySyntax: true,
			minifyWhitespace: true,
			target: 'es2020',
		},
	},
});
