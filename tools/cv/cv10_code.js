/* The codes of the Deck check: what the check measured, packed into a line the player reads back, and unpacked again.

   node tools/cv/cv10_code.js "HS64 P30 F1 M1 V101 S11 Z1 G1 K2B"                     the short code: verdicts
   node tools/cv/cv10_code.js "HS64 · F1-1280-800-100-1-2 · P40-12-58-7-0 · ..."      the full code: every number

   The same file is embedded in the page (window.HZcv10code) and used here, so the two cannot drift apart.

   The short code is what the last screen shows first. HS64, seven groups and a check group:
     P  frame limit seen, frames a second
     F  text size chosen 0-2
     M  pad: 1 when every button was seen, the stick reached all four ways and came to rest; else 0
     V  rumble, three digits: strong felt, weak felt, both felt (0 no, 1 yes, 2 not asked)
     S  sound, two digits: voice heard, tones heard (0 no, 1 yes, 2 not played)
     Z  sleep: 0 failed / 1 passed / 2 skipped
     G  save: 1 when it was written and, with the app around the page, forced to disk and mirrored; else 0
     K  check: two hex digits over everything before it

   The full code is one press away on the same screen. HS64, eight groups and a check group. A group is a letter and
   whole numbers joined by "-":
     F  screen   text size 0-2, width, height, pixel ratio x100, full screen 0/1, graphics 0 none / 1 / 2
     P  pace     frame limit seen (frames a second), late frames per thousand, worst frame ms, work per frame ms x10,
                 governor tier
     J  play     the same from the last minutes of play, then the seconds measured (all 0: nothing measured yet)
     M  pad      every button seen 0/1, the buttons seen as 4 hex digits (bit 0 is A ... bit 15 is right),
                 drift at rest x100, reach left, right, up, down x100, ms from pad update to the next frame,
                 dead zone set x100 (0: left alone)
     V  rumble   strong felt, weak felt, both felt (0 no, 1 yes, 2 not asked), pulses the pad took, level now 0-2
     S  sound    voice heard, tones heard (0 no, 1 yes, 2 not played), audio 0 none / 1 running / 2 suspended / 3 other,
                 voice clip found 0/1
     Z  sleep    0 failed / 1 passed / 2 skipped, gap in tenths of a second, the page clock jumped too 0/1,
                 frames in the first second back, audio clock moving (0 no, 1 yes, 2 no audio), pad answered 0/1,
                 save intact 0/1, the app said so 0/1
     G  save     written 0/1, forced to disk 0/1, mirror file fresh 0/1, app present 0/1, size in KB
     K  check    two hex digits over everything before it

   Any run of other characters separates groups, and case does not matter, so a code read aloud and typed with
   spaces or dots still unpacks. A code with a "-" in it is read as the full one. */
(function (root) {
  "use strict";
  const HEAD = "HS64";
  /* [letter, name, [[field, scale]...]]: a field travels as round(value * scale); "x" is the hex field */
  const GROUPS = [
    ["F", "screen", [["text", 1], ["w", 1], ["h", 1], ["ratio", 100], ["full", 1], ["gl", 1]]],
    ["P", "pace", [["fps", 1], ["late", 1], ["worst", 1], ["work", 10], ["tier", 1]]],
    ["J", "play", [["fps", 1], ["late", 1], ["worst", 1], ["work", 10], ["secs", 1]]],
    ["M", "pad", [["all", 1], ["seen", "x"], ["drift", 100], ["left", 100], ["right", 100], ["up", 100], ["down", 100], ["lag", 1], ["dz", 100]]],
    ["V", "rumble", [["strong", 1], ["weak", 1], ["both", 1], ["asked", 1], ["level", 1]]],
    ["S", "sound", [["voice", 1], ["tones", 1], ["state", 1], ["clip", 1]]],
    ["Z", "sleep", [["result", 1], ["gap", 10], ["mono", 1], ["frames", 1], ["audio", 1], ["pad", 1], ["save", 1], ["host", 1]]],
    ["G", "save", [["written", 1], ["flushed", 1], ["mirror", 1], ["host", 1], ["kb", 1]]]
  ];
  /* the short code: [letter, digits allowed, fields] */
  const SHORT = [
    ["P", /^\d{1,3}$/, ["fps"]], ["F", /^[0-2]$/, ["text"]], ["M", /^[01]$/, ["pad"]], ["V", /^[0-2]{3}$/, ["strong", "weak", "both"]],
    ["S", /^[0-2]{2}$/, ["voice", "tones"]], ["Z", /^[0-2]$/, ["sleep"]], ["G", /^[01]$/, ["save"]]
  ];
  const BUTTONS = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "L3", "R3", "up", "down", "left", "right"];
  const CAPS = { 90: 11.1, 60: 16.7, 45: 22.2, 40: 25, 30: 33.3 };
  const MAX = 99999;

  const whole = v => { v = Math.round(Number(v)); return v > 0 ? Math.min(MAX, v) : 0 };
  const hex = (v, n) => (whole(v) & (Math.pow(16, n) - 1)).toString(16).toUpperCase().padStart(n, "0");
  const tokens = text => String(text == null ? "" : text).toUpperCase().split(/[^0-9A-Z-]+/).filter(Boolean);
  function check(body) {
    let s = 0;
    for (let i = 0; i < body.length; i++) s = (s + body.charCodeAt(i) * (i % 7 + 1)) % 256;
    return hex(s, 2);
  }
  /* frame gap in ms for a frame limit */
  function capMs(fps) { return CAPS[fps] || (fps > 0 ? Math.round(10000 / fps) / 10 : 0) }

  function encode(facts) {
    const parts = [HEAD];
    for (const [letter, name, fields] of GROUPS) {
      const g = (facts && facts[name]) || {};
      parts.push(letter + fields.map(([f, k]) => k === "x" ? hex(g[f], 4) : String(whole(Number(g[f]) * k))).join("-"));
    }
    parts.push("K" + check(parts.join(" ")));
    return parts.join(" \u00b7 ");
  }

  /* -> { ok, facts, sum, errors }. sum: the check group matched (null when the code has none). */
  function decode(text) {
    const all = tokens(text), errors = [], facts = {}, body = [];
    let sum = null;
    if (all[0] !== HEAD) errors.push("the code does not start with " + HEAD);
    else body.push(all.shift());
    for (const t of all) {
      if (t[0] === "K" && /^K[0-9A-F]{2}$/.test(t)) { sum = check(body.join(" ")) === t.slice(1); continue }
      const spec = GROUPS.find(g => g[0] === t[0]);
      if (!spec) { errors.push("unknown group " + t); continue }
      const [, name, fields] = spec, raw = t.slice(1).split("-");
      body.push(t);
      if (facts[name]) { errors.push("group " + t[0] + " is there twice"); continue }
      if (raw.length !== fields.length) { errors.push("group " + t[0] + " has " + raw.length + " numbers, want " + fields.length); continue }
      const g = {};
      fields.forEach(([f, k], i) => {
        const hexed = k === "x";
        if (!(hexed ? /^[0-9A-F]{1,4}$/ : /^\d{1,5}$/).test(raw[i])) { errors.push("group " + t[0] + ": " + f + " is not a number (" + raw[i] + ")"); g[f] = 0; return }
        g[f] = hexed ? parseInt(raw[i], 16) : parseInt(raw[i], 10) / k;
      });
      facts[name] = g;
    }
    for (const [letter, name] of GROUPS) if (!facts[name] && !errors.some(e => e.indexOf("group " + letter) === 0)) errors.push("group " + letter + " is missing");
    if (sum === false) errors.push("the check group does not match: a character was misread");
    return { ok: !errors.length, facts, sum, errors };
  }

  /* facts as they come back out of a code: rounded to what the code carries */
  function norm(facts) { return decode(encode(facts)).facts }

  /* the verdicts the short code carries, from the facts */
  function verdicts(f) {
    const g = n => (f && f[n]) || {}, m = g("pad"), s = g("save"), digit = (v, top) => { v = whole(v); return v > top ? top : v };
    return {
      fps: Math.min(999, whole(g("pace").fps)), text: digit(g("screen").text, 2),
      pad: m.all === 1 && Math.min(m.left, m.right, m.up, m.down) >= .9 && m.dz > 0 ? 1 : 0,
      strong: digit(g("rumble").strong, 2), weak: digit(g("rumble").weak, 2), both: digit(g("rumble").both, 2),
      voice: digit(g("sound").voice, 2), tones: digit(g("sound").tones, 2), sleep: digit(g("sleep").result, 2),
      save: s.written === 1 && (s.host !== 1 || (s.flushed === 1 && s.mirror === 1)) ? 1 : 0
    };
  }
  function short(facts) {
    const v = verdicts(facts), parts = [HEAD].concat(SHORT.map(([letter, , fields]) => letter + fields.map(f => v[f]).join("")));
    parts.push("K" + check(parts.join(" ")));
    return parts.join(" \u00b7 ");
  }
  /* -> { ok, v, sum, errors } */
  function readShort(text) {
    const all = tokens(text), errors = [], v = {}, body = [], met = {};
    let sum = null;
    if (all[0] !== HEAD) errors.push("the code does not start with " + HEAD);
    else body.push(all.shift());
    for (const t of all) {
      if (/^K[0-9A-F]{2}$/.test(t)) { sum = check(body.join(" ")) === t.slice(1); continue }
      const spec = SHORT.find(g => g[0] === t[0]);
      if (!spec) { errors.push("unknown group " + t); continue }
      body.push(t);
      if (met[t[0]]) { errors.push("group " + t[0] + " is there twice"); continue }
      met[t[0]] = true;
      const raw = t.slice(1);
      if (!spec[1].test(raw)) { errors.push("group " + t[0] + " cannot be " + raw); continue }
      if (spec[2].length === 1) v[spec[2][0]] = parseInt(raw, 10);
      else spec[2].forEach((f, i) => { v[f] = +raw[i] });
    }
    for (const [letter] of SHORT) if (!met[letter]) errors.push("group " + letter + " is missing");
    if (sum === false) errors.push("the check group does not match: a character was misread");
    return { ok: !errors.length, v, sum, errors };
  }

  const yn = v => v === 1 ? "yes" : v === 2 ? "not asked" : "no";
  const heard = v => v === 2 ? "not played" : yn(v);
  function describe(f) {
    const out = [], s = f.screen, p = f.pace, j = f.play, m = f.pad, v = f.rumble, a = f.sound, z = f.sleep, g = f.save;
    if (s) out.push("Screen: " + s.w + "x" + s.h + " at pixel ratio " + s.ratio + ", " + (s.full ? "full screen" : "not full screen") + ", graphics " + ["none", "WebGL 1", "WebGL 2"][s.gl] + ". Text size chosen: " + s.text + ".");
    if (p) out.push("Pace in the check: limit " + p.fps + " fps (" + capMs(p.fps) + " ms), " + p.late + " late frames per thousand, worst frame " + p.worst + " ms, work " + p.work + " ms a frame, governor tier " + p.tier + ".");
    if (j) out.push(j.secs ? "Pace in play (" + j.secs + " s): limit " + j.fps + " fps, " + j.late + " late per thousand, worst " + j.worst + " ms, work " + j.work + " ms a frame." : "Pace in play: nothing measured yet.");
    if (m) {
      const lost = BUTTONS.filter((_, i) => !(m.seen >> i & 1));
      out.push("Pad: " + (m.all ? "every button seen" : m.seen ? "not seen: " + lost.join(", ") : "no button seen") + ". Stick reach left " + m.left + ", right " + m.right + ", up " + m.up + ", down " + m.down + ". Drift at rest " + m.drift + ", dead zone " + (m.dz ? "set to " + m.dz : "left alone") + ". Pad update to next frame: " + (m.lag ? m.lag + " ms" : "no figure") + ".");
    }
    if (v) out.push("Rumble: strong felt " + yn(v.strong) + ", weak felt " + yn(v.weak) + ", both felt " + yn(v.both) + "; the pad took " + v.asked + " of 3 pulses; level now " + ["off", "normal", "strong"][v.level] + ".");
    if (a) out.push("Sound: voice heard " + heard(a.voice) + (a.clip ? "" : " (no clip)") + ", left and right tones heard " + heard(a.tones) + ", audio " + ["none", "running", "suspended", "in another state"][a.state] + ".");
    if (z) out.push(z.result === 2 ? "Sleep: skipped." : "Sleep: " + (z.result ? "passed" : "FAILED") + ", gap " + z.gap + " s (page clock " + (z.mono ? "jumped too" : "did not jump") + "), " + z.frames + " frames in the first second back, audio clock " + ["stopped", "moving", "not there"][z.audio] + ", pad " + (z.pad ? "answered" : "did not answer") + ", save " + (z.save ? "intact" : "CHANGED") + ", the app " + (z.host ? "reported it" : "sent nothing: only the gap can be trusted") + ".");
    if (g) out.push("Save: " + (g.written ? "written" : "NOT written") + " (" + g.kb + " KB), " + (g.host ? (g.flushed ? "forced to disk" : "not forced to disk") + ", mirror file " + (g.mirror ? "fresh" : "stale or missing") : "no app around the page") + ".");
    return out;
  }
  function describeShort(v) {
    return [
      "Frame limit seen: " + v.fps + " fps (" + capMs(v.fps) + " ms). Text size chosen: " + v.text + ".",
      "Pad: " + (v.pad ? "every button seen, full stick reach, dead zone set." : "NOT complete: a button or part of the stick's reach was missing, or the stick never came to rest."),
      "Rumble: strong felt " + yn(v.strong) + ", weak felt " + yn(v.weak) + ", both felt " + yn(v.both) + ".",
      "Sound: voice heard " + heard(v.voice) + ", left and right tones heard " + heard(v.tones) + ".",
      "Sleep: " + ["FAILED", "passed", "skipped"][v.sleep] + ".",
      "Save: " + (v.save ? "written" : "NOT confirmed") + "."
    ];
  }

  const api = { HEAD, GROUPS, BUTTONS, encode, decode, norm, describe, verdicts, short, readShort, describeShort, capMs };
  if (typeof module === "object" && module && module.exports) {
    module.exports = api;
    if (typeof require === "function" && require.main === module) {
      const text = process.argv.slice(2).join(" "), full = text.indexOf("-") >= 0, r = full ? decode(text) : readShort(text);
      console.log(JSON.stringify(full ? r.facts : r.v, null, 1));
      for (const line of full ? describe(r.facts) : r.ok ? describeShort(r.v) : []) console.log(line);
      for (const e of r.errors) console.error("ERROR " + e);
      process.exit(r.ok ? 0 : 1);
    }
  } else root.HZcv10code = api;
})(typeof window === "object" ? window : this);
