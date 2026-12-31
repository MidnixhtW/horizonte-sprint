extends RefCounted
# Drawn grammar cards (data/chapters.json "card" on a chapter). A card is one small diagram
# in the slate/gold look, one Spanish rule line, one small English line and two worked
# examples taken from that chapter. It shows on the brief's rule card named by "anchor"
# (src/training.gd) and as a step of El Director's lesson (src/director.gd).
#   timeline  show "dot"  : one gold dot on the time line, "pasó" (preterite)
#             show "bar"  : one long teal bar, "pasaba / estaba" (imperfect)
#             show "both" : the bar, with the dot dropping onto it (the event cuts in)
#   distance  este / ese / aquel: three arrows from «yo», short, middle, long
#   listener  tú vs usted: who is listening on each side
#   future    ir a + verbo: an arrow from «ahora» to what comes next
# Every function is static and only uses the drawing helpers of src/interface.gd.

const KINDS:=["timeline","distance","listener","future"]
const SHOWS:=["dot","bar","both"]
const MARKS:=["dot","bar","now","next","tu","usted","este","ese","aquel"]
const SIZE:=Vector2(940,360)
const DEEP:=Color("#090d1ef3")
const PANEL:=Color("#151d36ed")
const HI:=Color("#1e293b")
const LIGHT:=Color("#f4f1ea")
const GOLD:=Color("#f2cf87")
const MUTE:=Color("#b7c8be")
const TEAL:=Color("#60a5fa")
const EDGE:=Color("#566176")
const AXIS:=Color("#8290a6")

# The chapter's card, or {} when it has none (or a broken one).
static func for_chapter(chapter:Dictionary)->Dictionary:
	var c=chapter.get("card",{})
	return c if c is Dictionary and valid(c) else {}

static func valid(c:Dictionary)->bool:
	if not str(c.get("kind","")) in KINDS:return false
	if str(c.get("kind",""))=="timeline" and not str(c.get("show","")) in SHOWS:return false
	if str(c.get("rule","")).strip_edges().is_empty() or str(c.get("rule_en","")).strip_edges().is_empty():return false
	var ex=c.get("examples",[])
	if not ex is Array or ex.size()!=2:return false
	for e in ex:
		if not e is Dictionary or str(e.get("es","")).strip_edges().is_empty() or str(e.get("en","")).strip_edges().is_empty():return false
		for m in e.get("marks",[]):
			if not (m is Array and m.size()==2 and str(m[0]) in MARKS and not str(m[1]).is_empty()):return false
	return true

# True for the brief card where the chapter's teaching point is introduced.
static func anchored(chapter:Dictionary,entry)->bool:
	if not entry is Dictionary or str(entry.get("kind",""))!="rule":return false
	var c=for_chapter(chapter)
	return not c.is_empty() and str(c.get("anchor",""))==str(entry.get("title",""))

# Every Spanish string a card shows (tests: banned words, no English in the Spanish slots).
static func spanish_lines(c:Dictionary)->Array:
	var out=[str(c.get("rule",""))]
	for e in c.get("examples",[]):out.append(str(e.get("es","")))
	for v in c.get("labels",{}).values():out.append(str(v))
	return out

static func label(c:Dictionary,key:String,fallback:String)->String:
	var l=c.get("labels",{})
	return str(l.get(key,fallback)) if l is Dictionary else fallback

# Layout, kept apart from drawing so tests can check it stays inside the card.
static func layout(r:Rect2)->Dictionary:
	var pad=22.0
	var diagram=Rect2(r.position+Vector2(pad,14),Vector2(r.size.x-pad*2,minf(120,r.size.y*.36)))
	var rule_y=diagram.end.y+10
	# The rule may take two lines (20 px); its English line sits right under it.
	var ex_y=rule_y+80
	var ex_h=(r.end.y-10-ex_y)/2.0
	return {"diagram":diagram,"rule":Vector2(r.position.x+pad,rule_y),"ex_y":ex_y,
		"examples":[Rect2(r.position.x+pad,ex_y,r.size.x-pad*2,ex_h),Rect2(r.position.x+pad,ex_y+ex_h,r.size.x-pad*2,ex_h)],"width":r.size.x-pad*2}

# The whole card in r. Spanish first, the English lines are small and muted.
static func draw(ui,c:Dictionary,r:Rect2):
	if c.is_empty():return
	var L=layout(r)
	ui.box(r,DEEP,GOLD,14)
	var d:Rect2=L.diagram
	ui.box(d,PANEL,EDGE,10)
	match str(c.get("kind","")):
		"timeline":timeline(ui,c,d)
		"distance":distance(ui,c,d)
		"listener":listener(ui,c,d)
		"future":future(ui,c,d)
	var h=ui.paragraph(str(c.get("rule","")),L.rule,L.width,20,LIGHT,2)
	ui.paragraph(str(c.get("rule_en","")),L.rule+Vector2(0,h+2),L.width,15,MUTE,1)
	var ex=c.get("examples",[])
	for i in range(mini(2,ex.size())):
		example(ui,ex[i],L.examples[i],i)

static func example(ui,e:Dictionary,r:Rect2,i:int):
	ui.draw_line(Vector2(r.position.x,r.position.y+2),Vector2(r.end.x,r.position.y+2),Color(EDGE,.6),1.0)
	ui.txt("Ejemplo %d"%(i+1),r.position+Vector2(0,8),13,GOLD)
	var x=r.position.x+84
	ui.paragraph(str(e.get("es","")),Vector2(x,r.position.y+6),r.size.x-84,19,LIGHT,1)
	ui.paragraph(str(e.get("en","")),Vector2(x,r.position.y+31),r.size.x-300,14,MUTE,1)
	# The verbs the diagram talks about, as small chips on the right.
	var cx=r.end.x
	var marks=e.get("marks",[])
	for k in range(marks.size()-1,-1,-1):
		var m=marks[k]
		var w=ui.font.get_string_size(str(m[1]),HORIZONTAL_ALIGNMENT_LEFT,-1,14).x+36
		cx-=w
		var chip=Rect2(cx,r.position.y+29,w-6,22)
		ui.box(chip,HI,EDGE,6)
		glyph(ui,str(m[0]),chip.position+Vector2(13,11))
		ui.txt(str(m[1]),chip.position+Vector2(24,3),14,LIGHT)

static func glyph(ui,kind:String,p:Vector2):
	match kind:
		"dot":ui.draw_circle(p,5,GOLD)
		"bar":ui.draw_rect(Rect2(p-Vector2(8,3),Vector2(16,6)),TEAL)
		"now":ui.draw_arc(p,5,0,TAU,16,TEAL,2.0,true)
		"next":ui.draw_colored_polygon(PackedVector2Array([p+Vector2(6,0),p+Vector2(-4,-5),p+Vector2(-4,5)]),GOLD)
		"tu","este":ui.draw_rect(Rect2(p-Vector2(5,5),Vector2(10,10)),GOLD)
		"usted","ese":ui.draw_rect(Rect2(p-Vector2(5,5),Vector2(10,10)),TEAL)
		"aquel":ui.draw_rect(Rect2(p-Vector2(5,5),Vector2(10,10)),LIGHT,false,1.5)

static func arrow(ui,a:Vector2,b:Vector2,col:Color,w:float=3.0,dashed:bool=false):
	var dir=(b-a).normalized()
	var end=b-dir*10
	if dashed:
		var n=int(a.distance_to(end)/14)
		for k in range(n):
			var s=a+dir*k*14
			ui.draw_line(s,s+dir*8,col,w,true)
	else:ui.draw_line(a,end,col,w,true)
	var side=Vector2(-dir.y,dir.x)
	ui.draw_colored_polygon(PackedVector2Array([b,end+side*7,end-side*7]),col)

static func axis(ui,d:Rect2,y:float,left:String,right:String):
	var x0=d.position.x+60;var x1=d.end.x-60
	arrow(ui,Vector2(x0,y),Vector2(x1,y),AXIS,2.0)
	ui.txt(left,Vector2(d.position.x+12,y-9),14,MUTE)
	ui.txt(right,Vector2(x1+8,y-9),14,MUTE)
	return [x0,x1]

static func timeline(ui,c:Dictionary,d:Rect2):
	var show=str(c.get("show","dot"))
	var y=d.position.y+d.size.y*.62
	var xs=axis(ui,d,y,"antes","ahora")
	var w=xs[1]-xs[0]
	if show in ["bar","both"]:
		var bar=Rect2(xs[0]+w*.10,y-9,w*.66,18)
		ui.box(bar,Color(TEAL,.55),TEAL,9)
		ui.centered(label(c,"bar","pasaba · estaba"),Rect2(bar.position.x,y+14,bar.size.x,24),16,TEAL)
	if show in ["dot","both"]:
		var dx=xs[0]+w*(.48 if show=="both" else .42)
		var top=d.position.y+30
		if show=="both":arrow(ui,Vector2(dx,top+4),Vector2(dx,y-12),GOLD,2.0)
		ui.draw_circle(Vector2(dx,y),11,Color("#090d1e"))
		ui.draw_circle(Vector2(dx,y),8,GOLD)
		var lab=label(c,"dot","pasó")
		var lw=ui.font.get_string_size(lab,HORIZONTAL_ALIGNMENT_LEFT,-1,16).x
		ui.txt(lab,Vector2(dx-lw*.5,top-22 if show=="both" else y-38),16,GOLD)
	var legend=label(c,"legend","")
	if not legend.is_empty():ui.txt(legend,Vector2(d.position.x+12,d.position.y+8),13,MUTE)

static func person(ui,p:Vector2,name:String,col:Color):
	ui.draw_circle(p+Vector2(0,-16),8,col)
	ui.draw_colored_polygon(PackedVector2Array([p+Vector2(-11,10),p+Vector2(11,10),p+Vector2(7,-6),p+Vector2(-7,-6)]),col)
	var w=ui.font.get_string_size(name,HORIZONTAL_ALIGNMENT_LEFT,-1,15).x
	ui.txt(name,p+Vector2(-w*.5,14),15,col)

static func thing(ui,p:Vector2,name:String,col:Color):
	ui.box(Rect2(p-Vector2(11,11),Vector2(22,22)),HI,col,4)
	ui.draw_line(p-Vector2(11,0),p+Vector2(11,0),col,1.0)
	var w=ui.font.get_string_size(name,HORIZONTAL_ALIGNMENT_LEFT,-1,15).x
	ui.txt(name,p+Vector2(-w*.5,16),15,col)

# One ruler from «yo»: gold up to este (in my hand), teal on to ese (by you), dashed to aquel.
static func distance(ui,c:Dictionary,d:Rect2):
	var y=d.position.y+d.size.y*.5
	var me=Vector2(d.position.x+58,y)
	var you=Vector2(d.position.x+d.size.x*.52,y)
	var spots=[Vector2(d.position.x+d.size.x*.2,y),Vector2(you.x+70,y),Vector2(d.end.x-70,y)]
	var names=[label(c,"este","este · aquí"),label(c,"ese","ese · ahí"),label(c,"aquel","aquel · allá")]
	var cols=[GOLD,TEAL,LIGHT]
	ui.draw_line(me+Vector2(16,0),spots[0]-Vector2(14,0),GOLD,3.0,true)
	ui.draw_line(spots[0]+Vector2(14,0),spots[1]-Vector2(14,0),TEAL,3.0,true)
	arrow(ui,spots[1]+Vector2(14,0),spots[2]-Vector2(14,0),AXIS,2.0,true)
	person(ui,me+Vector2(0,-6),"yo",GOLD)
	person(ui,you+Vector2(0,-6),"tú",MUTE)
	for i in range(3):
		thing(ui,spots[i],names[i],cols[i])
	ui.txt("cerca",Vector2(spots[0].x-18,d.position.y+8),13,GOLD)
	ui.txt("lejos",Vector2(spots[2].x-16,d.position.y+8),13,MUTE)

static func listener(ui,c:Dictionary,d:Rect2):
	var mid=d.position.x+d.size.x*.5
	var y=d.position.y+28
	person(ui,Vector2(mid,y+44),"yo",LIGHT)
	var half=d.size.x*.5-70
	var sides=[[d.position.x+14,"tú",label(c,"tu","Emily · Tari · Fredo"),label(c,"tu_cue","¿Cómo estás?"),GOLD],
		[mid+56,"usted",label(c,"usted","señorita Rina · Tía Tachi · Abuela"),label(c,"usted_cue","¿Cómo está?"),TEAL]]
	for i in range(2):
		var s=sides[i]
		var r=Rect2(s[0],d.position.y+12,half,d.size.y-24)
		ui.box(r,HI,s[4],10)
		ui.txt(str(s[1]),r.position+Vector2(14,6),26,s[4])
		# The names shrink to one line when they can (the lesson panel is narrower than the
		# brief); if they still need two, they move up and get smaller so they never reach the cue.
		var names=str(s[2]);var room=r.size.x-28;var sz=15
		while sz>11 and ui.font.get_string_size(names,HORIZONTAL_ALIGNMENT_LEFT,-1,sz).x>room:sz-=1
		if ui.font.get_string_size(names,HORIZONTAL_ALIGNMENT_LEFT,-1,sz).x<=room:
			ui.paragraph(names,r.position+Vector2(14,42),room,sz,LIGHT,1)
		else:ui.paragraph(names,r.position+Vector2(14,36),room,12,LIGHT,2)
		ui.txt(str(s[3]),r.position+Vector2(14,r.size.y-26),17,s[4])
		var from=Vector2(mid+(-16 if i==0 else 16),y+30)
		var to=Vector2(r.end.x+6 if i==0 else r.position.x-6,y+30)
		arrow(ui,from,to,s[4],2.0)
	var note=label(c,"note","")
	if not note.is_empty():ui.centered(note,Rect2(mid-60,d.end.y-30,120,22),12,MUTE)

static func future(ui,c:Dictionary,d:Rect2):
	var y=d.position.y+d.size.y*.66
	var xs=axis(ui,d,y,"","")
	var w=xs[1]-xs[0]
	var now=Vector2(xs[0]+w*.22,y)
	var lift=34.0
	var nxt=Vector2(xs[0]+w*.86,y)
	ui.draw_arc(now,10,0,TAU,24,TEAL,3.0,true)
	ui.txt("ahora",now+Vector2(-20,12),14,TEAL)
	ui.txt("después",nxt+Vector2(-28,12),14,GOLD)
	ui.draw_circle(nxt,8,GOLD)
	# A curved arrow over the line, from now into what comes next.
	var pts=PackedVector2Array()
	for k in range(17):
		var t=k/16.0
		pts.append(now.lerp(nxt,t)+Vector2(0,-sin(t*PI)*lift))
	for k in range(pts.size()-3):ui.draw_line(pts[k],pts[k+1],GOLD,3.0,true)
	arrow(ui,pts[pts.size()-3],nxt+Vector2(-2,-11),GOLD,3.0)
	var top=now.lerp(nxt,.5)+Vector2(0,-lift)
	var lab=label(c,"arrow","voy a + llamar")
	var lw=ui.font.get_string_size(lab,HORIZONTAL_ALIGNMENT_LEFT,-1,18).x
	ui.box(Rect2(top+Vector2(-lw*.5-12,-36),Vector2(lw+24,28)),HI,GOLD,8)
	ui.txt(lab,top+Vector2(-lw*.5,-33),18,GOLD)
