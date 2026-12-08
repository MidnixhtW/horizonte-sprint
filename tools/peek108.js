const fs=require('fs'),vm=require('vm');let b=fs.readFileSync('tools/ui107_block.txt','utf8');
const a1='pro.textContent=\n',a2='\n;\ndocument.head.appendChild(pro);';
if(b.split(a1).length!==2||b.split(a2).length!==2)throw new Error('pattern count');
const css=b.slice(b.indexOf(a1)+a1.length,b.indexOf(a2));if(/`|\$\{/.test(css))throw new Error('css has backtick');
b=b.replace(a1,'pro.textContent=`\n').replace(a2,'\n`;\ndocument.head.appendChild(pro);');
new vm.Script(b.replace(/^<script>/,'').replace(/<\/script>$/,''));fs.writeFileSync('tools/ui107_block.txt',b);console.log('block parses now');
