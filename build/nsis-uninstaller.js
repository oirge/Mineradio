'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { crc32 } = require('node:zlib');
const { nsisTemplatesDir, UninstallerReader } = require('app-builder-lib/out/targets/nsis/nsisUtil');

// The NSIS CRC excludes the first 512 bytes and the checksum itself. Check the
// uninstall flag too, so the intermediate installer can never pass as its output.
function verifyUninstaller(data) {
  const header = data.indexOf(Buffer.from('efbeadde4e756c6c736f6674496e7374', 'hex'), 512) - 4;
  if (data.toString('ascii', 0, 2) !== 'MZ' || header < 512 || header + 28 > data.length - 4
      || !(data.readUInt32LE(header) & 1)
      || data.readUInt32LE(header + 24) !== data.length - header
      || crc32(data.subarray(512, -4)) !== data.readUInt32LE(data.length - 4)) {
    throw new Error('Invalid NSIS uninstaller or CRC');
  }
}

// electron-builder 26.18 normally runs its first-pass Setup.exe on Windows.
// Use its built-in offline reader instead. Limit the change to this NSIS target
// and keep the helper away from the final asset path, including on failure.
function configureNsisUninstaller(target) {
  if (target.options.script || typeof target.computeScriptAndSignUninstaller !== 'function'
      || typeof target.executeMakensis !== 'function' || typeof target.computeFinalScript !== 'function') {
    throw new Error('Unsupported electron-builder NSIS target. Review offline uninstaller extraction.');
  }
  target.computeScriptAndSignUninstaller = async function (defines, commands, installerPath, sharedHeader, archs) {
    const script = await fs.readFile(path.join(nsisTemplatesDir, 'installer.nsi'), 'utf8');
    const dir = await fs.mkdtemp(path.join(path.dirname(installerPath), '.nsis-'));
    const helper = path.join(dir, 'helper.exe');
    const output = path.join(dir, 'uninstall.exe');
    try {
      await this.executeMakensis(
        { ...defines, BUILD_UNINSTALLER: null, UNINSTALLER_OUT_FILE: output },
        { ...commands, OutFile: '"' + helper + '"' },
        sharedHeader + await this.computeFinalScript(script, false, archs),
      );
      await UninstallerReader.exec(helper, output);
      verifyUninstaller(await fs.readFile(output));
      await this.packager.signIf(output);
      // The second pass embeds this file and electron-builder removes it afterwards.
      defines.UNINSTALLER_OUT_FILE = installerPath + '.uninstaller.exe';
      await fs.rename(output, defines.UNINSTALLER_OUT_FILE);
      console.log('  • extracted and verified NSIS uninstaller without running the build helper');
      return { script, isCustomScript: false };
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  };
}

module.exports = { configureNsisUninstaller, verifyUninstaller };
