extends RefCounted
# Test double for src/training.gd (same API). The chapter-shell suite drives the finish by hand.
signal finished(result)
var g
var active=false
var chapter=""
var deck=""
var opened=[]

func _init(game):
	g=game

func open(cid,which):
	chapter=str(cid);deck=str(which);active=true;opened.append([chapter,deck])

func action(a):
	if a=="hz_b":finish(false,0)

func tick(_dt):
	pass

func draw(_ui):
	pass

func finish(won:bool,stars:int,missed:Array=[]):
	active=false
	finished.emit({"chapter":chapter,"deck":deck,"stars":stars,"right":stars*3,"wrong":missed.size(),"missed_ids":missed,"won":won})
