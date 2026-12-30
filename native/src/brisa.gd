extends RefCounted
# Ride a gust along one continuous left or right stretch of the walkable street.
# Positions still go through move_grid and the ordinary ambush checks.
var g
var active=false
var flying=false
var path=[]
var side=0
var latch=false
var repair=""
var reveal=false
var passed=[false,false]

func _init(game):
	g=game

func available():
	return g.mode=="world" and g.storm.at(1) and g.storm.on_trail() and g.hunt.spots.is_empty()

func retreat():
	return g.echoes.avoid==g.profile.d.trail_id and g.pos.distance_to(g.storm.goal())<=3

func stop():
	active=false;flying=false;path.clear();g.moving=false
	g.motion_grace=.14
	g.refresh_route()

func begin():
	if not available() or retreat():return
	g.burst_left=0;g.moving=false;active=true;passed=[false,false]
	g.toast_timer=0
	plan()

func plan():
	path.clear();flying=false;latch=true;repair="";g.moving=false
	var start=Vector2i(g.pos.round())
	var goal=Vector2i(g.storm.goal())
	var route=g.pathfind(start,goal)
	if route.is_empty():
		if start==goal or (Vector2(start).distance_to(Vector2(goal))<=1 and not g.blocked(goal)):
			route=[goal]
		else:
			stop();g.announce("Paso cerrado.   ·   Walk around the obstacle and try LB again.");return
	var last=start
	if g.pos.distance_to(Vector2(start))>.01:path.append(Vector2(start))
	for cell in route:
		var delta=cell-last
		var next=int(delta.x>delta.y)
		if last==start:side=next
		elif side!=next:break
		path.append(Vector2(cell));last=cell
	# A save made on the den needs an exit and a fresh approach, never a free win.
	if start==goal:
		stop();g.announce("Da un paso.   ·   Take a step to flush out the echo.");return
	reveal=g.profile.d.english or (g.profile.d.immersion and not g.profile.d.spark and not passed[side])
	g.speak(g.farol.CALLS[side])

func choose(i):
	if not active or flying or g.focus_paused:return
	latch=true
	if i!=side:
		reveal=true
		repair=g.farol.SIDE[i].capitalize()+" = "+g.farol.EN[i]+". Try "+g.farol.SIDE[side]+" = "+g.farol.EN[side]+"."
		g.sound("no");g.speak(g.farol.CALLS[side]);return
	passed[side]=true
	flying=true;repair="";g.sound("ok");g.pulse(.12,.22,.09)

func action(a):
	if a=="hz_b":stop()
	elif a=="hz_lb" and not flying:g.speak(g.farol.CALLS[side])
	elif a=="hz_y":reveal=true
	elif a in ["hz_left","hz_right"] and not latch:choose(int(a=="hz_right"))

func tick(dt,axis):
	if not available():stop();return
	if absf(axis)<.25:latch=false
	elif not latch and absf(axis)>.55:choose(int(axis>0))
	if not flying:return
	var speed=310 if g.profile.d.reduce_motion else 610
	var distance=speed*minf(dt,.1)
	while distance>0 and not path.is_empty():
		var diff=path[0]-g.pos
		var span=g.view.iso(diff).length()
		if span<.01:path.pop_front();continue
		if g.blocked(Vector2i(path[0])):
			plan();return
		var before=g.pos
		g.move_grid(diff*minf(1.0,distance/span))
		if before==g.pos:
			stop();g.announce("Sin paso.   ·   Walk a step and try LB again.");return
		var arrived=distance>=span
		distance-=span
		g.echoes.explore()
		if g.mode!="world":
			active=false;flying=false;path.clear();return
		if arrived:path.pop_front()
	if path.is_empty():plan()

func hud(u):
	var i=g.profile.d.trail_id
	var help=g.profile.d.english or g.profile.d.immersion or (active and reveal)
	u.box(Rect2(26,118,412,147),u.DARK,u.GOLD,13)
	u.paragraph(g.echoes.RUMORS[i],Vector2(43,129),377,20,u.LIGHT,2)
	u.centered(g.echoes.RUMORS_EN[i] if help else "Sigue las huellas.",Rect2(32,181,400,34),18,u.GREEN)
	u.centered("Si huyes, aléjate y vuelve.   /   Leave and return to retry." if retreat() else "Match the last word to ride the wind." if active else "LB / Q   ·   Ride the wind     "+("X   Show route" if not g.route_on else "X   Hide route"),Rect2(31,218,402,36),18,u.GOLD)
	if not active:return
	u.box(Rect2(280,580,720,147),u.DEEP,u.GREEN,18)
	u.centered("¡Vamos!" if flying else g.farol.CALLS[side],Rect2(290,593,700,40),24,u.GOLD)
	var tip="Listen for the final word. Tap left or right."
	if reveal:tip="Match the last word. "+g.farol.SIDE[side]+" = "+g.farol.EN[side]+". Tap "+g.farol.EN[side]+"."
	if repair!="":tip=repair
	u.centered("Let go before the next turn." if flying else tip,Rect2(295,640,690,34),21,u.LIGHT)
	u.centered("LB   Repeat     ·     Y   Meaning     ·     B   Walk freely",Rect2(295,679,690,32),18,u.GREEN)
