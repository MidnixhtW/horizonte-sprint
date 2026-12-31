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
	# Layer rooted clumps over grassy tiles. Stable tile seeds prevent flicker.
	for tile in tiles:
		if tile.mat not in ["grass","moss"]:continue
		var rng=RandomNumberGenerator.new()
		rng.seed=absi((int(tile.x)*73856093)^(int(tile.y)*19349663))+271
		var count=2 if tile.mat=="grass" else 1
		for j in range(count):
			var u=rng.randf_range(.12,.88)
			var v=rng.randf_range(.12,.88)
			var root=iso(Vector2(float(tile.x)+u,float(tile.y)+v))
			var tuft=content.collectible("grass_tuft_"+str(rng.randi_range(0,5)))
			if tuft==null:continue
			var width=rng.randf_range(27,43)
			var height=width*.625
			draw_texture_rect(tuft,Rect2(root-Vector2(width*.5,height*.90),Vector2(width,height)),false,Color(1,1,1,.90))
