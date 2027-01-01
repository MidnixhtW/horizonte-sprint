extends RefCounted
const G=preload("res://src/local_guides.gd")

func run(t):
	var d=G.fresh()
	G.answer(d,"greeting",false,false)
	G.answer(d,"greeting",false,false)
	G.answer(d,"greeting",false,true)
	t.check(G.focus(d,"greeting")==1.0 and G.focus(d,"other")==0.0,"Spanish guide targets recent misses")
	t.check(G.advice(d)=="review" and G.prompt_due(d,1000),"support detects repeated misses")
	G.prompted(d,1000)
	t.check(not G.prompt_due(d,2000),"support does not repeat without new evidence")
	for i in range(3):G.answer(d,"greeting",false,false)
	t.check(not G.prompt_due(d,1100) and G.prompt_due(d,1300),"support respects cooldown")
	d.enabled.spanish=false;d.enabled.support=false
	var old=d.duplicate(true)
	G.answer(d,"greeting",true,false)
	t.check(d==old and G.focus(d,"greeting")==0.0 and G.advice(d)=="paused","paused guides collect nothing")
	G.vote(d,"shop",1)
	t.check(G.suggest(d,G.ACTIVITIES)=="shop","explicit preference changes suggestion")
	G.activity(d,"shop");G.activity(d,"shop")
	G.route_started(d,"a")
	t.check(G.route_suggestion(d,[{"id":"a","completed":false},{"id":"b","completed":false}])=="b","route suggestion favors variety")
	var restored=G.restore(JSON.parse_string(JSON.stringify(d)))
	t.check(restored.enabled==d.enabled and restored.spanish==d.spanish and restored.support==d.support and restored.fun.routes==d.fun.routes and restored.fun.votes.shop==1 and G.restore(restored)==restored,"guide preferences and evidence survive JSON")
	G.clear(d)
	t.check(not d.enabled.spanish and not d.enabled.support and d.fun.votes.is_empty(),"clear retains pause settings")
	var g=t.g
	var saved=g.profile.d
	var mode=g.mode;var sel=g.selected;var tab=g.guide_tab;var confirm=g.guide_confirm
	var review=g.review
	g.profile.d=g.profile.fresh()
	var ticket=g.profile.memory.begin(g.profile.d)
	g.profile.remember("l000",false,false,"review",ticket,3)
	g.profile.remember("l000",true,false,"review",ticket,3)
	t.check(int(g.profile.d.guides.spanish.total)==1,"only first graded answer reaches guides")
	g.guide_focus_launch()
	t.check(g.mode=="review" and g.review.q.id=="l000","Spanish guide opens the relevant review first")
	g.open_guides();g.guide_input("hz_y")
	t.check(not g.profile.d.guides.enabled.spanish,"guide toggle wired")
	g.guide_input("guide_tab_1");g.selected=1;g.guide_input("hz_a")
	t.check(int(g.profile.d.guides.fun.votes.explore)==1,"guide preference controls wired")
	g.guide_input("hz_x")
	t.check(int(g.profile.d.guides.fun.votes.explore)==0,"negative preference wired")
	g.guide_input("guide_tab_2");g.selected=2;g.guide_input("hz_a");g.guide_input("hz_b")
	t.check(not g.guide_confirm,"clear can be cancelled")
	g.profile.d=saved;g.mode=mode;g.selected=sel;g.guide_tab=tab;g.guide_confirm=confirm;g.review=review
