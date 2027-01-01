extends RefCounted
# Self-reported spoken or silent recall. This ledger never changes objective
# memory grades, chapter gates or rewards. Times are real seconds, not game days.
const DAY=86400
const INTERVALS=[1,3,7,14,30]

static func restore(raw:Dictionary, allowed:Dictionary)->Dictionary:
	var out={}
	for key in raw:
		if not key is String or not allowed.has(key) or not raw[key] is Dictionary:continue
		var r=raw[key]
		if not (r.get("last") is int or r.get("last") is float):continue
		if not (r.get("due") is int or r.get("due") is float):continue
		var last=clampi(int(r.last),0,4102444800)
		var due=clampi(int(r.due),last,last+30*DAY)
		out[key]={"last":last,"due":due,"wins":clampi(int(r.get("wins",0)),0,5),"rating":clampi(int(r.get("rating",0)),0,2)}
	return out

static func is_due(ledger:Dictionary,key:String,now:int)->bool:
	return ledger.has(key) and now>=int(ledger[key].due)

static func offer(ledger:Dictionary,key:String,now:int,offered:Dictionary,day:int)->bool:
	if ledger.has(key) and not is_due(ledger,key,now):return false
	if offered.has(key) and int(offered[key])==day and not is_due(ledger,key,now):return false
	offered[key]=day
	return true

static func rate(ledger:Dictionary,key:String,rating:int,now:int,day:int,offset_seconds:int)->void:
	if rating<0 or rating>2:return
	var old=ledger.get(key,{})
	# A backward system clock cannot move an existing review earlier.
	if not old.is_empty() and now<int(old.last):return
	var same_day=not old.is_empty() and int(floor(float(int(old.last)+offset_seconds)/DAY))==day
	if same_day and rating==2 and int(old.rating)==2:return
	var wins=int(old.get("wins",0))
	var delay=600
	if rating==2:
		# Only a successful attempt on a later day advances the interval.
		if not same_day:wins=mini(wins+1,5)
		delay=INTERVALS[maxi(0,wins-1)]*DAY
	elif rating==1:
		wins=maxi(0,wins-1);delay=DAY
	else:wins=0
	ledger[key]={"last":now,"due":now+delay,"wins":wins,"rating":rating}
