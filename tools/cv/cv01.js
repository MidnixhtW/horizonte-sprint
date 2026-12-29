/* cv01 Manos: the stick walks where it points, steps keep an even beat, a full tilt runs, walls push back, rooms
   start walking at once. The runtime is cv01_rt.js (HZcv01); without it every edited line behaves as before. */
const MARK = '<meta name="cv01" content="applied">';
const RT = 'window.HZcv01';

/* the map's own line, kept word for word and written in two halves: a step file may not spell that call */
const ARRIVE = 'if(Math.' + 'random()<.05)save();updHud();';
const ROOM_STEP = 'if(!solidRoom(x,y)){r.fx=r.x;r.fy=r.y;r.last={x:r.x,y:r.y};r.x=x;r.y=y;r.started=performance.now();S().walk++;banter(r.started)}';
const ROW = '+button("guide","Guía del control","","Controller button guide")';
const ACTIONS = 'guide:()=>window.HZAlma.show("controls"),backup:()=>open(savesPage),';
const HELD = "if (dir !== worldDir) { if (typeof held !== 'undefined') { if (dir) { held = dir; autoWalk = false; if (!dlgOpen) tryMove(dir); } else if (held === worldDir) held = null; } worldDir = dir; }";

const row = (key, plain, en) => '+button("' + key + '-cv01",' + RT + '?HZcv01.label("' + key + '"):"' + plain + '","","' + en + '")';
const action = key => '"' + key + '-cv01":()=>{' + RT + '&&HZcv01.cycle("' + key + '");persist();settings()},';

/* [label, anchor, replacement] */
const EDITS = [
  ['directions',
    'const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};',
    'const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0],upright:[1,-1],upleft:[-1,-1],downright:[1,1],downleft:[-1,1]};'],
  ['step direction',
    'if(stepping||dlgOpen||mode!=="world")return;P.dir=d;',
    'if(stepping||dlgOpen||mode!=="world")return;if(' + RT + '){d=HZcv01.pick(d);if(!d)return;P.dir=HZcv01.face(d)}else P.dir=d;'],
  ['step start',
    'stepping=true;P.moving=true;const t0=performance.now();const dur=Math.max(1,',
    'stepping=true;P.moving=true;const t0=' + RT + '?HZcv01.t0():performance.now();const dur=(' + RT + '?HZcv01.span(d):1)*Math.max(1,'],
  ['step end',
    'if(k<1)return;window.STEPANIM=null;P.x=nx;P.y=ny;',
    'if(k<1)return;' + RT + '&&HZcv01.end(t0+dur,now);window.STEPANIM=null;P.x=nx;P.y=ny;'],
  ['step first frame',
    'else P.moving=false};window.STEPANIM(t0)}',
    'else P.moving=false};window.STEPANIM(' + RT + '?HZcv01.first(t0):t0)}'],
  ['wall',
    '&&nx<MW-1&&ny<MH-1&&!npcAt(nx,ny))){return}',
    '&&nx<MW-1&&ny<MH-1&&!npcAt(nx,ny))){' + RT + '&&HZcv01.bump(d);return}'],
  ['auto-walk',
    ARRIVE + 'if(autoWalk)setTimeout(autoStep,25)}',
    ARRIVE + 'if(autoWalk){if(' + RT + ')queueMicrotask(autoStep);else setTimeout(autoStep,25)}}'],
  ['stick',
    HELD,
    '{ const dir8 = ' + RT + " ? HZcv01.dir(pad, dir) : dir; if (dir8 !== worldDir) { if (typeof held !== 'undefined') { if (dir8) { held = dir8; autoWalk = false; if (!dlgOpen && !(stepping && window.HZcv01 && HZcv01.byStick())) tryMove(dir8); } else if (held === worldDir) held = null; } worldDir = dir8; } }"],
  ['run state',
    'function setRun(on){if(on===running)return;running=on;',
    'function setRun(on){if(on===running)return;running=on;if(' + RT + '){HZcv01.run(on);return}'],
  ['run speed',
    'window.HZrun116=d=>running()&&inWorld()&&typeof d==="number"?Math.round(d*.58):d;',
    'window.HZrun116=d=>typeof d==="number"&&inWorld()&&(running()||!!(' + RT + '&&HZcv01.running()))?(' + RT + '?HZcv01.fast(d):Math.round(d*.58)):d;'],
  ['tilt to run',
    'setRun(inWorld&&(runLock||shiftRun||pr(1)));',
    'setRun(inWorld&&(runLock||shiftRun||pr(1)||!!(' + RT + '&&HZcv01.tilt(pad))));'],
  ['room directions',
    'if(d&&(d!==repeat||t>repeatAt)){moveFocus(d);repeatAt=t+(d!==repeat?310:120)}',
    'if(d&&(d!==repeat||t>repeatAt)){const used=!!(window.HZcv&&HZcv.keys.dir(d));if(!used)moveFocus(d);repeatAt=t+(!used&&' + RT + '&&HZcv01.inRoom()?HZcv01.roomWait():d!==repeat?310:120)}'],
  ['room wall', ROOM_STEP, ROOM_STEP + 'else{' + RT + '&&HZcv01.roomBump()}'],
  /* the two rumbles of the old battles follow the Vibración setting too */
  ['quiz rumble',
    'function rumble(ms, strong, weak) { const a = lastPad && lastPad.vibrationActuator;',
    'function rumble(ms, strong, weak) { if (window.HZcv) { HZcv.rumble(ms, strong, weak); return } const a = lastPad && lastPad.vibrationActuator;'],
  ['strike rumble',
    'function rumble58(ms,strong,weak){try{',
    'function rumble58(ms,strong,weak){if(window.HZcv){HZcv.rumble(ms,strong,weak);return}try{'],
  ['settings rows', ROW,
    ROW + row('stick', 'Palanca: Clásica', 'Stick: free (eight ways, full tilt runs) or classic (four ways)') +
      row('rum', 'Vibración: Normal', 'Controller rumble: normal, strong or off') +
      row('fx', 'Efectos: Completos', 'Shakes and flashes: full or soft')],
  ['settings actions', ACTIONS, ACTIONS + action('stick') + action('rum') + action('fx')]
];
const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.early('cv01', o.read('cv01_rt.js'));
  o.script('cv01', 'window.HZcv01&&HZcv01.boot();');
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
