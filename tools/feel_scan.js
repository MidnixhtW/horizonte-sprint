// count game-feel techniques in the build (for the console-quality review)
const s = require('fs').readFileSync(process.argv[2] || 'cur/emp.html', 'utf8');
const code = s.replace(/<script type="text\/x-hz-audio"[\s\S]*?<\/script>/g, '').replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '');
const pats = {
  shake: /shake/gi, trauma: /trauma/gi, hitstop: /hit-?stop|hitStop|freeze ?frame/gi, rumble: /rumble|playEffect/g,
  spring: /spring|damp(ing|ed)?\b/gi, lerp: /\blerp\b/gi, easing: /cubic-bezier|ease-out|easeOut/g,
  rAF: /requestAnimationFrame/g, fixedStep: /accumulator|FIXED_DT|fixed ?step/gi, dt: /\bdt\b/g,
  particles: /particle/gi, flash: /flash/gi, imageSmoothing: /imageSmoothingEnabled\s*=\s*false/g,
  pixelated: /image-rendering:\s*pixelated/g, bufferInput: /buffer(ed)? ?input|inputBuffer|coyote/gi,
  reducedMotion: /prefers-reduced-motion/g, vignette: /vignette/gi, grain: /grain/gi, dayNight: /night|dusk|sunset/gi,
  parallax: /parallax/gi, audioDuck: /duck/gi, pitchRand: /playbackRate|detune/g
};
const out = {}; for (const k in pats) out[k] = (code.match(pats[k]) || []).length;
console.log(JSON.stringify(out));
console.log('code chars (no audio/base64):', code.length);
