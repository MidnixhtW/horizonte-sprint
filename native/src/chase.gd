extends RefCounted
# La Sombra stole the lantern, so the street ahead is dark. Friends see what you can't and shout.
# Understanding the shout is the dodge. Replies, orders to Emily and the final catch work the same way.
# This board is the La Sombra section of Órdenes de hoy (src/orders.gd): one rank for the whole
# game (src/escalera.gd), one ceremony, and B returns to the hub when it was opened from there.
const Escalera=preload("res://src/escalera.gd")
const Orders=preload("res://src/orders.gd")
const HORIZON=262.0
const FOOT=668.0
const LANE=318.0
const START_GAP=100.0
const REACH=40.0
const JUMP=.80
const GATE_SPEED=11.0
const NAMES={"rivera":"Andrés","boone":"Emily","marsh":"Doña Rosa","vega":"Camilo","bell":"Abuela Carmen","ruiz":"Padre Juan","regente":"El Regente","rina":"Señorita Rina","tachi":"Tía Tachi","tari":"Tari","fredo":"Fredo","emily":"Emily","abuela":"Abuela Carmen"}
const FACES={"tachi":["portA","lee"],"fredo":["portB","torres"]}
const CALL=["rina","tachi"]
# Street calls on the radio (the opening chase): Spanish first, the English sub-line under it.
const RADIO_PROMPT=[["Dilo en voz alta. Elige tus palabras y RB para responder.","Try your reply aloud. Pick your words and press RB to call back."],["¿Y tú? con Andrés.   ¿Y usted? con doña Rosa.   Devuélvele la pregunta.","“¿Y tú?” with your friend, “¿Y usted?” to show respect. Ask her back."]]
const PRACTICE_PROMPT=["Ve a las palabras que quieres decir. RB se las manda. Sin prisa.","Move to the words you want to say. RB sends them. Take your time."]
const TINTS={"rina":Color("#8c5a6b"),"tari":Color("#4f7a66")}
const HOUSES=["house","townhouse","cafe","market","workshop","culture"]
const TWISTS=["Voces","Con Emily","El encargo","¡No, no!","Ella responde","Carrera"]
const TWIST_EN=["Move when they shout. They can see what you can't.","Emily runs ahead. She does exactly what you tell her.","Grab what they ask for.","Listen to the end. They change their minds.","La Sombra throws things back at you.","Faster. Every shout you catch gives you a dash."]
const TWIST_ES=["Muévete cuando griten. Ellos ven lo que tú no ves.","Emily va adelante y hace justo lo que le digas.","Agarra lo que te pidan.","Escucha hasta el final. A veces cambian de idea.","La Sombra también te tira cosas.","Más rápido. Cada grito que entiendas te da un impulso."]
# Kind of chase, Spanish first with the English under it.
const KIND=[["En la calle","Street chase"],["Noche en familia","Family night"]]
const COUNTS=[[8,1,3,0],[5,2,3,0],[5,0,3,2],[7,1,2,0],[8,1,2,0],[9,0,2,0]]
const PLACES=[[Color(.86,.78,.94),Color("#57506b"),["barrel","cart"]],[Color(1,.82,.66),Color("#6b5650"),["chair","table"]],[Color(.68,.8,1),Color("#4c5a70"),["plant","cart"]],[Color(.86,.64,.95),Color("#594668"),["crate","chest"]],[Color(.62,.74,.76),Color("#465458"),["barrel","cart"]]]
# Shouts join in this order, two more once the last ones have each been met three times. "Sigue derecho" waits until derecha is easy.
const UNLOCK=[[0,3,9],[6,10],[15,17],[21,12],[16,18],[1,4],[7,13],[19,20],[22,11],[2,5],[8,14]]
const ORDERS=[["¡Emily, a la izquierda!","Emily, to the left!"],["¡Emily, a la derecha!","Emily, to the right!"],["¡Emily, salta!","Emily, jump!"],["¡Emily, quédate ahí!","Emily, stay there!"]]
const GRABS=[["farol","shopGear","lantern","¡Agarra el farol!","Grab the lantern!"],["sombrero","shopGear","hat","¡Agarra el sombrero!","Grab the hat!"],["mochila","shopGear","pack","¡Agarra la mochila!","Grab the backpack!"],["silla","interior","chair","¡Agarra la silla!","Grab the chair!"],["planta","interior","plant","¡Agarra la planta!","Grab the plant!"],["campana","interior","bell","¡Agarra la campana!","Grab the bell!"],["perro","shopPets","dog","¡Sigue al perro!","Follow the dog!"],["gato","shopPets","cat","¡Sigue al gato!","Follow the cat!"],["burro","shopPets","donkey","¡Sigue al burro!","Follow the donkey!"]]
const WAITS=[1,3,7,21]
# A missed shout never lowers what you have heard. Each slip only brings that shout back sooner, up to five.
const SLIP_CAP=5
# A missed question leaves Para repasar after an unhelped right answer on two different days.
const WOUND_DAYS=2
# Lines from another day share two places in each chase, Para repasar first.
const OLD_SLOTS=2
# Mirror: after two clean tackles on one pair it comes back with its clauses swapped. From four on, the two forms take turns.
const MIRROR=2
const PAIR_CAP=100
# The board: eleven barrios of Cartagena, one per row of new shouts. Each ends on its boss chase.
const BARRIOS=["Getsemaní","San Diego","La Matuna","Manga","Bocagrande","El Cabrero","Crespo","Pie de la Popa","Torices","Castillogrande","Marbella"]
# Barrio titles, one step for every two ribbons. The last one needs all eleven.
const RANKS=["Turista","Recién llegado","Vecino","Del barrio","De la casa","Costeño adoptivo","Hijo de La Heroica"]
const RANK_EN=["Tourist","Just arrived","Neighbour","From the barrio","One of the family","Adopted coastal local","Son of La Heroica"]
# A ribbon needs the barrio boss caught with at most this many missed answers.
const RIBBON_MISSES=2
# The rematch: his second phase only, Spanish only, a tighter catch. It pays a gold edge and nothing else.
const ELITE_SHOUTS=6
const ELITE_GAP=70.0
const ELITE_WINDOW=1.1
const CEREMONY=4.5
const RIBBON_INK=[Color("#f2cf87"),Color("#c8553d"),Color("#3f8f5f"),Color("#3b6ea8"),Color("#a04a7a"),Color("#4f9a94"),Color("#d98b3a")]
# The end card under the heading: caught, out of reach, or slipped away.
const END_SUB=[["El farol está a salvo esta noche.","The lantern is safe for tonight."],["Se quedó lejos. Muévete con los gritos para llenar la barra.","She stayed out of reach. Move on the shouts to fill the bar."],["Te quedas con todo lo que aprendiste. Corre otra vez.","You keep every line you learned. Run it again."]]
const WHY={"next":["Sigue","Next up"],"due":["Para hoy","Back again today"],"family":["Noche en familia","Family night"]}
# One phrase to take along. The same three are offered for a chase every time, so it is a choice and never luck.
const PERKS=[["Espera un momento.","Wait a moment.","The first thing you run into waits for you."],["Más despacio, por favor.","Slower, please.","Every shout gives you half a second more."],["¡Ya voy!","I’m coming!","Start fifteen steps closer."],["¿Cómo?","Sorry, what?","Your first wrong answer doesn’t count."],["¡Dale!","Let’s go!","Start with two dashes."]]
# La Torre: three chases in a row. Before each floor you take one relic of three, and you keep it to the top.
# The relics are the five phrases above and these three. Relic numbers go on from the phrases: 5, 6 and 7.
const RELIC_MORE=[["Ida y vuelta","Interleaver","One more dash each time a question switches between the street and the family."],["Punto débil","Weak point","Your three most missed lines in Para repasar pull you five steps closer when you get them right."],["Cañón de vidrio","Glass cannon","No ¿Cómo? to save you, but every right answer pulls you half again as far."]]
# What each relic does, in Spanish, in relic order: the five phrases, then the three relics.
const RELIC_ES=["Lo primero que te encuentres te espera.","Cada grito te da medio segundo más.","Arrancas quince pasos más cerca.","Tu primer error no cuenta.","Arrancas con dos impulsos.","Un impulso más cada vez que la pregunta pasa de la calle a la familia.","Tus tres líneas más falladas de Para repasar te acercan cinco pasos más cuando las aciertas.","Sin ¿Cómo? que te salve, pero cada acierto te acerca la mitad más."]
const TOWER_FLOORS=3
# The offer for floor f is the relics (f*3+k)%8 for k=0,1,2, skipping one you already hold. Never luck, and no shop.
const TOWER_STEP=3
# Clearing it pays this once per real day. Climbing again the same day still stamps every line.
const TOWER_PAY=30
# La Torre opens once this many different chases have been caught.
const TOWER_NEEDS=3
const WEAK_LINES=3
const WEAK_GAIN=5.0
const GLASS=1.5
const NOTES=["Elders say tú to you and call you mijo. You answer with usted: ¿Y usted? Say Con permiso as you step into someone’s home.",
	"Me quedo = I’m staying. La quiero mucho = I love her very much. La stands for Emily and goes before the verb.",
	"Todavía no = not yet. Estaba deliciosa uses estaba because you’re describing how the food was, not something that happened once.",
	"A tinto is a small black coffee. Aquí tiene = here you go, said with usted. Ya estoy lleno = I’m full now.",
	"¿Me lo repite? asks an elder to say it again. Más despacio = slower. Nobody minds being asked.",
	"¿Le ayudo? offers help to an elder. Se lo llevo = I’ll take it to her. Le turns into se before lo.",
	"Me encanta = I love it, for things and music. ¿Me enseñas? = will you teach me, said to a friend.",
	"Vuelvo pronto = I’ll be back soon. Si Dios quiere = God willing. People here say it about any plan."]
var g
var rows=[]
var family=[]
var shouts=[]
var pairs=[]
var boss_lines=[]
var swings=[]
var regente={}
var counter=0.0
var flinch=0.0
var boss_on=false
var boss_hp=100.0
var boss_fell=false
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
var wounds_added=0
# Gates and orders where you pressed Y to light the right card. They count against the ribbon like misses.
var helps=0
var wounds_healed=0
var caught=false
var fresh=false
var card_line=[]
var emily_lane=1
var emily_hop=0.0
var run_time=0.0
var slow_time=0.0
var today=-1
var explain=false
var perk=-1
var used={}
var draft=[]
var tower=false
var tower_floor=0
var tower_ids=[]
var relics=[]
var offer=[]
var tower_served=[]
var tower_result=""
var tower_paid_now=false
var tower_stamped=0
var last_side=-1
var weak=[]
var weak_used=[]
var draft_at=1
var barrios=[]
var barrio_at={}
var elite=false
var ceremony=0.0
var new_ribbon=-1
var new_gold=-1
var cer_es=""        # set by orders.gd for a rank-up from any mode (a Nivel closed)
var cer_en=""
var from_orders=false
var rng=RandomNumberGenerator.new()

func _init(game):
	g=game

func load_data():
	rows=g.content.read_json("chase",[])
	var more=g.content.read_json("chase_family",{})
	family=more.get("family",[]);shouts=more.get("shouts",[]);pairs=more.get("pairs",[]);boss_lines=more.get("boss",[]);swings=more.get("swings",[]);regente=more.get("regente",{})
	order_list=[]
	var nights=family.size()/3
	for i in range(maxi(30,nights)):
		if i<30:order_list.append(str(i))
		if i<nights:order_list.append("f"+str(i))
	make_barrios()

# Split the chases, in order, into eleven barrios. Each barrio but the last closes on a boss chase,
# and the split keeps the barrios as even in size as the bosses allow. The same data always gives the same board.
func make_barrios():
	barrios=[];barrio_at={}
	var n=order_list.size();var k=BARRIOS.size();var bosses=[]
	for i in range(n):
		if is_boss(order_list[i]):bosses.append(i)
	var ends=[]
	if bosses.size()>=k:
		var avg=float(n)/k;var cost=[];var back=[]
		for j in range(k-1):
			cost.append([]);back.append([])
			for m in range(bosses.size()):
				var low=INF;var from=-1
				if j==0:low=pow(bosses[m]+1-avg,2)
				else:
					for p in range(m):
						if cost[j-1][p]==INF:continue
						var c=cost[j-1][p]+pow(bosses[m]-bosses[p]-avg,2)
						if c<low:low=c;from=p
				cost[j].append(low);back[j].append(from)
		var best=INF;var last=-1
		for m in range(bosses.size()-1):
			if cost[k-2][m]==INF:continue
			var c=cost[k-2][m]+pow(n-1-bosses[m]-avg,2)
			if c<best:best=c;last=m
		var walk=last
		for j in range(k-2,-1,-1):
			if walk<0:break
			ends.push_front(bosses[walk]);walk=back[j][walk]
	if ends.size()!=k-1:
		ends=[]
		for j in range(k-1):ends.append(int(round((j+1)*float(n)/k))-1)
	var start=0
	for j in range(k):
		var stop=ends[j] if j<k-1 else n-1
		var ids=order_list.slice(start,stop+1)
		var boss=""
		for id in ids:
			if is_boss(id):boss=id
		if j<k-1 and start<=stop and is_boss(order_list[stop]):boss=order_list[stop]
		barrios.append({"name":BARRIOS[j],"ids":ids,"boss":boss})
		for id in ids:barrio_at[id]=j
		start=stop+1

static func restore(raw):
	var out={"plays":0,"runs":{},"heard":{},"slips":{},"wounds":{},"pair_heard":{},"pair_clean":{},"ribbons":{},"gold":{},"tower":{"best":0,"clears":0,"paid":-1,"seals":{}},"esc":Escalera.fresh(),"orders":Orders.restore_state({})}
	if not raw is Dictionary:return out
	# Ribbons, one per barrio. A gold edge only counts on a ribbon you already have.
	for box in ["ribbons","gold"]:
		var src=raw.get(box,{})
		if src is Dictionary:
			for i in range(BARRIOS.size()):
				var v=src.get(str(i),0)
				if (v is int or v is float) and v>0 and (box=="ribbons" or out.ribbons.has(str(i))):out[box][str(i)]=1
	var n=raw.get("plays",0)
	if n is int or n is float:out.plays=clampi(int(n),0,100000)
	for box in ["heard","slips"]:
		var src=raw.get(box,{})
		if src is Dictionary:
			for i in range(200):
				var v=src.get(str(i),0)
				if (v is int or v is float) and v>0:out[box][str(i)]=clampi(int(v),0,SLIP_CAP if box=="slips" else 1000)
	# Per pair: how often each was against went line was heard, and how many clean tackles it got.
	for box in ["pair_heard","pair_clean"]:
		var src=raw.get(box,{})
		if src is Dictionary:
			for i in range(PAIR_CAP):
				var v=src.get(str(i),0)
				if (v is int or v is float) and v>0:out[box][str(i)]=clampi(int(v),0,1000)
	# Para repasar: every missed question, kept until it is answered unhelped on two different days.
	var hurt_box=raw.get("wounds",{})
	if hurt_box is Dictionary:
		for i in range(94):
			var id=str(i) if i<30 else "f"+str(i-30)
			for w in range(3 if i>=30 else 2):
				var v=hurt_box.get(id+":"+str(w),null)
				if not v is Dictionary:continue
				var row={}
				for k in [["miss",1,1000],["days",0,1],["last",-1,10000000],["at",0,10000000]]:
					var q=v.get(k[0],k[1])
					row[k[0]]=clampi(int(q),k[1],k[2]) if q is int or q is float else k[1]
				out.wounds[id+":"+str(w)]=row
	# La Torre: the best floor reached, how often it was cleared, the last day it paid, and a stamp per line it served.
	var tw=raw.get("tower",{})
	if tw is Dictionary:
		for k in [["best",0,TOWER_FLOORS],["clears",0,100000],["paid",-1,10000000]]:
			var q=tw.get(k[0],out.tower[k[0]])
			out.tower[k[0]]=clampi(int(q),k[1],k[2]) if q is int or q is float else out.tower[k[0]]
		var seals=tw.get("seals",{})
		if seals is Dictionary:
			for i in range(94):
				var id=str(i) if i<30 else "f"+str(i-30)
				for w in range(3 if i>=30 else 2):
					var v=seals.get(id+":"+str(w),null)
					if v is int or v is float:out.tower.seals[id+":"+str(w)]=clampi(int(v),0,10000000)
	# The ladder (escalera v3) and the hub's coins and daily tasks. An old save seeds its rank from its ribbons.
	out["esc"]=Escalera.restore(raw.get("esc"),mini(RANKS.size()-1,out.ribbons.size()/2+(1 if out.ribbons.size()>=BARRIOS.size() else 0)))
	out["orders"]=Orders.restore_state(raw.get("orders"))
	var runs=raw.get("runs",{})
	if not runs is Dictionary:return out
	var ids=[]
	for i in range(30):ids.append(str(i))
	for i in range(64):ids.append("f"+str(i))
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

# A family night with a line marked "hold" waits for a new recording and is never offered or run.
func held(id):
	if not is_family(id):return false
	var n=int(str(id).substr(1))
	for k in range(3):
		if n*3+k<family.size() and family[n*3+k] is Dictionary and family[n*3+k].has("hold"):return true
	return false

# The next chase from spot in steps of dir that is not held.
func step_spot(from,dir):
	var n=order_list.size()
	if n==0:return from
	var s=from
	for _i in range(n):
		s=posmod(s+dir,n)
		if not held(order_list[s]):return s
	return from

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
		# "model" on a night's first line names which of its three replies to show, when the first one waits for a new recording.
		var n=int(str(id).substr(1))*3;var k=clampi(int(family[n].get("model",0)),0,2)
		var f=family[n+k]
		return [f.reply,f.reply_en]
	var r=g.coast.rows[int(id)]
	return [r.example,r.en]

func recommend():
	for i in range(order_list.size()):
		if not held(order_list[i]) and not data().runs.has(order_list[i]):return i
	if spot<order_list.size() and held(order_list[spot]):return step_spot(spot,1)
	return spot

func is_due(id):
	var r=data().runs.get(id,{})
	return not r.is_empty() and day()-int(r.stamp)>=WAITS[int(r.step)]

func due():
	var out=[]
	for id in order_list:
		if id!=key() and not held(id) and is_due(id):out.append(id)
	out.sort_custom(func(a,b):return is_family(a) and not is_family(b))
	return out.slice(0,OLD_SLOTS)

# The barrio board ----------------------------------------------------------
func barrio_of(id):
	return int(barrio_at.get(str(id),-1))

func is_barrio_boss(id):
	var b=barrio_of(id)
	return b>=0 and str(barrios[b].boss)!="" and str(barrios[b].boss)==str(id)

func ribbon_box(box):
	if not data().has(box) or not data()[box] is Dictionary:data()[box]={}
	return data()[box]

static func rank_of(n):
	return mini(RANKS.size()-1,int(n)/2+(1 if int(n)>=BARRIOS.size() else 0))

# One rank for the whole game: the best of the ladder (Niveles closed) and these ribbons.
func rank():
	return Escalera.rank(g.profile.d)

# How many chases you have remembered at least once on a later day (step 1 or more).
func ready_count():
	var n=0
	for id in order_list:
		if not held(id) and int(data().runs.get(id,{}).get("step",0))>=1:n+=1
	return n

# Chases that can be run now: every chase but the held family nights.
func live_count():
	var n=0
	for id in order_list:
		if not held(id):n+=1
	return n

func readiness():
	return roundi(100.0*ready_count()/maxf(1,live_count()))

# Órdenes de hoy: at most three cards, the same for the same save. The next new chase,
# one chase that is due back (family nights first), and the next family night not played yet.
func orders():
	var out=[];var used=[]
	if order_list.is_empty():return out
	var next=order_list[recommend()]
	out.append({"id":next,"why":"next"});used.append(next)
	var found=false
	for fam in [true,false]:
		if found:break
		for id in order_list:
			if is_family(id)==fam and not id in used and not held(id) and is_due(id):
				out.append({"id":id,"why":"due"});used.append(id);found=true;break
	for id in order_list:
		if is_family(id) and not id in used and not held(id) and not data().runs.has(id):
			out.append({"id":id,"why":"family"});break
	return out

func can_rematch(id=null):
	if id==null:id=key()
	return is_barrio_boss(id) and ribbon_box("ribbons").has(str(barrio_of(id)))

func start_rematch():
	if not can_rematch():return false
	elite=true;perk=-1;explain=false;tower=false;relics=[];begin()
	return true

# A ribbon for the barrio boss, a gold edge for the rematch, and the ceremony when the title goes up.
func award(id):
	if not caught or not is_barrio_boss(id):return
	var k=str(barrio_of(id))
	if elite:
		if ribbon_box("ribbons").has(k) and not ribbon_box("gold").has(k):
			ribbon_box("gold")[k]=1;new_gold=int(k)
		return
	if ribbon_marks()>RIBBON_MISSES or ribbon_box("ribbons").has(k):return
	var was=rank()
	ribbon_box("ribbons")[k]=1;new_ribbon=int(k)
	if rank()>was:
		ceremony=CEREMONY;cer_es="";cer_en=""
		Escalera.ack(g.profile.d)

# Misses plus the times you asked Y to light the answer. A ribbon needs two or fewer.
func ribbon_marks():
	return missed.size()+helps

# La Torre ------------------------------------------------------------------
# One relic per floor, kept to the top. A relic you hold works once per floor and never stacks.
func holds(r):
	return perk==r or (tower and r in relics)

func relic(i):
	return PERKS[i] if i<PERKS.size() else RELIC_MORE[i-PERKS.size()]

func relic_es(i):
	return RELIC_ES[i] if i>=0 and i<RELIC_ES.size() else ""

static func relic_total():
	return PERKS.size()+RELIC_MORE.size()

# The three relics floor f offers: (f*3+k)%8 for k=0,1,2, stepping past any you already hold.
func tower_offer(f,held=[]):
	var out=[];var j=0
	while out.size()<3 and j<relic_total()*2:
		var r=posmod(f*TOWER_STEP+j,relic_total());j+=1
		if not r in held and not r in out:out.append(r)
	return out

func tower_box():
	if not data().has("tower") or not data().tower is Dictionary:data().tower={}
	var t=data().tower
	for k in ["best","clears"]:
		if not t.has(k):t[k]=0
	if not t.has("paid"):t.paid=-1
	if not t.has("seals") or not t.seals is Dictionary:t.seals={}
	return t

func can_tower():
	return data().runs.size()>=TOWER_NEEDS

# Today's three floors: a street chase, a family night, then El Regente. Chases you have caught,
# turned by the real day, so the same day always gives the same tower.
func tower_today():
	var street=[];var fam=[];var boss=[]
	for id in order_list:
		if not data().runs.has(id) or held(id):continue
		if is_boss(id):boss.append(id)
		elif is_family(id):fam.append(id)
		else:street.append(id)
	if street.is_empty():street=["0"]
	if fam.is_empty():fam=["f0"]
	if boss.is_empty():boss=["4"]
	var d=day()
	return [street[posmod(d,street.size())],fam[posmod(d,fam.size())],boss[posmod(d,boss.size())]]

# From the world: the board, then straight to the tower card.
func open_tower():
	open()
	if g.mode=="chase":start_tower()

func start_tower():
	phase="tower";explain=false;tower=false;relics=[];tower_ids=tower_today()

func climb():
	if not can_tower():return false
	tower=true;tower_floor=1;relics=[];tower_served=[];tower_result="";tower_paid_now=false;tower_stamped=0;last_side=-1;elite=false;perk=-1
	tower_ids=tower_today();relic_pick()
	return true

func relic_pick():
	offer=tower_offer(tower_floor,relics);draft_at=1;phase="relic";explain=false
	say(relic(offer[draft_at])[0])

func take_relic():
	var r=offer[draft_at]
	if not r in relics:relics.append(r)
	spot=order_list.find(tower_ids[tower_floor-1]);perk=-1;elite=false;begin()

# After each floor: the next relic, the top, or the climb ends. A lost floor takes nothing you learned.
func tower_after():
	var t=tower_box()
	if not caught:
		tower_result="lost";return
	t.best=maxi(int(t.best),tower_floor)
	if tower_floor<TOWER_FLOORS:
		tower_result="floor";return
	tower_result="clear";t.clears=mini(100000,int(t.clears)+1);tower_stamped=0
	for k in tower_served:
		if wound_ok(k):t.seals[k]=day();tower_stamped+=1
	if int(t.paid)!=day():
		t.paid=day();g.profile.d.cash+=TOWER_PAY;tower_paid_now=true

# Punto débil: the lines in Para repasar you have missed most, oldest first on a tie.
func weak_lines():
	var list=wound_list();var box=wounds();var first={}
	for i in range(list.size()):first[list[i]]=i
	list.sort_custom(func(a,b):
		if int(box[a].miss)!=int(box[b].miss):return int(box[a].miss)>int(box[b].miss)
		return first[a]<first[b])
	return list.slice(0,WEAK_LINES)

func wounds():
	if not data().has("wounds") or not data().wounds is Dictionary:data().wounds={}
	return data().wounds

func wound_key(id,which):
	return str(id)+":"+str(which)

func wound_ok(k):
	var parts=str(k).split(":")
	if parts.size()!=2 or not parts[1].is_valid_int():return false
	var id=parts[0];var w=int(parts[1])
	if is_family(id):
		var n=id.substr(1)
		return n.is_valid_int() and int(n)>=0 and int(n)*3+2<family.size() and w>=0 and w<=2
	return id.is_valid_int() and int(id)>=0 and int(id)<30 and w>=0 and w<=1

# Para repasar, oldest first, then the ones missed most. Never chance: the same save always gives the same list.
func wound_list():
	var out=[]
	for k in wounds():
		if wound_ok(k):out.append(k)
	var box=wounds()
	out.sort_custom(func(a,b):
		if int(box[a].at)!=int(box[b].at):return int(box[a].at)<int(box[b].at)
		if int(box[a].miss)!=int(box[b].miss):return int(box[a].miss)>int(box[b].miss)
		return a<b)
	return out

func wound(id,which):
	var k=wound_key(id,which)
	if wounds().has(k):
		var w=wounds()[k];w.miss=mini(1000,int(w.miss)+1)
		return false
	wounds()[k]={"miss":1,"days":0,"last":-1,"at":day()}
	return true

# Only an unhelped right answer counts, and only once a day.
func heal(id,which):
	var k=wound_key(id,which)
	if not wounds().has(k):return false
	var w=wounds()[k]
	if int(w.last)==day():return false
	w.days=int(w.days)+1;w.last=day()
	if w.days>=WOUND_DAYS:
		wounds().erase(k);return true
	return false

# The two places for lines from another day: Para repasar first, then the lines that are due.
func olds(id=null):
	if id==null:id=key()
	var out=[];var used=[str(id)]
	for k in wound_list():
		if out.size()>=OLD_SLOTS:break
		var parts=k.split(":")
		if parts[0] in used or held(parts[0]):continue
		used.append(parts[0]);out.append({"id":parts[0],"which":int(parts[1]),"wound":true,"due":is_due(parts[0])})
	for d in due():
		if out.size()>=OLD_SLOTS:break
		if d in used:continue
		used.append(d);out.append({"id":d,"which":-1,"wound":false,"due":true})
	return out

func old_gate(o):
	var which=o.which if o.which>=0 else rng.randi_range(0,2 if is_family(o.id) else 1)
	return {"kind":"gate","id":o.id,"which":which,"old":true,"wound":o.wound,"due":o.due}

func clip_len(text):
	if g.profile.d.voice and g.content.voices.has(text):
		var m=g.content.voices[text]
		if m.size()>2 and m[2]!=null:return maxf(.3,float(m[2])-float(m[1]))
	return .35+.07*str(text).length()

func spoken(text):
	return g.profile.d.voice and g.content.voices.has(text)

func open(initial=false):
	if rows.size()!=30 or family.size()<24 or family.size()%3!=0 or shouts.size()<27 or g.coast.rows.size()!=30:return
	from_title=initial
	g.coast.notice=0;g.toast_timer=0;g.input_delay=.16
	g.mode="chase";phase="pick";paused=false;explain=false;perk=-1;elite=false;ceremony=0.0;spot=recommend();tower=false;relics=[]
	from_orders=false
	g.profile.d.air.intro=true
	g.checkpoint()

# Opened from Órdenes de hoy: same board, on the chase the hub pointed at, and B goes back to the hub.
func open_from_orders(id=""):
	open()
	if g.mode!="chase":return false
	from_orders=true
	if str(id)!="" and order_list.has(str(id)) and not held(str(id)):spot=order_list.find(str(id))
	return true

func pool():
	var ids=[]
	for i in range(mini(UNLOCK.size(),data().plays+1)):
		if i>0 and UNLOCK[i-1].any(func(s):return times(s)<3):break
		ids.append_array(UNLOCK[i])
	if times(3)>=3 and data().plays>2:ids.append(23)
	return ids

func times(id):
	return int(data().heard.get(str(id),0))

func slips(id):
	return int(data().slips.get(str(id),0))

# How familiar a line feels right now: what you have heard, less two for each recent slip. Unlocks still read times().
func feel(id):
	return maxi(0,times(id)-2*slips(id))

func begin():
	phase="run";clock=0;lane=1;x=0;hop=0;want_jump=0;hurt=0;dash=0;charge=0;shake=0;freeze=0;slow=0
	gap=START_GAP;speed=9;distance=0;props=[];note="";note_en="";note_time=0;flash=0;sparks=[];coin_run=0
	assisted_or_missed=false;heard_now=0;shouts_now=0;last_shout=-1;stays=0;missed=[];helps=0;wounds_added=0;wounds_healed=0;caught=false;fresh=false;beat={};act=0
	emily_lane=1;emily_hop=0;run_time=0;slow_time=0;paused=false;ceremony=0.0;new_ribbon=-1;new_gold=-1
	if elite:perk=-1
	if held(key()):spot=step_spot(spot,1)
	var id=key();var n=int(str(id).trim_prefix("f"))
	place=n%5
	twist=[0,1,3,4][n%4] if is_family(id) else n%6
	if data().plays<1:twist=0
	elif twist==3 and data().plays<3:twist=4 if data().plays>1 else 0
	if is_boss(id):twist=0
	counter=0;flinch=0;boss_on=false;boss_hp=100.0;boss_fell=false
	card_line=model(id)
	used={};weak_used=[];weak=weak_lines() if holds(6) else []
	if not tower:last_side=-1
	# Each relic works once per floor: holding it never stacks, and the street starts fresh on every floor.
	if holds(2):gap=START_GAP-15
	if holds(4):charge=2
	if tower and not relics.is_empty():tell(relic(relics[-1])[0],relic(relics[-1])[2],3.0)
	elif perk>=0:tell(PERKS[perk][0],PERKS[perk][2],3.0)
	if elite:gap=ELITE_GAP
	build(id)
	g.input_delay=.16
	if not g.test_mode:g.play_music("battle")

# After the first chase, choose a phrase before each run.
func to_draft():
	elite=false
	if data().plays<1:
		perk=-1;begin();return
	var n=int(str(key()).trim_prefix("f"))
	draft=[n%5,(n+1)%5,(n+3)%5];draft_at=1;perk=-1;phase="draft";explain=false
	say(PERKS[draft[draft_at]][0])

func build(id):
	beats=[]
	if elite:
		# Rematch: only his second phase, then the catch. No questions, nothing from another day.
		beats.append({"kind":"model","es":regente.intro,"en":regente.intro_en,"act":2,"regente":true})
		for i in range(ELITE_SHOUTS):beats.append({"kind":"shout","act":2,"boss":2})
		beats.append({"kind":"model","es":regente.beaten,"en":regente.beaten_en,"act":2,"regente":true,"down":true})
		beats.append({"kind":"catch"})
		return
	var c=COUNTS[twist].duplicate()
	if is_family(id):c[2]=3
	var boss=is_boss(id)
	var old=olds(id)
	if not old.is_empty():beats.append(old_gate(old[0]))
	# Relevo: the first run of the opening chase models tú with Andrés, rehearses Emily's
	# commands on a safe street, then changes the road and the caller (usted, Camilo, Padre Juan).
	var intro=str(id)=="0" and not data().runs.has(str(id))
	if intro:
		var q=question(id,0)
		beats.append({"kind":"model","es":q.ask,"en":"Andrés   ·   "+q.ask_en})
	beats.append({"kind":"model","es":card_line[0],"en":("With your friend Andrés, “tú” means “you”.   " if intro else "")+card_line[1]})
	var turn=rng.randi_range(0,1) if intro else -1
	var asks=[[id,0],[id,1],[id,2 if is_family(id) else 0]]
	if c[2]==2:asks=[[id,0],[id,1]]
	var kind="no" if twist==3 else "shout"
	for i in range(3):beats.append({"kind":"shout","act":0})
	if not boss:beats.append({"kind":"row","n":2,"act":0})
	beats.append({"kind":"gate","id":asks[0][0],"which":asks[0][1]})
	if data().plays>=1:beats.append({"kind":"swing","act":1})
	var left=c[0]-3;var emily=c[1];var grabs=c[3];var fixes=3 if twist==3 else 0
	var middle=ceili(left*.5)
	if boss:
		# He says every attack before it lands. Learn his pattern and the street stays yours.
		beats.append({"kind":"model","es":regente.intro,"en":regente.intro_en,"act":1,"regente":true})
		for i in range(4):beats.append({"kind":"shout","act":1,"boss":1})
	else:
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
		if intro:beats.append({"kind":"gate","id":"0","which":1,"radio":"marsh"})
		else:beats.append({"kind":"gate","id":asks[1][0],"which":asks[1][1]})
	if old.size()>1:beats.append(old_gate(old[1]))
	if boss:
		# Second phase: Emily reads his habit against what he did this time. Only "this time" tells you where it lands.
		for i in range(4):beats.append({"kind":"shout","act":2,"boss":2})
		beats.append({"kind":"model","es":regente.beaten,"en":regente.beaten_en,"act":2,"regente":true,"down":true})
	else:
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

# Read him cleanly and counter, and he falls before his pattern runs out.
func hurt_boss(n):
	if boss_fell:return
	boss_hp=maxf(0,boss_hp-n)
	if boss_hp>0:return
	boss_fell=true;flinch=.9;tell("¡Lo tumbaste!","You knocked him down!",2.4)
	beats=beats.filter(func(b):return not b.has("boss"))

func is_boss(id):
	return int(str(id).trim_prefix("f"))%(4 if is_family(id) else 5)==(3 if is_family(id) else 4)

# Ids below 100 are street shouts, 100 and up are El Regente, 120 and up are rooftop swings.
func line(id):
	if id>=120:return swings[id-120]
	if id>=100:return boss_lines[id-100]
	return shouts[id]

func choose_boss(ph):
	var best=100000;var options=[]
	for i in range(boss_lines.size()):
		var b=boss_lines[i]
		if int(b.phase)!=ph or 100+i==last_shout:continue
		if ph==2 and int(b.target)!=lane and int(b.was)!=lane:continue
		if ph==1 and not legal(b.do,lane):continue
		var n=feel(100+i)+rng.randi_range(0,2)
		if n<best:best=n;options=[100+i]
		elif n==best:options.append(100+i)
	if options.is_empty():return 103
	return options[rng.randi_range(0,options.size()-1)]

func start_swing():
	var hard=data().plays>=3;var opts=[]
	for i in range(swings.size()):
		if bool(swings[i].hard)==hard and int(swings[i].target)!=lane:opts.append(i)
	var i=opts[rng.randi_range(0,opts.size()-1)];var s=swings[i]
	beat.id=120+i;beat.say=s.es;beat.en=s.en;beat.target=int(s.target);beat.len=clip_len(s.es)
	beat.open=beat.len+.15;beat.close=beat.open+1.9;beat.result="";beat.end=99.0
	say(s.es)

func swing_end(ok):
	beat.result="ok" if ok else "miss";beat.end=beat.t+(1.4 if ok else 1.9)
	data().heard[str(beat.id)]=times(beat.id)+1
	if ok:
		gap=maxf(0,gap-8);flash=.6;burst(24);g.sound("ok");g.pulse(.3,.4,.12);tell(beat.say,beat.en,2.2)
	else:
		gap=minf(START_GAP,gap+2);tell(beat.say,beat.en,3.2)

func swing_lift():
	if beat.get("kind","")!="swing" or beat.get("result","")!="ok":return 0.0
	return sin(clampf((beat.t-(beat.end-1.4))/1.4,0,1)*PI)*170.0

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
	if beat.has("boss") or beat.get("regente",false):boss_on=not beat.get("down",false)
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
		"swing":start_swing()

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
		var n=feel(i)+rng.randi_range(0,2)
		if n<best:best=n;options=[i]
		elif n==best:options.append(i)
	if options.is_empty():
		for i in pool():
			if i==last_shout or not legal(shouts[i].do,lane):continue
			var n=feel(i)+rng.randi_range(0,2)
			if n<best:best=n;options=[i]
			elif n==best:options.append(i)
	if options.is_empty():return 0 if lane>0 else 3
	return options[rng.randi_range(0,options.size()-1)]

func start_shout():
	var id=choose_boss(beat.boss) if beat.has("boss") else choose_shout();last_shout=id
	var s=line(id);beat.id=id;beat.say=s.es;beat.en=s.en;beat.do=s.do;beat.from=lane
	if s.do=="stay":stays+=1
	var plan=layout(s.do,lane)
	beat.block=plan.block
	var n=feel(id);beat.stage=n
	beat.think=(1.4 if n<3 else (1.0 if n<6 else .7))+(.5 if holds(1) else 0.0)
	if elite:beat.think=.7
	beat.reveal=.42 if s.do in ["jump","dash"] else (.95 if n<3 else .75)
	beat.len=clip_len(s.es)
	beat.who=str(s.get("who","")) if s.has("who") else ("rivera" if posmod(shouts_now,2)==0 else "boone")
	var time=beat.len+beat.think+beat.reveal
	beat.hit=time;beat.ready=false;beat.heard=false;beat.crashed=false;beat.until=time+.55
	props.append({"kind":"row","block":plan.block,"low":plan.low,"z":cruise()*time,"shown":false,"secret":true,"time":time})
	shouts_now+=1
	say(s.es)

# 0 is the voice alone, 1 adds the Spanish words, 2 adds English too. The rematch never goes past Spanish.
func caption():
	var c=caption_level()
	return mini(c,1) if elite else c

func caption_level():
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
	beat.say_first=beat.get("last",false) or (beat.seen and not beat.get("old",false))
	# Ida y vuelta: one more dash, once, each time the questions cross between the street and the family.
	var side=1 if is_family(beat.id) else 0
	if holds(5) and last_side>=0 and side!=last_side:
		charge=mini(3,charge+1);tell(RELIC_MORE[0][0],"One more dash.",2.0)
	last_side=side
	if tower and not wound_key(beat.id,beat.which) in tower_served:tower_served.append(wound_key(beat.id,beat.which))
	# A street call on the radio: the caller waits, the road stays clear and nothing is lost on a retry.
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
		beat.correction_es="Así cuelgas. Mejor pregúntale cómo está." if pick==2 else (
			"Eso es de respeto. Con Camilo, tú." if beat.which==0 else
			"Eso es de confianza. Con "+NAMES[q.who]+", usted.")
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
	if beat.get("done",false):return
	var q=beat.q;var pick=beat.order[lane];beat.done=true
	var mark=[str(beat.id),beat.which]
	# First try only: a second chance after the answer was shown is not a new answer.
	if beat.get("again",0)==0:g.profile.remember("chase:"+wound_key(beat.id,beat.which),pick==0,beat.helped,"chase","",3,{"line":q.ask,"line_en":q.ask_en,"picked":q.replies[pick][0],"picked_en":q.replies[pick][1],"intended":q.replies[0][0],"intended_en":q.replies[0][1],"who":str(q.who)})
	if pick==0:
		var gain=(6.0 if beat.helped or beat.get("again",0)>0 else 13.0)*(GLASS if holds(7) else 1.0)
		# Punto débil: once per floor for each of your most missed lines.
		var k=wound_key(beat.id,beat.which)
		if holds(6) and k in weak and not k in weak_used:weak_used.append(k);gain+=WEAK_GAIN
		gap=maxf(0,gap-gain)
		if not beat.helped and beat.get("again",0)==0:charge=mini(3,charge+1)
		flash=1;burst(26);tell(q.replies[0][0],q.replies[0][1],3.4)
		g.sound("ok");g.pulse(.3,.5,.12)
		# A radio call already moved the spacing on its first wrong pick: one update per call.
		if review_due() and beat.get("again",0)==0 and not beat.get("miss",false):review(str(beat.id),not beat.helped)
		if not beat.helped and beat.get("again",0)==0 and heal(beat.id,beat.which):wounds_healed+=1
	else:
		var free=holds(3) and not holds(7) and not used.has(3)
		if free:used[3]=true
		else:
			hurt=.5;gap=minf(START_GAP,gap+3)
			if not mark in missed:
				missed.append(mark)
				if wound(beat.id,beat.which):wounds_added+=1
		tell(("¿Cómo?   " if free else "")+"Mejor di:  "+q.replies[0][0],"You said “"+q.replies[pick][1]+"”. Try: "+q.replies[0][1],4.4)
		g.pulse(.2,.2,.1)
		if review_due() and beat.get("again",0)==0:review(str(beat.id),false)
		var n=beat.get("again",0)+1
		if n<=2:
			var again={"kind":"gate","id":beat.id,"which":beat.which,"again":n}
			for k in ["last","old","wound","due"]:
				if beat.has(k):again[k]=beat[k]
			beats.push_front(again);beats.push_front({"kind":"row","n":1})
	say(q.replies[0][0]);beat.react=q.react if pick==0 else ""
	beat.reply_len=clip_len(q.replies[0][0]);beat.t=0.0
	beat.tail=minf(5.6,beat.reply_len+(clip_len(beat.react)+.35 if beat.react!="" else .2))
	snake(beat.tail)

# Old gates from the due list move the spacing. A line that is only in Para repasar leaves the spacing alone.
func review_due():
	return beat.get("old",false) and beat.get("due",true)

func review(id,ok):
	var r=data().runs.get(id,{})
	if r.is_empty():return
	# A miss keeps the step it earned and simply comes back tomorrow. Nothing here ever lowers step.
	var was=int(r.step)
	if ok:
		r.step=mini(3,was+1);r.stamp=day()
	else:r.stamp=day()-WAITS[clampi(was,0,3)]+1
	r.step=maxi(was,int(r.step))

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
	for i in range(4):
		if wrong.size()<2 and i!=beat.answer and not i in wrong:wrong.append(i)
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

# The same road, Spanish first on the order card.
func road_es():
	if beat.low:return "Barreras bajas en toda la calle."
	var lanes=["la izquierda","el centro","la derecha"]
	return "Emily va por "+lanes[beat.from]+". Solo "+lanes[beat.block.find(false)]+" está libre."

func pass_order():
	if beat.get("done",false):return
	var pick=beat.offer[beat.order[lane]];beat.done=true;beat.t=0.0;beat.tail=2.3;beat.obey=pick
	say(ORDERS[pick][0]);tell(ORDERS[pick][0],ORDERS[pick][1],2.4)
	beat.good=pick==beat.answer
	if beat.get("again",0)<1:g.profile.remember("chase:order:"+str(beat.answer),beat.good,beat.get("helped",false),"chase","",3)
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
	if beat.get("done",false):return
	beat.done=true;beat.t=0.0;beat.tail=1.5
	var it=GRABS[beat.items[beat.order[lane]]]
	g.profile.remember("chase:grab:"+str(GRABS[beat.items[0]][0]),beat.order[lane]==0,false,"chase","",3)
	if beat.order[lane]==0:
		gap=maxf(0,gap-7);flash=.6;burst(12);g.sound("ok");tell(beat.say,beat.en,2.0)
	else:
		gap=minf(START_GAP,gap+2);tell(("Ese era el " if it[0] in ["farol","sombrero","perro","gato","burro"] else "Esa era la ")+it[0]+".   "+beat.say,"Not that one. "+beat.en,3.0)

# Close enough, she runs into the dark. Hear where she went, get there and tackle before she shows.
func start_catch():
	if gap>REACH:
		beats=[];finish();return
	beat.calls=0;beat.hits=0;beat.until=999.0;call_out()

func call_out():
	lane=1;beat.peek=false;beat.t=0.0;beat.calls+=1;beat.tried=false;beat.shown=false;beat.hit_now=false
	beat.target=rng.randi_range(0,2);beat.id=[2,8,5][beat.target]
	var s=shouts[beat.id];beat.say=s.es;beat.en=s.en;beat.pair=false;beat.was=-1;beat.pair_i=-1;beat.mirror=false
	# Later on she doubles back: where she WAS against where she WENT. Only the event tells you where to go.
	if data().plays>=1 and pairs.size()>=12 and beat.calls>1:
		var i=choose_pair(beat.target)
		if i>=0:
			var p=pairs[i];beat.pair_i=i;beat.mirror=mirrored(i)
			beat.say=p.es2 if beat.mirror else p.es;beat.en=p.en2 if beat.mirror else p.en
			beat.pair=true;beat.id=27;beat.was=int(p.get("was",-1))
	beat.len=clip_len(beat.say);# The second tackle is tighter than the first, like a duel.
	beat.window=beat.len+(ELITE_WINDOW if elite else (2.3 if data().plays<3 or (beat.pair and times(27)<4) or beat.hits==0 else 1.5))
	say(beat.say)

func tackle():
	if beat.tried or beat.t>=beat.window:return
	beat.tried=true;dash=.45
	if lane==beat.target:
		beat.hits+=1;beat.hit_now=true;beat.shown=true;burst(34);flash=1;g.sound("crit");g.pulse(.6,.8,.2)
		if not g.profile.d.reduce_motion and not g.test_mode:freeze=.12;slow=.5
		beat.window=beat.t+.05
		if beat.pair and beat.pair_i>=0:pair_add("pair_clean",beat.pair_i)
	else:
		g.sound("hit");shake=.18
		if beat.pair and not elite:
			var two=pair_note(beat.pair_i);tell(two[0],two[1],3.6)

# The pair's own note in two lines: what each verb means, then that the event says where she went.
func pair_note(i):
	var text=str(pairs[i].get("note","")) if i>=0 and i<pairs.size() else ""
	if text=="":return ["Estaba = she was, background. Se fue = she went, the event.","The event tells where she went."]
	var cut=text.rfind(". ")
	if cut<0:return [text,""]
	return [text.substr(0,cut+1),text.substr(cut+2)]

func pair_box(box):
	if not data().has(box) or not data()[box] is Dictionary:data()[box]={}
	return data()[box]

func pair_count(box,i):
	return int(pair_box(box).get(str(i),0))

func pair_add(box,i):
	if i<0 or i>=PAIR_CAP:return
	pair_box(box)[str(i)]=mini(1000,pair_count(box,i)+1)

# The pair for this lane you have heard least, the first one in the list on a tie. Never luck.
func choose_pair(target):
	var best=-1
	for i in range(mini(pairs.size(),PAIR_CAP)):
		if int(pairs[i].target)!=target:continue
		if best<0 or pair_count("pair_heard",i)<pair_count("pair_heard",best):best=i
	return best

func mirrored(i):
	var clean=pair_count("pair_clean",i)
	if clean<MIRROR or str(pairs[i].get("es2",""))=="":return false
	return clean<MIRROR*2 or pair_count("pair_heard",i)%2==1

func burst(n):
	if g.profile.d.reduce_motion or g.test_mode:return
	for i in range(n):sparks.append({"p":Vector2(640+x*LANE,FOOT-70),"v":Vector2(rng.randf_range(-360,360),rng.randf_range(-460,-90)),"t":rng.randf_range(.4,.85)})

func finish():
	caught=beat.get("kind","")=="catch" and beat.get("hits",0)>=2
	phase="end";paused=false;g.input_delay=.35
	var d=g.profile.d;var id=key()
	data().plays+=1
	new_ribbon=-1;new_gold=-1;ceremony=0.0
	# The rematch pays a gold edge and nothing else: no pesos, no wins, no spacing.
	if caught and not elite:
		fresh=not data().runs.has(id)
		var row=data().runs.get(id,{"wins":0,"clean":0,"stamp":day(),"step":0})
		row.wins+=1
		if missed.is_empty() and not assisted_or_missed and not d.english:row.clean+=1
		if fresh:
			row.stamp=day();d.air.boost=true;d.cash+=20;d.xp+=15
		data().runs[id]=row
	# A catch counts as a won fight for today's task (fixed pay on the hub, no streak).
	if caught:Escalera.bump(d,"wins",g.profile.memory.local_day(g.profile.memory.clock_now()))
	award(id)
	if tower:tower_after()
	var q=question(id,0)
	if not missed.is_empty():q=question(missed[0][0],missed[0][1])
	card_line=q.replies[0] if is_family(id) or not missed.is_empty() else model(id)
	g.checkpoint()
	if not g.test_mode:
		g.sound("win" if caught else "no");g.play_music("town")
	say(card_line[0])

func leave():
	tower=false;relics=[]
	if not g.test_mode:g.play_music("town")
	g.close_overlay()
	if from_orders and g.get("orders")!=null and g.orders.has_method("open"):
		from_orders=false;g.orders.open();return
	if from_title:g.announce("Habla con Emily.   ·   A beside Emily",4,"Y then LT for another chase.")

func action(a):
	if phase=="pick":
		match a:
			"hz_b":leave()
			"hz_a":to_draft()
			"hz_rb":start_rematch()
			"hz_next":start_tower()
			# LT: the Salt Goose wave. Its den is retired with the lantern trail, so the board opens it.
			"hz_prev":
				if g.get("echoes")!=null:g.echoes.open_wave()
			"hz_x":
				if is_family(key()):spot=0
				g.coast.open(from_title)
			"hz_lb":say(model(key())[0])
			"hz_y":explain=not explain
			"hz_left","hz_right":spot=step_spot(spot,1 if a=="hz_right" else -1)
			"hz_up","hz_down":
				# Up and down jump between today's orders. Left and right still reach every chase.
				var list=orders()
				if list.is_empty():return
				var at=-1
				for i in range(list.size()):
					if list[i].id==key():at=i
				if at>=0:at=posmod(at+(1 if a=="hz_down" else -1),list.size())
				else:at=0 if a=="hz_down" else list.size()-1
				spot=order_list.find(list[at].id)
		return
	if phase=="draft":
		match a:
			"hz_b":phase="pick"
			"hz_a":
				perk=draft[draft_at];begin()
			"hz_lb":say(PERKS[draft[draft_at]][0])
			"hz_left","hz_right":
				draft_at=clampi(draft_at+(1 if a=="hz_right" else -1),0,2);say(PERKS[draft[draft_at]][0])
		return
	if phase=="tower":
		match a:
			"hz_a":climb()
			"hz_b":phase="pick"
		return
	if phase=="relic":
		match a:
			"hz_a":take_relic()
			"hz_b":tower=false;relics=[];phase="pick"
			"hz_lb":say(relic(offer[draft_at])[0])
			"hz_left","hz_right":
				draft_at=clampi(draft_at+(1 if a=="hz_right" else -1),0,offer.size()-1);say(relic(offer[draft_at])[0])
		return
	if phase=="end":
		if ceremony>0:
			# The ceremony is short and A skips it.
			if a=="hz_a":ceremony=0.0
			return
		if tower:
			match a:
				"hz_a":
					if tower_result=="floor":
						tower_floor+=1;relic_pick()
					elif tower_result=="lost":climb()
					else:start_tower()
				"hz_lb":say(card_line[0])
				"hz_b":leave()
			return
		match a:
			"hz_a":
				if elite and not caught:
					start_rematch();return
				if caught:
					var was=spot
					spot=recommend()
					if spot==was:spot=step_spot(spot,1)
				to_draft()
			"hz_x":
				if elite:start_rematch()
				else:to_draft()
			"hz_lb":say(card_line[0])
			"hz_b":leave()
		return
	if a=="hz_menu":paused=not paused;return
	if paused:
		if a=="hz_a":paused=false
		elif a=="hz_b":
			phase="pick";paused=false;tower=false;relics=[]
			if not g.test_mode:g.play_music("town")
		return
	var kind=beat.get("kind","")
	if (beat.get("practice",false) or beat.has("radio")) and a in ["hz_a","hz_up","hz_x"]:return
	match a:
		"hz_left":lane=maxi(0,lane-1);beat.moved=true
		"hz_right":lane=mini(2,lane+1);beat.moved=true
		"hz_a","hz_up":
			if kind=="swing" and beat.result=="":
				if beat.t>=beat.open:swing_end(lane==beat.target)
				return
			if kind=="shout" and beat.do=="dash" and early():beat.guess=true
			if kind=="shout" and beat.do=="jump" and beat.t<beat.hit:
				if early() and not beat.ready:beat.ready=true;g.pulse(.1,.2,.06)
				elif hop<=0 and not beat.ready:hop=JUMP
			elif hop<=0:hop=JUMP;g.pulse(.08,.1,.05)
			else:want_jump=.12
		"hz_x":
			if counter>0:
				counter=0;gap=maxf(0,gap-5);flash=.8;flinch=.45;burst(22);g.sound("crit");g.pulse(.5,.6,.15);hurt_boss(13)
				return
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
			if kind in ["shout","grab","catch","swing"] and not beat.done:say(beat.say)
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
				if not beat.get("y_help",false):helps+=1
				beat.y_help=true;beat.lit=true;beat.helped=true;beat.moved=true;assisted_or_missed=true
				say(beat.q.replies[0][0])
			elif kind=="grab" and not beat.done:assisted_or_missed=true;tell(beat.say,beat.en,2.5)
			elif kind=="order" and choosing():
				if not beat.lit:helps+=1
				beat.lit=true;beat.helped=true;assisted_or_missed=true;say(ORDERS[beat.answer][0])
			elif kind=="catch" and not beat.shown:beat.peek=true;assisted_or_missed=true
			elif kind=="shout":beat.stage=0;beat.peek=true;assisted_or_missed=true
		"hz_b":paused=true

func start_dash():
	dash=1.0;g.pulse(.3,.4,.15);burst(12)

func choosing():
	return beat.get("kind","") in ["gate","order"] and beat.get("cards",false) and not beat.get("done",false)

func tick(dt):
	if phase=="end" and ceremony>0:ceremony=maxf(0,ceremony-dt);return
	if phase!="run" or paused:return
	if freeze>0:freeze-=dt;return
	if slow>0:slow-=dt;dt*=.35
	clock+=dt;run_time+=dt
	counter=maxf(0,counter-dt);flinch=maxf(0,flinch-dt)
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
		"swing":
			if beat.result=="" and beat.t>=beat.close:swing_end(false)
			if beat.result!="" and beat.t>=beat.end:next_beat()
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
				var hold=beat.len+(2.0 if beat.get("last",false) else (1.3 if beat.say_first else .15))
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
			if beat.t>=beat.window+(2.6 if beat.pair and not beat.hit_now else .95):
				if beat.pair:
					data().heard["27"]=times(27)+1
					pair_add("pair_heard",beat.get("pair_i",-1))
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
			if holds(0) and not used.has(0):
				used[0]=true;p.gone=true;tell(PERKS[0][0],PERKS[0][1],2.0);return
			hurt=.7;shake=.18;gap=minf(START_GAP,gap+6);p.gone=true;coin_run=0
			g.sound("hit");g.pulse(.4,.3,.14)

func log_shout(ok):
	var id=str(beat.id);var d=data();var peek=beat.get("peek",false)
	if beat.heard and ok and not peek and not beat.get("guess",false):
		# Only a clean, unaided early move counts toward fading the captions.
		d.heard[id]=mini(1000,times(beat.id)+1)
		heard_now+=1;gap=maxf(0,gap-7);flash=.35;burst(8);g.sound("crit")
		var left=int(d.slips.get(id,0))-1
		if left>0:d.slips[id]=left
		else:d.slips.erase(id)
		# A clean read on his attack opens a counter, the way Arkham does.
		if beat.has("boss"):counter=.9;hurt_boss(9)
		if twist==5:charge=mini(3,charge+1)
	else:
		# Leave the words up a moment longer when they were missed.
		if beat.stage>=2:beat.until=beat.hit+1.6
		if beat.has("boss") and not ok:say(regente.taunt);tell(regente.taunt,regente.taunt_en,2.0)
		if ok:gap=maxf(0,gap-(4 if beat.heard else 1))
		# heard never drops. The slip brings this shout back sooner and with more help.
		d.slips[id]=mini(SLIP_CAP,int(d.slips.get(id,0))+1)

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
	var up=maxf(sin(clampf(hop/JUMP,0,1)*PI)*128,swing_lift())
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
		elif beat.get("was",-1)>=0 and times(27)<6:
			# A faint trace of where she was. The line says where she went.
			var q=at(beat.was-1,5.0);var k=size_at(5.0)*1.4
			u.image(g.content.character("hero",2,0,"feria"),Rect2(q.x-62*k,q.y-150*k,124*k,150*k),Color(.62,.5,.95,.26))
			u.centered("estaba",Rect2(q.x-70,q.y+4,140,26),19,Color(.78,.7,1,.8))
		return
	shade(u,0.0 if g.profile.d.reduce_motion else sin(clock*1.35)*.7,5.0+gap*.2)
	if boss_on or beat.get("down",false):regent(u)

# El Regente: a masked, cloaked figure drawn from the existing walk sheet.
func regent(u,z=9.5,big=2.6):
	var down=beat.get("down",false);var k=size_at(z)*big;var frame=0 if down else int(clock*6)%4
	var shake_x=0.0 if g.profile.d.reduce_motion else sin(clock*70)*16*flinch
	var q=at(0,z)+Vector2(shake_x,40*k if down else 0.0)
	u.draw_circle(q-Vector2(0,90*k),120*k,Color(.2,.8,.45,.12))
	u.draw_colored_polygon(oval(q,70*k,16*k),Color(0,0,0,.45))
	for i in range(3):u.draw_circle(q-Vector2(0,(60+i*30)*k),(70-i*12)*k,Color(.05,.14,.1,.35))
	u.image(g.content.character("hero",2,frame,"feria"),Rect2(q.x-62*k,q.y-150*k,124*k,150*k),Color(.36,.5,.42) if not down else Color(.25,.3,.28,.7))
	u.box(Rect2(q.x-22*k,q.y-132*k,44*k,30*k),Color("#9aa6a0"),Color("#2c3a33"),int(6*k)+1)
	for e in [-9,9]:u.draw_circle(q+Vector2(e*k,-118*k),3.5*k,Color(.45,1,.6) if not down else Color(.3,.4,.35))

func swing_draw(u):
	if beat.get("kind","")!="swing":return
	var live=beat.result=="" and beat.t>=beat.open and beat.t<beat.close
	for i in range(3):
		var base=at(i-1,8.0);var k=size_at(8.0);var top=base-Vector2(0,300*k)
		var lit=live or (beat.result=="ok" and i==beat.target)
		u.draw_line(base,top,Color("#3d3552"),maxf(3,10*k))
		u.image(g.content.sprite("details","streetlamp" if i==1 else "window"),Rect2(top-Vector2(70*k,90*k),Vector2(140*k,140*k)))
		u.draw_arc(top,80*k,0,TAU,40,u.GOLD if lit else Color("#85c7c477"),maxf(2,6*k) if lit else 2,true)
	if beat.result=="ok":
		var top=at(beat.target-1,8.0)-Vector2(0,300*size_at(8.0))
		u.draw_line(top,Vector2(640+x*LANE,FOOT-150-swing_lift()),Color(1,1,1,.95),5)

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
	if who=="regente":
		u.draw_circle(r.get_center(),r.size.y*.46,Color("#16352a"));u.image(g.content.character("hero",2,0,"feria"),r.grow(-6),Color(.36,.5,.42));return
	if TINTS.has(who):
		u.draw_circle(r.get_center(),r.size.y*.46,TINTS[who]);u.centered(NAMES[who].trim_prefix("Señorita ").left(1),r,52,u.LIGHT);return
	var pic=g.content.sprite(FACES[who][0],FACES[who][1]) if FACES.has(who) else g.content.portrait({"emily":"boone","abuela":"bell"}.get(who,who))
	u.image(pic,r)

# A chapter boss run (game.chapter_chase) says so: chapter number and boss title.
func boss_info()->Dictionary:
	var cc=g.get("chapter_chase")
	if not cc is Dictionary or cc.is_empty() or g.get("living")==null:return {}
	var cid=str(cc.get("cid",""))
	if not g.living.chapter_index.has(cid):return {}
	return {"n":g.living.chapter_number(cid),"title":str(g.living.chapter_index[cid].get("boss",{}).get("title",""))}
func boss_badge(u):
	var b=boss_info()
	if b.is_empty():return
	var r=Rect2(24,182,266,56)
	u.box(r,Color("#1c1833f5"),u.GOLD,10)
	u.txt("JEFE · Capítulo %d"%int(b.n),r.position+Vector2(12,5),16,u.GOLD)
	var t=str(b.title);var size=18
	while size>12 and u.font.get_string_size(t,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>r.size.x-24:size-=1
	u.txt(t,r.position+Vector2(12,28),size,u.LIGHT)

func top_card(u):
	var kind=beat.get("kind","")
	if kind=="gate" and not beat.done:
		var q=beat.q
		u.box(Rect2(52,24,1176,146),u.DARK,u.GOLD if q.elder else Color("#718096"),12)
		face(u,q.who,Rect2(66,30,122,132))
		var tag=NAMES[q.who]
		# Señorita Rina and Tía Tachi live in Florida: in a chase they only ever talk on a video call.
		if q.who in CALL:
			u.draw_rect(Rect2(62,26,130,140),Color("#87f4d5"),false,3)
			tag+="   ·   videollamada"
		elif beat.has("radio"):tag+="   ·   por radio"
		if q.elder and not beat.seen and not beat.has("radio"):tag+="   ·   usted"
		if beat.get("old",false):tag+="   ·   "+("Para repasar   ·   " if beat.get("wound",false) else "")+title(beat.id)
		u.txt(tag,Vector2(208,34),19,u.GOLD)
		u.paragraph(q.ask,Vector2(208,60),990,31,u.LIGHT,1)
		if not beat.seen or beat.helped or g.profile.d.english:u.txt(q.ask_en,Vector2(208,99),19,u.MUTE)
		if beat.has("radio") and beat.cards:
			u.txt(q.goal,Vector2(208,128),fit(u,q.goal,22,990),u.GREEN)
			# Spanish first, the English sub-line under it.
			u.box(Rect2(158,212,964,72),Color("#1c1833f5"),u.GOLD)
			var prompt=RADIO_PROMPT[0]
			if beat.model:prompt=RADIO_PROMPT[1]
			if beat.get("miss",false):prompt=[beat.correction_es,beat.correction]
			u.centered(prompt[0],Rect2(164,214,952,38),fit(u,prompt[0],23,940),u.GOLD)
			u.centered(prompt[1],Rect2(164,250,952,30),fit(u,prompt[1],17,940),u.MUTE)
		elif beat.get("say_first",false) and not beat.cards and beat.t>beat.len:u.txt("Di tu respuesta en voz alta primero.   ·   Say it out loud first.",Vector2(208,128),fit(u,"Di tu respuesta en voz alta primero.   ·   Say it out loud first.",23,990),u.GREEN)
		elif q.goal!="":u.paragraph(q.goal,Vector2(208,128),990,22,u.GREEN,1)
	elif kind=="model":
		u.box(Rect2(180,24,920,112),u.DARK,u.GOLD,12)
		var full=beat.es;var w=u.font.get_string_size(full,HORIZONTAL_ALIGNMENT_LEFT,-1,33).x;var size=33 if w<880 else 26
		var left=640-u.font.get_string_size(full,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x*.5;var done=0.0
		for word in beat.words:
			u.txt(word,Vector2(left,40),size,u.GOLD if beat.t>=beat.len*done/maxf(1,full.length()) else u.LIGHT)
			left+=u.font.get_string_size(word+" ",HORIZONTAL_ALIGNMENT_LEFT,-1,size).x;done+=word.length()+1
		if not elite:u.centered(beat.en,Rect2(190,86,900,38),22,u.MUTE)
	elif kind=="shout" and beat.t<beat.until:
		var c=caption()
		var wide=beat.say.length()>34
		var bx=Rect2(120,24,1040,104) if wide else Rect2(340,24,600,104)
		u.box(bx,u.DARK,u.GREEN if beat.heard and not early() else u.GOLD,12)
		face(u,beat.who,Rect2(bx.position.x+10,30,88,92))
		var tx=Rect2(bx.position.x+100,32 if c>1 else 44,bx.size.x-110,56)
		if c>0:
			u.centered(beat.say,tx,31,u.LIGHT)
			if c>1:u.centered(beat.en,Rect2(tx.position.x,84,tx.size.x,34),20,u.MUTE)
		else:
			for i in range(9):
				var h=10.0+(26*absf(sin(clock*9+i)) if beat.t<beat.len and not g.profile.d.reduce_motion else 0.0)
				u.draw_rect(Rect2(590+i*22,76-h*.5,10,h),u.GOLD)
	elif kind=="swing" and beat.result=="":
		u.box(Rect2(120,24,1040,104),u.DARK,u.GOLD,12);face(u,"rivera",Rect2(130,30,88,92))
		var n=times(beat.id)
		if n<4 or not spoken(beat.say):u.centered(beat.say,Rect2(224,32 if n<2 else 44,926,56),30,u.LIGHT)
		if n<2:u.centered(beat.en,Rect2(224,84,926,34),20,u.MUTE)
		if n>=4 and spoken(beat.say):u.centered("¿Cuál?   ·   Which one?   ·   LB",Rect2(224,44,926,56),24,u.MUTE)
	elif kind=="grab" and not beat.done:
		u.box(Rect2(340,24,600,104),u.DARK,u.GOLD,12);face(u,"boone",Rect2(350,30,88,92))
		if not spoken(beat.say) or data().plays<4:u.centered(beat.say,Rect2(440,44,490,60),31,u.LIGHT)
		else:
			u.centered("LB   ·   Escúchalo otra vez",Rect2(440,36,490,44),22,u.MUTE)
			u.centered("Hear it again",Rect2(440,80,490,30),16,u.MUTE)
	elif kind=="order" and not beat.done:
		u.box(Rect2(230,24,820,112),u.DARK,u.GOLD,12);face(u,"boone",Rect2(242,30,88,92))
		var practice=beat.get("practice",false)
		var call=["¿Qué hago?","What do I do?"] if beat.asked else ["Emily no lo ve. ¡Dile!","Emily can’t see it. Tell her!"]
		if practice or beat.get("lit",false):call=ORDERS[beat.answer]
		u.centered(call[0],Rect2(340,28,700,40),fit(u,call[0],28,690),u.LIGHT)
		u.centered(road_es(),Rect2(340,66,700,30),fit(u,road_es(),19,690),u.GOLD)
		u.centered(call[1]+"   ·   "+road(),Rect2(340,96,700,28),fit(u,call[1]+"   ·   "+road(),15,690,12),u.MUTE)
		if practice:
			u.box(Rect2(215,214,850,66),u.DARK,u.GREEN,12)
			u.centered(PRACTICE_PROMPT[0],Rect2(220,216,840,36),fit(u,PRACTICE_PROMPT[0],21,830),u.GREEN)
			u.centered(PRACTICE_PROMPT[1],Rect2(220,250,840,26),fit(u,PRACTICE_PROMPT[1],16,830),u.MUTE)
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
		u.box(Rect2(230,24,820,112),u.DARK,u.GREEN if beat.hit_now else u.GOLD,12)
		# Y (or the English option) brings the words and their meaning back for this call.
		var shown=beat.get("peek",false) or g.profile.d.english
		var known=times(beat.id)>=4 and spoken(beat.say) and not beat.shown and not shown
		u.centered("¿Para dónde se fue?" if known else beat.say,Rect2(240,30,800,56),32 if not beat.pair else 27,u.LIGHT)
		var under=beat.en+"   ·   X  Atrápala"
		if elite and not shown:under="X   Atrápala antes de verla"
		elif (known or data().plays>3) and not shown:under="X   Atrápala antes de verla   ·   "+("where did she go?" if known else "tackle her before you see her")
		u.centered(under,Rect2(240,86,800,40),21,u.MUTE)
		for i in range(2):u.image(g.content.sprite("shopGear","lantern"),Rect2(592+i*52,146,42,56),Color.WHITE if i<beat.hits else Color(.25,.22,.4))

func hud(u):
	if boss_on or (beat.get("down",false) and boss_hp<100):
		u.box(Rect2(340,140,600,26),Color("#090d1ef3"),Color("#566176"),8)
		if boss_hp>0:u.box(Rect2(344,144,592*boss_hp/100.0,18),Color("#6fd39b") if flinch<=0 else Color("#e7ffe9"),Color.TRANSPARENT,7)
		u.centered("El Regente",Rect2(340,140,600,26),17,Color("#0d1f16") if boss_hp>45 else u.LIGHT)
	if beat.get("kind","")=="catch":return
	u.box(Rect2(300,182,680,28),Color("#090d1ef3"),Color("#566176"),8)
	var f=1.0-gap/START_GAP
	if f>.012:u.box(Rect2(304,186,672*f,20),u.GOLD if gap>REACH else u.GREEN,Color.TRANSPARENT,8)
	var line=304+672*(1-REACH/START_GAP)
	# The reach mark is two short ticks above and below the bar, so it never cuts the label.
	u.draw_line(Vector2(line,176),Vector2(line,188),u.LIGHT,3);u.draw_line(Vector2(line,204),Vector2(line,216),u.LIGHT,3)
	# The label sits on its own dark pill, so the moving fill edge never splits a word.
	var bar_label="¡La tienes al alcance!   ·   in reach" if gap<=REACH else "Te estás acercando   ·   closing in"
	var lw=u.font.get_string_size(bar_label,HORIZONTAL_ALIGNMENT_LEFT,-1,16).x
	u.box(Rect2(640-lw*.5-12,185,lw+24,22),Color("#090d1ee8"),Color.TRANSPARENT,8)
	u.centered(bar_label,Rect2(300,182,680,28),16,u.LIGHT)
	u.box(Rect2(996,182,176,28),Color("#090d1ef3"),Color("#566176"),8)
	for i in range(3):u.draw_circle(Vector2(1016+i*32,196),9,u.GOLD if i<charge else Color("#3a3458"))
	u.txt("Impulso",Vector2(1104,187),16,u.LIGHT)

func draw(u):
	if phase in ["pick","end","draft","tower","relic"]:card(u);return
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
	swing_draw(u);helper(u);runner(u)
	if counter>0:
		var hp=Vector2(640+x*LANE,FOOT-70);u.draw_arc(hp,98,0,TAU*counter/.9,40,u.GREEN,6,true);u.centered("X  Contraataca",Rect2(hp.x-120,hp.y-180,240,34),24,u.GREEN)
	for q in sparks:u.draw_circle(q.p,5,Color(1,.84,.45,clampf(q.t*2,0,1)))
	if place==4:
		for i in range(70):
			var t=0.0 if g.profile.d.reduce_motion else clock
			var p=Vector2(fposmod(149*i-t*115,1280),fposmod(83*i+t*620,740));u.draw_line(p,p+Vector2(-4,18),Color("#b0ebfc66"),2)
	u.draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
	if flash>0 and not g.profile.d.reduce_motion:u.draw_rect(Rect2(0,0,1280,800),Color(1,.86,.5,flash*.16))
	if choosing():reply_cards(u)
	top_card(u);hud(u);boss_badge(u)
	if note_time>0 and note!="" and not choosing():
		var en="" if elite else note_en
		u.box(Rect2(150,224,980,74 if en!="" else 48),u.DARK,u.GREEN if hurt<=0 else u.GOLD,12)
		u.centered(note,Rect2(158,226,964,44),26,u.LIGHT)
		if en!="":u.centered(en,Rect2(158,266,964,28),19,u.MUTE)
	if paused:
		u.draw_rect(Rect2(0,0,1280,800),Color(0,0,0,.55));u.box(Rect2(420,320,440,130),u.DARK,u.GOLD,18)
		u.centered("En pausa",Rect2(420,332,440,56),32,u.GOLD);u.centered("A sigue corriendo · B termina la subida" if tower else "A sigue corriendo · B elige otra persecución",Rect2(430,390,420,40),19,u.LIGHT);return
	if beat.get("kind","")=="catch":u.footer([["← →","Moverte"],["X","Atrapar","hz_x"],["Y","Significado","hz_y"],["LB","Escuchar otra vez","hz_lb"],["B","Pausa","hz_b"]])
	elif beat.has("radio") and choosing():u.footer([["← →","Elige palabras"],["RB","Responder","hz_rb"],["LB","Escuchar palabras","hz_lb"],["Y","Muéstrame","hz_y"],["B","Pausa","hz_b"]])
	elif beat.has("radio") and beat.get("done",false):u.footer([["← →","Moverte"],["LB","Escuchar respuesta","hz_lb"],["B","Pausa","hz_b"]])
	elif beat.has("radio"):u.footer([["LB","Escuchar llamada","hz_lb"],["Y","Muéstrame","hz_y"],["B","Pausa","hz_b"]])
	elif choosing() and beat.get("practice",false):u.footer([["← →","Elige palabras"],["RB","Dile a Emily","hz_rb"],["LB","Repetir","hz_lb"],["Y","Muéstrame","hz_y"],["B","Pausa","hz_b"]])
	elif choosing() or (beat.get("kind","")=="gate" and not beat.get("done",false)):u.footer([["← →","Elige carril"],["RB","¡Ya!","hz_rb"],["LB","Escuchar otra vez","hz_lb"],["Y","Muéstrame","hz_y"],["B","Pausa","hz_b"]])
	elif beat.get("kind","")=="swing":u.footer([["← →","Moverte"],["A","Columpiarte","hz_a"],["LB","Escuchar otra vez","hz_lb"],["B","Pausa","hz_b"]])
	else:u.footer([["← →","Moverte"],["A","Saltar","hz_a"],["X","Contraatacar" if counter>0 else "Impulso","hz_x"],["LB","Escuchar otra vez","hz_lb"],["Y","Significado","hz_y"],["B","Pausa","hz_b"]])

func card(u):
	u.draw_rect(Rect2(0,0,1280,800),Color("#090d1ef3"))
	var sky=u.scene_image("title")
	if sky:u.draw_texture_rect(sky,Rect2(0,0,1280,800),false,Color(.5,.45,.66))
	if phase=="end" and ceremony>0:
		ceremony_card(u);return
	if phase=="pick" and not explain:
		board(u);return
	if phase=="tower":
		tower_card(u);return
	if phase=="relic":
		relic_card(u);return
	if phase=="end" and tower:
		tower_end(u);return
	u.box(Rect2(190,122,900,540),u.DARK,u.GOLD,12)
	var id=key()
	if phase=="end":
		# Spanish first, a small English line under it.
		var head="¡Atrapaste a La Sombra!" if caught else "Se te escapó"
		u.heading(head,Vector2(236,146),fit(u,head,44,700,26,u.head))
		var sub=END_SUB[0 if caught else (1 if gap>REACH else 2)]
		u.txt(sub[0],Vector2(238,204),fit(u,sub[0],22,800),u.LIGHT)
		u.txt(sub[1],Vector2(238,232),16,u.MUTE)
		var moved="Te moviste antes de verlo "+str(heard_now)+" de "+str(shouts_now)+" veces."
		u.txt(moved,Vector2(238,262),fit(u,moved,22,800),u.GREEN)
		u.txt("You moved before you could see it.",Vector2(238,290),16,u.MUTE)
		var say_it="Esta noche, díselo a alguien:  ·  Tonight, say this to somebody"
		# The opening chase practises a greeting: someone has to greet you first.
		if id=="0":say_it="Pídele a un amigo que te salude. Responde y pregúntale cómo sonó.  ·  Ask a friend to greet you, then how it sounded"
		u.txt(say_it,Vector2(238,334),fit(u,say_it,20,820,16),u.MUTE)
		u.paragraph(card_line[0],Vector2(238,366),800,36,u.GOLD,2);u.txt(card_line[1],Vector2(238,454),fit(u,card_line[1],22,820,16),u.LIGHT)
		var told=end_notes()
		for i in range(told.size()):u.txt(told[i],Vector2(238,498+i*28),fit(u,told[i],20,820,16),u.GREEN if i==0 and wounds_added>0 else u.MUTE)
		if fresh:u.txt("+20 pesos y un impulso extra en el barrio  ·  an extra dash in town",Vector2(238,560),fit(u,"+20 pesos y un impulso extra en el barrio  ·  an extra dash in town",21,820,16),u.GREEN)
		var rib=ribbon_notes()
		for i in range(rib.size()):u.txt(rib[i],Vector2(238,592+i*26),fit(u,rib[i],19,820,16),u.GOLD)
		if new_ribbon>=0 or new_gold>=0:ribbon_medal(u,Vector2(1000,172),.8,maxi(new_ribbon,new_gold),new_gold>=0)
		if g.profile.error!="":u.txt(g.profile.error,Vector2(238,626),21,u.GOLD)
		if elite:u.footer([["A","Otra persecución","hz_a"],["X","Revancha otra vez","hz_x"],["LB","Escuchar","hz_lb"],["B","Explorar","hz_b"]] if caught else [["A","Revancha otra vez","hz_a"],["LB","Escuchar","hz_lb"],["B","Explorar","hz_b"]])
		else:u.footer([["A","Otra persecución","hz_a"],["X","La misma otra vez","hz_x"],["LB","Escuchar","hz_lb"],["B","Explorar","hz_b"]] if caught else [["A","Otra vez","hz_a"],["LB","Escuchar","hz_lb"],["B","Explorar","hz_b"]])
		return
	if phase=="draft":
		draft_card(u);return
	explain_card(u,id)

# Which twist a chase shows on the board, the same rule begin() uses.
func twist_for(id):
	var n=int(str(id).trim_prefix("f"));var t=[0,1,3,4][n%4] if is_family(id) else n%6
	if data().plays<1:t=0
	elif t==3 and data().plays<3:t=4 if data().plays>1 else 0
	return t

# The largest size from size down to low at which text fits in width.
func fit(u,text,size,width,low=16,f=null):
	var font=u.font if f==null else f
	while size>low and font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width:size-=1
	return size

func ribbon_colors(b):
	return [RIBBON_INK[posmod(b,7)],RIBBON_INK[posmod(b+3,7)],RIBBON_INK[posmod(b+5,7)]]

# A ribbon bar drawn in code: five stripes in the barrio's colours, a gold edge after the rematch, an empty slot before.
func ribbon_bar(u,r,b,won,gold):
	if not won:
		u.draw_rect(r,Color("#2a2547"));u.draw_rect(r,Color("#5b5480"),false,2);return
	var ink=ribbon_colors(b);var w=r.size.x/5.0
	u.draw_rect(r,ink[0])
	for s in [[1,1],[2,2],[3,1]]:u.draw_rect(Rect2(r.position.x+w*s[0],r.position.y,w,r.size.y),ink[s[1]])
	u.draw_rect(r,u.GOLD if gold else Color("#14112a"),false,4 if gold else 2)

# The big ribbon for the ceremony and the end card: the bar, two tails and a medal with a star.
func ribbon_medal(u,c,k,b,gold):
	var ink=ribbon_colors(b);var mid=c+Vector2(0,78*k)
	for side in [-1,1]:
		u.draw_colored_polygon(PackedVector2Array([c+Vector2(side*8*k,-10*k),c+Vector2(side*34*k,-10*k),c+Vector2(side*44*k,70*k),c+Vector2(side*26*k,58*k),c+Vector2(side*14*k,74*k)]),ink[1] if side<0 else ink[2])
	ribbon_bar(u,Rect2(c+Vector2(-46*k,-44*k),Vector2(92*k,34*k)),b,true,gold)
	u.draw_circle(mid,36*k,u.GOLD if gold else Color("#d8b46a"))
	u.draw_circle(mid,26*k,ink[0].darkened(.35))
	var star=PackedVector2Array()
	for i in range(10):star.append(mid+Vector2(cos(-PI/2+i*PI/5),sin(-PI/2+i*PI/5))*(20.0 if i%2==0 else 8.0)*k)
	u.draw_colored_polygon(star,u.LIGHT)

func rack(u,left,y,w,h,step):
	var won=ribbon_box("ribbons");var gold=ribbon_box("gold")
	for i in range(BARRIOS.size()):ribbon_bar(u,Rect2(left+i*step,y,w,h),i,won.has(str(i)),gold.has(str(i)))

func card_state(id):
	var r=data().runs.get(id,{})
	if r.is_empty():return "Nueva   ·   new"
	if is_due(id):return "Vuelve hoy   ·   due back today"
	var n=int(r.wins);var known=int(r.step)>=1
	return "La atrapaste "+str(n)+(" vez" if n==1 else " veces")+(" y ya te la sabes" if known else "")+"   ·   caught "+str(n)+"x"+(", remembered" if known else "")

# Spanish first, the small English line under it. Returns the height used.
func duo(u,es,en,p,size,width,color,low=16):
	u.txt(es,p,fit(u,es,size,width,low),color)
	if en=="":return size+4
	u.txt(en,p+Vector2(0,size+4),fit(u,en,16,width,16),u.MUTE)
	return size+24

# The La Sombra section of Órdenes de hoy: the chase coverage, the rank and ribbon rack, tonight's three runs and the chase you are on.
func board(u):
	var id=key();var list=orders();var b=barrio_of(id);var won=ribbon_box("ribbons").size()
	u.box(Rect2(40,22,1200,124),Color("#1c1833f6"),u.GOLD,20)
	var head="Noches de La Sombra"
	u.heading(head,Vector2(64,32),fit(u,head,40,600,24,u.head))
	var share="La Sombra: "+str(ready_count())+" de "+str(order_list.size())+" recordadas otro día ("+str(readiness())+"%)   ·   remembered on a later day"
	u.txt(share,Vector2(66,86),fit(u,share,17,600),u.MUTE)
	u.box(Rect2(66,116,590,14),Color("#120f26"),Color("#85c7c455"),7)
	if readiness()>0:u.box(Rect2(68,118,586*readiness()/100.0,10),u.GREEN,Color.TRANSPARENT,5)
	u.txt(RANKS[rank()],Vector2(700,30),fit(u,RANKS[rank()],28,330),u.GOLD)
	var count="Cintas  "+str(won)+"/"+str(BARRIOS.size())
	u.txt(count,Vector2(1216-u.font.get_string_size(count,HORIZONTAL_ALIGNMENT_LEFT,-1,22).x,34),22,u.LIGHT)
	var raise="Tu rango sube con La escalera y las cintas   ·   rank: "+RANK_EN[rank()]
	u.txt(raise,Vector2(702,68),fit(u,raise,17,514),u.MUTE)
	rack(u,702,100,40,26,47)
	# Tonight's runs, at most three.
	u.box(Rect2(40,158,470,574),Color("#1c1833f0"),Color("#85c7c4aa"),20)
	u.heading("Para esta noche",Vector2(62,168),28)
	var jump="↑ ↓  cambia de persecución   ·   tonight's runs"
	u.txt(jump,Vector2(64,206),fit(u,jump,18,420),u.MUTE)
	for i in range(3):
		var r=Rect2(56,236+i*162,438,148)
		if i>=list.size():
			u.box(r,Color("#1a1730d0"),Color("#5b548077"),16)
			u.centered("Nada más por hoy.   ·   Nothing else today.",r,18,u.MUTE);continue
		var o=list[i];var here=o.id==id
		u.box(r,Color("#463a66fa") if here else Color("#241f3df5"),u.GOLD if here else Color("#85c7c4aa"),16)
		if here:
			u.draw_rect(Rect2(r.position+Vector2(8,12),Vector2(5,r.size.y-24)),u.GOLD)
			u.draw_colored_polygon(PackedVector2Array([Vector2(r.position.x-12,r.get_center().y-12),Vector2(r.position.x-2,r.get_center().y),Vector2(r.position.x-12,r.get_center().y+12)]),u.GOLD)
		var tag=WHY[o.why][0]+"   ·   "+WHY[o.why][1]
		u.txt(tag,r.position+Vector2(18,12),fit(u,tag,18,400),u.GOLD)
		u.txt(title(o.id),r.position+Vector2(18,40),fit(u,title(o.id),28,400),u.LIGHT)
		var where=barrios[barrio_of(o.id)].name+"   ·   "+KIND[int(is_family(o.id))][0]+("   ·   Jefe" if is_barrio_boss(o.id) else "")
		u.txt(where,r.position+Vector2(18,82),fit(u,where,18,400),u.MUTE)
		var state=card_state(o.id)
		u.txt(state,r.position+Vector2(18,110),fit(u,state,17,404),u.GREEN if data().runs.has(o.id) else u.MUTE)
	# The footer is full, so LT and the Salt Goose wave are written under tonight's runs.
	var wave="LT   La ola del Ganso de Sal   ·   Salt Goose wave"
	u.txt(wave,Vector2(64,708),fit(u,wave,17,430),u.GOLD)
	# The chase you are on.
	u.box(Rect2(530,158,710,574),Color("#1c1833f6"),u.GOLD,20)
	var x0=556.0;var wide=660.0
	if b>=0:u.txt("Barrio "+str(b+1)+" de "+str(BARRIOS.size())+"   ·   "+barrios[b].name,Vector2(x0,172),19,u.GOLD)
	u.heading(title(id),Vector2(x0,200),fit(u,title(id),36,wide,24,u.head),u.LIGHT)
	var kind=KIND[int(is_family(id))]
	u.txt(kind[0]+"   ·   "+str(spot+1)+" de "+str(order_list.size())+"   ·   "+kind[1].to_lower(),Vector2(x0,250),18,u.MUTE)
	var t=twist_for(id)
	if is_boss(id):
		u.txt("Jefe:  El Regente",Vector2(x0,280),24,u.GOLD)
		duo(u,"Grita cada ataque antes de darlo. Después Emily le lee las mañas.","He calls every attack before it lands. Then Emily reads his habits.",Vector2(x0,312),18,wide,u.LIGHT)
	else:
		u.txt(TWISTS[t],Vector2(x0,280),24,u.LIGHT)
		duo(u,TWIST_ES[t],TWIST_EN[t],Vector2(x0,312),18,wide,u.LIGHT)
	var m=model(id)
	u.txt(m[0],Vector2(x0,370),fit(u,m[0],26,wide),u.LIGHT);u.txt(m[1],Vector2(x0,404),fit(u,m[1],18,wide),u.MUTE)
	var told=pick_notes()
	for i in range(told.size()):u.txt(told[i],Vector2(x0,436+i*26),fit(u,told[i],18,wide),u.GREEN if i==0 else u.MUTE)
	if b>=0:
		var ids=barrios[b].ids;var step=minf(58.0,wide/maxf(1,ids.size()))
		var chase_y=466+maxi(0,told.size()-1)*23
		u.txt("En "+barrios[b].name+"   ·   chases in this barrio",Vector2(x0,chase_y),18,u.MUTE)
		for j in range(ids.size()):
			var cid=ids[j];var r2=Rect2(x0+j*step,chase_y+26,step-8,36);var row=data().runs.get(cid,{})
			var fill=u.GREEN if row.get("clean",0)>0 else (u.GOLD if not row.is_empty() else (Color("#8c5a6b") if is_family(cid) else Color("#5b5480")))
			u.box(r2,Color(fill,.85),u.LIGHT if cid==id else (u.GOLD if is_barrio_boss(cid) else Color.TRANSPARENT),8)
			if is_barrio_boss(cid):u.draw_circle(r2.get_center(),9,u.GOLD if ribbon_box("ribbons").has(str(b)) else Color("#14112a"))
			if cid==id:u.draw_colored_polygon(PackedVector2Array([Vector2(r2.get_center().x-9,r2.end.y+4),Vector2(r2.get_center().x+9,r2.end.y+4),Vector2(r2.get_center().x,r2.end.y+14)]),u.LIGHT)
		var goal=board_ribbon_pair(b)
		u.txt(goal[0],Vector2(x0,chase_y+80),fit(u,goal[0],18,wide),u.GREEN if can_rematch() else u.LIGHT)
		u.txt(goal[1],Vector2(x0,chase_y+102),fit(u,goal[1],16,wide),u.MUTE)
		# Every barrio: how much of it you have caught at least once.
		for j in range(BARRIOS.size()):
			var done=0
			for cid in barrios[j].ids:done+=int(data().runs.has(cid))
			var r3=Rect2(x0+j*60,chase_y+128,54,14)
			u.box(r3,Color("#120f26"),u.GOLD if j==b else Color("#85c7c455"),6)
			if done>0:u.box(Rect2(r3.position+Vector2(2,2),Vector2(50.0*done/maxf(1,barrios[j].ids.size()),10)),u.GOLD,Color.TRANSPARENT,4)
		var bars="Cada barra es un barrio y se llena con lo que atrapas   ·   one bar per barrio"
		u.txt(bars,Vector2(x0,chase_y+152),fit(u,bars,18,wide),u.MUTE)
	var tl=tower_pair()
	var ty=690 if b<0 else 652+maxi(0,pick_notes().size()-1)*23
	u.txt(tl[0],Vector2(x0,ty),fit(u,tl[0],18,wide),u.GOLD if can_tower() else u.MUTE)
	u.txt(tl[1],Vector2(x0,ty+21),fit(u,tl[1],16,wide),u.MUTE)
	# ↑ ↓ walks tonight's runs and ← → every chase; only B names the orders board it goes back to.
	var keys=[["A","¡A correr!","hz_a"],["↑ ↓","Esta noche"],["← →","Todas"],["Y","Cómo funciona","hz_y"],["LB","Escucha","hz_lb"],["X","Radio Bahía","hz_x"]]
	if can_rematch():keys.append(["RB","Revancha","hz_rb"])
	keys.append(["RT","La Torre","hz_next"])
	keys.append(["B","Órdenes" if from_orders else "Explorar","hz_b"])
	u.footer(keys)

# The ribbon goal for one barrio: Spanish, then English.
func board_ribbon_pair(b):
	var name=barrios[b].name
	if ribbon_box("gold").has(str(b)):return ["Cinta de "+name+" con borde de oro. Aquí ya no hay más que ganar.","Ribbon with its gold edge. Nothing more to win here."]
	if ribbon_box("ribbons").has(str(b)):
		if can_rematch():return ["RB  Revancha: su segunda fase, solo en español. Gana el borde de oro.","Rematch: his second phase, Spanish only, a tighter catch. Wins a gold edge."]
		return ["Cinta de "+name+" ganada. En su jefe, RB es la revancha por el borde de oro.","Ribbon won. On its boss, RB starts a rematch for a gold edge."]
	return ["Cinta de "+name+": atrapa a su jefe con dos fallos o ayudas, o menos.","Ribbon: catch its boss with two misses or helps or fewer."]

func board_ribbon_line(b):
	var two=board_ribbon_pair(b)
	return two[0]+"   ·   "+two[1]

# One plain line on the end card about this barrio's ribbon.
func ribbon_notes():
	var id=key();var b=barrio_of(id)
	if not is_barrio_boss(id):return []
	var name=barrios[b].name
	if new_gold>=0:return ["Borde de oro para la cinta de "+name+".  ·  Gold edge won."]
	if elite:return ["Ya tienes el borde de oro de "+name+".  ·  Gold edge already yours."] if caught else ["Esta vez no. La cinta de "+name+" sigue siendo tuya.  ·  The ribbon stays yours."]
	if new_ribbon>=0:return ["Ganaste la cinta de "+name+".   La Sombra: "+str(ribbon_box("ribbons").size())+" de "+str(BARRIOS.size())+".  ·  Ribbon won."]
	if ribbon_box("ribbons").has(str(b)):return ["Ya tienes la cinta de "+name+". RB en el tablero para la revancha.  ·  RB for a rematch."]
	if caught:return ["Con "+str(missed.size())+(" fallo" if missed.size()==1 else " fallos")+" y "+str(helps)+(" ayuda" if helps==1 else " ayudas")+". Con dos o menos ganas la cinta de "+name+".  ·  Two or fewer wins it."]
	return ["Atrapa a este jefe con dos fallos o ayudas o menos para ganar la cinta de "+name+"."]

# The rank-up: one full screen, a few seconds, A skips it.
func ceremony_card(u):
	# The same painted Cartagena dusk as the title, dimmed under the rays.
	var sky=u.scene_image("title")
	if sky:u.draw_texture_rect(sky,Rect2(0,0,1280,800),false,Color(.42,.36,.55))
	u.draw_rect(Rect2(0,0,1280,800),Color("#0d0b1e9a"))
	u.box(Rect2(274,30,732,676),u.DARK,Color("#d4af3799"),12)
	u.draw_rect(Rect2(282,38,716,660),Color("#d4af3728"),false,1)
	var c=Vector2(640,300)
	for i in range(12):
		var a=i*TAU/12
		u.draw_colored_polygon(PackedVector2Array([c,c+Vector2(cos(a-.09),sin(a-.09))*640,c+Vector2(cos(a+.09),sin(a+.09))*640]),Color(1,.82,.45,.05))
	u.centered("Rango nuevo",Rect2(0,46,1280,40),24,u.MUTE)
	var title_es=RANKS[rank()];var size=fit(u,title_es,60,1100,30,u.head)
	u.heading(title_es,Vector2(640-u.head.get_string_size(title_es,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x*.5,92),size)
	# A rank-up from the ladder (any mode, shown by orders.gd) names the Nivel instead of a barrio.
	if cer_es!="":
		ribbon_medal(u,c+Vector2(0,-30),1.6,Escalera.closed_count(g.profile.d),false)
		u.centered(cer_es,Rect2(120,512,1040,36),26,u.GOLD)
		u.centered("New rank: "+RANK_EN[rank()]+".  "+cer_en,Rect2(120,556,1040,34),20,u.LIGHT)
		u.centered("Póntela: tu nuevo rango ya es tuyo.",Rect2(0,612,1280,36),22,u.GOLD)
		u.footer([["A","Póntela","hz_a"]])
		return
	ribbon_medal(u,c+Vector2(0,-30),1.6,maxi(0,new_ribbon),false)
	var b=maxi(0,new_ribbon)
	u.centered("Ganaste la cinta de "+barrios[b].name+".",Rect2(120,506,1040,34),24,u.GOLD)
	u.centered("You won the ribbon of "+barrios[b].name+". New rank: "+RANK_EN[rank()]+".",Rect2(120,538,1040,28),18,u.LIGHT)
	var step=47.0;var left=640-(step*BARRIOS.size()-7)*.5
	rack(u,left,574,40,26,step)
	u.centered("Cintas de La Sombra  "+str(ribbon_box("ribbons").size())+"/"+str(BARRIOS.size()),Rect2(0,616,1280,36),24,u.GOLD)
	u.footer([["A","Póntela","hz_a"]])


# La Torre on the board: one line in Spanish, one in English, and RT opens it.
func tower_pair():
	if not can_tower():return ["RT   La Torre abre cuando atrapes tres persecuciones distintas. Llevas "+str(data().runs.size())+".","La Torre opens once you have caught three different chases."]
	var n=int(tower_box().clears)
	return ["RT   La Torre: tres persecuciones seguidas, con reliquias. Superada "+str(n)+(" vez" if n==1 else " veces")+".","Three chases in a row with relics. Cleared "+str(n)+(" time" if n==1 else " times")+"."]

func tower_line():
	var two=tower_pair()
	return two[0]+"   ·   "+two[1]

func relic_names(list):
	var out=PackedStringArray()
	for r in list:out.append(relic(r)[0])
	return ", ".join(out)

func tower_card(u):
	u.box(Rect2(150,40,980,680),Color("#1c1833f6"),u.GOLD,24)
	u.heading("La Torre",Vector2(190,58),46)
	var h=u.paragraph("Tres persecuciones seguidas. Antes de cada piso escoges una reliquia de tres y te la llevas hasta arriba. Cada piso ofrece siempre las mismas tres: lo decides tú, no la suerte.",Vector2(192,116),900,19,u.LIGHT,2)
	u.paragraph("Three chases in a row. Take one relic of three before each floor and keep it to the top. Same three every time: a choice, never luck.",Vector2(192,118+h),900,16,u.MUTE,2)
	var kinds=[KIND[0][0],KIND[1][0],"El Regente"]
	for i in range(TOWER_FLOORS):
		var id=str(tower_ids[i]) if i<tower_ids.size() else ""
		var y=226+i*74
		u.box(Rect2(190,y,900,64),Color("#241f3df5"),u.GOLD if i==TOWER_FLOORS-1 else Color("#85c7c4aa"),14)
		u.txt("Piso "+str(i+1)+"   ·   "+kinds[i],Vector2(208,y+6),18,u.GOLD)
		var name=title(id) if id!="" else ""
		if name!="":u.txt(name,Vector2(208,y+30),fit(u,name,24,860),u.LIGHT)
	var t=tower_box();var lines=[]
	if not can_tower():lines.append(["Abre cuando atrapes tres persecuciones distintas. Llevas "+str(data().runs.size())+".","It opens once you have caught three different chases. You have caught "+str(data().runs.size())+"."])
	if int(t.paid)!=day():lines.append(["Súbela completa y ganas "+str(TOWER_PAY)+" pesos, una vez al día.","Clear it for "+str(TOWER_PAY)+" pesos, once a day."])
	else:lines.append(["Los "+str(TOWER_PAY)+" pesos de hoy ya son tuyos. Si vuelves a subir, igual sellas cada línea.","Today’s pesos are already yours. Climbing again still stamps every line."])
	lines.append(["Si pierdes un piso, se acaba la subida. Lo que aprendiste se queda contigo.","Losing a floor ends the climb. You keep every line you learned."])
	lines.append(["Líneas selladas: "+str(t.seals.size())+"   ·   Superada "+str(int(t.clears))+"   ·   Mejor piso "+str(int(t.best))+" de "+str(TOWER_FLOORS),"Lines stamped by La Torre, clears and best floor."])
	for i in range(lines.size()):duo(u,lines[i][0],lines[i][1],Vector2(192,456+i*46),20,900,u.GOLD if i==0 and not can_tower() else (u.MUTE if i==lines.size()-1 else u.LIGHT))
	u.footer([["A","Subir","hz_a"],["B","Atrás","hz_b"]] if can_tower() else [["B","Atrás","hz_b"]])

func relic_card(u):
	u.box(Rect2(150,52,980,660),Color("#1c1833f6"),u.GOLD,24)
	var head="Piso "+str(tower_floor)+" de "+str(TOWER_FLOORS)+"   ·   Escoge una reliquia"
	u.heading(head,Vector2(190,70),fit(u,head,38,900,24,u.head))
	var next="Próximo piso: "+title(tower_ids[tower_floor-1])+("   ·   El Regente" if tower_floor==TOWER_FLOORS else "")
	u.txt(next,Vector2(192,124),fit(u,next,22,900),u.LIGHT)
	var have="Llevas: "+relic_names(relics)+".   ·   Take one relic. These are yours so far." if not relics.is_empty() else "Aún no tienes reliquias. Cada una sube contigo.   ·   Take one relic. You keep it to the top."
	u.txt(have,Vector2(192,160),fit(u,have,18,900),u.MUTE)
	for i in range(offer.size()):
		var p=relic(offer[i]);var here=i==draft_at
		var r=Rect2(190+i*306,196,290,380)
		u.box(r,Color("#463a66fa") if here else Color("#241f3df5"),u.GOLD if here else Color("#85c7c4aa"),18)
		if here:
			u.draw_rect(r.grow(3),Color("#ffe7ad"),false,2)
			u.draw_rect(Rect2(r.position+Vector2(8,14),Vector2(5,r.size.y-28)),u.GOLD)
		var y=r.position.y+18
		y+=u.paragraph(p[0],Vector2(r.position.x+18,y),254,28,u.GOLD,2)
		u.paragraph(p[1],Vector2(r.position.x+18,y),254,16,u.MUTE,1);y+=34
		y+=u.paragraph(relic_es(offer[i]),Vector2(r.position.x+18,y),254,20,u.LIGHT,5)+8
		u.paragraph(p[2],Vector2(r.position.x+18,y),254,16,u.MUTE,5)
	duo(u,"El piso "+str(tower_floor)+" siempre ofrece estas tres. Cada reliquia sirve una vez por piso.","Floor "+str(tower_floor)+" always offers these three. A relic works once on each floor.",Vector2(192,600),18,900,u.LIGHT)
	u.footer([["← →","Elige"],["A","Llévatela","hz_a"],["LB","Escucha","hz_lb"],["B","Termina la subida","hz_b"]])

# Plain words on a tower end card, Spanish first. Four lines at most.
func tower_notes():
	var out=[]
	if tower_result=="clear":
		out.append("+"+str(TOWER_PAY)+" pesos por subir La Torre hoy.   ·   +"+str(TOWER_PAY)+" pesos for clearing it today." if tower_paid_now else "Los pesos de hoy ya se pagaron. Cada línea igual cuenta.   ·   Today’s pesos were already paid.")
		out.append((str(tower_stamped)+" línea sellada por La Torre.   ·   line stamped." if tower_stamped==1 else str(tower_stamped)+" líneas selladas por La Torre.   ·   lines stamped."))
	elif tower_result=="floor":out.append("Reliquias hasta ahora: "+relic_names(relics)+".   ·   Relics so far.")
	else:out.append("Nada de lo que aprendiste se pierde. Cada línea cuenta.   ·   Nothing you learned is lost.")
	if fresh:out.append("+20 pesos y un impulso extra en el barrio   ·   an extra dash in town")
	out.append_array(end_notes())
	return out.slice(0,4)

func tower_end(u):
	u.box(Rect2(190,96,900,600),Color("#1c1833f6"),u.GOLD,24)
	var head="";var sub=["",""]
	match tower_result:
		"clear":
			head="¡La Torre es tuya!";sub=["Los tres pisos seguidos.","All three floors in a row."]
		"floor":
			head="Piso "+str(tower_floor)+" superado";sub=["Sigue el piso "+str(tower_floor+1)+"   ·   "+title(tower_ids[mini(tower_floor,tower_ids.size()-1)]),"Floor "+str(tower_floor)+" cleared. On to the next one."]
		_:
			head="Se te escapó en el piso "+str(tower_floor);sub=["Lo que aprendiste se queda. La subida vuelve a empezar en el piso 1.","You keep every line you learned. The climb starts again from floor 1."]
	u.heading(head,Vector2(236,116),fit(u,head,44,800,26,u.head))
	duo(u,sub[0],sub[1],Vector2(238,174),22,800,u.LIGHT)
	var moved="Te moviste antes de verlo "+str(heard_now)+" de "+str(shouts_now)+" veces."
	duo(u,moved,"You moved before you could see it.",Vector2(238,226),22,800,u.GREEN)
	var say_it="Esta noche, díselo a alguien:   ·   Tonight, say this to somebody"
	u.txt(say_it,Vector2(238,280),fit(u,say_it,20,800,16),u.MUTE)
	u.paragraph(card_line[0],Vector2(238,310),800,34,u.GOLD,2);u.txt(card_line[1],Vector2(238,394),fit(u,card_line[1],22,800),u.LIGHT)
	var told=tower_notes()
	for i in range(told.size()):u.txt(told[i],Vector2(238,438+i*30),fit(u,told[i],20,800),u.GREEN if i==0 else u.MUTE)
	if new_ribbon>=0:ribbon_medal(u,Vector2(1000,172),.8,new_ribbon,false)
	if g.profile.error!="":u.txt(g.profile.error,Vector2(238,630),21,u.GOLD)
	var next={"clear":"Volver a La Torre","floor":"Escoge reliquia"}.get(tower_result,"Sube otra vez")
	u.footer([["A",next,"hz_a"],["LB","Escucha","hz_lb"],["B","Explorar","hz_b"]])

func draft_card(u):
	u.heading("Llévate una",Vector2(236,140),42)
	duo(u,"Una frase que también te sirve en la mesa.","Take one with you. A phrase you can use at the table too.",Vector2(238,196),22,820,u.LIGHT)
	for i in range(3):
		var p=PERKS[draft[i]];var here=i==draft_at
		var r=Rect2(226+i*286,262,270,340)
		u.box(r,Color("#463a66fa") if here else Color("#241f3df5"),u.GOLD if here else Color("#85c7c4aa"),18)
		if here:u.draw_rect(r.grow(4),u.GOLD,false,3)
		var y=r.position.y+20
		y+=u.paragraph(p[0],Vector2(r.position.x+18,y),236,28,u.GOLD,2)
		u.paragraph(p[1],Vector2(r.position.x+18,y),236,16,u.MUTE,1);y+=34
		y+=u.paragraph(relic_es(draft[i]),Vector2(r.position.x+18,y),236,20,u.LIGHT,4)+8
		u.paragraph(p[2],Vector2(r.position.x+18,y),236,16,u.MUTE,4)
	u.footer([["← →","Elige"],["A","¡A correr!","hz_a"],["LB","Escucha","hz_lb"],["B","Atrás","hz_b"]])

# Plain words on the end card about Para repasar. Two lines at most.
func end_notes():
	var out=[]
	if wounds_added==1:out.append("Va a Para repasar y vuelve en la próxima persecución.  ·  It comes back next chase.")
	elif wounds_added>1:out.append(str(wounds_added)+" líneas a Para repasar. Vuelven hasta dos por persecución.  ·  Two come back each chase.")
	elif not missed.is_empty():out.append("Esa línea sigue en Para repasar y vuelve la próxima vez.  ·  It comes back next time.")
	if wounds_healed==1:out.append("Una línea salió de Para repasar: bien en dos días distintos.  ·  Right on two different days.")
	elif wounds_healed>1:out.append(str(wounds_healed)+" líneas salieron de Para repasar: bien en dos días distintos.  ·  Right on two days.")
	return out

# Plain words on the pick card, Spanish first: how many lines wait and how many come back in this run.
func pick_notes():
	var out=[];var back=olds().size();var waiting=wound_list().size()
	if back>0:out.append(("Vuelve una línea de otro día.   ·   A line from another day comes back." if back==1 else "Vuelven dos líneas de otro día.   ·   Two lines from another day come back."))
	if waiting>0:out.append("Para repasar: "+str(waiting)+(" línea espera.   ·   1 line is waiting." if waiting==1 else " líneas esperan.   ·   "+str(waiting)+" lines are waiting."))
	return out

func night_note(n):
	return NOTES[n] if n<NOTES.size() else str(family[n*3].get("note",""))

# The short explanation and worked examples for one chase, read before running or never.
# Spanish first: the lines and replies, then the English note that explains them.
func explain_card(u,id):
	u.heading(title(id),Vector2(236,140),40)
	u.txt("Antes de correr, así se dice.   ·   Before you run, here is how it goes.",Vector2(238,188),17,u.MUTE)
	var y=214.0
	if not is_family(id):
		var r=g.coast.rows[int(id)]
		u.txt(r.example,Vector2(238,y),fit(u,r.example,30,810),u.LIGHT);u.txt(r.en,Vector2(238,y+38),fit(u,r.en,18,810),u.MUTE);y+=70
	for w in range(3 if is_family(id) else 2):
		var q=question(id,w)
		u.paragraph(NAMES[q.who]+(" (videollamada)" if q.who in CALL else "")+":  "+q.ask,Vector2(238,y),810,20,u.MUTE,1)
		u.paragraph(q.replies[0][0],Vector2(238,y+26),810,26,u.GOLD,1);u.paragraph(q.replies[0][1],Vector2(238,y+58),810,17,u.LIGHT,1);y+=88
	var note=night_note(int(str(id).substr(1))) if is_family(id) else str(g.coast.rows[int(id)].note)
	u.paragraph(note,Vector2(238,y+4),810,18,u.GREEN,4)
	u.footer([["A","¡A correr!","hz_a"],["Y","Atrás","hz_y"],["LB","Escucha","hz_lb"],["B","Explorar","hz_b"]])
