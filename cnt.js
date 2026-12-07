const r=require("fs").readFileSync(__dirname+"/cur/emp_rt.js","utf8");
for(const fn of ["renderMenu","hoyBox","answer","startScene","routeNodes","endBattle","record","startBattle"]){
  const re=new RegExp("(?<![A-Za-z0-9_$.])"+fn+"\s*=\s*(function|\(function)","g");
  console.log(fn.padEnd(12),(r.match(re)||[]).length)}
