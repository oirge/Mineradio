'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { crc32 } = require('node:zlib');
const { UninstallerReader } = require('app-builder-lib/out/targets/nsis/nsisUtil');
const { configureNsisUninstaller, verifyUninstaller } = require('../build/nsis-uninstaller');

// Minimal NSIS header with a valid checksum, no executable code.
function fixture(flags = 1) {
  const data = Buffer.alloc(576);
  data.write('MZ');
  data.writeUInt32LE(flags, 512);
  data.writeUInt32LE(0xdeadbeef, 516);
  data.write('NullsoftInst', 520);
  data.writeUInt32LE(data.length - 512, 536);
  data.writeUInt32LE(crc32(data.subarray(512, -4)), data.length - 4);
  return data;
}

test('拒绝误拿的安装器、截断或 CRC 不符的卸载器', () => {
  verifyUninstaller(fixture());
  const damaged = fixture();
  damaged[550] ^= 1;
  for (const data of [fixture(0), fixture().subarray(0, -1), damaged]) {
    assert.throws(() => verifyUninstaller(data), /Invalid NSIS/);
  }
});

test('NSIS 第一阶段只离线提取卸载器，不占用正式安装包路径，失败也清理中间文件', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nsis-test-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const setup = path.join(dir, 'Setup.exe');
  const signed = [];
  const target = {
    options: {},
    packager: { signIf: async file => signed.push(await fs.readFile(file)) },
    computeScriptAndSignUninstaller: () => assert.fail('不应启动中间程序'),
    computeFinalScript: async (script, isInstaller) => {
      assert.equal(isInstaller, false);
      return script;
    },
    executeMakensis: async (defines, commands, script) => {
      assert.equal(defines.BUILD_UNINSTALLER, null);
      assert.match(script, /WriteUninstaller/);
      const helper = commands.OutFile.slice(1, -1);
      assert.notEqual(helper, setup);
      await fs.writeFile(helper, fixture(0));
    },
  };
  let result = fixture(0);
  t.mock.method(UninstallerReader, 'exec', async (helper, output) => {
    assert.deepEqual(await fs.readFile(helper), fixture(0));
    await fs.writeFile(output, result);
  });
  configureNsisUninstaller(target);
  const defines = {};
  const compile = () => target.computeScriptAndSignUninstaller(defines, {}, setup, '', new Map());
  await assert.rejects(compile(), /Invalid NSIS/);
  assert.deepEqual(await fs.readdir(dir), []);
  assert.deepEqual(signed, []);
  result = fixture();
  assert.equal((await compile()).isCustomScript, false);
  assert.deepEqual(signed, [result]);
  assert.deepEqual(await fs.readdir(dir), [path.basename(defines.UNINSTALLER_OUT_FILE)]);
  assert.deepEqual(await fs.readFile(defines.UNINSTALLER_OUT_FILE), result);
  assert.equal('BUILD_UNINSTALLER' in defines, false);
});
