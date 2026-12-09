import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {
  generateBloggerVanillaJs,
  generateBloggerXmlTheme,
} from './bloggerThemeGenerator';
import { validateBloggerXmlTheme } from './xmlValidator';
import { buildZipArchive, crc32 } from './zipBuilder';

test('generated Blogger XML theme passes all strict Blogger & XML validation checks', () => {
  const xml = generateBloggerXmlTheme();
  const report = validateBloggerXmlTheme(xml);
  assert.deepEqual(report.errors, []);
  assert.equal(report.validXml, true);
  assert.equal(report.bloggerCompatible, true);
  assert.equal(report.httpsOnly, true);
  assert.equal(report.noPrivateKeys, true);
});

test('generated Blogger Vanilla JS has valid ECMAScript syntax', () => {
  const js = generateBloggerVanillaJs();
  assert.doesNotThrow(() => {
    new vm.Script(js);
  });
});

test('zipBuilder creates a valid PKZIP archive with expected headers and CRC32', () => {
  const bytes = buildZipArchive([
    { filename: 'fedwatch-intelligence-theme.xml', content: '<xml>test</xml>' },
    { filename: 'README.md', content: '# FedWatch Intelligence' },
  ]);
  // PK local file header signature 0x50 0x4B 0x03 0x04
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});
