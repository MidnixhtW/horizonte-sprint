extends RefCounted
# La Sombra stole the lantern, so the street ahead is dark. Friends see what you can't and shout.
# Understanding the shout is the dodge. Replies, orders to Emily and the final catch work the same way.
const HORIZON=262.0
const FOOT=668.0
const LANE=318.0
const START_GAP=100.0
const REACH=40.0
const JUMP=.80
const GATE_SPEED=11.0
const NAMES={"rivera":"Andrés","boone":"Emily","marsh":"Doña Rosa","vega":"Camilo","bell":"Abuela Carmen","ruiz":"Padre Juan","rina":"Señorita Rina","tachi":"Tía Tachi","tari":"Tari","fredo":"Fredo","emily":"Emily","abuela":"Abuela Carmen"}
const FACES={"tachi":["portA","lee"],"fredo":["portB","torres"]}
const TINTS={"rina":Color("#8c5a6b"),"tari":Color("#4f7a66")}
const HOUSES=["house","townhouse","cafe","market","workshop","culture"]
const TWISTS=["Voces","Con Emily","El encargo","¡No, no!","Ella responde","Carrera"]
const TWIST_EN=["Move when they shout. They can see what you can't.","Emily runs ahead. She does exactly what you tell her.","Grab what they ask for.","Listen to the end. They change their minds.","La Sombra throws things back at you.","Faster. Every shout you catch gives you a dash."]
const COUNTS=[[8,1,3,0],[5,2,3,0],[5,0,3,2],[7,1,2,0],[8,1,2,0],[9,0,2,0]]
const PLACES=[[Color(.86,.78,.94),Color("#57506b"),["barrel","cart"]],[Color(1,.82,.66),Color("#6b5650"),["chair","table"]],[Color(.68,.8,1),Color("#4c5a70"),["plant","cart"]],[Color(.86,.64,.95),Color("#594668"),["crate","chest"]],[Color(.62,.74,.76),Color("#465458"),["barrel","cart"]]]
# Shouts join in this order, two more once the last ones have each been met three times. "Sigue derecho" waits until derecha is easy.
const UNLOCK=[[0,3,9],[6,10],[15,17],[21,12],[16,18],[1,4],[7,13],[19,20],[22,11],[2,5],[8,14]]
const ORDERS=[["¡Emily, a la izquierda!","Emily, to the left!"],["¡Emily, a la derecha!","Emily, to the right!"],["¡Emily, salta!","Emily, jump!"],["¡Emily, quédate ahí!","Emily, stay there!"]]
const GRABS=[["farol","shopGear","lantern","¡Agarra el farol!","Grab the lantern!"],["sombrero","shopGear","hat","¡Agarra el sombrero!","Grab the hat!"],["mochila","shopGear","pack","¡Agarra la mochila!","Grab the backpack!"],["silla","interior","chair","¡Agarra la silla!","Grab the chair!"],["planta","interior","plant","¡Agarra la planta!","Grab the plant!"],["campana","interior","bell","¡Agarra la campana!","Grab the bell!"],["perro","shopPets","dog","¡Sigue al perro!","Follow the dog!"],["gato","shopPets","cat","¡Sigue al gato!","Follow the cat!"],["burro","shopPets","donkey","¡Sigue al burro!","Follow the donkey!"]]
const WAITS=[1,3,7,21]
var g
var rows=[]
var family=[]
var shouts=[]
var order_list=[]
var phase=""
var spot=0
var from_title=false
var paused=false
var clock=0.0
var lane=1
var x=0.0
var hop=0.0
var want_jump=0.0
var hurt=0.0
var shake=0.0
var dash=0.0
var charge=0
var gap=START_GAP
var speed=0.0
var distance=0.0
var act=0
var twist=0
var place=0
var props=[]
var beats=[]
var beat={}
var note=""
var note_en=""
var note_time=0.0
var flash=0.0
var freeze=0.0
var slow=0.0
var sparks=[]
var coin_run=0
var assisted_or_missed=false
var heard_now=0
var shouts_now=0
var last_shout=-1
var stays=0
var missed=[]
var caught=false
var fresh=false
var card_line=[]
var emily_lane=1
var emily_hop=0.0
var run_time=0.0
var slow_time=0.0
var today=-1
var rng=RandomNumberGenerator.new()

func _init(game):
	g=game

func load_data():
	rows=g.content.read_json("chase",[])
	var more=g.content.read_json("chase_family",{})
	family=more.get("family",[]);shouts=more.get("shouts",[])
	order_list=[]
	for i in range(30):
		order_list.append(str(i))
		if i<8:order_list.append("f"+str(i))

static func restore(raw):
	var out={"plays":0,"runs":{},"heard":{},"slips":{}}
	if not raw is Dictionary:return out
	var n=raw.get("plays",0)
	if n is int or n is float:out.plays=clampi(int(n),0,100000)
	for box in ["heard","slips"]:
		var src=raw.get(box,{})
		if src is Dictionary:
			for i in range(40):
				var v=src.get(str(i),0)
				if (v is int or v is float) and v>0:out[box][str(i)]=clampi(int(v),0,1000)
	var runs=raw.get("runs",{})
	if not runs is Dictionary:return out
	var ids=[]
	for i in range(30):ids.append(str(i))
	for i in range(8):ids.append("f"+str(i))
	for id in ids:
		var v=runs.get(id,{})
		if not v is Dictionary or v.is_empty():continue
		var row={}
		for k in ["wins","clean","stamp","step"]:
			var q=v.get(k,0)
			row[k]=clampi(int(q),0,100000) if q is int or q is float else 0
		row.step=mini(row.step,3)
		if row.wins>0:out.runs[id]=row
	return out

func data():
	return g.profile.d.chase

func day():
	if today>=0:return today
	# Local days, so a line learned at supper is not "a day old" by bedtime.
	return int(floor((Time.get_unix_time_from_system()+Time.get_time_zone_from_system().bias*60.0)/86400.0))

func key():
	return order_list[spot]

func is_family(id):
	return str(id).begins_with("f")

func title(id):
	return family[int(str(id).substr(1))*3].title if is_family(id) else g.coast.rows[int(id)].title

func question(id,which):
	if is_family(id):
		var f=family[int(str(id).substr(1))*3+which]
		return {"who":f.who,"ask":f.ask,"ask_en":f.ask_en,"react":"","goal":"","elder":f.elder,"replies":[[f.reply,f.reply_en],[f.wrong1,f.wrong1_en],[f.wrong2,f.wrong2_en]]}
	var s=g.coast.rows[int(id)].scenes[which]
	var goal=s.goal
	if str(id)=="0" and which==1:goal="Tell Doña Rosa you’re well. Ask her back respectfully."
	# These questions have many true answers, so say what you want to tell them, in English, and find the Spanish.
	return {"who":s.who,"ask":s.line,"ask_en":s.translation,"react":s.answer,"goal":goal,"elder":s.who in ["marsh","bell","ruiz"],"replies":rows[int(id)][which]}

func model(id):
	if str(id)=="0":return question(id,0).replies[0]
	if is_family(id):
		var f=family[int(str(id).substr(1))*3]
		return [f.reply,f.reply_en]
	var r=g.coast.rows[int(id)]
	return [r.example,r.en]

func recommend():
	for i in range(order_list.size()):
		if not data().runs.has(order_list[i]):return i
	return spot

func is_due(id):
	var r=data().runs.get(id,{})
	return not r.is_empty() and day()-int(r.stamp)>=WAITS[int(r.step)]

func due():
	var out=[]
	for id in order_list:
		if id!=key() and is_due(id):out.append(id)
	out.sort_custom(func(a,b):return is_family(a) and not is_family(b))
	return out.slice(0,2)

func clip_len(text):
	if g.profile.d.voice and g.content.voices.has(text):
		var m=g.content.voices[text]
		if m.size()>2 and m[2]!=null:return maxf(.3,float(m[2])-float(m[1]))
	return .35+.07*str(text).length()

func spoken(text):
	return g.profile.d.voice and g.content.voices.has(text)

func open(initial=false):
	if rows.size()!=30 or family.size()!=24 or shouts.size()<27 or g.coast.rows.size()!=30:return
	from_title=initial
	g.coast.notice=0;g.toast_timer=0;g.input_delay=.16
	g.mode="chase";phase="pick";paused=false;spot=recommend()
	g.profile.d.air.intro=true
	g.checkpoint()

func pool():
	var ids=[]
	for i in range(mini(UNLOCK.size(),data().plays+1)):
		if i>0 and UNLOCK[i-1].any(func(s):return times(s)<3):break
		ids.append_array(UNLOCK[i])
	if times(3)>=3 and data().plays>2:ids.append(23)
	return ids

func times(id):
	return int(data().heard.get(str(id),0))

func begin():
	phase="run";clock=0;lane=1;x=0;hop=0;want_jump=0;hurt=0;dash=0;charge=0;shake=0;freeze=0;slow=0
	gap=START_GAP;speed=9;distance=0;props=[];note="";note_en="";note_time=0;flash=0;sparks=[];coin_run=0
	assisted_or_missed=false;heard_now=0;shouts_now=0;last_shout=-1;stays=0;missed=[];caught=false;fresh=false;beat={};act=0
	emily_lane=1;emily_hop=0;run_time=0;slow_time=0;paused=false
	var id=key();var n=int(str(id).trim_prefix("f"))
	place=n%5
	twist=[0,1,3,4,0,1,3,4][n] if is_family(id) else n%6
	if data().plays<1:twist=0
	elif twist==3 and data().plays<3:twist=4 if data().plays>1 else 0
	card_line=model(id)
	build(id)
	g.input_delay=.16
	if not g.test_mode:g.play_music("battle")

func build(id):
	beats=[]
	var c=COUNTS[twist].duplicate()
	if is_family(id):c[2]=3
	var old=due()
	if not old.is_empty():beats.append({"kind":"gate","id":old[0],"which":rng.randi_range(0,2 if is_family(old[0]) else 1),"old":true})
	var intro=id=="0" and not data().runs.has(id)
	if intro:
		var q=question(id,0)
		beats.append({"kind":"model","es":q.ask,"en":"Andrés   ·   "+q.ask_en})
	beats.append({"kind":"model","es":card_line[0],"en":("With your friend Andrés, “tú” means “you”.   " if intro else "")+card_line[1]})
	var turn=rng.randi_range(0,1) if intro else -1
	var asks=[[id,0],[id,1],[id,2 if is_family(id) else 0]]
	if c[2]==2:asks=[[id,0],[id,1]]
	var kind="no" if twist==3 else "shout"
	for i in range(3):beats.append({"kind":"shout","act":0})
	beats.append({"kind":"row","n":2,"act":0})
	beats.append({"kind":"gate","id":asks[0][0],"which":asks[0][1]})
	var left=c[0]-3;var emily=c[1];var grabs=c[3];var fixes=3 if twist==3 else 0
	var middle=ceili(left*.5)
	for i in range(middle):
		beats.append({"kind":"shout","act":1,"fix":kind=="no" and i<fixes})
		if i==0 and emily>0:
			if intro:beats.append({"kind":"order","act":1,"practice":true,"case":turn})
			else:beats.append({"kind":"order","act":1})
			emily-=1
		if i==0 and grabs>0:beats.append({"kind":"grab","act":1});grabs-=1
	beats.append({"kind":"row","n":3,"act":1})
	var first_night=is_family(id) and not data().runs.has(id)
	if first_night and asks.size()==3:
		var m=question(id,asks[1][1]).replies[0];beats.append({"kind":"model","es":m[0],"en":m[1]})
	if asks.size()==3:
		if intro:
			beats.append({"kind":"gate","id":"0","which":1,"radio":"marsh"})
		else:beats.append({"kind":"gate","id":asks[1][0],"which":asks[1][1]})
	if old.size()>1:beats.append({"kind":"gate","id":old[1],"which":rng.randi_range(0,2 if is_family(old[1]) else 1),"old":true})
	for i in range(left-middle):
		beats.append({"kind":"shout","act":2,"fix":kind=="no" and middle+i<fixes})
		if emily>0:beats.append({"kind":"order","act":2});emily-=1
		if grabs>0:beats.append({"kind":"grab","act":2});grabs-=1
	if intro:beats.append({"kind":"order","act":2,"case":1-turn,"transfer":true})
	beats.append({"kind":"row","n":4,"act":2})
	if first_night:
		var m2=question(id,asks[-1][1]).replies[0];beats.append({"kind":"model","es":m2[0],"en":m2[1]})
	if intro:
		var formal=rng.randi_range(0,1)
		beats.append({"kind":"gate","id":"0","which":formal,"radio":"ruiz" if formal else "vega","last":true})
	else:beats.append({"kind":"gate","id":asks[-1][0],"which":asks[-1][1],"last":true})
	beats.append({"kind":"catch"})

func say(text):
	g.speak(text)

func tell(es,en="",seconds=2.6):
	note=es;note_en=en;note_time=seconds

func cruise():
	return ([12.0,14.5,17.0][act]+(2.0 if twist==5 else 0.0))*(.86 if data().plays<2 else 1.0)

func next_beat():
	if beats.is_empty():
		finish();return
	beat=beats.pop_front().duplicate(true)
	beat.t=0.0;beat.done=false;beat.tail=0.0
	act=beat.get("act",act)
	match beat.kind:
		"model":
			beat.len=clip_len(beat.es);say(beat.es);snake(4.2)
			beat.words=beat.es.split(" ")
		"row":start_rows()
		"shout":start_shout()
		"gate":start_gate()
		"order":start_order()
		"grab":start_grab()
		"catch":start_catch()

func snake(seconds):
	var z=16.0;var i=0
	while z<cruise()*seconds:
		props.append({"kind":"coin","lane":[1,1,1,2,2,2,1,1,1,0,0,0][i%12],"z":z});z+=2.3;i+=1

func hazard(low):
	return PLACES[place][2][0 if low else 1]

# Plain dodging in the light, between things to understand. Rows are spaced by time, never by distance.
func start_rows():
	var last=lane
	var wait=[.95,.82,.70][act]
	for i in range(beat.n):
		var free=clampi(last+[-1,1][rng.randi_range(0,1)],0,2)
		if free==last:free=1
		last=free
		var block=[true,true,true];block[free]=false
		var low=rng.randf()<.45
		if not low and rng.randf()<.5:block[posmod(free+(1 if rng.randf()<.5 else 2),3)]=false
		var z=cruise()*(1.5+wait*i)
		props.append({"kind":"row","block":block,"low":low,"z":z,"shown":true,"secret":false})
		for j in range(3):props.append({"kind":"coin","lane":free,"z":z+(j-1)*1.8})
	beat.until=1.5+wait*beat.n+.2

# From one place in the street and one instruction, which lanes are open and what must you do?
func layout(what,from):
	var block=[false,false,false];var low=false
	match what:
		"left":
			for i in range(from,3):block[i]=true
		"right":
			for i in range(0,from+1):block[i]=true
		"center":block=[true,false,true]
		"avoid_left":block[0]=true
		"avoid_right":block[2]=true
		"avoid_center":block[1]=true
		"stay":
			block=[true,true,true];block[from]=false
		"jump":block=[true,true,true];low=true
		"dash":block=[true,true,true]
	return {"block":block,"low":low}

func legal(what,from):
	if what=="left":return from>0
	if what=="right":return from<2
	if what=="center":return from!=1
	if what=="avoid_left":return from==0 or rng.randf()<.25
	if what=="avoid_right":return from==2 or rng.randf()<.25
	if what=="avoid_center":return from==1 or rng.randf()<.25
	if what=="stay":return stays<1
	return true

func choose_shout():
	if beat.get("fix",false):
		var pick=24+rng.randi_range(0,2)
		if legal(shouts[pick].do,lane):return pick
	var options=[];var best=100000
	var ids=pool()
	if twist==4:
		var throws=ids.filter(func(i):return str(shouts[i].do).begins_with("avoid") or shouts[i].do=="stay")
		if not throws.is_empty() and rng.randf()<.6:ids=throws
	for i in ids:
		if i==last_shout or not legal(shouts[i].do,lane):continue
		var n=times(i)+rng.randi_range(0,2)
		if n<best:best=n;options=[i]
		elif n==best:options.append(i)
	if options.is_empty():
		for i in pool():
			if i==last_shout or not legal(shouts[i].do,lane):continue
			var n=times(i)+rng.randi_range(0,2)
			if n<best:best=n;options=[i]
			elif n==best:options.append(i)
	if options.is_empty():return 0 if lane>0 else 3
	return options[rng.randi_range(0,options.size()-1)]

func start_shout():
	var id=choose_shout();last_shout=id
	var s=shouts[id];beat.id=id;beat.say=s.es;beat.en=s.en;beat.do=s.do;beat.from=lane
	if s.do=="stay":stays+=1
	var plan=layout(s.do,lane)
	beat.block=plan.block
	var n=times(id);beat.stage=n
	beat.think=1.4 if n<3 else (1.0 if n<6 else .7)
	beat.reveal=.42 if s.do in ["jump","dash"] else (.95 if n<3 else .75)
	beat.len=clip_len(s.es)
	beat.who="rivera" if posmod(shouts_now,2)==0 else "boone"
	var time=beat.len+beat.think+beat.reveal
	beat.hit=time;beat.ready=false;beat.heard=false;beat.crashed=false;beat.until=time+.55
	props.append({"kind":"row","block":plan.block,"low":plan.low,"z":cruise()*time,"shown":false,"secret":true,"time":time})
	shouts_now+=1
	say(s.es)

func caption():
	if beat.kind!="shout":return 0
	var after=beat.t>=beat.hit
	if g.profile.d.english or beat.stage<2 or (after and not beat.heard):return 2
	if not spoken(beat.say):return 2 if beat.stage<4 else 1
	if beat.stage<4:return 1
	return 0

func early():
	return beat.t<beat.hit-beat.reveal

func in_open():
	return not beat.block[lane]

# A call from the street. Change the person, keep the relationship as the cue.
func radio_call(who):
	var formal=who!="vega"
	var q=question("0",int(formal))
	q.who=who
	q.replies=[["Bien, gracias. ¿Y tú?","Fine, thanks. And you? (friend)"],
		["Bien, gracias. ¿Y usted?","Fine, thanks. And you? (respectful)"],
		["Hasta luego.","See you later."]]
	if formal:
		q.replies=[q.replies[1],q.replies[0],q.replies[2]]
	if who=="vega":
		q.ask="¿Qué más, hermano? ¿Todo bien?"
		q.ask_en="Hey, brother! All good?"
		q.goal="Camilo’s a close friend. Say you’re fine and ask him back casually."
	elif who=="ruiz":
		q.ask="La paz del Señor, hijo. ¿Cómo está?"
		q.ask_en="The Lord’s peace, son. How are you?"
		q.goal="You speak formally with Padre Juan. Say you’re fine and ask him back."
	else:
		q.goal="With doña Rosa, “usted” is a respectful way to say “you”."
	return q

func start_gate():
	if beat.id=="0" and beat.get("old",false):
		beat.radio="ruiz" if beat.which==1 else "vega"
	var q=radio_call(beat.radio) if beat.has("radio") else question(beat.id,beat.which)
	beat.q=q;beat.len=clip_len(q.ask)
	var row=data().runs.get(str(beat.id),{})
	beat.seen=not row.is_empty() and beat.get("again",0)==0
	beat.decide=3.4 if beat.get("old",false) else (3.0 if beat.seen else 3.8)
	beat.order=shuffle3()
	beat.right=beat.order.find(0);beat.lit=beat.get("again",0)>1;beat.helped=beat.lit
	beat.cards=false;beat.moved=beat.seen
	if beat.has("radio"):
		beat.model=beat.radio=="marsh"
		beat.helped=beat.model or g.profile.d.english
		beat.seen=beat.get("old",false)
		beat.len=maxf(beat.len,{"marsh":2.1,"vega":1.85,"ruiz":2.55}[beat.radio])
		note_time=0
		say(q.ask)
		return
	say(q.ask);snake(beat.len+.8)

func shuffle3():
	var order=[0,1,2]
	for i in range(2,0,-1):
		var j=rng.randi_range(0,i);var keep=order[i];order[i]=order[j];order[j]=keep
	return order

func show_cards():
	beat.cards=true;beat.clock=0.0
	if beat.get("practice",false) or beat.has("radio"):return
	props.append({"kind":"gate","z":GATE_SPEED*beat.decide})

func answer_radio():
	if not choosing():return
	var pick=beat.order[lane]
	var q=beat.q
	if pick!=0:
		if not beat.get("miss",false) and beat.get("old",false):review("0",false)
		beat.miss=true
		beat.helped=true
		assisted_or_missed=true
		beat.correction="That ends the call. Ask how they are instead." if pick==2 else (
			"That’s respectful. Use tú with Camilo here." if beat.which==0 else
			"That’s familiar. You use usted with "+NAMES[q.who]+" here.")
		beat.order=shuffle3()
		beat.right=beat.order.find(0)
		beat.lit=true
		say(q.replies[0][0])
		return
	if beat.helped:assisted_or_missed=true
	pass_gate()
	# The caller answers and a line of lights leads back into the chase.
	beat.tail=beat.reply_len+.35+(1.95 if beat.which==1 else 1.65)
	note_time=beat.reply_len+.2

func pass_gate():
	var q=beat.q;var pick=beat.order[lane];beat.done=true
	var mark=[str(beat.id),beat.which]
	if pick==0:
		gap=maxf(0,gap-(6.0 if beat.helped or beat.get("again",0)>0 else 13.0))
		if not beat.helped and beat.get("again",0)==0:charge=mini(3,charge+1)
		flash=1;burst(26);tell(q.replies[0][0],q.replies[0][1],3.4)
		g.sound("ok");g.pulse(.3,.5,.12)
		if beat.get("old",false) and beat.get("again",0)==0 and not beat.get("miss",false):review(str(beat.id),not beat.helped)
	else:
		hurt=.5;gap=minf(START_GAP,gap+3)
		if not mark in missed:missed.append(mark)
		tell("You said “"+q.replies[pick][1]+"”   Try  "+q.replies[0][0],q.replies[0][1],4.4)
		g.pulse(.2,.2,.1)
		if beat.get("old",false) and beat.get("again",0)==0:review(str(beat.id),false)
		var n=beat.get("again",0)+1
		if n<=2:
			var again={"kind":"gate","id":beat.id,"which":beat.which,"again":n}
			for k in ["last","old"]:
				if beat.has(k):again[k]=beat[k]
			beats.push_front(again);beats.push_front({"kind":"shout"});beats.push_front({"kind":"row","n":1})
	say(q.replies[0][0]);beat.react=q.react if pick==0 else ""
	beat.reply_len=clip_len(q.replies[0][0]);beat.t=0.0
	beat.tail=minf(5.6,beat.reply_len+(clip_len(beat.react)+.35 if beat.react!="" else .2))
	snake(beat.tail)

func review(id,ok):
	var r=data().runs.get(id,{})
	if r.is_empty():return
	r.step=mini(3,r.step+1) if ok else maxi(0,r.step-1)
	r.stamp=day()

# Emily obeys literally. Exactly one of the three orders on the lanes clears what is ahead of her.
func clears(order,from,block,low):
	var to=from
	if order==0:to=maxi(0,from-1)
	elif order==1:to=mini(2,from+1)
	if order==2 and low:return true
	return not block[to]

func start_order():
	var cases=[[1,[false,true,true],false,0],[1,[true,true,false],false,1],[1,[true,true,true],true,2],[1,[true,false,true],false,3],[2,[true,false,true],false,0],[0,[true,false,true],false,1]]
	var c=cases[int(beat.case)] if beat.has("case") else cases[rng.randi_range(0,cases.size()-1)]
	beat.from=c[0];emily_lane=c[0];beat.block=c[1];beat.low=c[2];beat.answer=c[3]
	var wrong=[]
	for i in range(4):
		if i!=beat.answer and not clears(i,beat.from,beat.block,beat.low):wrong.append(i)
	if beat.has("case"):wrong=[1-beat.answer,2]
	while wrong.size()>2:wrong.remove_at(rng.randi_range(0,wrong.size()-1))
	beat.offer=[beat.answer]+wrong
	beat.order=shuffle3()
	beat.right=beat.order.find(0);beat.decide=3.9 if data().plays<3 else 3.1
	beat.asked=data().plays>=3 and not beat.has("case")
	beat.cards=not beat.asked;beat.lit=false;beat.wait=1.0 if beat.asked else 0.0
	if beat.asked:say("¿Qué hago?")
	else:show_cards()
	if beat.get("practice",false):
		assisted_or_missed=true
		beat.helped=true
		say(ORDERS[beat.answer][0])
	beat.until=99.0

func destination(order):
	return clampi(beat.from+[-1,1,0,0][order],0,2)

func road():
	if beat.low:return "Low barriers across the whole street."
	var lanes=["left","middle","right"]
	return "Emily is in the "+lanes[beat.from]+" lane. Only the "+lanes[beat.block.find(false)]+" lane is clear."

func pass_order():
	if beat.done:return
	var pick=beat.offer[beat.order[lane]];beat.done=true;beat.t=0.0;beat.tail=2.3;beat.obey=pick
	say(ORDERS[pick][0]);tell(ORDERS[pick][0],ORDERS[pick][1],2.4)
	beat.good=pick==beat.answer
	if not beat.good:beat.tail=maxf(2.3,clip_len(ORDERS[pick][0])+1.5)
	if pick==0:emily_lane=maxi(0,emily_lane-1)
	elif pick==1:emily_lane=mini(2,emily_lane+1)
	elif pick==2:emily_hop=JUMP
	if beat.get("practice",false):
		if beat.good:
			g.sound("ok");flash=.45
		else:
			beats.push_front({"kind":"order","practice":true,"case":beat.case})
		return
	var assisted=beat.get("helped",false) or beat.get("again",0)>0 or g.profile.d.english or (data().plays<3 and not beat.get("transfer",false))
	if assisted or not beat.good:assisted_or_missed=true
	if beat.good:
		gap=maxf(0,gap-9);flash=.7;g.sound("ok")
		if not assisted:charge=mini(3,charge+1)
	else:
		gap=minf(START_GAP,gap+2)
		if beat.get("again",0)<1:
			var again={"kind":"order","again":1}
			if beat.has("case"):again.case=beat.case;again.transfer=true
			beats.push_front(again);beats.push_front({"kind":"shout"})

func start_grab():
	var a=rng.randi_range(0,GRABS.size()-1);var picks=[a]
	var animal=a>5
	while picks.size()<3:
		var b=rng.randi_range(6,8) if animal else rng.randi_range(0,5)
		if not b in picks:picks.append(b)
	beat.items=picks;beat.order=shuffle3();beat.right=beat.order.find(0)
	beat.say=GRABS[a][3];beat.en=GRABS[a][4];beat.len=clip_len(beat.say);say(beat.say)
	props.append({"kind":"grab","z":cruise()*(beat.len+2.3)});beat.until=99.0;beat.picked=false

func pass_grab():
	beat.done=true;beat.t=0.0;beat.tail=1.5
	var it=GRABS[beat.items[beat.order[lane]]]
	if beat.order[lane]==0:
		gap=maxf(0,gap-7);flash=.6;burst(12);g.sound("ok");tell(beat.say,beat.en,2.0)
	else:
		gap=minf(START_GAP,gap+2);tell("That was "+("el " if it[0] in ["farol","sombrero","perro","gato","burro"] else "la ")+it[0]+".   "+beat.say,beat.en,3.0)

# Close enough, she runs into the dark. Hear where she went, get there and tackle before she shows.
func start_catch():
	if gap>REACH:
		beats=[];finish();return
	beat.calls=0;beat.hits=0;beat.until=999.0;call_out()

func call_out():
	lane=1;beat.peek=false;beat.t=0.0;beat.calls+=1;beat.tried=false;beat.shown=false;beat.hit_now=false
	beat.target=rng.randi_range(0,2);beat.id=[2,8,5][beat.target]
	var s=shouts[beat.id];beat.say=s.es;beat.en=s.en;beat.len=clip_len(s.es);beat.window=beat.len+(2.3 if data().plays<3 else 1.8)
	say(s.es)

func tackle():
	if beat.tried or beat.t>=beat.window:return
	beat.tried=true;dash=.45
	if lane==beat.target:
		beat.hits+=1;beat.hit_now=true;beat.shown=true;burst(34);flash=1;g.sound("crit");g.pulse(.6,.8,.2)
		if not g.profile.d.reduce_motion and not g.test_mode:freeze=.12;slow=.5
		beat.window=beat.t+.05
	else:g.sound("hit");shake=.18

func burst(n):
	if g.profile.d.reduce_motion or g.test_mode:return
	for i in range(n):sparks.append({"p":Vector2(640+x*LANE,FOOT-70),"v":Vector2(rng.randf_range(-360,360),rng.randf_range(-460,-90)),"t":rng.randf_range(.4,.85)})

func finish():
	caught=beat.get("kind","")=="catch" and beat.get("hits",0)>=2
	phase="end";paused=false;g.input_delay=.35
	var d=g.profile.d;var id=key()
	data().plays+=1
	if caught:
		fresh=not data().runs.has(id)
		var row=data().runs.get(id,{"wins":0,"clean":0,"stamp":day(),"step":0})
		row.wins+=1
		if missed.is_empty() and not assisted_or_missed and not d.english:row.clean+=1
		if fresh:
			row.stamp=day();d.air.boost=true;d.cash+=20;d.xp+=15
		data().runs[id]=row
	var q=question(id,0)
	if not missed.is_empty():q=question(missed[0][0],missed[0][1])
	card_line=q.replies[0] if is_family(id) or not missed.is_empty() else model(id)
	g.checkpoint()
	if not g.test_mode:
		g.sound("win" if caught else "no");g.play_music("town")
	say(card_line[0])

func leave():
	if not g.test_mode:g.play_music("town")
	g.close_overlay()
	if from_title:g.announce("Habla con Emily.   ·   A beside Emily",4,"Y then LT for another chase.")

func action(a):
	if phase=="pick":
		match a:
			"hz_b":leave()
			"hz_a":begin()
			"hz_x":
				if is_family(key()):spot=0
				g.coast.open(from_title)
			"hz_lb":say(model(key())[0])
			"hz_left","hz_right":spot=posmod(spot+(1 if a=="hz_right" else -1),order_list.size())
			"hz_up","hz_down":spot=posmod(spot+(5 if a=="hz_down" else -5),order_list.size())
		return
	if phase=="end":
		match a:
			"hz_a":
				if caught:
					var was=spot
					spot=recommend()
					if spot==was:spot=posmod(spot+1,order_list.size())
				begin()
			"hz_x":begin()
			"hz_lb":say(card_line[0])
			"hz_b":leave()
		return
	if a=="hz_menu":paused=not paused;return
	if paused:
		if a=="hz_a":paused=false
		elif a=="hz_b":
			phase="pick";paused=false
			if not g.test_mode:g.play_music("town")
		return
	var kind=beat.get("kind","")
	if (beat.get("practice",false) or beat.has("radio")) and a in ["hz_a","hz_up","hz_x"]:return
	match a:
		"hz_left":lane=maxi(0,lane-1);beat.moved=true
		"hz_right":lane=mini(2,lane+1);beat.moved=true
		"hz_a","hz_up":
			if kind=="shout" and beat.do=="dash" and early():beat.guess=true
			if kind=="shout" and beat.do=="jump" and beat.t<beat.hit:
				if early() and not beat.ready:beat.ready=true;g.pulse(.1,.2,.06)
				elif hop<=0 and not beat.ready:hop=JUMP
			elif hop<=0:hop=JUMP;g.pulse(.08,.1,.05)
			else:want_jump=.12
		"hz_x":
			if kind=="shout" and beat.do=="jump" and early():beat.guess=true
			if kind=="catch":tackle()
			elif kind=="shout" and beat.do=="dash" and beat.t<beat.hit:
				if early():beat.ready=true;g.pulse(.1,.2,.06)
				else:start_dash()
			elif charge>0 and dash<=0:charge-=1;start_dash()
		"hz_rb":
			if beat.has("radio"):
				answer_radio();return
			if choosing() and beat.get("practice",false):
				pass_order();return
			beat.moved=true
			if kind=="shout" and beat.do=="jump" and early():beat.guess=true
			if choosing():beat.go=true
			elif kind=="shout" and beat.do=="dash" and beat.t<beat.hit:
				if early():beat.ready=true
				else:start_dash()
		"hz_lb":
			if kind in ["shout","grab","catch"] and not beat.done:say(beat.say)
			elif beat.has("radio") and choosing():say(beat.q.replies[beat.order[lane]][0])
			elif kind=="gate":say(beat.q.ask if not beat.done else beat.q.replies[0][0])
			elif kind=="order":
				if beat.done:say(ORDERS[beat.obey][0])
				elif beat.get("practice",false):say(ORDERS[beat.answer][0])
				elif choosing():say(ORDERS[beat.offer[beat.order[lane]]][0])
				else:say("¿Qué hago?")
			elif kind=="model":say(beat.es)
			else:say(model(key())[0])
		"hz_y":
			if kind=="gate" and not beat.done:
				beat.lit=true;beat.helped=true;beat.moved=true;assisted_or_missed=true
				say(beat.q.replies[0][0])
			elif kind=="grab" and not beat.done:assisted_or_missed=true;tell(beat.say,beat.en,2.5)
			elif kind=="order" and choosing():
				beat.lit=true;beat.helped=true;assisted_or_missed=true;say(ORDERS[beat.answer][0])
			elif kind=="catch" and not beat.shown:beat.peek=true;assisted_or_missed=true
			elif kind=="shout":beat.stage=0;beat.peek=true;assisted_or_missed=true
		"hz_b":paused=true

func start_dash():
	dash=1.0;g.pulse(.3,.4,.15);burst(12)

func choosing():
	return beat.get("kind","") in ["gate","order"] and beat.get("cards",false) and not beat.get("done",false)

func tick(dt):
	if phase!="run" or paused:return
	if freeze>0:freeze-=dt;return
	if slow>0:slow-=dt;dt*=.35
	clock+=dt;run_time+=dt
	hop=maxf(0,hop-dt);want_jump=maxf(0,want_jump-dt);hurt=maxf(0,hurt-dt);dash=maxf(0,dash-dt);shake=maxf(0,shake-dt)
	if hop<=0 and want_jump>0:hop=JUMP;want_jump=0
	emily_hop=maxf(0,emily_hop-dt)
	note_time=maxf(0,note_time-dt);flash=maxf(0,flash-dt*1.8)
	x=move_toward(x,lane-1,dt*6.4)
	for q in sparks:
		q.t-=dt;q.p+=q.v*dt;q.v.y+=900*dt
	sparks=sparks.filter(func(q):return q.t>0)
	if beat.is_empty():next_beat()
	if phase!="run":return
	beat.t+=dt
	var goal=cruise()
	if choosing():goal=18.0 if beat.get("go",false) else GATE_SPEED
	if dash>0 and beat.kind!="catch":goal+=7.0
	if hurt>0:goal*=.7
	speed=move_toward(speed,goal,dt*26)
	if speed<9:slow_time+=dt
	var step=speed*dt
	distance+=step
	if not beat.get("practice",false) and not beat.has("radio"):gap=clampf(gap-.2*dt,0,START_GAP)
	for p in props:
		var before=p.z
		if p.has("time"):
			# Shouted hazards arrive on the beat of the voice, whatever your speed.
			p.time-=dt;p.z=p.time*cruise()
			if p.time<=beat.get("reveal",.9) or beat.kind!="shout":p.shown=true
		else:p.z-=step
		if before>0 and p.z<=0:touch(p)
	props=props.filter(func(p):return p.z>-3.2 and not p.get("gone",false))
	step_beat()

func step_beat():
	match beat.kind:
		"model":
			if beat.t>=maxf(3.6,beat.len+1.2):next_beat()
		"row":
			if beat.t>=beat.until:next_beat()
		"shout":
			if not beat.heard and early():
				if beat.do in ["jump","dash"]:beat.heard=beat.ready
				elif beat.t>=minf(beat.len,.35) and in_open():beat.heard=lane!=beat.from or beat.do=="stay"
			if beat.do=="stay" and not early() and not beat.has("held"):beat.held=true;beat.heard=in_open()
			if str(beat.do).begins_with("avoid") and not early() and not beat.has("held"):beat.held=true;beat.heard=in_open()
			if beat.heard and beat.t<beat.hit and beat.do not in ["jump","dash","stay"] and not in_open():beat.heard=false
			if beat.ready and beat.hit-beat.t<=.38 and not beat.has("fired"):
				beat.fired=true
				if beat.do=="jump":hop=JUMP
				else:start_dash()
			if beat.t>=beat.until:next_beat()
		"gate":
			if beat.done:
				if beat.react!="" and beat.t>beat.reply_len+.2:
					say(beat.react)
					var meaning=""
					if str(beat.id)=="0":meaning="All good, thanks." if beat.which==0 else "Fine, thank God."
					tell(NAMES[beat.q.who]+"   ·   "+beat.react,meaning,maxf(1.5,clip_len(beat.react)))
					beat.react=""
				if beat.t>=beat.tail and beat.react=="":next_beat()
			elif beat.has("radio") and not beat.cards:
				if beat.t>=beat.len+.25:
					show_cards()
					if beat.model:say(beat.q.replies[0][0])
			elif not beat.cards:
				var hold=beat.len+(2.0 if beat.get("last",false) else .15)
				if beat.t>=hold and (beat.moved or beat.t>=hold+3.5):show_cards()
		"order":
			if beat.done:
				if not beat.good and beat.t>.95 and not beat.has("ouch"):
					beat.ouch=true
					var why="She needed to jump over the low barriers." if beat.low else ("Too high to jump. " if beat.obey==2 else "That lane is blocked. ")+road()
					tell("¡Ay! ¡Eso no!   ·   "+ORDERS[beat.answer][0],why,beat.tail-.95);g.sound("hit")
				if beat.get("ouch",false) and not beat.has("cry") and beat.t>clip_len(ORDERS[beat.obey][0])+.05:beat.cry=true;say("¡Ay! ¡Eso no!")
				if beat.t>=beat.tail:next_beat()
			elif not beat.cards and beat.t>=beat.wait:show_cards()
		"grab":
			if beat.done and beat.t>=beat.tail:next_beat()
		"catch":
			if beat.t>=beat.window:beat.shown=true
			if beat.t>=beat.window+.95:
				if beat.hits>=2 or beat.calls>=(4 if data().plays<3 else 3):beats=[];finish()
				else:call_out()

func body():
	return clampi(int(round(x))+1,0,2)

func touch(p):
	match p.kind:
		"gate":
			if beat.kind=="gate":pass_gate()
			elif beat.kind=="order":pass_order()
		"grab":pass_grab()
		"coin":
			if p.lane==body():
				p.gone=true;gap=maxf(0,gap-.2);coin_run+=1;burst(1)
		"row":
			var blocked=p.block[body()]
			var ok=not blocked or (p.low and hop>.04) or dash>0
			if dash>0 and blocked and not p.low:p.gone=true;burst(12)
			if p.secret and beat.kind=="shout":log_shout(ok)
			if ok:return
			hurt=.7;shake=.18;gap=minf(START_GAP,gap+6);p.gone=true;coin_run=0
			g.sound("hit");g.pulse(.4,.3,.14)

func log_shout(ok):
	var id=str(beat.id);var d=data();var peek=beat.get("peek",false)
	if beat.heard and ok and not peek and not beat.get("guess",false):
		d.heard[id]=mini(1000,times(beat.id)+1)
		heard_now+=1;gap=maxf(0,gap-7);flash=.35;burst(8);g.sound("crit");d.slips.erase(id)
		if twist==5:charge=mini(3,charge+1)
	else:
		# Leave the words up a moment longer when they were missed.
		if beat.stage>=2:beat.until=beat.hit+1.6
		if ok:gap=maxf(0,gap-(4 if beat.heard else 1))
		if peek:return # A requested translation provides no independent recall evidence.
		var n=int(d.slips.get(id,0))+1
		if n>=2:d.heard[id]=maxi(0,times(beat.id)-3);n=0
		if n>0:d.slips[id]=n
		else:d.slips.erase(id)

# Drawing -------------------------------------------------------------------
func size_at(z):
	return 1.0/(1.0+maxf(z,-3.2)*.135)

func at(side,z):
	var k=size_at(z)
	return Vector2(640+side*LANE*k,HORIZON+(FOOT-HORIZON)*k)

func quad(u,a,b,z1,z2,col):
	u.draw_colored_polygon(PackedVector2Array([at(a,z2),at(b,z2),at(b,z1),at(a,z1)]),col)

func street(u):
	var look=PLACES[place]
	u.draw_rect(Rect2(-40,-40,1360,880),Color("#1a1c3d"))
	var sky=u.scene_image("title")
	if sky:
		var w=sky.get_width();var h=sky.get_height()
		u.draw_texture_rect_region(sky,Rect2(-20,-14,1320,HORIZON+20),Rect2(w*.29,h*.02,w*.34,h*.34),look[0])
	u.draw_rect(Rect2(-40,HORIZON,1360,580),Color("#2c2a3f"))
	quad(u,-1.75,1.75,-3,60,look[1])
	var roll=0.0 if g.profile.d.reduce_motion else fposmod(distance,4.0)
	for i in range(17):
		var z=i*4.0-roll-2.0
		if z<60:quad(u,-1.75,1.75,z,z+1.9,look[1].lightened(.09))
	for side in [-.5,.5]:u.draw_line(at(side,60),at(side,-2.6),Color("#ffcf7055"),3)
	for side in [-1.75,1.75]:u.draw_line(at(side,60),at(side,-2.6),Color("#e9b56b"),5)

func houses(u):
	var still=g.profile.d.reduce_motion
	var roll=0.0 if still else fposmod(distance,9.0)
	var first=0 if still else int(floor(distance/9.0))
	var light=PLACES[place][0]*Color(.84,.84,.9)
	for i in range(7,-1,-1):
		var z=i*9.0-roll
		if z<-1.5:continue
		var k=size_at(z)
		for side in [-1,1]:
			var foot=at(side*2.72,z);var w=560*k
			var tint=light.darkened(night()*clampf((z-7)/16,0,.8));tint.a=1
			u.image(g.content.sprite("exterior",HOUSES[posmod((first+i)*2+(1 if side>0 else 0),HOUSES.size())]),Rect2(foot.x-w*.5,foot.y-w*.93,w,w),tint)

func night():
	var kind=beat.get("kind","")
	if kind=="catch":return 1.0
	return clampf(beat.t*4,0,1)*(1.0-clampf((beat.t-beat.hit)*3,0,1)) if kind=="shout" else 0.0

func darkness(u):
	var n=night()
	if n<=0:return
	u.draw_rect(Rect2(-40,-40,1360,880),Color(.04,.02,.12,.3*n))
	for i in range(12):
		var y=at(0,4.5+i*1.7).y
		var top=HORIZON-40-i*13
		u.draw_rect(Rect2(-40,top,1360,y-top),Color(.03,.02,.09,.15*n))

func object(u,name,q,k,wide,fade=1.0):
	var w=wide*k
	u.draw_colored_polygon(oval(q,w*.42,w*.12),Color(0,0,0,.3*fade))
	u.image(g.content.sprite("interior",name),Rect2(q.x-w*.5,q.y-w*.86,w,w*.92),Color(1,1,1,fade))

func prop(u,p):
	var k=size_at(p.z);var fade=clampf((46-p.z)/9,0,1)
	match p.kind:
		"coin":
			var q=at(p.lane-1,p.z)
			u.draw_circle(q-Vector2(0,46*k),13*k,Color(1,.81,.44,fade));u.draw_circle(q-Vector2(0,46*k),7*k,Color(1,.94,.7,fade))
		"row":
			if not p.shown:return
			for i in range(3):
				if p.block[i]:object(u,hazard(p.low),at(i-1,p.z),k,184 if p.low else 246,fade)
		"grab":
			for i in range(3):
				var it=GRABS[beat.items[beat.order[i]]] if beat.has("items") else GRABS[0]
				var q=at(i-1,p.z);var w=190*k
				u.draw_colored_polygon(oval(q,w*.5,w*.14),Color(1,.81,.44,.35*fade))
				u.image(g.content.sprite(it[1],it[2]),Rect2(q.x-w*.5,q.y-w*1.02,w,w),Color(1,1,1,fade))
		"gate":
			for i in range(3):
				var q=at(i-1,p.z);var w=300*k;var lit=beat.get("lit",false) and beat.right==i
				var col=u.GREEN if lit else (u.GOLD if i==lane else Color("#85c7c4"))
				for e in [-.46,.46]:u.draw_line(q+Vector2(w*e,0),q+Vector2(w*e,-250*k),Color(col,.8*fade),maxf(2,9*k))
				if lit or i==lane:u.draw_colored_polygon(PackedVector2Array([q+Vector2(-w*.46,0),q+Vector2(w*.46,0),q+Vector2(w*.46,-190*k),q+Vector2(-w*.46,-190*k)]),Color(col,.17*fade))

func oval(c,a,b):
	var out=PackedVector2Array()
	for i in range(18):out.append(c+Vector2(cos(i*TAU/18)*a,sin(i*TAU/18)*b))
	return out

func reply_cards(u):
	var labels=[]
	for i in range(3):
		if beat.kind=="gate":
			var reply=beat.q.replies[beat.order[i]]
			labels.append([reply[0],reply[1] if beat.helped else ""])
		else:
			var o=ORDERS[beat.offer[beat.order[i]]];labels.append([o[0],o[1] if (data().plays<3 and not beat.get("transfer",false)) or beat.get("helped",false) or g.profile.d.english else ""])
	for i in range(3):
		var lit=beat.get("lit",false) and beat.right==i;var here=i==lane
		var r=Rect2(52+i*397,292 if beat.kind=="gate" else 474,382,74)
		u.box(r,Color("#2f5a44fa") if lit else (Color("#241f3df5") if not here else Color("#463a66fa")),u.GREEN if lit else (u.GOLD if here else Color("#85c7c4aa")),16)
		if lit:u.draw_rect(r.grow(4),u.GREEN,false,4)
		var two=labels[i][1]!=""
		u.centered(labels[i][0],Rect2(r.position+Vector2(8,2),Vector2(366,42 if two else 70)),27,u.LIGHT)
		if two:u.centered(labels[i][1],Rect2(r.position+Vector2(8,42),Vector2(366,28)),18,u.MUTE)
		if here:u.draw_colored_polygon(PackedVector2Array([Vector2(r.get_center().x-14,r.end.y+4),Vector2(r.get_center().x+14,r.end.y+4),Vector2(r.get_center().x,r.end.y+20)]),u.GOLD)

func runner(u):
	var frame=int(clock*(11 if hurt<=0 else 5))%4 if not paused else 0
	var up=sin(clampf(hop/JUMP,0,1)*PI)*128
	var p=Vector2(640+x*LANE,FOOT)
	u.draw_circle(p-Vector2(0,60),175,Color(1,.8,.45,.07+.05*night()))
	u.draw_colored_polygon(oval(p,46-up*.12,13),Color(0,0,0,.35))
	var lean=0.0 if g.profile.d.reduce_motion else (lane-1-x)*18
	if dash>0:
		for i in range(4):u.image(g.content.character("hero",2,frame,g.profile.d.fit),Rect2(p.x-62,p.y-150-up+i*17,124,150),Color(1,.8,.4,.26-i*.05))
	var tint=Color(1,.62,.6) if hurt>0 and (g.profile.d.reduce_motion or int(clock*14)%2==0) else Color.WHITE
	u.image(g.content.character("hero",2,frame,g.profile.d.fit),Rect2(p.x-62+lean,p.y-150-up,124,150),tint)
	if beat.get("ready",false) and not early():u.draw_arc(p-Vector2(0,70),92,0,TAU,40,u.GREEN,4,true)

func shade(u,side,z,big=1.25):
	var q=at(side,z);var k=size_at(z)*big;var frame=int(clock*12)%4
	u.draw_circle(q-Vector2(0,80*k),104*k,Color(.45,.25,.75,.2))
	u.image(g.content.character("hero",2,frame,"feria"),Rect2(q.x-62*k,q.y-150*k,124*k,150*k),Color(.22,.12,.4,.97) if beat.get("kind","")!="catch" else Color(.62,.45,.95))
	u.draw_circle(q+Vector2(50*k,-74*k),34*k,Color(1,.76,.3,.3))
	u.image(g.content.sprite("shopGear","lantern"),Rect2(q+Vector2(32*k,-104*k),Vector2(38*k,56*k)))

func shadow(u):
	if beat.get("kind","")=="catch":
		if beat.shown:shade(u,beat.target-1,2.0 if beat.hit_now else 5.0,1.4)
		return
	shade(u,0.0 if g.profile.d.reduce_motion else sin(clock*1.35)*.7,5.0+gap*.2)

func helper(u):
	if beat.get("kind","")!="order":return
	var z=8.0;var q=at(emily_lane-1,z);var k=size_at(z)*1.25;var frame=int(clock*11)%4
	var up=sin(clampf(emily_hop/JUMP,0,1)*PI)*110*k
	if beat.get("done",false):
		var far=z+maxf(0,(1.0-beat.t))*9.0
		if beat.t<1.0:
			for i in range(3):
				if beat.block[i]:object(u,hazard(beat.low),at(i-1,far),size_at(far),184 if beat.low else 246)
	else:
		for i in range(3):
			if beat.block[i]:object(u,hazard(beat.low),at(i-1,17.0),size_at(17.0),184 if beat.low else 246)
	u.draw_circle(q-Vector2(0,70*k),92*k,Color(1,.8,.45,.16))
	var tint=Color(1,.62,.6) if beat.get("ouch",false) and (g.profile.d.reduce_motion or int(clock*14)%2==0) else Color.WHITE
	u.image(g.content.character("boone",2,frame),Rect2(q.x-62*k,q.y-150*k-up,124*k,150*k),tint)

func face(u,who,r):
	if TINTS.has(who):
		u.draw_circle(r.get_center(),r.size.y*.46,TINTS[who]);u.centered(NAMES[who].trim_prefix("Señorita ").left(1),r,52,u.LIGHT);return
	var pic=g.content.sprite(FACES[who][0],FACES[who][1]) if FACES.has(who) else g.content.portrait({"emily":"boone","abuela":"bell"}.get(who,who))
	u.image(pic,r)

func top_card(u):
	var kind=beat.get("kind","")
	if kind=="gate" and not beat.done:
		var q=beat.q
		u.box(Rect2(52,24,1176,146),Color("#1c1833f7"),u.GOLD if q.elder else Color("#85c7c4"),18)
		face(u,q.who,Rect2(66,30,122,132))
		var tag=NAMES[q.who]
		if q.elder and not beat.seen and not beat.has("radio"):tag+="   ·   usted"
		if beat.get("old",false):tag+="   ·   "+title(beat.id)
		u.txt(tag,Vector2(208,34),19,u.GOLD)
		u.paragraph(q.ask,Vector2(208,60),990,31,u.LIGHT,1)
		if not beat.seen or beat.helped or g.profile.d.english:u.txt(q.ask_en,Vector2(208,99),19,u.MUTE)
		if beat.has("radio") and beat.cards:
			u.txt(q.goal,Vector2(208,128),22,u.GREEN)
			u.box(Rect2(158,220,964,55),Color("#1c1833f5"),u.GOLD)
			var prompt="Try your reply aloud. Pick your words and press RB to call back."
			if beat.model:prompt="¿Y tú? with Andrés.   ¿Y usted? with doña Rosa.   Ask her back."
			if beat.get("miss",false):prompt=beat.correction
			u.centered(prompt,Rect2(164,224,952,46),23,u.GOLD)
		elif beat.get("last",false) and not beat.cards and beat.t>beat.len:u.txt("Say your answer out loud.",Vector2(208,128),23,u.GREEN)
		elif q.goal!="":u.paragraph(q.goal,Vector2(208,128),990,22,u.GREEN,1)
	elif kind=="model":
		u.box(Rect2(180,24,920,112),Color("#1c1833f0"),u.GOLD,18)
		var full=beat.es;var w=u.font.get_string_size(full,HORIZONTAL_ALIGNMENT_LEFT,-1,33).x;var size=33 if w<880 else 26
		var left=640-u.font.get_string_size(full,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x*.5;var done=0.0
		for word in beat.words:
			u.txt(word,Vector2(left,40),size,u.GOLD if beat.t>=beat.len*done/maxf(1,full.length()) else u.LIGHT)
			left+=u.font.get_string_size(word+" ",HORIZONTAL_ALIGNMENT_LEFT,-1,size).x;done+=word.length()+1
		u.centered(beat.en,Rect2(190,86,900,38),22,u.MUTE)
	elif kind=="shout" and beat.t<beat.until:
		var c=caption()
		u.box(Rect2(340,24,600,104),Color("#1c1833f0"),u.GREEN if beat.heard and not early() else u.GOLD,18)
		face(u,beat.who,Rect2(350,30,88,92))
		if c>0:
			u.centered(beat.say,Rect2(440,32 if c>1 else 44,490,56),31,u.LIGHT)
			if c>1:u.centered(beat.en,Rect2(440,84,490,34),20,u.MUTE)
		else:
			for i in range(9):
				var h=10.0+(26*absf(sin(clock*9+i)) if beat.t<beat.len and not g.profile.d.reduce_motion else 0.0)
				u.draw_rect(Rect2(590+i*22,76-h*.5,10,h),u.GOLD)
	elif kind=="grab" and not beat.done:
		u.box(Rect2(340,24,600,104),Color("#1c1833f0"),u.GOLD,18);face(u,"boone",Rect2(350,30,88,92))
		if not spoken(beat.say) or data().plays<4:u.centered(beat.say,Rect2(440,44,490,60),31,u.LIGHT)
		else:u.centered("LB   ·   Hear it again",Rect2(440,44,490,60),22,u.MUTE)
	elif kind=="order" and not beat.done:
		u.box(Rect2(230,24,820,104),Color("#1c1833f0"),u.GOLD,18);face(u,"boone",Rect2(242,30,88,92))
		var practice=beat.get("practice",false)
		var call="¿Qué hago?   /   What should I do?"
		if practice or beat.get("lit",false):
			call=ORDERS[beat.answer][0]+"    "+ORDERS[beat.answer][1]
		u.centered(call,Rect2(340,29,700,44),25,u.LIGHT)
		u.centered(road(),Rect2(340,73,700,39),21,u.GOLD)
		if practice:
			u.box(Rect2(215,222,850,50),Color("#1c1833f7"),u.GREEN)
			u.centered("Move to the words you want to say. RB sends them. Take your time.",Rect2(220,226,840,42),21,u.GREEN)
			var pick=beat.offer[beat.order[lane]]
			var dest=destination(pick)
			var a=at(beat.from-1,8.0)
			var b=at(dest-1,17.0)
			for i in range(1,10):
				var t=i/10.0
				var dot=a.lerp(b,t)-Vector2(0,52*sin(PI*t) if pick==2 else 0)
				u.draw_circle(dot,4,u.GOLD)
			u.draw_arc(b,21,0,TAU,32,u.GOLD,3,true)
	elif kind=="catch":
		u.box(Rect2(230,24,820,112),Color("#1c1833f5"),u.GREEN if beat.hit_now else u.GOLD,18)
		var known=times(beat.id)>=4 and spoken(beat.say) and not beat.shown and not beat.peek and not g.profile.d.english
		u.centered("Where did she go?" if known else beat.say,Rect2(240,30,800,56),32,u.LIGHT)
		u.centered("X   Tackle her before you see her" if known or (data().plays>3 and not beat.peek and not g.profile.d.english) else beat.en+"   ·   X  Tackle",Rect2(240,86,800,40),21,u.MUTE)
		for i in range(2):u.image(g.content.sprite("shopGear","lantern"),Rect2(592+i*52,146,42,56),Color.WHITE if i<beat.hits else Color(.25,.22,.4))

func hud(u):
	if beat.get("kind","")=="catch":return
	u.box(Rect2(300,182,680,28),Color("#120f26e6"),Color("#85c7c455"),10)
	var f=1.0-gap/START_GAP
	if f>.012:u.box(Rect2(304,186,672*f,20),u.GOLD if gap>REACH else u.GREEN,Color.TRANSPARENT,8)
	var line=304+672*(1-REACH/START_GAP)
	u.draw_line(Vector2(line,180),Vector2(line,212),u.LIGHT,3)
	u.centered("La Sombra is in reach" if gap<=REACH else "Closing in",Rect2(300,182,680,28),16,Color("#171226") if f>.56 else u.LIGHT)
	u.box(Rect2(996,182,176,28),Color("#120f26e6"),Color("#85c7c455"),10)
	for i in range(3):u.draw_circle(Vector2(1016+i*32,196),9,u.GOLD if i<charge else Color("#3a3458"))
	u.txt("Dash",Vector2(1112,186),18,u.LIGHT)

func draw(u):
	if phase in ["pick","end"]:card(u);return
	if shake>0 and not g.profile.d.reduce_motion:u.draw_set_transform(Vector2(sin(clock*90)*6,cos(clock*70)*4),0,Vector2.ONE)
	street(u);houses(u);darkness(u)
	var list=props.duplicate();list.sort_custom(func(a,b):return a.z>b.z)
	var drawn=false;var sz=5.0+gap*.2
	for p in list:
		if p.z<=sz and not drawn:shadow(u);drawn=true
		if p.z>-2.4 and p.z<47:prop(u,p)
	if not drawn:shadow(u)
	if beat.get("kind","")=="shout" and beat.hit-beat.t<beat.reveal+.35 and beat.t<beat.hit:
		var z=(beat.hit-beat.t)*cruise();u.draw_line(at(-1.75,z),at(1.75,z),u.GOLD,maxf(2,8*size_at(z)))
	helper(u);runner(u)
	for q in sparks:u.draw_circle(q.p,5,Color(1,.84,.45,clampf(q.t*2,0,1)))
	if place==4:
		for i in range(70):
			var t=0.0 if g.profile.d.reduce_motion else clock
			var p=Vector2(fposmod(149*i-t*115,1280),fposmod(83*i+t*620,740));u.draw_line(p,p+Vector2(-4,18),Color("#b0ebfc66"),2)
	u.draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
	if flash>0 and not g.profile.d.reduce_motion:u.draw_rect(Rect2(0,0,1280,800),Color(1,.86,.5,flash*.16))
	if choosing():reply_cards(u)
	top_card(u);hud(u)
	if note_time>0 and note!="" and not choosing():
		u.box(Rect2(150,224,980,74 if note_en!="" else 48),Color("#1c1833f5"),u.GREEN if hurt<=0 else u.GOLD,12)
		u.centered(note,Rect2(158,226,964,44),26,u.LIGHT)
		if note_en!="":u.centered(note_en,Rect2(158,266,964,28),19,u.MUTE)
	if paused:
		u.draw_rect(Rect2(0,0,1280,800),Color(0,0,0,.55));u.box(Rect2(420,320,440,130),u.DARK,u.GOLD,18)
		u.centered("Paused",Rect2(420,332,440,56),32,u.GOLD);u.centered("A keeps running, B picks another chase",Rect2(430,390,420,40),19,u.LIGHT);return
	if beat.get("kind","")=="catch":u.footer([["← →","Move"],["X","Tackle","hz_x"],["Y","Meaning","hz_y"],["LB","Hear it again","hz_lb"],["B","Pause","hz_b"]])
	elif beat.has("radio") and choosing():u.footer([["← →","Pick words"],["RB","Call back","hz_rb"],["LB","Hear words","hz_lb"],["Y","Show me","hz_y"],["B","Pause","hz_b"]])
	elif beat.has("radio") and beat.done:u.footer([["← →","Move"],["LB","Hear reply","hz_lb"],["B","Pause","hz_b"]])
	elif beat.has("radio"):u.footer([["LB","Hear call","hz_lb"],["Y","Show me","hz_y"],["B","Pause","hz_b"]])
	elif choosing() and beat.get("practice",false):u.footer([["← →","Pick words"],["RB","Tell Emily","hz_rb"],["LB","Repeat","hz_lb"],["Y","Show me","hz_y"],["B","Pause","hz_b"]])
	elif choosing() or (beat.get("kind","")=="gate" and not beat.get("done",false)):u.footer([["← →","Pick a lane"],["RB","Go now","hz_rb"],["LB","Hear it again","hz_lb"],["Y","Show me","hz_y"],["B","Pause","hz_b"]])
	else:u.footer([["← →","Move"],["A","Jump","hz_a"],["X","Dash","hz_x"],["LB","Hear it again","hz_lb"],["Y","Meaning","hz_y"],["B","Pause","hz_b"]])

func card(u):
	u.draw_rect(Rect2(0,0,1280,800),Color("#15122b"))
	var sky=u.scene_image("title")
	if sky:u.draw_texture_rect(sky,Rect2(0,0,1280,800),false,Color(.5,.45,.66))
	u.box(Rect2(190,122,900,540),Color("#1c1833f6"),u.GOLD,24)
	var id=key()
	if phase=="end":
		u.heading("You caught La Sombra!" if caught else "She slipped away",Vector2(236,152),44)
		u.txt("The lantern is safe for tonight." if caught else ("She stayed out of reach. Move on the shouts to fill the bar past the line." if gap>REACH else "You keep every line you learned. Run it again."),Vector2(238,212),22,u.LIGHT)
		u.txt("You moved before you could see it "+str(heard_now)+" of "+str(shouts_now)+" times.",Vector2(238,266),25,u.GREEN)
		u.txt("Ask a friend to greet you. Reply, then ask how it sounded." if id=="0" else "Tonight, say this to somebody:",Vector2(238,334),21,u.MUTE)
		u.paragraph(card_line[0],Vector2(238,366),800,36,u.GOLD,2);u.txt(card_line[1],Vector2(238,454),22,u.LIGHT)
		if not missed.is_empty():u.txt("This one got away from you. It comes back next time.",Vector2(238,498),20,u.MUTE)
		if fresh:u.txt("+20 pesos and an extra dash in town",Vector2(238,560),21,u.GREEN)
		if g.profile.error!="":u.txt(g.profile.error,Vector2(238,596),21,u.GOLD)
		u.footer([["A","Next chase","hz_a"],["X","Same one again","hz_x"],["LB","Hear it","hz_lb"],["B","Explore","hz_b"]] if caught else [["A","Run it again","hz_a"],["LB","Hear it","hz_lb"],["B","Explore","hz_b"]]);return
	u.heading("La Sombra has the lantern",Vector2(236,150),42)
	u.txt("It’s dark ahead. Your friends can see. Move when they shout.",Vector2(238,208),23,u.LIGHT)
	u.txt(("Family night" if is_family(id) else "Street chase")+"   ·   "+str(spot+1)+" of "+str(order_list.size()),Vector2(238,266),20,u.MUTE)
	u.txt(title(id),Vector2(238,294),36,u.GOLD)
	var n=int(id.trim_prefix("f"));var t=[0,1,3,4,0,1,3,4][n] if is_family(id) else n%6
	if data().plays<1:t=0
	elif t==3 and data().plays<3:t=4 if data().plays>1 else 0
	u.txt(TWISTS[t],Vector2(238,356),25,u.LIGHT);u.txt("Listen to Andrés first. Move when you hear a direction." if id=="0" else TWIST_EN[t],Vector2(238,390),20,u.MUTE)
	var m=model(id)
	u.txt(("You   ·   " if id=="0" else "")+m[0],Vector2(238,440),28,u.LIGHT);u.txt(m[1],Vector2(238,476),20,u.MUTE)
	var back=due().size()
	if back>0:u.txt(("A line" if back==1 else "Two lines")+" from another day will come back in this run.",Vector2(238,522),20,u.GREEN)
	for i in range(order_list.size()):
		var r=data().runs.get(order_list[i],{})
		u.draw_circle(Vector2(244+i*21.4,590),8 if i==spot else 5,u.GREEN if r.get("clean",0)>0 else (u.GOLD if not r.is_empty() else (Color("#8c5a6b") if is_family(order_list[i]) else Color("#5b5480"))))
	u.footer([["A","Run","hz_a"],["← →","Pick a chase"],["LB","Hear it","hz_lb"],["X","Write instead","hz_x"],["B","Explore","hz_b"]])
