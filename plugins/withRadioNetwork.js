// Android network settings for Radio (owner request v5, part 1.5). An Expo config plugin: applied when the Android
// project is made (npx expo prebuild / an EAS build); it changes nothing in Expo Go or on the web.
//
// Why: the SGPC live kirtan streams (https://live.sgpc.net:8442-8444/;) use a certificate that chains to
// "emSign Root CA - G1" (eMudhra, India). That root is in Mozilla's list (Node trusts it), but not every Android
// version has it in its own store, so on those phones the stream fails before any sound arrives. The fix is to trust
// that one root, for live.sgpc.net only, next to the phone's own roots. Nothing else changes:
//  - plain http (cleartext) stays OFF for every host: every station in the list is https;
//  - the root is a public certificate (no key, no secret), copied from Mozilla's list as Node ships it, and checked
//    by its SHA-256 fingerprint in backend/cannotplay.test.js.
// See docs/RADIO.md (Android) and docs/PHONE-TEST.md (Radio).
const fs = require('fs');
const path = require('path');
// @expo/config-plugins is loaded only when Expo applies the plugin, so the backend tests (which read xml()) run without it.
const plugins = () => require('@expo/config-plugins');

const CERT_SRC = path.join(__dirname, '..', 'assets', 'certs', 'emsign-root-ca-g1.pem');
const CERT_NAME = 'emsign_root_ca_g1';
const DOMAINS = ['live.sgpc.net'];

function xml() {
  const domains = DOMAINS.map((d) => `    <domain includeSubdomains="false">${d}</domain>`).join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Written by plugins/withRadioNetwork.js. Do not edit by hand. -->
<network-security-config>
  <base-config cleartextTrafficPermitted="false">
    <trust-anchors>
      <certificates src="system" />
    </trust-anchors>
  </base-config>
  <domain-config cleartextTrafficPermitted="false">
${domains}
    <trust-anchors>
      <certificates src="system" />
      <certificates src="@raw/${CERT_NAME}" />
    </trust-anchors>
  </domain-config>
</network-security-config>
`;
}

const withFiles = (config) => plugins().withDangerousMod(config, ['android', (cfg) => {
  const res = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res');
  fs.mkdirSync(path.join(res, 'xml'), { recursive: true });
  fs.mkdirSync(path.join(res, 'raw'), { recursive: true });
  fs.writeFileSync(path.join(res, 'xml', 'network_security_config.xml'), xml());
  fs.copyFileSync(CERT_SRC, path.join(res, 'raw', `${CERT_NAME}.pem`));
  return cfg;
}]);

const withManifest = (config) => plugins().withAndroidManifest(config, (cfg) => {
  const app = cfg.modResults.manifest.application && cfg.modResults.manifest.application[0];
  if (app) {
    app.$['android:networkSecurityConfig'] = '@xml/network_security_config';
    app.$['android:usesCleartextTraffic'] = 'false';
  }
  return cfg;
});

module.exports = (config) => withManifest(withFiles(config));
module.exports.xml = xml;
module.exports.DOMAINS = DOMAINS;
module.exports.CERT_SRC = CERT_SRC;
