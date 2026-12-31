extends RefCounted

static var textures:Dictionary={}

static func draw(c:CanvasItem,at:Vector2,s:float,opened:bool):
	var key="chest_open" if opened else "chest_closed"
	if not textures.has(key):
		var im=Image.load_from_file("res://assets/collectibles/"+key+".png")
		if im==null or im.is_empty():return
		textures[key]=ImageTexture.create_from_image(im)
	var t:Texture2D=textures[key]
	var width=64.0*s
	var height=width*float(t.get_height())/float(t.get_width())
	c.draw_texture_rect(t,Rect2(at-Vector2(width*.5,height),Vector2(width,height)),false)
