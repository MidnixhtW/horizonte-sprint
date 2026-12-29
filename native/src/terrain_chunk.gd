extends Node2D
var content
var tiles: Array = []
var hw: float = 40
var hh: float = 20
func iso(p: Vector2) -> Vector2:
	return Vector2((p.x-p.y)*hw,(p.x+p.y)*hh)
func _draw():
	var tex = content.texture("terrain")
	if tex==null: return
	var size = tex.get_size()
	for tile in tiles:
		var p = iso(Vector2(tile.x,tile.y))
		var points = PackedVector2Array([p,p+Vector2(hw,hh),p+Vector2(0,hh*2),p+Vector2(-hw,hh)])
		var rect = content.rect("terrain",tile.mat)
		if rect.size.x<=0: rect=content.rect("terrain","grass")
		var tl = (rect.position+Vector2(1,1))/size
		var br = (rect.end-Vector2(1,1))/size
		var uv = PackedVector2Array([tl,Vector2(br.x,tl.y),br,Vector2(tl.x,br.y)])
		draw_polygon(points,PackedColorArray([Color.WHITE,Color.WHITE,Color.WHITE,Color.WHITE]),uv,tex)
