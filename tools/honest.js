/* XP ranks used to carry CEFR codes (up to "C2 Bilingüe" at 40,000 XP). XP measures time and effort, so the ranks
   now show a plain rank number, and names that claimed a proficiency level are renamed. */
module.exports = function (s) {
  const a = 'const RANKS=[{a:"A0",n:"Turista",xp:0,s:0},{a:"A1",n:"Principiante",xp:400,s:1},{a:"A1+",n:"Aprendiz",xp:1200,s:2},{a:"A2",n:"Conversador",xp:2500,s:3},{a:"A2+",n:"Mi llave",xp:4200,s:4},{a:"B1",n:"Intermedio",xp:6500,s:5},{a:"B1+",n:"Bacano",xp:9500,s:6},{a:"B2",n:"Avanzado",xp:13500,s:7},{a:"B2+",n:"Berraco",xp:18500,s:8},{a:"C1",n:"Casi nativo",xp:24000,s:9},{a:"C1+",n:"Costeño honorario",xp:31000,s:10},{a:"C2",n:"Bilingüe",xp:40000,s:11}];';
  const b = 'const RANKS=[{a:"Rango 0",n:"Turista",xp:0,s:0},{a:"Rango 1",n:"Principiante",xp:400,s:1},{a:"Rango 2",n:"Aprendiz",xp:1200,s:2},{a:"Rango 3",n:"Conversador",xp:2500,s:3},{a:"Rango 4",n:"Mi llave",xp:4200,s:4},{a:"Rango 5",n:"Parcero",xp:6500,s:5},{a:"Rango 6",n:"Bacano",xp:9500,s:6},{a:"Rango 7",n:"Teso",xp:13500,s:7},{a:"Rango 8",n:"Berraco",xp:18500,s:8},{a:"Rango 9",n:"De la casa",xp:24000,s:9},{a:"Rango 10",n:"Costeño honorario",xp:31000,s:10},{a:"Rango 11",n:"Leyenda del barrio",xp:40000,s:11}];';
  if (s.includes(b)) return s; const n = s.split(a).length - 1; if (n !== 1) throw new Error('honest: RANKS ' + n);
  return s.replace(a, () => b);
};
