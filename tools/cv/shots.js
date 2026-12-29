/* Pictures of a built page at 1280x800 for a look-over.
   node tools/cv/shots.js [page.html] [folder] [port]     default out/cv.html, out/shots, port 9611 */
const fs = require('fs'), path = require('path');
const { start, sleep, ROOT } = require('./t.js');
const page = path.resolve(process.argv[2] || path.join(ROOT, 'out', 'cv.html'));
const dir = path.resolve(process.argv[3] || path.join(ROOT, 'out', 'shots'));
fs.mkdirSync(dir, { recursive: true });
process.env.SHOTS = dir;
(async () => {
  const T = await start('shots', +process.argv[4] || 9611, { page });
  try {
    await T.fresh(page);
    await sleep(800); await T.shot('1_map');
    for (const [n, name] of [['2_fight', 'fight'], ['3_menu', 'pause menu'], ['4_settings', 'settings'], ['5_room', 'room'], ['6_talk', 'dialogue']]) {
      await T.fresh(page); await T.open(name); await sleep(700); await T.shot(n);
    }
    console.log('shots in ' + dir);
  } catch (e) { console.log('shots failed: ' + (e && e.stack || e)) }
  await T.C.close();
  process.exit(0);
})();
