const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('count '+n+' for '+a.slice(0,40));s=s.replace(a,b)};
rep('function tryMove(d){if(stepping||dlgOpen||mode!=="world")return;','function tryMove(d){if(stepping&&!dlgOpen&&mode==="world"){window.Q110=d;return}if(stepping||dlgOpen||mode!=="world")return;');
rep('arrive();if(held&&mode==="world"&&!dlgOpen)tryMove(held);else P.moving=false};','arrive();const q110=window.Q110;window.Q110=null;if(held&&mode==="world"&&!dlgOpen)tryMove(held);else if(q110&&mode==="world"&&!dlgOpen)tryMove(q110);else P.moving=false};');
rep("wrap.appendChild(mk('📝 Words I know', renderWordsIKnow, 'btn sm'));","wrap.appendChild(mk('📝 Words I know', renderWordsIKnow, 'btn sm'));\n          wrap.appendChild(mk('📓 Libreta', function(){ if(window.HZlib108r) return window.HZlib108r(); }, 'btn sm'));");
s=s.replace('</head>','<meta name="fx110" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx110 ok');
