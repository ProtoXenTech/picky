import { test, describe } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const extensionDir = path.join(rootDir, 'extension');

describe('Picky Extension Structure & Manifest Validation', () => {
  const manifestPath = path.join(extensionDir, 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'manifest.json must exist in extension/');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  test('Manifest V3 structure and metadata', () => {
    assert.strictEqual(manifest.manifest_version, 3, 'Must be Manifest V3');
    assert.ok(manifest.name.includes('Picky'), 'Visible name must contain Picky');
    assert.strictEqual(manifest.short_name, 'Picky');
    assert.strictEqual(manifest.version, '1.0.0');
    assert.ok(manifest.description.length > 20, 'Description should be descriptive');
    assert.strictEqual(manifest.author, 'ProtoXen', 'Author must be ProtoXen');
    assert.strictEqual(manifest.homepage_url, 'https://protoxen.com/', 'Homepage URL must point to ProtoXen');
  });

  test('Least-privilege permissions configured', () => {
    const requiredPermissions = ['activeTab', 'scripting', 'storage'];
    for (const perm of requiredPermissions) {
      assert.ok(manifest.permissions.includes(perm), `Missing permission: ${perm}`);
    }
    assert.strictEqual(manifest.permissions.length, 3, 'Should only declare minimum required permissions');
    assert.strictEqual(manifest.host_permissions, undefined, 'Must not declare broad host permissions');
  });

  test('Action popup and service worker configured', () => {
    assert.strictEqual(manifest.action.default_popup, 'popup.html');
    assert.strictEqual(manifest.background.service_worker, 'background.js');
  });

  test('Required icon assets exist and are referenced properly', () => {
    const iconSizes = ['16', '32', '48', '128'];
    for (const size of iconSizes) {
      assert.strictEqual(manifest.icons[size], `assets/icon${size}.png`);
      assert.strictEqual(manifest.action.default_icon[size], `assets/icon${size}.png`);
      assert.ok(
        fs.existsSync(path.join(extensionDir, `assets/icon${size}.png`)),
        `Icon assets/icon${size}.png must exist`
      );
    }
  });

  test('Global keyboard shortcuts registered', () => {
    assert.ok(manifest.commands['pick-color'], 'Must register pick-color shortcut');
    assert.ok(manifest.commands['inspect-typography'], 'Must register inspect-typography shortcut');
  });

  test('Extension runtime files exist', () => {
    const files = [
      'manifest.json',
      'background.js',
      'popup.html',
      'popup.js',
      'popup.css',
      'content.js',
      'content.css',
      'assets/icon16.png',
      'assets/icon32.png',
      'assets/icon48.png',
      'assets/icon128.png',
    ];

    for (const file of files) {
      assert.ok(fs.existsSync(path.join(extensionDir, file)), `File must exist: ${file}`);
    }
  });

  test('Scripts contain zero dynamic code evaluation (eval / new Function)', () => {
    const scriptFiles = ['background.js', 'popup.js', 'content.js'];
    for (const file of scriptFiles) {
      const content = fs.readFileSync(path.join(extensionDir, file), 'utf8');
      assert.strictEqual(content.includes('eval('), false, `${file} must not contain eval()`);
      assert.strictEqual(content.includes('new Function('), false, `${file} must not contain new Function()`);
    }
  });
});
