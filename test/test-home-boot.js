var assert = require('assert');
var fs = require('fs');
var path = require('path');
var os = require('os');
var child = require('child_process');
var root = path.join(os.tmpdir(), 'glasshouse-boot-' + process.pid);
fs.mkdirSync(root);
process.on('exit', function () { fs.readdirSync(root).forEach(function (name) { fs.unlinkSync(path.join(root, name)); }); fs.rmdirSync(root); });
fs.writeFileSync(path.join(root, 'home.json'), '{"enabled":true,"lgAutoLaunch":"on"}');
fs.writeFileSync(path.join(root, 'bootd.log'), "DEBUG(32.42) : BootSequencer) 'com.webos.app.livetv' is foreground\n");
var source = fs.readFileSync(path.join(__dirname, '../server/50-tvweb.sh'), 'utf8');
source = source.slice(source.indexOf('home_open_at_boot() {'), source.indexOf('\nhome_on=0'));
source = source.replace(/luna-send/g, 'luna_mock').replace(/\/var\/lib\/tvweb\/home.json/g, root + '/home.json').replace(/\/var\/log\/bootd.log/g, root + '/bootd.log').replace(/\/tmp\/glasshouse-home-opened-at-boot/g, root + '/opened');
var script = 'webos_major=5\nluna_mock() {\n  case "$*" in\n' +
  '    *getPowerOnReason*) echo "{\\\"returnValue\\\":true,\\\"reason\\\":\\\"$BOOT_TEST_REASON\\\"}" ;;\n' +
  '    *getConfigs*) echo "{\\\"returnValue\\\":true,\\\"missingConfigs\\\":[\\\"fullHomeBootingPowerOnReasons\\\"]}" ;;\n' +
  '    *getForegroundAppInfo*) echo "{\\\"returnValue\\\":true,\\\"appId\\\":\\\"com.webos.app.livetv\\\"}" ;;\n' +
  '    *launch*) echo "{\\\"returnValue\\\":true}" ;;\n' +
  '  esac\n}\n' + source + '\nhome_open_at_boot\n';
fs.writeFileSync(path.join(root, 'run.sh'), script);
var reasons = ['remoteKey', 'lastWarm', 'wakeOnLan', 'ontimer'];
(function next() {
  if (!reasons.length) return console.log('Home boot reasons passed.');
  var reason = reasons.shift();
  try { fs.unlinkSync(path.join(root, 'opened')); } catch (e) {}
  var env = {}; Object.keys(process.env).forEach(function (key) { env[key] = process.env[key]; }); env.BOOT_TEST_REASON = reason;
  child.execFile('/bin/sh', [path.join(root, 'run.sh')], { env: env }, function (err) {
    if (err) throw err;
    assert.strictEqual(fs.existsSync(path.join(root, 'opened')), reason === 'remoteKey' || reason === 'lastWarm', 'CX cold boot reason ' + reason);
    next();
  });
})();
