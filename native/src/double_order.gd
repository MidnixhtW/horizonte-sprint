extends RefCounted
# The selected order keeps the original save fields. Only the second tray is new.
const FIELDS=["tray","help","full_help","assisted","wrong","ticket","revealed"]
const TIP=8
var g
var listening=false

func _init(game):
	g=game

func available()->bool:
	return not g.job.is_empty() and g.job.index+1<g.job.orders.size()

func paired()->bool:
	return g.job.has("other")

func other_order()->Dictionary:
	return g.order_pool(g.job.kind)[int(g.job.orders[int(g.job.index)+1])]

func switch_tray():
	if not available():return
	var j=g.job
	if not paired():
		# The adaptive selection may have changed since the initial shift was built.
		var pool=g.order_pool(j.kind)
		var skip=j.orders.slice(0,int(j.index)+1)
		var first=g.current_order().items.duplicate()
		first.sort()
		for i in range(pool.size()):
			var goods=pool[i].items.duplicate()
			goods.sort()
			if goods==first and i not in skip:skip.append(i)
		j.orders[int(j.index)+1]=g.choose_order(j.kind,skip)
		var help=g.profile.memory.scaffold(g.profile.d,"order_"+other_order().id)
		j.other={"tray":[],"ticket":g.profile.memory.begin(g.profile.d),"help":help,"full_help":g.profile.d.english,"assisted":help,"wrong":false,"revealed":false}
		j.revealed=true # The first order was already visible.
	swap()
	g.leave_ask=0
	replay()
	g.checkpoint()

func swap():
	var j=g.job
	var i=int(j.index)
	var prior=j.orders[i]
	j.orders[i]=j.orders[i+1]
	j.orders[i+1]=prior
	for key in FIELDS:
		var temp=j.get(key,false)
		j[key]=j.other[key]
		j.other[key]=temp

func listen_allowed(playing:bool)->bool:
	if not paired() or not playing:return false
	var p=g.profile.d
	var o=g.current_order()
	var model=g.profile.memory
	var id=model.concept("order_"+o.id)
	return p.voice and p.immersion and not p.english and not g.job.help and not g.job.revealed and g.content.voices.has(o.line) and not id.is_empty() and int(model.row(p,id).stage)>=1

func replay():
	g.speak(g.current_order().line)
	listening=listen_allowed(g.voice!=null and g.voice.playing)
	if paired() and not listening:g.job.revealed=true

func reveal():
	if not listening:return
	listening=false
	g.job.revealed=true
	g.job.assisted=true
	g.checkpoint()

func english():
	listening=false
	if not paired():return
	for tray in [g.job,g.job.other]:
		tray.help=true;tray.full_help=true;tray.assisted=true;tray.revealed=true

func matches(tray:Array,order:Dictionary)->bool:
	var a=tray.duplicate()
	var b=order.items.duplicate()
	a.sort();b.sort()
	return a==b

func correction(o:Dictionary)->String:
	var missing=o.items.duplicate()
	var extra=[]
	for item in g.job.tray:
		if item in missing:missing.erase(item)
		else:extra.append(item)
	var key=extra[0] if not extra.is_empty() else missing[0]
	var noun={"tinto":"un tinto","leche":"leche","azucar":"azúcar","arepa":"una arepa","pan":"un pan","agua":"agua","papel":"un papel","cuerda":"una cuerda","vela":"una vela"}
	var line=("Sobra " if not extra.is_empty() else "Falta ")+noun[key]+"."
	if g.job.help:line+=("  Remove " if not extra.is_empty() else "  Add ")+g.GOODS_EN[key].to_lower()+"."
	return o.who+" · "+line

func mark_wrong(tray:Dictionary,o:Dictionary):
	if not tray.wrong:g.profile.remember("order_"+o.id,false,tray.assisted,g.job.kind,tray.ticket)
	tray.wrong=true
	tray.revealed=true

func deliver():
	var j=g.job
	var active=g.current_order()
	var waiting=other_order()
	var first_ok=matches(j.tray,active)
	var second_ok=matches(j.other.tray,waiting)
	if not first_ok or not second_ok:
		if not first_ok:mark_wrong(j,active)
		if not second_ok:mark_wrong(j.other,waiting)
		if first_ok:swap()
		var o=g.current_order()
		g.sound("no")
		g.announce(correction(o),3)
		replay()
		g.checkpoint()
		return
	# No partial reward or recall credit before both trays are correct.
	var bonus=0 if j.wrong or j.other.wrong else TIP
	for pair in [[active,j],[waiting,j.other]]:
		var tray=pair[1]
		g.profile.remember("order_"+pair[0].id,true,tray.assisted or tray.wrong or tray.help,j.kind,tray.ticket)
	j.erase("other")
	j.erase("revealed")
	listening=false
	g.finish_orders(2,bonus)
