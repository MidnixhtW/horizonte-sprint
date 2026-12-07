/* pixel sprites in the game's painted size (10x24), drawn from the photo.
   x = the player's chosen skin tone (filled in at runtime) */
const PAL={K:"#1b1726",
 h:"#16131b",H:"#2e2a35",s:"#8a5a3c",S:"#6b432c",m:"#221814",                 // you: hair, skin, mustache
 p:"#1c1e26",P:"#2f323d",w:"#ecebef",l:"#cfd2da",n:"#2a3040",N:"#1f2430",o:"#ddd8cf",O:"#2a2a33", // polo, white tipping, pants, shoes
 b:"#121016",B:"#34303c",e:"#dcab88",E:"#c18d6a",q:"#f6f1e6",g:"#d9b24a",c:"#f1e4d2",r:"#c8333c",R:"#f2e8e8",d:"#23212a",u:"#c97373", // Emily
 a:"#c9a06b",A:"#9a7547",L:"#e2c190",z:"#86633c",t:"#b4432e",T:"#7e2c20",y:"#6b4a2a",v:"#2c3550",x:"#cf9f78"};   // Empathik
const G={
me_f:["..KKKKKK..",".KhHhHhhK.",".KhhhhhhK.",".KhsssshK.",".KssssssK.",".KsKssKsK.",".KssSSssK.",".KsmmmmsK.","..KssssK..","..KwSSwK..",
 "KppwppwppK","KpPppppPpK","KwplppppwK","KsppppppsK","KsppppppsK","KspPPPPpsK","KsnnnnnnsK",".KnnnnnnK.",".KnnKKnnK.",".KnNKKnNK.",".KnnKKnnK.",".KooKKooK.","KoooKKoooK",".KKK..KKK."],
me_b:["..KKKKKK..",".KhHhHhhK.",".KhhhhhhK.",".KhhHhhhK.",".KhhhhhhK.",".KhhhhhhK.",".KsHhhHsK.","..KhhhhK..","..KSssSK..","..KwwwwK..",
 "KpppwwpppK","KpPppppPpK","KwppppppwK","KsppppppsK","KsppppppsK","KspPPPPpsK","KsnnnnnnsK",".KnnnnnnK.",".KnnKKnnK.",".KnNKKnNK.",".KnnKKnnK.",".KooKKooK.","KoooKKoooK",".KKK..KKK."],
me_r:["..KKKKK...",".KhHhhhK..",".KhhhhhhK.",".KhhhsssK.",".KhhsssssK",".KhssKssK.",".KSsssssSK",".KsssmmsK.","..KssssK..","..KwSSwK..",
 "..KppwpK..","..KpppppK.","..KppwwpK.","..KppspK..","..KppspK..","..KpPsPK..","..KnnsnK..","..KnnnnK..","..KnnnnK..","..KnNnnK..","..KnnnnK..","..KoooooK.","..KoooooK.","..KKKKKK.."],
em_f:["..KKKKKK..",".KbbBBbbK.",".KbBeeBbK.",".KbeeeebK.",".KbeeeebK.",".KbKeeKbK.",".KbeeeebK.",".KbeuuebK.","..KbeebK..","..KeggeK..",
 "KcceeeeccK","KccrrRrccK","KccrrqrccK","KerRrrrreK","KerrqrrReK","KerrrRrreK","KeddddddeK",".KddddddK.",".KddKKddK.",".KddKKddK.",".KddKKddK.",".KooKKooK.",".KooKKooK.","..KK..KK.."],
em_b:["..KKKKKK..",".KbbBBbbK.",".KbbBBbbK.",".KbBbbBbK.",".KbbbbbbK.",".KbbbbbbK.",".KbbBBbbK.","..KbBBbK..","..KbbbbK..","..KeeeeK..",
 "KccrrrrccK","KccrrRrccK","KccrrrrccK","KerRrrrreK","KerrrrrReK","KerrrRrreK","KeddddddeK",".KddddddK.",".KddKKddK.",".KddKKddK.",".KddKKddK.",".KooKKooK.",".KooKKooK.","..KK..KK.."],
ep_f:["KKKKKKKKK.","KLLLLLLLAK","KaaaaaaaAK","KaaaaaaaAK","KaKaaaKaAK","KaaaaaaaAK","KaaazaaaAK","KaaazaaaAK","KaazaaaaAK",".KKKKKKKK.","KvvtttttvK","KvvtttttvK","KttttttTtK","KxttttttxK","KxttttttxK","KxTTTTTTxK","KxnnyxnnxK",".KnnynnnK.",".KnnyKnnK.",".KnNKKnNK.",".KnnKKnnK.",".KOOKKOOK.","KOOOKKOOOK",".KKK..KKK."],
ep_b:["KKKKKKKKK.","KLLLLLLLAK","KaaaaaaaAK","KaaazaaaAK","KaaaaaaaAK","KazaaaaaAK","KaaaaazaAK","KaaaaaaaAK","KaaaaaaaAK",".KKKKKKKK.","KvvtttttvK","KvvtttttvK","KttttttTtK","KxttttttxK","KxttttttxK","KxTTTTTTxK","KxnnnnnnxK",".KnnnnnnK.",".KnnKKnnK.",".KnNKKnNK.",".KnnKKnnK.",".KOOKKOOK.","KOOOKKOOOK",".KKK..KKK."],
ep_r:["KKKKKKKKK.","KALLLLLLLK","KAaaaaaaaK","KAaaaaaaaK","KAaaaaaKaK","KAaaaaaaaK","KAaaaazaaK","KAaaaaaaaK","KAaaaaaaaK",".KKKKKKKK.","..KtvvtTK.","..KtvvttTK","..KttttttK","..KttxtK..","..KttxtK..","..KTTxTK..","..KnnxnK..","..KnnynK..","..KnnynK..","..KnNnnK..","..KnnnnK..","..KOOOOOK.","..KOOOOOK.","..KKKKKK.."]};
if(typeof module!=="undefined")module.exports={PAL,G};
