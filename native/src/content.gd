extends RefCounted
# Local original atlases, source data and recorded voices. No network or browser.
var world: Dictionary
var rooms: Dictionary
var catalog: Array
var atlas: Dictionary
var cast: Dictionary
var campaign: Dictionary
var voices: Dictionary
var items: Dictionary = {}
var textures: Dictionary = {}
var regions: Dictionary = {}
var recolors: Dictionary = {}
var source_images: Dictionary = {}
var errors: Array = []

func _init():
	world = read_json("world", {})
	rooms = read_json("rooms", {})
	catalog = read_json("catalog", [])
	atlas = read_json("atlases", {})
	cast = read_json("cast", {}).get("ids", {})
	campaign = read_json("campaign", {})
	voices = read_json("voices", {})
	for item in catalog:
		items[item.id] = item

func read_json(name: String, fallback):
	var p = "res://data/" + name + ".json"
	var file = FileAccess.open(p, FileAccess.READ)
	if file == null:
		errors.append(p)
		return fallback
	var d = JSON.parse_string(file.get_as_text())
	if d == null:
		errors.append(p)
		return fallback
	return d

func texture(sheet: String) -> Texture2D:
	if textures.has(sheet):
		return textures[sheet]
	if not atlas.has(sheet):
		return null
	var im = Image.load_from_file("res://" + str(atlas[sheet].src))
	if im == null or im.is_empty():
		errors.append(sheet)
		return null
	var tex = ImageTexture.create_from_image(im)
	textures[sheet] = tex
	return tex

func rect(sheet: String, id: String) -> Rect2:
	if not atlas.has(sheet) or not atlas[sheet].rects.has(id):
		return Rect2()
	var r = atlas[sheet].rects[id]
	return Rect2(r[0], r[1], r[2], r[3])

func sprite(sheet: String, id: String) -> Texture2D:
	var key = sheet + ":" + id
	if regions.has(key):
		return regions[key]
	var t = texture(sheet)
	var r = rect(sheet, id)
	if t == null or r.size.x < 1:
		return null
	var at = AtlasTexture.new()
	at.atlas = t
	at.region = r
	at.filter_clip = true
	regions[key] = at
	return at

func portrait(id: String) -> Texture2D:
	var info = cast.get(id, cast.get("hero", {}))
	var ref = str(info.get("portrait", "portraits:hero")).split(":")
	return sprite(ref[0], ref[1])

func hero_sheet(fit: String) -> String:
	var base=str(items.get(fit,{}).get("base",fit))
	if base.begins_with("hoodie"):
		return "shopHoodie"
	if base.begins_with("feria"):
		return "shopFeria"
	return "heroWalk"

func collectible(id:String)->Texture2D:
	var key="collectible:"+id
	if regions.has(key):return regions[key]
	var path="res://assets/collectibles/"+id+".png"
	if not FileAccess.file_exists(path):return null
	var im=Image.load_from_file(path)
	if im==null or im.is_empty():return null
	var t=ImageTexture.create_from_image(im)
	regions[key]=t
	return t

func character(id: String, direction: int, frame: int, fit: String = "hoodie") -> Texture2D:
	if id == "hero":
		var sheet=hero_sheet(fit)
		var key=str(direction)+"_"+str(frame)
		if items.get(fit,{}).has("hue"):
			return recolor(sheet,key,fit)
		return sprite(sheet,key)
	var info = cast.get(id, cast.get("boone", {}))
	var walking = str(info.get("walk", ""))
	if not walking.is_empty():
		var a = sprite(walking, str(direction) + "_" + str(frame))
		if a != null:
			return a
	var ref = str(info.get("body", "characters:emily")).split(":")
	return sprite(ref[0],ref[1])

func recolor(sheet: String,id: String,fit: String) -> Texture2D:
	var key=fit+":"+id
	if recolors.has(key):return recolors[key]
	if not source_images.has(sheet):
		source_images[sheet]=Image.load_from_file("res://"+str(atlas[sheet].src))
	var base=source_images[sheet]
	if base==null:return sprite(sheet,id)
	var r=rect(sheet,id)
	var img=base.get_region(Rect2i(r))
	var hue=float(items[fit].hue)/360.0
	for y in range(img.get_height()):
		for x in range(img.get_width()):
			var c=img.get_pixel(x,y)
			if c.a<.1 or c.s<.18:continue
			var h=c.h*360.0
			var apply=(h>=185 and h<=270 and c.v<.89) if sheet=="shopHoodie" else (h>=150 and h<=205 and c.v<.93)
			if apply:
				var new_color=Color.from_hsv(hue,c.s,c.v,c.a)
				var pattern=int(items[fit].get("pattern",0))
				if pattern>0:
					var nx=float(x)/maxi(1,img.get_width())
					var ny=float(y)/maxi(1,img.get_height())
					var stripe= false
					match pattern:
						1:stripe=absf(ny-.55)<.014 or absf(ny-.60)<.012
						2:stripe=absf(nx-.43)<.014 or absf(nx-.57)<.014
						3:stripe=absf(ny-.53)<.023
						4:stripe=absf(nx-.5)<.023
						5:stripe=(int(x/5)+int(y/5))%4==0
						6:stripe=absf(ny-.63)<.018
					if stripe:new_color=Color.from_hsv(.12,.67,minf(1,c.v*1.23),c.a)
				img.set_pixel(x,y,new_color)
	var t=ImageTexture.create_from_image(img)
	recolors[key]=t
	return t

func shop_icon(item: Dictionary) -> Texture2D:
	if item.has("illustration"):
		var t=collectible(str(item.illustration))
		if t!=null:return t
	if item.get("slot","") == "hat":
		return sprite("shopGear","hat")
	if item.cat == "fits":
		return character("hero",1,0,item.id)
	if item.cat == "pets":
		return sprite("shopPets",item.art)
	var refs = {"pack":["shopGear","pack"],"boots":["shopGear","boots"],"compass":["shopGear","compass"],"lantern":["shopGear","lantern"],"badge":["shopGear","badge"],"rug":["details","rug"],"shelf":["interior","shelf"],"plant":["interior","plant"],"stove":["interior","stove"],"home":["exterior","house"],"coffee":["exterior","cafe"],"cart":["interior","cart"]}
	var r = refs.get(item.get("icon",""),["shopGear","compass"])
	return sprite(r[0],r[1])
