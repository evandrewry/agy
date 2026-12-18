import { describe, expect, it } from 'vitest';
import { resolveAssetUrl } from '@/config/assets';

describe('resolveAssetUrl', () => {
  it('resolves relative and leading-slash asset paths for root and subpath bases', () => {
    expect(resolveAssetUrl('models/tree.glb', '/')).toBe('/models/tree.glb');
    expect(resolveAssetUrl('/models/tree.glb', '/')).toBe('/models/tree.glb');
    expect(resolveAssetUrl('./models/tree.glb', '/')).toBe('/models/tree.glb');

    expect(resolveAssetUrl('models/tree.glb', '/agy/')).toBe('/agy/models/tree.glb');
    expect(resolveAssetUrl('/models/tree.glb', '/agy/')).toBe('/agy/models/tree.glb');
    expect(resolveAssetUrl('./models/tree.glb', '/agy')).toBe('/agy/models/tree.glb');
  });

  it('supports relative dot bases', () => {
    expect(resolveAssetUrl('models/tree.glb', './')).toBe('./models/tree.glb');
    expect(resolveAssetUrl('/models/tree.glb', '.')).toBe('./models/tree.glb');
  });

  it('leaves external and inline URLs untouched', () => {
    expect(resolveAssetUrl('https://cdn.example.com/model.glb', '/agy/')).toBe(
      'https://cdn.example.com/model.glb',
    );
    expect(resolveAssetUrl('http://localhost:8080/audio.ogg', '/agy/')).toBe(
      'http://localhost:8080/audio.ogg',
    );
    expect(resolveAssetUrl('data:image/png;base64,AAAA', '/agy/')).toBe(
      'data:image/png;base64,AAAA',
    );
    expect(resolveAssetUrl('blob:https://example.com/123', '/agy/')).toBe(
      'blob:https://example.com/123',
    );
    expect(resolveAssetUrl('//cdn.example.com/asset.png', '/agy/')).toBe(
      '//cdn.example.com/asset.png',
    );
  });
});
