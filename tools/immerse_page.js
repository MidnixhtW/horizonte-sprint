/* Section 48 page hook: the scene renderer is private to the base game's learning script, so expose one hook after
   every render. window.HZscnPost(sceneState, rerender) lets section 48 count lines, add try-again and gloss words. */
module.exports = s => {
  const a = 'function renderScene(){const s=sc,S=s.S,r=s.rounds[s.i];';
  const n = s.split(a).length - 1; if (n !== 1) throw new Error('immerse_page: renderScene matches ' + n);
  s = s.split('const gold=Math.random()<.08*(1+modLv("treasure"));').join('const gold=!!(window.HZgold48&&HZgold48());');
  /* hot streak no longer multiplies XP */
  s = s.split('return st.hot>=(lk>=2?15:25)?2:st.hot>=(lk>=2?7:10)?1.5:st.hot>=(lk?3:5)?1.2:1}').join('return 1}');
  return s.replace(a, () => 'function renderScene(){renderScene0();if(window.HZscnPost)try{HZscnPost(sc,renderScene)}catch(e){console.warn(e)}}\nfunction renderScene0(){const s=sc,S=s.S,r=s.rounds[s.i];');
};
