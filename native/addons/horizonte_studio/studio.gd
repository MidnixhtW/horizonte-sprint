@tool
extends EditorPlugin

var dock:VBoxContainer
var report:RichTextLabel

func _enter_tree():
	dock=VBoxContainer.new()
	dock.name="Horizonte Studio"
	var title=Label.new()
	title.text="Horizonte · Design review"
	dock.add_child(title)
	var refresh=Button.new()
	refresh.text="Review catalog"
	refresh.pressed.connect(review)
	dock.add_child(refresh)
	report=RichTextLabel.new()
	report.bbcode_enabled=true
	report.fit_content=true
	dock.add_child(report)
	add_control_to_dock(DOCK_SLOT_RIGHT_BL,dock)
	review()

func review():
	var file=FileAccess.open("res://data/catalog.json",FileAccess.READ)
	if file==null:
		report.text="Catalog unavailable";return
	var data=JSON.parse_string(file.get_as_text())
	if not data is Array:return
	var counts={}
	var issues=[]
	var ids={}
	for item in data:
		var cat=str(item.get("cat",""))
		counts[cat]=int(counts.get(cat,0))+1
		if ids.has(item.id):issues.append("Duplicate: "+str(item.id))
		ids[item.id]=true
		if cat=="pets" and str(item.get("effect","")).is_empty():issues.append("Missing perk: "+str(item.id))
		if item.has("illustration") and not FileAccess.file_exists("res://assets/collectibles/"+str(item.illustration)+".png"):
			issues.append("Missing art: "+str(item.id))
	report.text="[b]Catalog · %d items[/b]\n"%data.size()
	for cat in ["fits","pets","gear","home","business"]:
		report.append_text("%s   %d\n"%[cat,int(counts.get(cat,0))])
	report.append_text("\n[b]Findings[/b]\n")
	if issues.is_empty():report.append_text("No catalog issues found.")
	else:
		for issue in issues:report.append_text(str(issue)+"\n")
	print("Horizonte Studio: reviewed ",data.size()," items, ",issues.size()," findings")

func _exit_tree():
	if dock!=null:
		remove_control_from_docks(dock)
		dock.queue_free()
