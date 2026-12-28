/* arteRelease: the version number of the shipped build; bump RELEASE each ship (keep tools/fx150safe.js the same) */
const RELEASE = '1.56', MARK = '<meta name="arteRelease" content="applied">';
function patch(s) {
  if (s.includes(MARK)) throw new Error('arteRelease already applied');
  const m = s.match(/HZsave150=\{key:K,release:"1\.\d\d"/g) || [];
  if (m.length !== 1 || s.split('</head>').length < 2) throw new Error('arteRelease: version found ' + m.length + 'x');
  s = s.replace(m[0], () => 'HZsave150={key:K,release:"' + RELEASE + '"');
  const i = s.indexOf('</head>'); return s.slice(0, i) + MARK + '\n' + s.slice(i);
}
module.exports = { patch, MARK, RELEASE };