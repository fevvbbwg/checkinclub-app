const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// Opt in only for an emulator connected to a disposable local server.
module.exports = function withLocalQaNetwork(config) {
  const enabled = process.env.CHECKINCLUB_LOCAL_QA === '1';
  if (enabled && process.env.EXPO_PUBLIC_API_URL !== 'http://10.0.2.2:8082') {
    throw new Error('Local QA builds require EXPO_PUBLIC_API_URL=http://10.0.2.2:8082');
  }
  config = withAndroidManifest(config, (mod) => {
    const app = mod.modResults.manifest.application?.[0]?.$;
    if (!app) throw new Error('Android application manifest not found');
    if (enabled) {
      app['android:networkSecurityConfig'] = '@xml/checkinclub_local_qa_network';
    } else if (app['android:networkSecurityConfig'] === '@xml/checkinclub_local_qa_network') {
      delete app['android:networkSecurityConfig'];
    }
    return mod;
  });
  if (enabled) {
    config = withDangerousMod(config, ['android', async (mod) => {
      const dir = path.join(mod.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'xml');
      await fs.promises.mkdir(dir, { recursive: true });
      await fs.promises.writeFile(path.join(dir, 'checkinclub_local_qa_network.xml'),
        '<?xml version="1.0" encoding="utf-8"?>\n<network-security-config>\n  <domain-config cleartextTrafficPermitted="true">\n    <domain includeSubdomains="false">10.0.2.2</domain>\n  </domain-config>\n</network-security-config>\n');
      return mod;
    }]);
  }
  return config;
};
