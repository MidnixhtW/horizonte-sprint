/* Order of the new pictures in the pics76 sheets (16 per sheet). node tools/order76.js -> out/pics76_order.json + prompts */
const fs=require('fs'),P=require('./pics76_concepts.js');
const items=[...P.emoji.filter(x=>!x[1]).map(x=>['e:'+x[0],x[2]]),...P.extra.map(x=>['x:'+x[0],x[1]])];
const pad=[['p:palm','a coconut palm tree'],['p:parrot','a colorful parrot'],['p:anchor','a ship anchor'],['p:shell','a sea shell'],['p:hat','a straw sun hat'],['p:lantern','a hanging street lantern'],['p:cactus','a small cactus'],['p:kite','a flying kite']];
while(items.length%16)items.push(pad.shift());
fs.writeFileSync('out/pics76_order.json',JSON.stringify(items.map(x=>x[0])));
const head='A game icon sprite sheet for a pixel-art RPG set in Cartagena, Colombia. Exactly 16 icons arranged in a strict 4 columns x 4 rows grid of equal square cells, read left to right, top to bottom. Every cell has the same flat deep navy background (#141826) and one icon centered with generous margin; cells separated by thin straight 4-pixel black gaps. Style for every icon: 16-bit pixel art, chunky visible pixels, clean dark outline, warm Caribbean palette (terracotta, gold, teal, cream), same scale and lighting. People are drawn as friendly simple pixel characters with brown and tan skin tones.';
for(let s=0;s<items.length/16;s++){const it=items.slice(s*16,s*16+16);let t=head;for(let r=0;r<4;r++)t+='\nRow '+(r+1)+': '+it.slice(r*4,r*4+4).map((x,i)=>'('+(r*4+i+1)+') '+x[1]).join('; ')+'.';t+='\nNo text, no numbers, no letters, no labels anywhere. Square image.';fs.writeFileSync('out/pics76_prompt'+(s+1)+'.txt',t)}
console.log(items.length,'items',items.length/16,'sheets');
