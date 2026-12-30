extends RefCounted
var g
const PLACES=["el taller","el mural","la fuente"]
const DIR=["arriba","a la derecha","abajo","a la izquierda"]

func _init(game):
	g=game

func available():
	var d=g.profile.d
	return d.chapter==9 and d.rival_day<d.day and d.promise!="" and g.room_id=="" and g.job.is_empty() and d.expedition.is_empty() and d.contract.is_empty()

func location():
	var d=g.profile.d
	return posmod(d.day+int(d.promise=="valor")+d.trail_id,3)

func side():
	var d=g.profile.d
	return posmod(d.day+d.rival_wins*2+int(d.outcome=="peace"),4)

func center():
	var s=g.living.site_index[g.storm.SITES[location()]]
	return Vector2(s.x,s.y)

func rumor():
	return "La Mantarraya ronda "+PLACES[location()]+". Busca la chispa "+DIR[side()]+"."

func slot():
	if not available():return -1
	return g.storm.SIDES.find(g.pos.round()-center())

func investigate():
	if slot()<0:return
	if slot()!=side():
		g.announce("Solo quedan cenizas. "+rumor(),4);g.speak(rumor());return
	g.start_battle(false,"",false,true)

func draw(v):
	if g.room_id!="":return
	var d=g.profile.d
	var t=0 if d.reduce_motion else v.motion_time
	if d.chapter>=6:
		var site=g.living.site_index["mural" if d.promise=="valor" else "fountain"]
		var origin=v.foot(Vector2(site.x,site.y))-Vector2(0,109)
		if v.in_view(origin):
			var color=Color("#84f6de") if d.outcome=="peace" else Color("#ffd17c")
			var last=origin+Vector2(-155,0)
			for i in range(7):
				var p=origin+Vector2((i-3)*52,24-2.6*(i-3)*(i-3)+sin(t*2+i)*3)
				v.draw_line(last,p,Color("#5a4736"),3);last=p
				if i>d.chapter-5 and d.chapter<9:continue
				v.draw_circle(p+Vector2(0,12),23,Color(color,.16))
				v.sprite_at(v.data.sprite("shopGear","lantern"),p+Vector2(0,29),29,22,false,color)
	if d.chapter==9 and d.minute>=1080:
		# The promise determines which gathering releases sky lanterns at dusk.
		var site=g.living.site_index["mural" if d.promise=="valor" else "fountain"]
		var base=v.foot(Vector2(site.x,site.y))-Vector2(0,115)
		if v.in_view(base):
			for i in range(9):
				var progress=fposmod(t*.062+i*.37,1)
				var q=base+Vector2((i-4)*31+sin(i+t)*13,-progress*260)
				var alpha=sin(progress*PI)
				v.draw_circle(q-Vector2(0,10),22,Color(1,.61,.24,.13*alpha))
				v.sprite_at(v.data.sprite("shopGear","lantern"),q,26,19,false,Color(1,.8,.45,alpha))
	if not available():return
	for i in range(4):
		var p=v.foot(center()+g.storm.SIDES[i])
		v.draw_arc(p,21,0,TAU,40,Color("#f98766"),3)
		for j in range(5):
			var k=fposmod(t*.6+j*.2,1)
			v.draw_circle(p+Vector2(13*sin(j+t),-37*k),4*(1-k),Color("#ffcb8c"))

func overhear(u):
	var d=g.profile.d
	if g.room_id!="" or not d.expedition.is_empty() or not d.contract.is_empty():return
	var n=g.nearest()
	if n.get("kind","")!="npc":return
	var line=""
	match n.id:
		"vega":
			if d.chapter>=7:line="Gracias por defenderme. Guardé pan para los dos."
			elif d.chapter>=5:line="¿Quién dijo que yo corté la cuerda?"
		"bell":
			if d.chapter>=5 and "bell" in d.clues:line="¡Menos mal que me preguntaste por Camilo!"
		"boone":
			if d.chapter>=9:line="Traje otra vela para la plaza." if d.promise=="juntos" else "Desde tu discurso todos se reúnen en el mural."
			elif d.chapter==7:line="Andrés te espera. Vuelve antes de que se apague la vela."
		"rivera","marsh":
			if d.chapter==6:line="Vi una sombra con alas bajo el farol. Dos golpes, y se fue."
			elif d.rival_wins>0:line="La Mantarraya nos protege." if d.rival_method=="peace" else "La Mantarraya aprendió a esquivar tus golpes."
			elif d.chapter>0:line="Se acabó el pan. Mañana horneo más." if n.id=="marsh" and d.minute>=1080 else ""
	if available() and n.id in ["boone","bell","vega","rivera","marsh"]:
		line+=" "+rumor()
	if line.strip_edges()=="":return
	var x=445 if g.storm.on_trail() else 303
	u.box(Rect2(x,122,674,94),u.DEEP,u.GOLD)
	u.paragraph(n.name+"   ·   "+line.strip_edges(),Vector2(x+20,135),634,19,u.LIGHT,3)

# Read the result once per finished attempt. No Spanish or practice metrics feed this.
func tune(c):
	var d=g.profile.d
	if not c.has("base_damage"):c.base_damage=c.damage
	c.damage=maxi(2,int(c.base_damage)+int(d.pace))
	c.pace=d.pace
	c.evaluated=false

func evaluate(c):
	if not c.has("pace") or c.get("evaluated",false):return
	c.evaluated=true
	var d=g.profile.d
	var shift=-1 if c.hp<=0 else (1 if c.hp*4>=c.max_hp*3 and c.get("mistakes",0)==0 else 0)
	d.pace=clampi(d.pace+shift,-2,2)
	g.checkpoint()

# A paper ray lit from within. Draw from the same centre in storms and duels.
func ray(u,base,clock,hurt=false):
	var t=0.0 if g.profile.d.reduce_motion else clock
	var p=base+Vector2(0,-68+sin(t*3)*5)
	var ink=Color("#062638")
	var rim=Color("#ffd288") if not hurt else Color("#ff7260")
	var sea=Color("#126580") if not hurt else Color("#a23934")
	var light=Color("#71ebdf")
	var last=p
	for i in range(1,18):
		var tip=p+Vector2(sin(i*.23+t*4)*i*2.1,i*4)
		u.draw_line(last,tip,ink,9-i*.4,true)
		u.draw_line(last,tip,light,2,true);last=tip
	for s in [-1,1]:
		var wing=p+Vector2(s*106,-24+sin(t*4)*19)
		var nose=p+Vector2(0,-43)
		var root=p+Vector2(s*37,-35)
		var edge=p+Vector2(s*62,5)
		var tail=p+Vector2(0,41)
		var outline=PackedVector2Array([nose,root,wing,edge,tail,nose])
		u.draw_colored_polygon(outline.slice(0,5),ink)
		u.draw_colored_polygon(PackedVector2Array([root,wing,p,p+Vector2(0,-27)]),sea)
		u.draw_polyline(outline,rim,3,true)
		u.draw_line(wing,p+Vector2(0,12),light,2,true)
		for j in range(5):
			u.draw_circle(wing.lerp(p+Vector2(0,-15),.36+j*.12),2+j*.45,light)
		u.draw_circle(p+Vector2(s*16,-15),8,ink)
		u.draw_circle(p+Vector2(s*16,-15),5,rim)
		u.draw_circle(p+Vector2(s*16,-13),2,ink)
	u.draw_colored_polygon(PackedVector2Array([p+Vector2(0,-10),p+Vector2(8,4),p+Vector2(0,21),p+Vector2(-8,4)]),rim)
