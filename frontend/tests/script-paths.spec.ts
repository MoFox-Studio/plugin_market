// @vitest-environment node
import { expect, test } from 'vitest';
import { build } from 'vite';

test('入口、异步分块与 Worker 使用独立脚本目录，并保留预览路径前缀', async () => {
  const base = '/plugin_market/pr-preview/pr-2/';
  const result = await build({
    base,
    logLevel: 'error',
    build: { write: false, minify: false, reportCompressedSize: false },
  });
  const files = (Array.isArray(result) ? result : [result]).flatMap((bundle) =>
    'output' in bundle ? bundle.output : [],
  );
  const scripts = files.filter((file) => file.fileName.endsWith('.js'));
  const entry = scripts.find((file) => file.type === 'chunk' && file.isEntry);
  const html = files.find((file) => file.fileName === 'index.html');

  expect(entry?.fileName).toMatch(/^market-js\/app-[\w-]+\.js$/);
  expect(html?.type === 'asset' && html.source).toContain(`src="${base}${entry?.fileName}"`);
  expect(scripts.some((file) => file.type === 'chunk' && file.isDynamicEntry)).toBe(true);
  expect(scripts.some((file) => file.fileName.includes('.worker-'))).toBe(true);
  for (const file of scripts) expect(file.fileName).toMatch(/^market-js\//);
  expect(files.some((file) => /^assets\/.+\.css$/.test(file.fileName))).toBe(true);
}, 30000);
