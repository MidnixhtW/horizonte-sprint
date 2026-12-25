/* fx169g (s169 overhaul package g: the old shop). The user: "Bring back the old Shop too, it was well." Reference: out/ship_s147.html.
   Build-time edits (exact anchors, each must match once) into the late-step runtimes that changed the shop after s147:
     1  gear (fx164a «sidegrades»): every weapon / armour / charm keeps its s147 price and stats again (Red Pen $120 +15 % daño ...
        Railgun $2,000 +75 %, Aegis $1,800 ...). fx164a's text builder still runs, so each line is rebuilt, Spanish first, from the
        real s147 numbers under today's one-shield rule («menos daño» = aguante). fx163a's honest Pito / Brújula effects stay (the
        timers they once added never ran).
     2  pay (fx164f): income is no longer cut to a tenth outside fights and to a half inside them (HZpay164f, gainCash, scene and
        mandado lines, check-in, friendship and favour payouts are all the s147 amounts again).
     3  the BX supply list and San Andresito pool keep the paid scratch cards, lotteries and mystery crates fx164f deleted
        (10 BXSUP entries, 5 BMPOOL crates), exactly as s147 had them.
     4  luck-game prizes back to s147: CH_ONE 12, CH_JP 300, scratch prizes 20 / 40 / 100, dominó tiers [0, 10].
   Kept from s148 on purpose: the D-pad fixes (fx166b, fx167e), Spanish-first text and the s167 advisor rows, fx164a's one HP rule.
   CSS: the shop screens (stall picker, stalls, Tu rincón, Mandados, «Equipo y estilo») in the shared dark-slate tokens: 1px
   translucent borders, slate cards, soft shadow + inner highlight, gold only for prices and the selected tab, var(--ring) focus.
   Refuses to apply twice. Exports patch(s). Usage: node tools/fx169g.js [page.html]   (runs after fx169a..f) */
const fs = require('fs');
const MARK = '<meta name="fx169g" content="applied">';
const EDITS = [
  /* 1. gear: s147 prices and stats (fx164a's remap keeps rebuilding the honest bilingual text) */
  ['g.fx=Object.assign({},STY164a[sty]);if(PRICE164a[g.slot])g.price=PRICE164a[g.slot];', '/* fx169g: s147 gear prices and stats stay */'],
  /* 2. pay: no cut */
  ['const E164f={end:0,div:10,fdiv:2};', 'const E164f={end:0,div:1,fdiv:1};/* fx169g: s147 pay */'],
  /* 3. the s147 supply lists stay whole */
  ['function shop164f(){try{', 'function shop164f(){return;/* fx169g: the s147 lists stay */try{'],
  /* 4. luck-game prizes */
  ['CH_ONE=2,CH_JP=30', 'CH_ONE=12,CH_JP=300'],
  ['const PRIZE={chico:{n:"un premio chiquito",c:2},medio:{n:"un premio mediano",c:4},grande:{n:"el premio grande",c:10}};',
   'const PRIZE={chico:{n:"un premio chiquito",c:20},medio:{n:"un premio mediano",c:40},grande:{n:"el premio grande",c:100}};'],
  ['DM_TIERS=[0,2]', 'DM_TIERS=[0,10]'],
];
/* every shop screen: the stall picker / stalls / Tu rincón (#s132shRoot), the family Mandados and big gifts (#s153Root), the old
   shelves «Equipo y estilo» (#s132shToStalls). Token fallbacks only so the step also reads right on a copy without fx169a. */
const S = 'html body:not(#z169g):not(#y169g):not(#x169g):not(#w169g):not(#v169g) #view:is(:has(#s132shRoot),:has(#s153Root),:has(#s132shToStalls),:has(#s153Mand))';
const T = {
  s0: 'var(--s0,#0c0e14)', s1: 'var(--s1,#141822)', s2: 'var(--s2,#1c2230)', s3: 'var(--s3,#262d3d)', line: 'var(--line,rgba(255,255,255,.10))',
  line2: 'var(--line2,rgba(255,255,255,.16))', gold: 'var(--gold,#f0b429)', gold2: 'var(--gold2,#ffd36b)', ink: 'var(--ink,#e9edf5)', ink2: 'var(--ink2,#aab3c5)',
  ok: 'var(--ok,#3ecf8e)', glass: 'var(--glass,rgba(15,18,26,.82))', r: 'var(--r,12px)', r2: 'var(--r2,8px)', ui: 'var(--ui,"Chakra Petch",system-ui,sans-serif)',
  sh: 'var(--sh,0 8px 24px rgba(0,0,0,.35))', hi: 'var(--hi,inset 0 1px 0 rgba(255,255,255,.05))',
  ring: 'var(--ring,0 0 0 2px #0c0e14,0 0 0 4px #f0b429,0 0 18px rgba(240,180,41,.35))',
};
const CARD = ':is(.s132shcard,.s132shpick,.prod,.s153card)';
const CSS = `<style id="fx169g">
/* fx169g: the shop in dark slate */
${S}{background:radial-gradient(120% 90% at 50% 0%,${T.s1} 0%,${T.s0} 70%)!important;border:1px solid ${T.line}!important;border-radius:${T.r}!important;box-shadow:${T.sh}!important;color:${T.ink}}
${S} .win{background:${T.s1}!important;background-image:none!important;border:1px solid ${T.line}!important;border-radius:${T.r}!important;box-shadow:${T.hi}!important;color:${T.ink}!important}
${S} .win .win{background:${T.s2}!important}
${S} ${CARD}{background:${T.s2}!important;background-image:none!important;border:1px solid ${T.line}!important;border-radius:${T.r2}!important;box-shadow:${T.hi}!important;color:${T.ink}!important;transition:transform .15s ease-out,border-color .15s ease-out,box-shadow .15s ease-out}
${S} .prod{box-shadow:inset 0 2px 0 var(--rc,${T.line2}),${T.hi}!important}
${S} .prod .pv{background:${T.s1}!important;background-image:none!important;border-radius:${T.r2}!important}
${S} ${CARD}:hover{border-color:${T.line2}!important}
${S} .s132shcard.deal{border-color:rgba(240,180,41,.45)!important}
${S} .s132shcard.off,${S} .s132shcard[aria-disabled="true"]{opacity:.62}
${S} .btn{background:${T.s2}!important;background-image:none!important;border:1px solid ${T.line}!important;border-radius:${T.r2}!important;box-shadow:${T.hi}!important;color:${T.ink}!important;text-shadow:none!important}
${S} .btn:hover{border-color:${T.line2}!important;background:${T.s3}!important}
${S} .btn.gold,${S} .btn.primary{background:${T.gold}!important;color:${T.s0}!important;border-color:transparent!important}
/* buy buttons: slate with a gold price, so gold stays rare; the selected one gets the ring */
${S} .pf .btn.gold,${S} [data-buy].btn.gold{background:${T.s3}!important;color:${T.gold2}!important;border:1px solid rgba(240,180,41,.45)!important}
${S} .pf .btn.gold:hover,${S} [data-buy].btn.gold:hover{background:${T.s2}!important}
/* the screen header band */
${S} :is(.stack,#s132shRoot,#s153Root)>.row:first-child{background:${T.s1}!important;background-image:none!important;border-bottom:1px solid ${T.line}!important;box-shadow:none!important}
${S} .btn:disabled,${S} .btn[disabled]{opacity:.5}
${S} :is(.s132shtab,.seg button){background:${T.s2}!important;background-image:none!important;border:1px solid ${T.line}!important;border-radius:${T.r2}!important;box-shadow:none!important;color:${T.ink2}!important;text-shadow:none!important}
${S} :is(.s132shtab.on,.seg button.on,.s132shtab[aria-selected="true"]){background:${T.s3}!important;color:${T.ink}!important;border-color:${T.line2}!important;box-shadow:inset 0 -2px 0 ${T.gold}!important}
${S} .cashpill{background:${T.s2}!important;background-image:none!important;color:${T.gold2}!important;border:1px solid ${T.line2}!important;border-radius:999px!important;box-shadow:${T.hi}!important;font-family:${T.ui}!important;font-weight:700}
${S} :is(.s132shpr,.pf .price){color:${T.gold}!important}
${S} .ptag{background:${T.glass}!important;border:1px solid ${T.line}!important;color:${T.ink}!important;border-radius:999px!important}
${S} .pown{background:${T.glass}!important;border:1px solid ${T.line}!important;color:${T.ok}!important}
${S} .s132shnew{background:${T.s3}!important;color:${T.gold2}!important;border:1px solid ${T.line2}!important;border-radius:999px!important}
${S} .s132shof{border-left:3px solid ${T.gold}!important}
${S} :is(.hz-gl,.en154,.muted,.s132shwhy){color:${T.ink2}!important}
${S} :is(.hz157bar .hz157p,.hz157bar .hz157n){background:${T.s2}!important;background-image:none!important;border:1px solid ${T.line}!important;border-radius:${T.r2}!important;color:${T.ink}!important}
${S} .hz157bar :disabled{opacity:.45}
${S} hr,${S} .shophd::after{border-color:${T.line}!important}
${S} :is(button,[tabindex]):focus-visible{outline:none!important;box-shadow:${T.ring}!important;transform:translateY(-1px)}
@media (prefers-reduced-motion: reduce){${S} ${CARD},${S} :is(button,[tabindex]):focus-visible{transition:none!important;transform:none!important}}
</style>`;
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx169g: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s) {
  if (s.includes(MARK) || s.includes('<style id="fx169g">')) throw new Error('fx169g already applied');
  if (!s.includes('<script id="fx164f_rt">') || !s.includes('<script id="fx164a_rt">')) throw new Error('fx169g: run after fx164a and fx164f');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169g: no </body>');
  s = s.slice(0, i) + CSS + '\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx169g: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, CSS, EDITS, MARK, S };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx169g ok: ' + s.length + ' -> ' + o.length);
}
