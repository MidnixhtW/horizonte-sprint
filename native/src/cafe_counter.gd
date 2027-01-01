extends RefCounted
# A small service encounter, before the café fight: learn the shelf, collect a
# real order, carry it to the table or bag. No points, damage, clock or memory grade.
# Only recognition with a visual model, never productive or spoken evidence.
const LABELS=["el tinto","la arepa","los tintos","las arepas"]
const MEANINGS=["the black coffee","the arepa","the black coffees","the arepas"]
const DEST=["aquí","para llevar"]
const DEST_EN=["for here","to go"]
const ORDERS=[{"food":1,"dest":0,"who":"Doña Rosa","es":"La arepa, aquí.","en":"The arepa, for here."},
	{"food":2,"dest":1,"who":"Emily","es":"Los tintos, para llevar.","en":"The coffees, to go."}]
const DARK=Color("#0f172a")
const WOOD=Color("#573c31")
const LIGHT=Color("#f4f1ea")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#fb7185")
var stage:="model" # model, pickup, delivery, receipt
var order:=0
var selected:=0
var help:=true
var feedback:=""
var error:=false
var needs_support:=false

func reset():
	stage="model";order=0;selected=0;help=true;feedback="";error=false;needs_support=false

# Results describe UI navigation, not learning grades. B/RB continue to be
# normal previous/skip controls owned by the training brief.
func action(a:String)->String:
	match a:
		"hz_prev","hz_y":
			if stage in ["pickup","delivery"]:help=not help
		"hz_left","hz_right":
			if stage in ["pickup","delivery"]:
				selected=posmod(selected+(1 if a=="hz_right" else -1),4 if stage=="pickup" else 2)
				feedback="";error=false
		"hz_a":
			match stage:
				"model":
					stage="pickup";selected=0
				"pickup":
					var wanted:int=ORDERS[order].food
					if selected!=wanted:
						feedback="You took %s (%s). They asked for %s (%s)." % [LABELS[selected],MEANINGS[selected],LABELS[wanted],MEANINGS[wanted]]
						error=true;needs_support=true;help=true;return "miss"
					stage="delivery";selected=0;error=false
					feedback="¡Listo!  %s on your tray." % LABELS[wanted]
					return "pickup"
				"delivery":
					var wanted:int=ORDERS[order].dest
					if selected!=wanted:
						feedback="%s means %s. They want %s (%s)." % [DEST[selected],DEST_EN[selected],DEST[wanted],DEST_EN[wanted]]
						error=true;needs_support=true;help=true;return "miss"
					stage="receipt";error=false;feedback="¡Gracias!  Order delivered."
					return "serve"
				"receipt":
					if order==ORDERS.size()-1:return "done"
					order+=1;stage="pickup";selected=0;help=needs_support;feedback="";error=false
	return ""

# Original small item drawings, using the same shapes and palette as the
# existing UI. Quantity is conveyed by visible objects as well as spelling.
static func food(ui,i:int,c:Vector2):
	var amount=1 if i<2 else 2
	for n in range(amount):
		var p=c+Vector2((n-(amount-1)*.5)*64,0)
		ui.draw_circle(p+Vector2(0,12),34,Color("#c5b2a1"))
		ui.draw_circle(p+Vector2(0,12),29,Color("#f1e5c9"))
		if i%2==0:
			ui.draw_arc(p+Vector2(21,-5),13,-1.55,1.55,16,Color("#e9d8bc"),6,true)
			ui.box(Rect2(p+Vector2(-20,-21),Vector2(40,40)),Color("#e9d8bc"),Color("#faf1d6"),10)
			ui.draw_circle(p+Vector2(0,-19),19,Color("#40291d"))
			ui.draw_arc(p+Vector2(0,-19),16,3.35,5.4,14,Color("#946849"),2,true)
		else:
			ui.draw_circle(p,26,Color("#b77832"))
			ui.draw_circle(p+Vector2(0,-3),24,Color("#e6b65a"))
			for q in [Vector2(-11,-9),Vector2(8,-12),Vector2(12,6),Vector2(-6,10)]:
				ui.draw_circle(p+q,3,Color("#ae7136"))

static func destination(ui,i:int,c:Vector2):
	if i==0:
		ui.draw_rect(Rect2(c+Vector2(-42,-7),Vector2(84,9)),Color("#c39761"))
		for x in [-32,32]:ui.draw_rect(Rect2(c+Vector2(x,-1),Vector2(7,42)),Color("#79553d"))
		ui.draw_circle(c+Vector2(0,-17),18,Color("#e7d6bb"))
		ui.draw_circle(c+Vector2(0,-17),13,Color("#a8c7b0"))
	else:
		ui.draw_arc(c+Vector2(0,-24),16,PI,TAU,20,Color("#dbc09a"),5,true)
		ui.box(Rect2(c+Vector2(-32,-24),Vector2(64,64)),Color("#b18b61"),Color("#e0b479"),5)
		ui.draw_line(c+Vector2(-22,-15),c+Vector2(-22,32),Color("#8c664a"),2,true)

func draw(ui):
	var model=stage=="model"
	var pickup=stage=="pickup"
	var delivery=stage=="delivery"
	var receipt=stage=="receipt"
	var req:Dictionary=ORDERS[order]
	ui.heading("El mostrador",Vector2(180,159),31,GOLD)
	if model:
		ui.txt("One: el (masculine), la (feminine). More than one: los / las.",Vector2(180,202),22,LIGHT)
		ui.txt("Learn the item with its article. Then take two café orders.",Vector2(180,233),18,MUTE)
	else:
		ui.txt("%s  ·  Pedido %d / %d" % [req.who,order+1,ORDERS.size()],Vector2(180,202),18,GOLD)
		ui.txt(req.es,Vector2(180,229),27,LIGHT)
		if help:ui.txt(req.en,Vector2(180,265),18,MUTE)
	if model or pickup:
		ui.box(Rect2(176,305,928,170),WOOD,GOLD,8)
		for i in range(4):
			var r=Rect2(188+i*230,316,216,148)
			ui.box(r,DARK,GREEN if pickup and i==selected else Color("#947b64"),8)
			food(ui,i,Vector2(r.get_center().x,r.position.y+42))
			ui.centered(LABELS[i],Rect2(r.position.x,r.position.y+90,r.size.x,29),23,LIGHT)
			if model or help:ui.centered(MEANINGS[i],Rect2(r.position.x,r.position.y+119,r.size.x,25),16,MUTE)
			if pickup and i==selected:ui.draw_rect(Rect2(r.position.x+12,r.end.y-5,r.size.x-24,3),GREEN)
	if model or delivery or receipt:
		var y=492 if model else 399
		if not model:
			ui.box(Rect2(455,305,370,84),WOOD,GOLD,8)
			food(ui,int(req.food),Vector2(535,346))
			ui.centered(LABELS[req.food],Rect2(623,313,196,55),22,LIGHT)
		for i in range(2):
			var r=Rect2(264+388*i,y,364,118 if model else 150)
			var lit=(delivery and selected==i) or (receipt and int(req.dest)==i)
			ui.box(r,Color("#173d3a") if lit else DARK,GREEN if lit else Color("#947b64"),10)
			destination(ui,i,Vector2(r.position.x+72,r.get_center().y-8))
			ui.centered(DEST[i],Rect2(r.position.x+128,r.position.y+20,220,40),24,LIGHT)
			if model or help:ui.centered(DEST_EN[i],Rect2(r.position.x+128,r.position.y+62,220,29),18,MUTE)
			if lit:ui.draw_rect(Rect2(r.position.x+12,r.end.y-5,r.size.x-24,3),GREEN)
	if not feedback.is_empty():
		ui.paragraph(feedback,Vector2(186,570 if not model else 622),908,19,RED if error else GREEN,2)
	if model:
		ui.centered("Aquí: at the table. Para llevar: packed for the road.",Rect2(180,617,920,36),20,LIGHT)
	elif pickup:
		ui.centered("Move along the shelf. A puts the item on your tray.",Rect2(180,625,920,34),19,MUTE)
	elif delivery:
		ui.centered("Choose where to deliver your tray.",Rect2(180,625,920,34),19,MUTE)
	else:
		ui.centered("Order complete  ·  %d / %d" % [order+1,ORDERS.size()],Rect2(180,625,920,34),23,GREEN)
	var buttons=[]
	if stage in ["pickup","delivery"]:
		buttons.append(["←","Izquierda · Left","hz_left"])
		buttons.append(["→","Derecha · Right","hz_right"])
	buttons.append(["A", "Tomar pedido · Start" if model else ("Recoger · Pick up" if pickup else ("Servir · Serve" if delivery else "Seguir · Continue")),"hz_a"])
	buttons.append(["B","Atrás","hz_b"])
	if stage in ["pickup","delivery"]:buttons.append(["LT","Inglés","hz_prev"])
	buttons.append(["RB","Saltar a la pelea","hz_rb"])
	ui.footer(buttons)
