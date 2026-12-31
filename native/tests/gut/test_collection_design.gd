extends GutTest

var catalog:Array

func before_all():
	var f=FileAccess.open("res://data/catalog.json",FileAccess.READ)
	catalog=JSON.parse_string(f.get_as_text())

func test_catalog_ids_are_unique():
	var ids={}
	for item in catalog:
		assert_false(ids.has(item.id),"Duplicate "+str(item.id))
		ids[item.id]=true

func test_every_companion_has_a_supported_perk():
	var effects=["fish","job","tip","hp","speed","attack","crop","energy","meal","calm"]
	for item in catalog:
		if item.cat!="pets":continue
		assert_true(str(item.get("effect","")) in effects,str(item.id))
		assert_gt(float(item.get("amount",0)),0.0,str(item.id))

func test_collection_art_exists():
	for item in catalog:
		if item.has("illustration"):
			assert_true(FileAccess.file_exists("res://assets/collectibles/"+str(item.illustration)+".png"),str(item.id))

func test_grass_variants_exist():
	for i in range(6):
		assert_true(FileAccess.file_exists("res://assets/collectibles/grass_tuft_%d.png"%i))
