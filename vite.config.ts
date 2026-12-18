import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

interface PackageManifest {
  version: string;
}

function readPackageVersion(): string {
  const pkgPath = new URL('./package.json', import.meta.url);
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8')) as PackageManifest;
  return pkg.version;
}

function resolveBasePath(raw: string | undefined, command: 'serve' | 'build'): string {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return command === 'build' ? './' : '/';
  }
  if (trimmed === '.' || trimmed === './') {
    return './';
  }
  const collapsed = trimmed.replace(/\/+/g, '/');
  const withLeading = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ command, mode }) => {
  const appVersion = readPackageVersion();
  const enableSourceMap = mode === 'development' || process.env.VITE_SOURCEMAP === 'true';

  return {
    base: resolveBasePath(process.env.VITE_BASE_PATH, command),
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },
    oxc: {
      jsx: {
        runtime: 'automatic',
        importSource: 'preact',
      },
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
    },
    build: {
      target: 'es2022',
      emptyOutDir: true,
      sourcemap: enableSourceMap,
      reportCompressedSize: true,
      chunkSizeWarningLimit: 4800,
      rolldownOptions: {
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
          manualChunks(id: string): string | undefined {
            if (id.includes('node_modules/three')) {
              return 'three';
            }
            if (id.includes('node_modules/@dimforge/rapier3d-compat')) {
              return 'rapier';
            }
            return undefined;
          },
        },
      },
    },
  };
});
