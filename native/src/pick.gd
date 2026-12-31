extends RefCounted
# Replies are picked, never typed or assembled: up to three cards on A, B and X, the
# same face buttons the training fights use. A wrong card dims and stays on screen.
const SLOTS=["hz_a","hz_b","hz_x"]
const KEYS=["A","B","X"]

static func slot(a:String)->int:
	return SLOTS.find(a)

static func keys(n:int)->String:
	return " ".join(KEYS.slice(0,clampi(n,1,3)))

# Shuffle the options (unless fixed) and drop repeats, keeping the first copy.
static func deal(options:Array,fixed:bool=false)->Array:
	var out=[]
	for o in options:
		if not str(o) in out:out.append(str(o))
	out=out.slice(0,3)
	if not fixed:out.shuffle()
	return out

# Cards side by side inside r. tried holds the indexes already picked and wrong.
static func draw(u,options:Array,r:Rect2,ink:Color,tried:Array=[],size:int=20):
	var n=options.size()
	if n==0:return
	var gap=12.0
	var w=(r.size.x-gap*(n-1))/n
	for i in range(n):
		var cr=Rect2(r.position+Vector2(i*(w+gap),0),Vector2(w,r.size.y))
		var off=i in tried
		u.box(cr,u.DEEP if off else u.PANEL,u.MUTE if off else ink,12)
		u.draw_rect(Rect2(cr.position+Vector2(1,9),Vector2(3,cr.size.y-18)),Color(ink,.25 if off else .8))
		u.keycap(KEYS[i],"",cr.position+Vector2(14,10),"" if off else SLOTS[i],14,0)
		u.paragraph(str(options[i]),cr.position+Vector2(16,48),w-30,size,u.MUTE if off else u.LIGHT,3)
