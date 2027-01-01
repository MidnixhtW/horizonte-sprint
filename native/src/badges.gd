extends RefCounted

const SUN = Color("#ffd35c")
const TIDE = Color("#36dfc5")
const CORAL = Color("#ff765f")
const RETURN_GREEN = Color("#a8eab0")
const INK = Color("#122b2a")

static func shape(c:Vector2, r:float, points:Array)->PackedVector2Array:
	var out=PackedVector2Array()
	for p in points:out.append(c+Vector2(p)*r)
	return out

# Draw at the point of use so the same symbols read on the map and in the HUD.
static func draw_badge(canvas:CanvasItem,c:Vector2,r:float,kind:String):
	var col=RETURN_GREEN if kind=="revisit" else TIDE if kind in ["dash","map","route","expedition"] else CORAL if kind in ["talk","care","family"] else SUN
	var rim=shape(c,r,[Vector2(-.85,-.5),Vector2(0,-1),Vector2(.85,-.5),Vector2(.85,.5),Vector2(0,1),Vector2(-.85,.5)])
	canvas.draw_colored_polygon(rim,INK)
	rim.append(rim[0])
	canvas.draw_polyline(rim,col,2,true)
	if kind=="revisit":
		# The delayed practice marker must match the first-chapter end card's green i.
		canvas.draw_circle(c-Vector2(0,r*.42),r*.12,col)
		canvas.draw_line(c-Vector2(0,r*.12),c+Vector2(0,r*.48),col,2.7,true)
	elif kind in ["map","route","expedition"]:
		canvas.draw_circle(c,r*.49,INK)
		canvas.draw_arc(c,r*.49,0,TAU,24,col,2,true)
		canvas.draw_colored_polygon(shape(c,r,[Vector2(.27,-.54),Vector2(-.37,.29),Vector2(-.05,.12),Vector2(.11,.39)]),col)
	elif kind in ["care","family"]:
		canvas.draw_colored_polygon(shape(c,r,[Vector2(-.56,-.22),Vector2(-.32,-.48),Vector2(0,-.25),Vector2(.32,-.48),Vector2(.56,-.22),Vector2(.48,.09),Vector2(0,.55),Vector2(-.48,.09)]),col)
	elif kind=="shop":
		canvas.draw_rect(Rect2(c-Vector2(.46,.22)*r,Vector2(.92,.72)*r),col,false,2)
		canvas.draw_arc(c-Vector2(0,.22)*r,r*.27,PI,TAU,16,col,2,true)
	elif kind=="skills":
		canvas.draw_colored_polygon(shape(c,r,[Vector2(0,-.65),Vector2(.17,-.15),Vector2(.58,-.12),Vector2(.23,.15),Vector2(.35,.58),Vector2(0,.32),Vector2(-.35,.58),Vector2(-.23,.15),Vector2(-.58,-.12),Vector2(-.17,-.15)]),col)
	elif kind in ["review","construct","settings","errands","orders"]:
		canvas.draw_rect(Rect2(c-Vector2(.39,.51)*r,Vector2(.78,1.02)*r),col,false,2)
		for y in [-.22,0,.22]:canvas.draw_line(c+Vector2(-.23,y)*r,c+Vector2(.23,y)*r,col,2,true)
	elif kind=="dash":
		canvas.draw_colored_polygon(shape(c,r,[Vector2(.1,-.7),Vector2(-.48,.1),Vector2(-.04,.1),Vector2(-.19,.69),Vector2(.51,-.18),Vector2(.06,-.18)]),col)
	elif kind=="talk":
		canvas.draw_rect(Rect2(c-Vector2(.51,.43)*r,Vector2(1.02,.68)*r),col,false,2)
		canvas.draw_colored_polygon(shape(c,r,[Vector2(-.27,.23),Vector2(-.27,.57),Vector2(.08,.23)]),col)
	else:
		canvas.draw_rect(Rect2(c-Vector2(.34,.32)*r,Vector2(.68,.78)*r),col,false,2)
		canvas.draw_line(c+Vector2(-.43,-.36)*r,c+Vector2(.43,-.36)*r,col,2,true)
		canvas.draw_arc(c+Vector2(0,-.38)*r,.26*r,PI,TAU,12,col,2,true)
		canvas.draw_circle(c+Vector2(0,.05)*r,.13*r,col)
