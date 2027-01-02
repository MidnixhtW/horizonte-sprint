extends Node2D
const Badges=preload("res://src/badges.gd")
const TerrainChunk = preload("res://src/terrain_chunk.gd")
const ChestArt = preload("res://src/chest_art.gd")
const HW = 40.0
const HH = 20.0
const EXT = {"orderly":"cafe","clinic":"cafe","bx":"market","gym":"church","chapel":"church","casa_hogar":"house","casa_muelle":"fisher","huerto_casa":"house","forest_cabin":"fisher","coast_hut":"fisher","farm":"culture","motor":"workshop","heritage":"culture","lib":"culture","fin":"pavilion","lounge":"house","hq":"townhouse","mpf":"townhouse","pme":"culture","bmt":"house"}
var game
var data
var chunks: Array = []
var scenery: Array = []
var current_room: String = ""
var world_cam: Camera2D
var room_data: Dictionary = {}
var last_camera: Vector2
var motion_time = 0.0
var wall_font: Font
var floor_color = Color("#354b3e")
var light: CanvasModulate
var last_weather=Color.WHITE
var shade_pts=PackedVector2Array()

func iso(p: Vector2) -> Vector2:
	return Vector2((p.x-p.y)*HW,(p.x+p.y)*HH)
func foot(p: Vector2) -> Vector2: return iso(p+Vector2(.5,.5))
func set_up(g):
	game=g
	data=g.content
	wall_font=ThemeDB.fallback_font
	light=CanvasModulate.new();add_child(light)
	for j in range(32):
		var angle=TAU*j/32.0
		shade_pts.append(Vector2(cos(angle),sin(angle)))
	world_cam=Camera2D.new()
	world_cam.position_smoothing_enabled=false
	world_cam.enabled=true
	add_child(world_cam)
	world_cam.make_current()
	rebuild()

func mat(v: String) -> String:
	match v:
		"=", "D", "B": return "stone"
		"-": return "brick"
		",": return "moss"
		"~", "W": return "water"
		"s": return "sand"
		_: return "grass"

func rebuild():
	for c in chunks:
		remove_child(c.node)
		c.node.queue_free()
	chunks.clear()
	scenery.clear()
	current_room=game.room_id
	if current_room.is_empty():
		var map = game.map
		for y0 in range(0,map.size(),8):
			for x0 in range(0,map[0].size(),8):
				var arr=[]
				for y in range(y0,mini(y0+8,map.size())):
					for x in range(x0,mini(x0+8,map[y].size())):
						arr.append({"x":x,"y":y,"mat":mat(map[y][x])})
				make_chunk(arr,Vector2(x0+4,y0+4))
		for y in range(map.size()):
			for x in range(map[y].size()):
				var v=map[y][x]
				var hashv=absi((x*73856093)^(y*19349663))
				if v=="#" or (v=="." and hashv%29==0) or (v=="-" and hashv%31==0):
					var kind="tree" if v=="#" else ("bush" if v=="." else "streetlamp")
					if v=="#" and hashv%3==0: kind="palm"
					scenery.append({"kind":"tree","id":kind,"p":Vector2(x,y),"depth":x+y+1})
				elif v in ["S","C","T","F"]:
					var prop_id={"S":"sign","C":"cart","T":"chest","F":"lamp"}[v]
					scenery.append({"kind":"prop","id":prop_id,"p":Vector2(x,y),"depth":x+y+1,"w":1,"h":1})
		for b in game.builds:
			scenery.append({"kind":"house","b":b,"p":Vector2(b.x,b.y),"depth":float(b.x)+float(b.y)+(float(b.w)+float(b.h))*.75})
	else:
		room_data=game.room_data
		var floor=room_data.get("floor","wood")
		if room_data.get("style","")=="stone": floor="sandstone"
		if room_data.get("style","")=="sand": floor="sand"
		var arr=[]
		for y in range(int(room_data.h)):
			for x in range(int(room_data.w)):
				arr.append({"x":x,"y":y,"mat":"water" if room_data.get("style","")=="sand" and y>=int(room_data.h)-2 else floor})
		make_chunk(arr,Vector2(room_data.w/2.0,room_data.h/2.0))
		for o in room_data.objects:
			var p=Vector2(o.x,o.y)
			scenery.append({"kind":"roomprop","o":o,"p":p,"depth":p.x+p.y+(float(o.get("w",1))+float(o.get("h",1)))*.5})
	world_cam.position=target_camera()
	last_camera=world_cam.position
	visible_chunks()
	queue_redraw()

func make_chunk(arr: Array, center: Vector2):
	var c=TerrainChunk.new()
	c.content=data
	c.tiles=arr
	c.z_index=-10
	add_child(c)
	chunks.append({"node":c,"p":iso(center)})
	c.queue_redraw()

func target_camera() -> Vector2:
	if not current_room.is_empty():
		return iso(Vector2(room_data.w/2.0,room_data.h/2.0))-Vector2(0,55)
	return foot(game.plaza.airborne() if game.mode=="roof" else game.pos)-Vector2(0,35)

func visible_chunks():
	var cam=world_cam.position
	for c in chunks:
		c.node.visible=not current_room.is_empty() or (absf(c.p.x-cam.x)<1020 and absf(c.p.y-cam.y)<660)

func _process(delta):
	if game==null: return
	motion_time+=delta
	if light and game.living:light.color=game.living.tint()
	var target=target_camera()
	if game.profile.d.reduce_motion or not current_room.is_empty() or target.distance_to(world_cam.position)>600:
		world_cam.position=target
	else:
		world_cam.position=world_cam.position.lerp(target,1.0-exp(-delta*13.0))
	if last_camera.distance_to(world_cam.position)>12:
		visible_chunks()
		last_camera=world_cam.position
	queue_redraw()

func in_view(p: Vector2, margin=230.0) -> bool:
	var d=p-world_cam.position
	return absf(d.x)<640+margin and absf(d.y)<400+margin

func shade(p: Vector2,width: float,height: float,a: float=.27):
	# Cached ellipse geometry, two layers instead of five tessellations per sprite.
	for scale in [1.0,.64]:
		draw_set_transform(p,0,Vector2(width*.5*scale,height*.5*scale))
		draw_colored_polygon(shade_pts,Color(.04,.04,.03,a*.55))
	draw_set_transform(Vector2.ZERO)

func sprite_at(t: Texture2D,p: Vector2,h: float,w: float=0.0,flip: bool=false,color=Color.WHITE):
	if t==null: return
	if w<=0: w=h*t.get_width()/maxf(1,t.get_height())
	if flip:
		draw_set_transform(p,0,Vector2(-1,1))
		draw_texture_rect(t,Rect2(Vector2(-w*.5,-h),Vector2(w,h)),false,color)
		draw_set_transform(Vector2.ZERO,0,Vector2.ONE)
	else:
		draw_texture_rect(t,Rect2(p-Vector2(w*.5,h),Vector2(w,h)),false,color)

func diamond(p: Vector2,col: Color,scale: float=1.0):
	draw_colored_polygon(PackedVector2Array([p-Vector2(0,HH*scale),p+Vector2(HW*scale,0),p+Vector2(0,HH*scale),p-Vector2(HW*scale,0)]),col)

func room_walls():
	if current_room.is_empty() or room_data.get("style","")=="sand": return
	var w=room_data.w
	var h=room_data.h
	var edge1=iso(Vector2(w,0))
	var edge2=iso(Vector2(0,h))
	var origin=iso(Vector2.ZERO)
	# The walls rise from the two rear edges, with painted plaster and timber.
	for q in [edge1,edge2]:
		draw_colored_polygon(PackedVector2Array([origin,q,q-Vector2(0,132),origin-Vector2(0,132)]),Color("#bba17a") if q==edge1 else Color("#977d5f"))
		draw_colored_polygon(PackedVector2Array([origin,q,q-Vector2(0,39),origin-Vector2(0,39)]),Color("#694b38"))
		draw_line(origin-Vector2(0,132),q-Vector2(0,132),Color("#5c4231"),9,true)
		draw_line(origin-Vector2(0,39),q-Vector2(0,39),Color("#9e7149"),5,true)
		for i in range(1,5):
			var p=origin.lerp(q,float(i)/5)
			draw_line(p,p-Vector2(0,132),Color("#815d40"),6,true)
		for i in [1,3]:
			var p=origin.lerp(q,float(i)/4)-Vector2(0,30)
			sprite_at(data.sprite("details","window"),p,83,55,q==edge1)
		sprite_at(data.sprite("details","sconce"),origin.lerp(q,.55)-Vector2(0,65),38,27)

func prop(o: Dictionary):
	var type=str(o.get("type","table"))
	var p=Vector2(o.x,o.y)
	var w=float(o.get("w",1))
	var h=float(o.get("h",1))
	var f=iso(p+Vector2(w*.5,h*.5))+Vector2(0,(w+h)*HH*.4)
	if type=="chest":
		var key=game.chest_key_at(p)
		var opened=not key.is_empty() and game.profile.d.chests.has(key)
		shade(f,64,18)
		ChestArt.draw(self,f,1.05,opened)
		if not opened:
			draw_circle(f-Vector2(0,56),3,Color("#ffe2a0"))
		return
	if type=="collectible":
		shade(f,54,17)
		sprite_at(data.collectible(str(o.get("art",""))),f,72)
		return
	if type=="door" or type=="fishspot":
		diamond(foot(p),Color("#e8c77a70"),.72)
		return
	if type=="rug":
		var rt=data.sprite("details","rug")
		sprite_at(rt,iso(p+Vector2(w*.5,h*.5))+Vector2(0,(w+h)*HH*.45),(w+h)*HH*.88,(w+h)*HW*.86)
		return
	var asset={"map":"desk","book":"desk","sign":"sign","bell":"bell"}.get(type,type)
	var t=data.sprite("interior",asset)
	if t==null: t=data.sprite("interior","crate")
	var dims={"lamp":Vector2(38,90),"plant":Vector2(62,74),"chair":Vector2(48,57),"barrel":Vector2(52,54),"shelf":Vector2(70,98),"crate":Vector2(58,55),"stove":Vector2(71,64),"desk":Vector2(64,66),"chest":Vector2(65,49)}
	var dim=dims.get(type,Vector2((w+h)*HW*.86, minf(110,(w+h)*HW*.6)))
	shade(f,dim.x*.86,20)
	sprite_at(t,f,dim.y,dim.x,h>w)
	if o.get("action","").begins_with("plot:"):
		var i=int(str(o.action).substr(5));var plot=game.profile.d.plots[i]
		var name="Tierra" if plot.is_empty() else str(game.living.CROPS[int(plot.crop)]).capitalize()
		draw_circle(f-Vector2(0,dim.y+5),7,Color("#91d89c") if not plot.is_empty() and int(plot.water)>=2 and int(plot.last)<game.profile.d.day else Color("#c5b183"))
		draw_string(wall_font,f-Vector2(wall_font.get_string_size(name,HORIZONTAL_ALIGNMENT_LEFT,-1,19).x/2,dim.y+18),name,HORIZONTAL_ALIGNMENT_LEFT,-1,19,Color("#ffe9b9"))
	if o.get("action","").begins_with("pick:"):
		var label=str(o.get("name",""))
		draw_string(wall_font,f-Vector2(wall_font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x/2,dim.y+10),label,HORIZONTAL_ALIGNMENT_LEFT,-1,21,Color("#ffe9b9"))

func house(b: Dictionary):
	var x=float(b.x)
	var y=float(b.y)
	var w=float(b.w)
	var h=float(b.h)
	var f=iso(Vector2(x+w*.5,y+h*.5))+Vector2(0,(w+h)*HH*.43)
	var pic=EXT.get(b.id,["house","townhouse","culture","workshop"][absi(hash(b.id))%4])
	var t=data.sprite("exterior",pic)
	var width=(w+h)*HW*.96
	var height=minf(width*float(t.get_height())/maxf(1,t.get_width()),310)
	shade(f,width*.95,42,.35)
	var playerfoot=foot(game.pos)
	var box=Rect2(f-Vector2(width*.5,height),Vector2(width,height))
	var hide=box.has_point(playerfoot-Vector2(0,40)) and game.pos.x+game.pos.y < x+y+(w+h)*.75
	sprite_at(t,f,height,width,str(b.door)=="top",Color(1,1,1,.48) if hide else Color.WHITE)

# Local offset that moves a plate below the top HUD cards (and the toast when one shows).
func keep_clear(r:Rect2)->Vector2:
	var xf=get_global_transform_with_canvas()
	var a=xf*r.position;var b=xf*r.end
	var sr=Rect2(a,b-a).abs()
	var blocks=[Rect2(24,20,535,84),Rect2(853,20,403,84)]
	if game.toast_timer>0 and not game.toast_text.is_empty():blocks.append(Rect2(365,111,550,54))
	var push=0.0
	for k in blocks:
		var moved=Rect2(sr.position+Vector2(0,push),sr.size)
		if moved.intersects(k):push+=k.end.y+6-moved.position.y
	var sy=absf(xf.y.y) if absf(xf.y.y)>.01 else 1.0
	return Vector2(0,push/sy)

# Chapter buildings get a slate name plate: always for the next chapter, nearby for the rest.
# A small gold ribbon marks a cleared chapter.
func chapter_plates():
	var next=game.living.next_chapter()
	var current_door=game.campaign_door() if game.route_on else {}
	for b in game.builds:
		var cid=str(game.living.chapter_at.get(b.id,""))
		if cid.is_empty():continue
		var w=float(b.w);var h=float(b.h)
		var f=iso(Vector2(float(b.x)+w*.5,float(b.y)+h*.5))+Vector2(0,(w+h)*HH*.43)
		if not in_view(f,120):continue
		var is_next=cid==next
		var near=game.pos.distance_to(Vector2(b.dx,b.dy))<7.0
		var row=game.living.chapter_row(cid)
		if not is_next and not near:continue
		# Preserve nearby optional destinations when approached, but do not let
		# distant locked signs compete with the active door or trail.
		if not current_door.is_empty() and b.id!=current_door.id:
			if game.context.get("kind","")!="enter" or game.context.get("id","")!=b.id:continue
		var pic=EXT.get(b.id,["house","townhouse","culture","workshop"][absi(hash(b.id))%4])
		var t=data.sprite("exterior",pic)
		var width=(w+h)*HW*.96
		var height=minf(width*float(t.get_height())/maxf(1,t.get_width()),310) if t!=null else 160.0
		var top=f-Vector2(0,height*.86)
		if is_next or near:
			var label="%d · %s"%[game.living.chapter_number(cid),str(b.n)]
			var size=wall_font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,19)
			var gloss=str(game.living.chapter_index[cid].get("name_en","")) if game.profile.d.english else ""
			var gsize=wall_font.get_string_size(gloss,HORIZONTAL_ALIGNMENT_LEFT,-1,14)
			var bw=maxf(size.x,gsize.x)+55
			var bh=30.0+(18.0 if not gloss.is_empty() else 0.0)
			var r=Rect2(top-Vector2(bw*.5,bh),Vector2(bw,bh))
			# Keep the plate out from under the top HUD cards and the toast.
			r.position+=keep_clear(r)
			top=Vector2(top.x,r.end.y)
			draw_rect(r,Color("#102b2aee"))
			draw_rect(r,Badges.SUN if is_next else Color("#63877d"),false,2.0 if is_next else 1.0)
			Badges.draw_badge(self,Vector2(r.position.x+18,r.get_center().y),12,"story" if is_next or row.ribbon else "talk")
			var ink=Color("#fff0b8") if game.living.chapter_open(cid) else Color("#b7c8be")
			draw_string(wall_font,Vector2(r.position.x+36,r.position.y+22),label,HORIZONTAL_ALIGNMENT_LEFT,-1,19,ink)
			if not gloss.is_empty():draw_string(wall_font,Vector2(r.position.x+36,r.position.y+40),gloss,HORIZONTAL_ALIGNMENT_LEFT,-1,14,Color("#b7c8be"))
			if is_next:
				var y=sin(motion_time*3)*3 if not game.profile.d.reduce_motion else 0.0
				var c=Vector2(top.x,r.position.y-14+y)
				draw_colored_polygon(PackedVector2Array([c+Vector2(0,9),c+Vector2(9,0),c-Vector2(0,9),c-Vector2(9,0)]),Color("#f9d681"))
			# Completed ribbons sit beside the plate only while nearby.
			top=Vector2(r.end.x+14,r.position.y+2)
		if row.ribbon:
			var a=top+Vector2(-10,0)
			draw_colored_polygon(PackedVector2Array([a,a+Vector2(20,0),a+Vector2(20,26),a+Vector2(10,20),a+Vector2(0,26)]),Color("#f2cf87"))
			draw_polyline(PackedVector2Array([a,a+Vector2(20,0),a+Vector2(20,26),a+Vector2(10,20),a+Vector2(0,26),a]),Color("#b79455"),1.5,true)

# The ring is at the same ground point used for interaction and route finding.
# Its label changes only when A will actually enter this building.
func draw_campaign_door(door:Dictionary):
	var p=foot(Vector2(door.dx,door.dy))
	if not in_view(p,60):return
	var ready=game.campaign_door_ready(door)
	var ink=Color("#90f1c5") if ready else Color("#ffdb85")
	var outline=PackedVector2Array()
	for i in range(40):
		var a=TAU*float(i)/40.0
		outline.append(p+Vector2(cos(a)*27,sin(a)*13))
	draw_colored_polygon(outline,Color("#17282099"))
	outline.append(outline[0])
	draw_polyline(outline,Color("#15231dee"),7,true)
	draw_polyline(outline,ink,3,true)
	if game.pos.distance_to(Vector2(door.dx,door.dy))>=7.0:return
	# Label the actionable entrance; while approaching, the trail does the guiding.
	if not ready and game.route_on and not game.route.is_empty():return
	var label="Entrar" if ready else "La puerta"
	if game.profile.d.english or game.profile.d.immersion:label+=" · Enter" if ready else " · Door"
	var size=wall_font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,18)
	var r=Rect2(p+Vector2(-size.x*.5-12,20),Vector2(size.x+24,30))
	draw_rect(r,Color("#102119ee"))
	draw_rect(r,ink,false,1.5)
	draw_string(wall_font,r.position+Vector2(12,21),label,HORIZONTAL_ALIGNMENT_LEFT,-1,18,ink)

# El Director: coral conversation badge for missed-line lessons; green i for a due return.
var lesson_ids:={}
func draw_actor(a: Dictionary):
	var p=foot(a.p)
	var id=str(a.id)
	if a.get("pet",false):
		var pet=game.profile.d.pet
		var frame=int(game.walk_phase)%4 if game.moving else 0
		var item=data.items.get(pet,{})
		if item.has("illustration"):
			var pet_pic=data.collectible(str(item.illustration))
			var pet_height=46.0 if pet in ["pet_capybara","pet_flamingo"] else 35.0
			var bob=absf(sin(game.walk_phase*PI)) * 2 if game.moving and not game.profile.d.reduce_motion else 0.0
			shade(p,pet_height*.7,12)
			sprite_at(pet_pic,p-Vector2(0,bob),pet_height,0,game.facing in [1,3])
			return
		var t=data.sprite("shopPetWalk",pet+"_"+str(frame))
		var ht=float({"dog":43,"cat":35,"rabbit":31,"parakeet":29,"donkey":64,"goose":43}.get(pet,36))
		shade(p,ht*.65,13)
		sprite_at(t,p-Vector2(0,2*sin(motion_time*10) if game.moving else 0),ht,0,game.facing in [1,3])
		return
	var player=id=="hero"
	var direction=game.facing if player else 1
	var frame=int(game.walk_phase)%4 if player and game.moving else (int(motion_time*5)%4 if not player and game.npc_visual.has(id) and Vector2(game.npc_visual[id]).distance_to(game.npc_position(id))>.05 else 0)
	var t=data.character(id,direction,frame,game.profile.d.fit)
	var height=89.0 if player else 78.0
	shade(p,40,15,.4)
	if player:
		if game.burst_left>0 and not game.profile.d.reduce_motion:
			for i in [3,2,1]:
				var tint=Color(1,.83,.25,.60-.12*i) if game.burst_flow else Color(.21,1,.81,.48-.09*i)
				sprite_at(t,p-game.burst_vector*17*i,height,0,false,tint)
		draw_arc(p,22,0,TAU,32,Badges.TIDE,2.0,true)
	sprite_at(t,p,height)
	if not player and game.room_id.is_empty() and (not game.living.quest_giver(id).is_empty() or game.living.active_quest().get("giver","")==id):
		var show=game.profile.d.contract.is_empty() or game.living.active_quest().get("giver","")==id
		if show:
			Badges.draw_badge(self,p-Vector2(0,height+18),13,"story")
	if not player and lesson_ids.has(id):
		var at=p-Vector2(-26 if game.room_id.is_empty() and not game.living.quest_giver(id).is_empty() else 0,height+16)
		Badges.draw_badge(self,at,12,"revisit" if lesson_ids[id] else "talk")
	if player and not game.profile.d.hat.is_empty():
		var hat=data.items.get(game.profile.d.hat,{})
		if hat.has("illustration"):
			var hat_pic=data.collectible(str(hat.illustration))
			sprite_at(hat_pic,p-Vector2(0,height*.82),22,48)
		elif game.profile.d.hat=="sombrero":
			sprite_at(data.sprite("shopGear","hat"),p-Vector2(0,height*.82),22,50)

func _draw():
	if game==null: return
	room_walls()
	if game.room_id.is_empty():
		for spot in game.hunt.spots:
			var origin=Vector2(spot)
			for i in range(22):
				var a=TAU*i/11.0
				var radius=.35+floori(i/11.0)*.65+float(i%3)*.17
				var p=foot(origin+Vector2(cos(a),sin(a))*radius)
				var tuft=data.collectible("grass_tuft_"+str(i%6))
				if tuft!=null:sprite_at(tuft,p,24+float(i%4)*3,39)
	lesson_ids.clear()
	if game.get("director")!=null:
		for m in game.director.markers():lesson_ids[str(m.npc_id)]=m.get("practice",false)
	if game.room_id.is_empty():game.echoes.tracks(self)
	var entries=[]
	for s in scenery:
		if not in_view(foot(s.p),350): continue
		if s.kind=="roomprop" and s.o.type=="rug":
			prop(s.o)
		else:
			entries.append(s)
	if game.room_id.is_empty():
		for n in game.npcs:
			if in_view(foot(Vector2(n.x,n.y))):
				var visual=Vector2(game.npc_visual.get(n.id,Vector2(n.x,n.y)))
				entries.append({"kind":"actor","id":n.id,"p":visual,"depth":visual.x+visual.y+1})
		for point in game.living.world_candidates():
			if in_view(foot(point.p),100):entries.append({"kind":point.kind,"id":point.id,"p":point.p,"depth":point.p.x+point.p.y+1,"name":point.name})
	else:
		for n in room_data.actors:
			entries.append({"kind":"actor","id":n.id,"p":Vector2(n.x,n.y),"depth":n.x+n.y+1})
	if not game.profile.d.pet.is_empty():
		entries.append({"kind":"actor","id":"pet","pet":true,"p":game.pet_pos,"depth":game.pet_pos.x+game.pet_pos.y+1})
	if game.mode!="roof":entries.append({"kind":"actor","id":"hero","p":game.pos,"depth":game.pos.x+game.pos.y+1})
	# The old story's lost lantern is retired: the board's «Sigue» move is the one goal.
	if game.room_id.is_empty() and game.profile.d.chapter>=9:
		for f in game.daily_spots:
			if not game.profile.d.daily.get("hunt_found",[]).has(f.id):
				entries.append({"kind":"lantern","p":Vector2(f.p),"depth":f.p.x+f.p.y+1})
	entries.sort_custom(func(a,b): return a.depth<b.depth)
	for s in entries:
		match s.kind:
			"house": house(s.b)
			"tree":
				var t=data.sprite("details",s.id)
				var dim={"tree":Vector2(120,130),"palm":Vector2(88,140),"bush":Vector2(66,49),"streetlamp":Vector2(29,104)}[s.id]
				shade(foot(s.p),dim.x*.55,16,.23)
				sprite_at(t,foot(s.p),dim.y,dim.x)
				if s.id=="streetlamp" and int(game.profile.d.minute)>=1020:
					draw_circle(foot(s.p)-Vector2(0,83),37,Color(1.0,.77,.37,.10))
					draw_circle(foot(s.p)-Vector2(0,83),16,Color(1.0,.81,.43,.16))
			"prop":
				prop({"type":s.id,"x":s.p.x,"y":s.p.y})
			"roomprop": prop(s.o)
			"actor": draw_actor(s)
			"echo":
				var p=foot(s.p)
				var i=int(s.id)
				draw_arc(p,39,0,TAU,40,game.echoes.COLORS[i],4,true)
				sprite_at(data.sprite("shopPets",game.echoes.ANIMALS[i]),p,60)
			"plaza":
				var p=foot(s.p)
				draw_arc(p,39,0,TAU,40,Color("#ffbb51"),3,true)
				sprite_at(game.ui.scene_image("g3"),p,64)
				draw_string(wall_font,p-Vector2(62,76),"El Blindado",HORIZONTAL_ALIGNMENT_CENTER,124,19,Color("#ffdd88"))
			"roof":
				var p=foot(s.p)
				var direction=p.direction_to(foot(game.plaza.ROOFS[int(s.id)^1]))
				draw_circle(p,24,Color("#10291fd9"))
				draw_arc(p,24,0,TAU,36,Color("#80e4c8"),3,true)
				for sign_dir in [-1,1]:
					draw_line(p+direction*14,p-direction*8+direction.orthogonal()*sign_dir*12,Color("#80e4c8"),4)
			"gate":
				var p=foot(s.p);sprite_at(data.sprite("interior","sign"),p,72,51)
				draw_circle(p-Vector2(0,78),9,Color("#6e5742"))
			"site":
				var p=foot(s.p);var art=game.living.site_index[s.id].art
				var t=data.sprite("details",art)
				if t==null:t=data.sprite("interior",art)
				if t==null:t=data.sprite("shopGear","lantern")
				shade(p,45,16)
				sprite_at(t,p,94 if art in ["tree","streetlamp"] else 52)
				if game.pos.distance_to(s.p)<3.1:
					var name=str(game.living.site_index[s.id].name);var size=wall_font.get_string_size(name,HORIZONTAL_ALIGNMENT_LEFT,-1,20)
					draw_rect(Rect2(p-Vector2(size.x/2+8,119),size+Vector2(16,8)),Color("#102119d9"))
					draw_string(wall_font,p-Vector2(size.x/2,98),name,HORIZONTAL_ALIGNMENT_LEFT,-1,20,Color("#ffdfa0"))
				if not game.profile.d.discovered.has(s.id):draw_circle(p-Vector2(0,70),5+sin(motion_time*3)*1.5,Color("#e4ca85"))
			"encounter","trial":
				var p=foot(s.p);var e=game.living.encounter_index[s.id]
				draw_arc(p,27,0,TAU,40,Color("#e5a467"),3,true)
				sprite_at(data.sprite("shopGear","lantern"),p,65,44)
				draw_circle(p-Vector2(0,72),10,Color("#4f2920"))
				draw_string(wall_font,p-Vector2(4,65),"!",HORIZONTAL_ALIGNMENT_LEFT,-1,22,Color("#ffcf82"))
			"lantern":
				var p=foot(s.p)
				draw_circle(p-Vector2(0,30),24+sin(motion_time*3)*4,Color("#e8c76a22"))
				sprite_at(data.sprite("shopGear","lantern"),p,58,38)
	if game.room_id.is_empty() and game.mode!="roof":chapter_plates()
	if game.mode=="roof":
		var t=game.plaza.flight
		var p=foot(game.plaza.airborne())
		var jump=p-Vector2(0,4*t*(1-t)*191)
		shade(p,32,12)
		draw_line(jump-Vector2(0,42),jump-Vector2(0,42)-foot(game.plaza.route_from).direction_to(foot(game.plaza.route_to))*63,Color("#a5efd67a"),7)
		sprite_at(data.character("hero",game.facing,2,game.profile.d.fit),jump,89)
		return
	game.storm.draw_tracks(self)
	game.city.draw(self)
	# Trail points are ground markers between actor interactions.
	if game.room_id.is_empty() and game.journey!=null and game.journey.searching():
		var center_pos=game.journey.origin()
		for delta in game.journey.SIDES:
			var spot=center_pos+delta
			var ring=foot(spot)
			var near=game.pos.round()==spot
			var marked=game.profile.d.expedition.hint and spot==game.journey.cache_pos()
			draw_circle(ring,17,Color("#16251cb0"))
			draw_arc(ring,17,0,TAU,32,Color("#ffcc60") if marked or near else Color("#f8edce"),3,true)
			if marked:draw_circle(ring,7,Color("#ffcc60"))
	if game.brisa.active and game.brisa.flying and not game.profile.d.reduce_motion:
		var p=foot(game.pos)
		for i in range(3):
			var q=p+Vector2(0,8*i-18)
			draw_line(q,q+Vector2((1-2*game.brisa.side)*(52+11*i),0),Color("#92ffe0b0"),3)
	if game.route_on and game.room_id.is_empty() and not game.route.is_empty():
		# The route is a connected walkable ribbon, including every corner.
		# Its first segment starts at the actual player, not beyond the first turn.
		var points=PackedVector2Array([foot(game.pos)])
		for i in range(mini(game.route.size(),30)):
			points.append(foot(Vector2(game.route[i])))
		draw_polyline(points,Color("#102523e8"),10,true)
		draw_polyline(points,Color("#42ddc0bf"),4,true)
		for i in range(1,points.size()):
			var d=points[i-1].direction_to(points[i])
			var p=points[i-1].lerp(points[i],.62)
			var side=d.orthogonal()
			if points[i-1].distance_to(points[i])<8:continue
			var arrow=PackedVector2Array([p-d*8+side*7,p+d*7,p-d*8-side*7])
			draw_polyline(arrow,Color("#102523"),8,true)
			draw_polyline(arrow,Color("#eaffd8") if i==1 else Color("#74ebce"),4,true)
		# A small high-contrast origin ring remains legible under roof art.
		draw_arc(points[0],11,0,TAU,24,Color("#102523"),6,true)
		draw_arc(points[0],11,0,TAU,24,Color("#eaffd8"),2,true)
	var target=game.target_location()
	var door=game.campaign_door()
	if not door.is_empty() and target==Vector2(door.dx,door.dy):
		draw_campaign_door(door)
	elif target!=Vector2(-999,-999):
		var p=foot(target)
		if in_view(p,0):
			var y=sin(motion_time*3)*4 if not game.profile.d.reduce_motion else 0.0
			var center=p-Vector2(0,112+y)
			draw_colored_polygon(PackedVector2Array([center+Vector2(0,10),center+Vector2(10,0),center-Vector2(0,10),center-Vector2(10,0)]),Color("#f9d681"))
