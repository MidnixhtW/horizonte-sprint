/* Emily's family is from Cartagena: move the trip, the family and the slang from Medellín to Cartagena,
   and use the family's real names. One ordered phrase list, applied to lesson data (build) and to game text (patch). */

/* phrases that must survive untouched (they talk about Medellín on purpose) */
const PROTECT = ['Medellín and the interior', 'Independiente Medellín', 'Medellín especially; on the coast', 'Medellín, not the coast'];

const RULES = [
  /* family names (Santa Marta the city stays) */
  [/(?<![A-Za-z0-9+\/])(?<!Santa )Marta(?![A-Za-z0-9+\/])/g, 'Rina'], [/(?<![A-Za-z0-9+\/])Hernán(?![A-Za-z0-9+\/])/g, 'Baye'],
  [/(?<![A-Za-z0-9+\/])Mateo(?![A-Za-z0-9+\/])/g, 'Fredo'], ['Tía Gloria', 'Tía Tachi'], ['Aunt Gloria', 'Aunt Tachi'],
  /* slang lesson keeps parce but says where it lives */
  ['Parce / parcero = buddy (Medellín especially).', 'Parce / parcero = buddy (Medellín especially; on the coast you\'ll hear «mi llave»).'],
  /* places */
  ['Aeropuerto José María Córdova', 'Aeropuerto Rafael Núñez'], ['The airport (José María Córdova) is in Rionegro, about 45 minutes from the city.', 'The airport (Rafael Núñez) is in Crespo, about 10 minutes from the Walled City.'],
  ['Laureles', 'Manga'], ['Guatapé', 'las Islas del Rosario'], ['el Parque Explora', 'el Castillo de San Felipe'], ['Parque Explora', 'the Castillo de San Felipe'],
  ['partido del Nacional', 'partido del Real Cartagena'], ['Nacional plays tomorrow', 'Real Cartagena plays tomorrow'],
  ['Green and white, like Medellín\'s verdolagas.', 'Green and white, the verdolaga colors.'], ['Red and blue, like Medellín\'s other team.', 'Red and blue, like Independiente Medellín.'],
  ['Wool poncho for cold Medellín mornings.', 'Wool poncho for chilly mountain mornings.'],
  /* Tío Jairo's regional line */
  ['In Medellín we say parce, in Bogotá they say sumercé. Learn both and everyone will love you.', 'Here on the coast we say «ajá» and «mi llave». In Bogotá they say sumercé. Learn both and everyone will love you.'],
  ['parce = buddy (Medellín). sumercé = a warm "you" (Bogotá).', 'mi llave = buddy (the coast). sumercé = a warm "you" (Bogotá).'],
  ['parce = buddy (Medellín). sumercé = a warm \\"you\\" (Bogotá).', 'mi llave = buddy (the coast). sumercé = a warm \\"you\\" (Bogotá).'],
  /* food */
  ['«la bandeja paisa» means?', '«la posta negra» means?'], ['Antioquia platter', 'Cartagena-style braised beef'],
  ['Bandeja is feminine: una bandeja paisa.', 'Posta is feminine: una posta negra.'], ['Bandeja is feminine', 'Posta is feminine'],
  ['Dame la bandeja.', 'Dame la posta.'], ['bandeja paisa', 'posta negra'], ['Bandeja paisa', 'Posta negra'],
  ['Ajiaco, the Bogotá soup with chicken, potatoes, and corn.', 'Sancocho, the coast\'s hearty soup with fish or hen, yuca, plantain and corn.'],
  ['ajiaco (Bogotá soup)', 'sancocho (hearty coastal soup)'], ['«el ajiaco» means?', '«el sancocho» means?'], ['ajiaco', 'sancocho'], ['Ajiaco', 'Sancocho'],
  /* getting around */
  ['directions to the metro', 'directions to the Transcaribe station'], ['la estación del metro', 'la estación de Transcaribe'],
  ['¿Dónde es el metro?', '¿Dónde es el Transcaribe?'], ['¡Oye! ¿El metro?', '¡Oye! ¿El Transcaribe?'],
  /* coastal slang in place of paisa slang */
  ['¡Vos sí sos buen parcero! Siempre estás pendiente.', '¡Tú sí eres buena llave! Siempre estás pendiente.'],
  ['Ey, parce, ¿y vos dónde andabas? Te perdiste.', 'Ey, mi llave, ¿y tú dónde andabas? Te perdiste.'],
  ['¡Todo bien, parce! ¿Y vos qué?', '¡Todo bien, mi llave! ¿Y tú qué?'], ['With friends in Medellín, «parce» and «vos» fit.', 'With friends in Cartagena, «mi llave» and tú fit.'],
  ['Save parce for your boys.', 'Save «mi llave» for your boys.'], ['Calling her dad parce is too casual', 'Calling her dad «mi llave» is too casual'],
  ['If you say parce to my dad, I\'m telling everyone.', 'If you call my dad «mi llave», I\'m telling everyone.'],
  ['«Parce» is for ', '«Mi llave» is for '], ['Parce is for your buddies.', '«Mi llave» is for your buddies.'],
  ['Parcero level. Emily\'s family will notice.', 'Costeño-level small talk. Emily\'s family will notice.'],
  ['¡Qué chimba!', '¡Qué nota!'], ['¿Y cuándo es la boda, pues?', '¿Y entonces, cuándo es la boda?'],
  ['Paisa honorario', 'Costeño honorario'], ['Honorary paisa', 'Honorary costeño'],
  ['como un paisa de verdad', 'como un costeño de verdad'], ['like a real paisa', 'like a real costeño'], ['como un paisa', 'como un costeño'],
  ['like a paisa', 'like a costeño'], ['a real paisa', 'a real costeño'], ['paisa slang', 'costeño slang'],
  [/\bparceros\b/g, 'llaves'], [/\bParcero\b/g, 'Mi llave'], [/\bparcero\b/g, 'llave'], [/\bParce\b/g, 'Mi llave'], [/\bparce\b/g, 'mi llave'],
  ['Antioquia', 'Bolívar'],
  /* the city itself, last */
  ['Medellín', 'Cartagena'],
];

function cz(s) {
  if (typeof s !== 'string' || !s) return s;
  const keep = [];
  for (const p of PROTECT) s = s.split(p).join('\u0001' + (keep.push(p) - 1) + '\u0001');
  for (const [a, b] of RULES) s = typeof a === 'string' ? s.split(a).join(b) : s.replace(a, b);
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => keep[+i]);
}
/* deep-apply to any JSON-like value */
function czDeep(v) {
  if (typeof v === 'string') return cz(v);
  if (Array.isArray(v)) return v.map(czDeep);
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[cz(k)] = czDeep(v[k]); return o; }
  return v;
}
module.exports = { cz, czDeep, RULES, PROTECT };
