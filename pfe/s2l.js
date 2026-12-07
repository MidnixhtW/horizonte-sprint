
"use strict"

/* ================= CONTENT PREP ================= */
const CHN={0:"Basic Training",1:"Professionalism",5:"Organization and Command",7:"Enlisted Force",8:"Assessments and Recognition",9:"Enlisted Promotions",11:"Personnel Programs",12:"Finance and Resources",13:"Developing Organizations (insurance)",14:"Developing Others",15:"Developing Self",17:"Emergency Management",18:"Security",19:"Standards of Conduct",20:"Enforcing Standards",22:"Fitness and Readiness",24:"Customs and Courtesies"}

const BOSS={0:"The Proctor",1:"The Ethics Phantom",5:"Chain of Command Hydra",7:"The PME Gatekeeper",8:"The Feedback Dodger",9:"The Cutoff Score",11:"The Leave Clerk",12:"The Budget Leech",13:"The Change Resister",14:"The Laissez Faire Boss",15:"The Rambling Briefer",17:"Alarm Black",18:"The Insider Threat",19:"The Rogue Combatant",20:"The Fraternizer",22:"The Couch Commander",24:"The Uncovered Salute"}

const TAUNT={0:"You think you know how this test works?",1:"Nobody's watching. Cut a corner.",5:"Who even reports to who around here?",7:"No PME, no stripe.",8:"Feedback? Maybe next quarter.",9:"One point short. Again.",11:"Your leave balance says otherwise.",12:"Spend it all before it expires!",13:"We've always done it this way.",14:"Not my problem. Figure it out.",15:"And another thing, and another thing...",17:"Attack's over. Take your mask off. Trust me.",18:"It's not classified, so who cares?",19:"Rules of engagement are suggestions.",20:"We're just friends. Mostly.",22:"Cardio is optional, right?",24:"Indoors, outdoors, whatever. Salute everything."}

const ROUTE=[0,9,1,5,7,8,14,15,17,18,19,20,22,11,12,24]

const RIBCOL={0:["#2F6FD6","#FFFFFF"],1:["#1D3E8C","#FFC93C"],5:["#7A1F2B","#FFFFFF"],7:["#2E8B57","#FFC93C"],8:["#C0392B","#FFFFFF"],9:["#FFC93C","#1D3E8C"],11:["#5B3A8C","#FFFFFF"],12:["#2C7A7B","#FFC93C"],13:["#5A6B7A","#FFC93C"],14:["#D35400","#1D3E8C"],15:["#16A085","#FFFFFF"],17:["#111111","#FFC93C"],18:["#2C3E50","#E74C3C"],19:["#8E44AD","#FFC93C"],20:["#B03A2E","#1D3E8C"],22:["#27AE60","#FFFFFF"],24:["#1D3E8C","#C0392B"]}

const LV={A:"Level A: Knowledge",B:"Level B: Understanding",C:"Level C: Application"}

const TEST="2026-10-27"

const LBY={}
L.forEach(l=>LBY[l.id]=l)

const ITEMS=[]

L.forEach(l=>{l.mcq.forEach((m,i)=>ITEMS.push({id:"m:"+l.id+":"+i,lid:l.id,ch:l.ch,kind:"m",q:m[0],a:m[1][0],wrong:m[1].slice(1),why:m[2]}))

  l.cards.forEach((c,i)=>ITEMS.push({id:"c:"+l.id+":"+i,lid:l.id,ch:l.ch,kind:"c",q:c[0],a:c[1],why:""}))})

/* AFH 1 audit (22 Oct 2026): these come from DAFI 36-2502, not AFH 1 (AFH 1 para 9.18 points to AFI 36-2502 for the point charts),
   so they can't be PFE questions. They're removed from the pool entirely so they don't take study time. */
const OFFBOOK=new Set(["m:9A:1","c:9A:3","c:9A:4","c:9A:5","c:9D:3","c:0:5","c:9A:6","c:15F:6"])

for(let i=ITEMS.length-1
i>=0
i--)if(OFFBOOK.has(ITEMS[i].id)||ITEMS[i].ch===13)ITEMS.splice(i,1)

for(let i=L.length-1
i>=0
i--)if(L[i].ch===13)L.splice(i,1)

ITEMS.forEach(it=>{if(it.id==="m:0:2")it.why="AFH 1, Chapter 9 (Test Scores): PFE-only testers need a minimum of 45, which is a combined 90 when doubled."})

const IBY={}
ITEMS.forEach(it=>IBY[it.id]=it)

const SJT=S


/* Ordered lists, checked against AFH 1 (15 Feb 2025) or DAFI 36-2502 */
const SEQ=[
 {t:"Five step risk management process",ch:17,o:["Identify the hazards","Assess the hazards","Develop controls and make decisions","Implement controls","Supervise and evaluate"]},
 {t:"OPSEC cycle",ch:18,o:["Identify critical information","Analyze threats","Analyze vulnerabilities","Assess risk","Apply countermeasures"]},
 {t:"Team stages",ch:14,o:["Forming","Storming","Norming","Performing"]},
 {t:"Full Range Leadership, least to most effective",ch:14,o:["Laissez faire","Management by exception passive","Management by exception active","Contingent reward","Transformational"]},
 {t:"Administrative actions, least to most severe",ch:20,o:["Verbal counseling","Letter of counseling","Letter of admonishment","Letter of reprimand"]},
 {t:"MOPP gear, first item worn to last",ch:17,o:["Overgarment","Footwear covers","Mask and hood","Gloves"]},
 {t:"Alarm conditions, calm to most dangerous",ch:17,o:["Alarm Green: attack not probable","Alarm Yellow: attack probable in under 30 minutes","Alarm Red: attack imminent or in progress"]},
 {t:"USAF levels of command, top down",ch:5,o:["Headquarters Air Force","Major command","Numbered Air Force","Wing","Group","Squadron","Flight","Element"]},
 {t:"Operational chain of command",ch:5,o:["President","Secretary of Defense","Combatant commanders"]},
 {t:"Leadership levels, first to last",ch:7,o:["Tactical expertise","Operational competence","Strategic vision"]},
 {t:"Enlisted grades, low to high",ch:7,o:["Airman Basic","Airman","Airman First Class","Senior Airman","Staff Sergeant","Technical Sergeant","Master Sergeant","Senior Master Sergeant","Chief Master Sergeant"]},
 {t:"Classification levels, highest to lowest",ch:18,o:["Top Secret: exceptionally grave damage","Secret: serious damage","Confidential: damage"]},
 {t:"Mishap classes, most to least severe",ch:17,o:["Class A: $2.5M+, destroyed aircraft, or fatality","Class B: $600K to under $2.5M","Class C: $60K to under $600K or a lost workday","Class D: $25K to under $60K"]},
 {t:"Decorations by WAPS points, high to low",ch:9,o:["Medal of Honor","Air Force Cross","Silver Star","Distinguished Flying Cross","Meritorious Service Medal","Commendation Medal","Achievement Medal"],note:"WAPS points: 15, 11, 9, 7, 5, 3, 1"},
 {t:"Feedback sessions in a rating period",ch:8,o:["Initial: within 60 days of supervision starting","Midterm: halfway to the projected close out","End of period: within 60 days after the evaluation"]},
 {t:"Service flag precedence per AFH 1, senior first",ch:24,o:["National Guard","Army","Navy","Marine Corps","Coast Guard","Air Force","Space Force"]},
 {t:"ACE suicide intervention",ch:22,o:["Ask","Care","Escort"]},
 {t:"Transformational components in AFH 1's order",ch:14,o:["Individualized consideration (nurturing)","Intellectual stimulation (thinking)","Inspirational motivation (charming)","Idealized influence (influencing)"]}
]

const DUMP=[
 {h:"Core values",l:["Integrity First: honesty, courage, accountability","Service Before Self: duty, loyalty, respect","Excellence In All We Do: mission, discipline, teamwork","Root of professionalism: respect"]},
 {h:"Ethics",l:["Tests (Dr. Robert M. Hicks): Network, United States of America, Divine","Gift to a superior: voluntary, $10 or less, special occasion or when the relationship ends"]},
 {h:"Promotion math",l:["PFE 100, SKT 100, decorations 25, EPB 285 max","PN 250, MP 220, P 200, NRN 0","Minimums: 40 each and 90 combined. PFE only: 45 (doubled to 90)","SSgt: 3 yrs TIS, 6 mo TIG, 5 level, PECD 31 Mar, test May to Jun","No TIG or TIS points. Ties at the cutoff all promote"]},
 {h:"Feedback and evaluations",l:["Initial ACA within 60 days
 midterm halfway
 end of period within 60 days after","AF Form 931 AB to TSgt, 932 MSgt to CMSgt","AB to A1C under 20 months TAFMS: every 180 days","Evaluation: EPB in myEval (AF Form 716 offline)"]},
 {h:"Leave and pay",l:["2.5 days a month, 60 day carryover, 60 days career sell back","Emergency leave: commander approves, can delegate no lower than the first sergeant","BAH and BAS are not taxed. Basic Needs Allowance is","SGLI max $500,000, reduced in writing in $50,000 steps"]},
 {h:"Leadership",l:["FRLD: laissez faire, MBE passive, MBE active, contingent reward, transformational","4 I's: individualized consideration, intellectual stimulation, inspirational motivation, idealized influence","Teams: forming, storming, norming, performing"]},
 {h:"Emergency management",l:["Green MOPP 0, Yellow under 30 min MOPP 2, Red MOPP 4, Black (attack over, hazards) MOPP 4","Steady tone: disaster. Wavering tone: attack. \"Lockdown\" x3: active shooter","TIM release: evacuate out of the path. Your mask won't protect you","RM: identify, assess, develop controls, implement, supervise","Report injuries and hazards as soon as practical, no later than 24 hours (AF Form 457 for hazards)"]},
 {h:"Security",l:["OPSEC: critical info, threats, vulnerabilities, risk, countermeasures","TS exceptionally grave, S serious, C damage. CUI isn't a classification","Cover sheets: SF 703 TS, 704 S, 705 C. SF 701 end of day check","FOIA: 20 workdays plus one 10 workday extension"]},
 {h:"Discipline",l:["Counseling, LOC, LOA, LOR","Control roster: DAF Form 1058, 6 months, mandatory UIF entry","3 duty days to respond to UIF or control roster action"]},
 {h:"Customs",l:["Salute a passing flag six paces before and after","Memorial Day: half staff until noon","Junior on the senior's left
 enters the vehicle first","Indoors: salute only when formally reporting"]}
]

/* Orderly Room Rush tickets. Every answer checked against AFH 1 (15 Feb 2025). */
const TAGS=["Feedback and evals","Discipline and UIF","Leave and pay","Promotions","Security","Emergency management","Complaints and EO","Health and wellness","Facilities and safety","Customs and courtesies","Personnel programs"]

const UNITS=["days","duty days","workdays","months","years","$"]

const OFFICES=["SARC","Inspector General","ADAPT","Equal Opportunity","Military Personnel (FSS)","American Red Cross","Legal office (SJA)","Military and Family Readiness Center","Civil Engineering (AF Form 332)","Safety office (AF Form 457)","AFOSI","First Sergeant"]

const TICKETS=[
 {who:"SrA Diaz",t:"Sarge, I just got handed a DAF Form 1058. How long do I have to respond?",tag:"Discipline and UIF",a:{type:"dial",n:3,u:"duty days"},why:"Control roster and UIF actions give the member three duty days to respond.",ch:20},
 {who:"SSgt Park",t:"My new Airman showed up Monday. When is the initial ACA due?",tag:"Feedback and evals",a:{type:"dial",n:60,u:"days"},why:"Initial feedback happens within the first 60 days of supervision.",ch:8},
 {who:"A1C Brooks",t:"My EPB closed out last week. My rater still owes me the end of period feedback. What's the window?",tag:"Feedback and evals",a:{type:"dial",n:60,u:"days"},why:"End of period feedback is within 60 days after the evaluation is accomplished.",ch:8},
 {who:"AB Nguyen",t:"I'm brand new, under 20 months TAFMS. How often do I get midterm feedback after my initial?",tag:"Feedback and evals",a:{type:"dial",n:180,u:"days"},why:"AB, Amn, and A1C with under 20 months TAFMS get a midterm every 180 days.",ch:8},
 {who:"Capt Reyes",t:"I put a troop on the control roster. How long is the initial period?",tag:"Discipline and UIF",a:{type:"dial",n:6,u:"months"},why:"Control roster is initially six months, removable early at the commander's discretion.",ch:20},
 {who:"Mr. Hale",t:"I filed a FOIA request. How long does the Air Force have to answer?",tag:"Security",a:{type:"dial",n:20,u:"workdays"},why:"FOIA sets 20 workdays, with one possible 10 workday extension.",ch:18},
 {who:"TSgt Ward",t:"Fiscal year is almost over. What's the most leave I can carry into the new one?",tag:"Leave and pay",a:{type:"dial",n:60,u:"days"},why:"Members can accumulate a maximum of 60 days by the end of the fiscal year unless specifically authorized.",ch:11},
 {who:"A1C Cole",t:"How much leave do I earn each month?",tag:"Leave and pay",a:{type:"dial",n:2.5,u:"days"},why:"2.5 days of leave for each month of RegAF status.",ch:11},
 {who:"MSgt Long",t:"I'm thinking about retiring. What's the earliest I can apply before my date?",tag:"Personnel programs",a:{type:"dial",n:12,u:"months"},why:"Apply up to 12 months, but no less than 4 months, before the desired retirement date.",ch:11},
 {who:"Mr. Webb",t:"I separated a while back and want my discharge reviewed by the AFDRB. What's the time limit?",tag:"Personnel programs",a:{type:"dial",n:15,u:"years"},why:"The Air Force Discharge Review Board reviews discharges within 15 years of separation.",ch:20},
 {who:"SrA Mills",t:"I want to file a formal military EO complaint. How long do I have after the incident?",tag:"Complaints and EO",a:{type:"dial",n:60,u:"days"},why:"Military formal EO complaints must be filed within 60 calendar days of the alleged offense.",ch:20},
 {who:"A1C Shaw",t:"I need to start an allotment. How far ahead should I request it?",tag:"Leave and pay",a:{type:"dial",n:30,u:"days"},why:"Allotments should be requested 30 days before the desired start.",ch:12},
 {who:"SSgt Ito",t:"I want to lower my SGLI. What increments can I reduce it by?",tag:"Leave and pay",a:{type:"dial",n:50000,u:"$"},why:"SGLI is reduced or declined in writing in $50,000 increments.",ch:12},
 {who:"SrA Fox",t:"I twisted my ankle on the job this morning. How long do I have to report it?",tag:"Facilities and safety",a:{type:"dial",n:24,u:"$"},alt:true,why:"Report injuries as soon as practical, not to exceed 24 hours.",ch:17,hours:true},
 {who:"SrA Lane",t:"I want to make a restricted report of a sexual assault. Who can take it?",tag:"Complaints and EO",a:{type:"route",ans:"SARC",no:["First Sergeant","Inspector General","AFOSI","Legal office (SJA)"]},why:"Only SARCs, SAPR VAs, VVAs, and healthcare personnel can receive a restricted report.",ch:20},
 {who:"A1C Kim",t:"A coworker keeps making slurs about my accent and where my family is from.",tag:"Complaints and EO",a:{type:"route",ans:"Equal Opportunity",no:["ADAPT","Safety office (AF Form 457)","Military Personnel (FSS)","American Red Cross"]},why:"Remarks about birthplace, ancestry, or accent are unlawful discrimination or harassment, handled through the EO program.",ch:20},
 {who:"TSgt Grant",t:"I think someone in supply is selling government property on the side.",tag:"Complaints and EO",a:{type:"route",ans:"Inspector General",no:["ADAPT","Equal Opportunity","Military and Family Readiness Center","American Red Cross"]},why:"Report fraud, waste, and abuse to your supervisor, commander, IG, AFOSI, or security forces. Of these trays, the IG fits.",ch:12},
 {who:"SSgt Ross",t:"My Airman showed up smelling like alcohol twice this month and his work is slipping.",tag:"Health and wellness",a:{type:"route",ans:"ADAPT",no:["Equal Opportunity","Inspector General","Civil Engineering (AF Form 332)","Legal office (SJA)"]},why:"Talk to the member, document, and the commander refers them to ADAPT for assessment.",ch:22},
 {who:"A1C Perez",t:"My promotion DVR is missing my Achievement Medal and testing starts soon.",tag:"Promotions",a:{type:"route",ans:"Military Personnel (FSS)",no:["Inspector General","ADAPT","Legal office (SJA)","American Red Cross"]},why:"Review your DVR and get errors fixed through the military personnel section before selections.",ch:9},
 {who:"SrA Bell",t:"My grandmother is in the ICU back home and command needs a verified emergency message.",tag:"Leave and pay",a:{type:"route",ans:"American Red Cross",no:["Inspector General","Equal Opportunity","ADAPT","Safety office (AF Form 457)"]},why:"Red Cross verified emergency messages help commanders decide on emergency leave.",ch:11},
 {who:"SSgt Moore",t:"I'm deploying next month and I need a will and a power of attorney.",tag:"Personnel programs",a:{type:"route",ans:"Legal office (SJA)",no:["Military and Family Readiness Center","Inspector General","ADAPT","Equal Opportunity"]},why:"Legal assistance comes from the installation Staff Judge Advocate, not the M&FRC.",ch:11},
 {who:"Mrs. Carter",t:"We just PCS'd here. My husband says there's free financial readiness training and relocation help?",tag:"Personnel programs",a:{type:"route",ans:"Military and Family Readiness Center",no:["Legal office (SJA)","Inspector General","Safety office (AF Form 457)","AFOSI"]},why:"The M&FRC runs relocation help and free financial readiness training.",ch:11},
 {who:"TSgt Hill",t:"The sink in the work center has been dripping for a week.",tag:"Facilities and safety",a:{type:"route",ans:"Civil Engineering (AF Form 332)",no:["Safety office (AF Form 457)","Inspector General","Military Personnel (FSS)","First Sergeant"]},why:"Facility managers submit CE work requests on AF Form 332. A leaky faucet is direct scheduled work.",ch:12},
 {who:"A1C Ortiz",t:"There's a frayed extension cord running across the walkway and I can't fix it myself.",tag:"Facilities and safety",a:{type:"route",ans:"Safety office (AF Form 457)",no:["Civil Engineering (AF Form 332)","Inspector General","Equal Opportunity","ADAPT"]},why:"Hazards that can't be fixed right away get reported to safety on AF Form 457. It can be anonymous.",ch:17},
 {who:"SSgt Ford",t:"Someone I met online keeps asking what my unit does and when we deploy.",tag:"Security",a:{type:"route",ans:"AFOSI",no:["Equal Opportunity","Military and Family Readiness Center","ADAPT","American Red Cross"]},why:"AFOSI is the lead for counterintelligence and foreign intelligence threats. Report suspicious contacts.",ch:18},
 {who:"A1C Young",t:"My dad's in the hospital. Can my First Sergeant approve my emergency leave?",tag:"Leave and pay",a:{type:"pick",ans:"Yes. Commanders can delegate it no lower than the first sergeant",no:["No. Only the wing commander can","No. It must go to AFPC","Yes, and so can any NCO in the chain"]},why:"Unit commanders approve emergency leave and can delegate to no lower than the first sergeant for enlisted.",ch:11},
 {who:"SrA Price",t:"Sirens: Alarm Yellow just went out. What MOPP level?",tag:"Emergency management",a:{type:"pick",ans:"MOPP 2",no:["MOPP 0","MOPP 4","MOPP 1"]},why:"Alarm Yellow: attack probable in under 30 minutes, MOPP 2 or as directed.",ch:17},
 {who:"SSgt Ali",t:"A tanker spill has a chemical cloud drifting our way. What's the first move?",tag:"Emergency management",a:{type:"pick",ans:"Evacuate out of the hazard's path",no:["Put on your protective mask","Go to MOPP 4 and stay put","Wait for the all clear"]},why:"For a toxic industrial material release, evacuate if feasible. The mask doesn't protect against TIMs.",ch:17},
 {who:"TSgt Vance",t:"I need a cover sheet for a SECRET document.",tag:"Security",a:{type:"pick",ans:"SF 704",no:["SF 703","SF 705","SF 701"]},why:"SF 703 Top Secret, SF 704 Secret, SF 705 Confidential.",ch:18},
 {who:"Maj Stone",t:"We had a mishap with $700,000 in damage and no injuries. What class?",tag:"Facilities and safety",a:{type:"pick",ans:"Class B",no:["Class A","Class C","Class D"]},why:"Class B is $600,000 to under $2,500,000.",ch:17},
 {who:"A1C Ray",t:"Can I smoke right outside the dorm entrance?",tag:"Health and wellness",a:{type:"pick",ans:"No. At least 50 feet from entrances (100 from playgrounds)",no:["Yes, anywhere outdoors","Yes, if it's a vape","No. At least 10 feet away"]},why:"Designated tobacco areas are at least 50 feet from entrances and air intakes, 100 feet from playgrounds.",ch:22},
 {who:"SrA Gray",t:"My buddy said he doesn't see a reason to keep going. He's sitting in my truck right now.",tag:"Health and wellness",a:{type:"pick",ans:"Ask directly, care, then escort him to help and don't leave him",no:["Tell him to call the hotline later","Write it up and send it to the shirt by email","Give him space for the night"]},why:"ACE: Ask, Care, Escort. Never leave someone in distress alone.",ch:22},
 {who:"SMSgt Dunn",t:"CBRN cell wants the OPSEC cycle briefed in order. Lay it out.",tag:"Security",a:{type:"seq",i:1},why:"Identify critical info, analyze threats, analyze vulnerabilities, assess risk, apply countermeasures.",ch:18},
 {who:"Safety rep",t:"New task, no tech order. Walk the risk management steps in order.",tag:"Facilities and safety",a:{type:"seq",i:0},why:"Identify, assess, develop controls and decide, implement, supervise and evaluate.",ch:17},
 {who:"CMSgt Ames",t:"Your Airman keeps showing up late. Line up the admin actions from least to most severe.",tag:"Discipline and UIF",a:{type:"seq",i:4},why:"Verbal counseling, LOC, LOA, LOR.",ch:20}
].filter(t=>!t.alt)


/* ================= UTIL ================= */
const $=s=>document.querySelector(s)

const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp
","<":"&lt
",">":"&gt
",'"':"&quot
","'":"&#39
"}[c]))

const shuffle=a=>{a=a.slice()
for(let i=a.length-1
i>0
i--){const j=Math.floor(Math.random()*(i+1))
[a[i],a[j]]=[a[j],a[i]]}return a}

const pick=a=>a[Math.floor(Math.random()*a.length)]

const pad2=n=>String(n).padStart(2,"0")

const iso=d=>d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())

const parseD=s=>{const[y,m,d]=s.split("-").map(Number)
return new Date(y,m-1,d)}

const today=()=>iso(new Date())

const addDays=(s,n)=>{const d=parseD(s)
d.setDate(d.getDate()+n)
return iso(d)}

const dayDiff=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5)

const view=$("#view")


/* ================= STATE ================= */
const KEY="pfeQuest26"

let st={xp:0,stars:{},boss:{},w:{},seen:{},sjt:{done:0,right:0},boards:[],best:{light:0,rush:0},seq:{done:0,right:0},day:{d:"",ans:0,wins:0,heal:0,sj:0,claimed:[]},streak:{last:"",n:0},sound:true,
  cash:60,hp:null,items:{coffee:2,intel:1,hook:1,wingman:0,mre:0},pos:{x:17,y:25,dir:"up"},quests:[],chests:[],wilds:0,talked:{},quick:false,intro:false}

/* A downloaded game file carries its save in window.__EMBED_SAVE
 whichever save is newer wins. */
{let s=null
try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}const em=window.__EMBED_SAVE
if(em&&typeof em==="object"&&(!s||(em.savedAt||0)>(s.savedAt||0)))s=em
if(s)st=Object.assign(st,s)}
["items","pos","best","seq","day","streak","sjt"].forEach(k=>{if(!st[k])st[k]={}})

st.items=Object.assign({coffee:0,intel:0,hook:0,wingman:0,mre:0,pass:0,net:0,mnet:0},st.items)
if(!st.netGift){st.items.net+=3
st.netGift=1}
if(!st.dex)st.dex={}
if(!("partner" in st))st.partner=null
if(!st.theme)st.theme={map:"day",ui:"night",own:["th:day","ui:night"]}
if(!st.pass)st.pass={xp:0,claimed:0}
if(st.carePity==null)st.carePity=0
if(!st.hist)st.hist={}
if(!st.sjtFirst)st.sjtFirst={}
if(!st.sjtUse)st.sjtUse={}
if(!st.coins)st.coins=[]
if(st.hot==null)st.hot=0

if(!st.histSeeded){Object.entries(st.seen).forEach(([id,s])=>{if(!st.hist[id])st.hist[id]=s.r>s.w?"1":s.r===s.w?"10":"0"})
st.histSeeded=true}if(!st.best.rush)st.best.rush=0
if(!st.quests)st.quests=[]
if(!st.chests)st.chests=[]
if(st.cash==null)st.cash=60
if(!st.talked)st.talked={}

if(!st.gear)st.gear={own:[],eq:{weapon:"",armor:"",charm:""}}
if(!st.pets)st.pets={own:[],on:""}
if(!st.look)st.look={skin:3,uni:"ocp",hat:"patrol",own:["ocp","patrol","none"]}

if(!st.gear.lv)st.gear.lv={}
if(!st.pets.xp)st.pets.xp={}
if(!st.gaunt)st.gaunt={best:0,bestStreak:0,runs:0,redeemed:0,big:false}
if(!st.decos)st.decos=[]

try{if(!st.imported){const old=JSON.parse(localStorage.getItem("pfeCourse26"))
if(old&&old.les){Object.keys(old.les).forEach(id=>{if(old.les[id].pass&&LBY[id]&&!st.stars[id])st.stars[id]=1})}st.imported=true}}catch(e){}
const save=()=>{st.savedAt=Date.now()
try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){if(!save.warned){save.warned=1
setTimeout(()=>toast("Progress couldn't be saved on this device. Open Menu, then Backup, to export your save."),0)}}}

function dayRoll(){const t=today()
if(st.day.d!==t)st.day={d:t,ans:0,wins:0,heal:0,sj:0,claimed:[]}}
dayRoll()


/* ================= LEVELS, RANKS, HP ================= */
const RANKS=[{a:"AB",n:"Airman Basic",xp:0,s:0},{a:"Amn",n:"Airman",xp:400,s:1},{a:"A1C",n:"Airman First Class",xp:1200,s:2},{a:"SrA",n:"Senior Airman",xp:2500,s:3},{a:"SSgt",n:"Staff Sergeant",xp:4200,s:4},{a:"TSgt",n:"Technical Sergeant",xp:6500,s:5},{a:"MSgt",n:"Master Sergeant",xp:9500,s:6},{a:"SMSgt",n:"Senior Master Sergeant",xp:13500,s:7},{a:"CMSgt",n:"Chief Master Sergeant",xp:18500,s:8},{a:"CCM",n:"Command Chief Master Sergeant",xp:24000,s:9},{a:"SEAC",n:"Senior Enlisted Advisor to the Chairman",xp:31000,s:10},{a:"GEN",n:"Four-Star General of the Air Force",xp:40000,s:11}]

const rankIdx=x=>{let r=0
RANKS.forEach((k,i)=>{if(x>=k.xp)r=i})
return r}

const level=x=>1+Math.floor(Math.sqrt(x/25))

const maxHP=()=>24+level(st.xp)*3

if(st.hp==null||st.hp>maxHP())st.hp=maxHP()

function insignia(s,size=64){const vh=Math.max(76,40+s*8+16)
let p=`<svg width="${size}" height="${Math.round(size*vh/64)}" viewBox="0 0 64 ${vh}" aria-hidden="true" style="color:var(--sky)"><circle cx="32" cy="22" r="16" fill="currentColor"/><path d="M32 11l3.2 7.3 7.8.6-6 5.1 1.9 7.7L32 27.6 25.1 31.7 27 24l-6-5.1 7.8-.6Z" fill="var(--panel)"/>`

  for(let i=0
i<s
i++){const y=40+i*8
p+=`<path d="M4 ${y} L32 ${y+10} L60 ${y} L60 ${y+5} L32 ${y+15} L4 ${y+5} Z" fill="currentColor"/>`}return p+"</svg>"}

/* ================= AUDIO + FX ================= */
let actx=null

/* Mobile browsers start audio suspended until a tap
 create and resume it inside the first gesture. */
addEventListener("pointerdown",()=>{if(!st.sound)return
try{actx=actx||new (window.AudioContext||window.webkitAudioContext)()
if(actx.state==="suspended")actx.resume()}catch(e){}},{passive:true})

function tone(f,d=.12,type="square",vol=.05,when=0){if(!st.sound)return
try{actx=actx||new (window.AudioContext||window.webkitAudioContext)()
const o=actx.createOscillator(),g=actx.createGain()
o.type=type
o.frequency.value=f
g.gain.value=vol
o.connect(g)
g.connect(actx.destination)
const t=actx.currentTime+when
o.start(t)
g.gain.exponentialRampToValueAtTime(.0001,t+d)
o.stop(t+d+.02)}catch(e){}}
const sfx={step(){tone(140,.03,"square",.015)},ok(c){tone(660+Math.min(c,8)*40,.08)
tone(990+Math.min(c,8)*40,.1,"square",.04,.06)},no(){tone(160,.25,"sawtooth",.05)
try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}},hit(){tone(220,.06,"square",.06)
tone(110,.12,"square",.05,.05)},crit(){[880,1175,1568].forEach((f,i)=>tone(f,.08,"square",.05,i*.05))},win(){[523,659,784,1046].forEach((f,i)=>tone(f,.16,"square",.05,i*.11))},rank(){[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,.2,"triangle",.07,i*.12))},enc(){[300,200,300,200,400].forEach((f,i)=>tone(f,.07,"square",.05,i*.07))},cash(){tone(1318,.06,"square",.04)
tone(1760,.12,"square",.04,.06)},talk(){tone(520,.02,"square",.02)}}

function popText(t,color){const d=document.createElement("div")
d.className="pop"
d.textContent=t
d.style.color=color||"var(--gold)"
document.body.appendChild(d)
setTimeout(()=>d.remove(),950)}
function toast(t){const d=document.createElement("div")
d.className="toast"
d.setAttribute("role","status")
d.textContent=t
document.body.appendChild(d)
setTimeout(()=>d.remove(),2800)}
function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return
const c=$("#fx"),x=c.getContext("2d")
c.width=innerWidth
c.height=innerHeight
const cols=["#FFC93C","#7FB2FF","#4AD991","#FF6B6B"]

  const P=Array.from({length:140},()=>({x:innerWidth/2,y:innerHeight*.35,vx:(Math.random()-.5)*12,vy:Math.random()*-12-3,r:Math.random()*6+3,c:pick(cols),a:Math.random()*6}))
let f=0

  (function step(){x.clearRect(0,0,c.width,c.height)
P.forEach(p=>{p.x+=p.vx
p.y+=p.vy
p.vy+=.35
p.a+=.2
x.save()
x.translate(p.x,p.y)
x.rotate(p.a)
x.fillStyle=p.c
x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2)
x.restore()})
if(++f<110)requestAnimationFrame(step)
else x.clearRect(0,0,c.width,c.height)})()}

/* ================= PROGRESS ================= */
function gainXP(n){const r0=rankIdx(st.xp),l0=level(st.xp)
const add=n>0?Math.round(n*(1+fx().xp)*hotMult()*(st.boost&&st.boost.xp>0?2:1)*hhMult()):n
st.xp+=add
if(add>0)st.pass.xp=(st.pass.xp||0)+Math.round(add*(typeof modOn==="function"&&modOn("passboost")?1+.25*modLv("passboost"):1))
const r1=rankIdx(st.xp),l1=level(st.xp)

  /* Every level up opens a free care package */
  if(l1>l0){st.hp=Math.min(maxHP(),st.hp+(l1-l0)*3+5)
setTimeout(()=>popText("LEVEL UP! LV"+l1,"var(--sky)"),300)
setTimeout(()=>{const r=openCare()
save()
updHud()
toast("Level "+l1+" loot: "+r.t)
if(r.rare)confetti()},1100)}save()
if(r1>r0)setTimeout(rankUp,700)
updHud()}
function gainCash(n){st.cash+=n>0?Math.round(n*(1+fx().cash)*(st.boost&&st.boost.cash>0?2:1)*hhMult()):n
save()
updHud()}
function rankUp(){const i=rankIdx(st.xp)
const old=document.getElementById("rkov")
if(old)old.remove()
sfx.rank()
confetti()
const r=RANKS[i]

  const d=document.createElement("div")
d.className="overlay"
d.id="rkov"

  d.innerHTML=`<div class="win stack" style="max-width:340px
text-align:center
align-items:center"><div class="lbl">Promotion</div>${insignia(r.s,72)}<h2 class="pix" style="font-size:16px">${esc(r.n)}</h2><p class="muted" style="margin:0">${i>=4?"You pinned on SSgt in the game. Now go make the real one happen: clear 90 on the Promotion Board.":"Keep earning XP. Next stripe: "+esc(RANKS[i+1].n)+"."}</p><button class="btn gold wide" id="rk">Pin it on</button></div>`

  document.body.appendChild(d)
d.querySelector("#rk").onclick=()=>{d.remove()
refresh()}
d.querySelector("#rk").focus()}
function touchStreak(){const t=today()
if(st.streak.last===t)return
const last=st.streak.last

  if(last===addDays(t,-1))st.streak.n=(st.streak.n||0)+1

  else if(last&&last===addDays(t,-2)&&st.items.pass>0){st.items.pass--
st.streak.n=(st.streak.n||0)+1
setTimeout(()=>toast("Special pass used. Your streak survived the missed day."),500)}
  else st.streak.n=1
st.streak.last=t}
function wound(id){const w=st.w[id]||{box:0,n:0,due:today()}
w.box=Math.max(0,(w.box||0)-1)
w.n++
w.due=today()
st.w[id]=w}
const STEP=[0,1,2,4]

function heal(id){const w=st.w[id]
if(!w)return false
w.box++
if(w.box>=3){delete st.w[id]
st.day.heal++
return true}w.due=addDays(today(),STEP[w.box])
return false}
function record(id,ok){if(typeof mxLog==="function")mxLog(id,ok)
if(ok&&IBY[id]){st.day.chOK=st.day.chOK||{}
st.day.chOK[IBY[id].ch]=(st.day.chOK[IBY[id].ch]||0)+1}const s=st.seen[id]||{r:0,w:0}
ok?s.r++:s.w++
st.seen[id]=s
st.day.ans++
touchStreak()
if(!ok)wound(id)
learned(id,ok)
checkDaily()
checkQuests()}
/* Every answer feeds the readiness model (last 3 tries per question), the hot streak, the daily duty reward, and chapter coins. */
function learned(id,ok){st.hist[id]=((st.hist[id]||"")+(ok?"1":"0")).slice(-3)
hotTick(ok)
dutyCheck()
if(IBY[id])coinCheck(IBY[id].ch)

  bounties()
if(ok){if(IBY[id]&&IBY[id].ch===st.bnt.ch)st.bnt.prog++
st.bnt.hot=Math.max(st.bnt.hot,st.hot)
if(st.boost.xp>0)st.boost.xp--
if(st.boost.cash>0)st.boost.cash--}}
const dueWounds=()=>Object.keys(st.w).filter(id=>IBY[id]&&st.w[id].due<=today())

const lessonStars=lid=>st.stars[lid]||0

function chProgress(ch){const ls=L.filter(l=>l.ch===ch)
const got=ls.reduce((a,l)=>a+lessonStars(l.id),0)+(st.boss[ch]||0)
return got/(ls.length*3+3)}
const chDone=ch=>!!st.boss[ch]

const ribbons=()=>ROUTE.filter(chDone).length

function orders(){const left=ROUTE.filter(c=>!chDone(c))
const daysLeft=Math.max(1,dayDiff(today(),addDays(TEST,-1))+1)
const n=Math.ceil(left.length/daysLeft)
return{chs:left.slice(0,n),daysLeft,left:left.length}}
function dailyList(){const d=st.day
const haveW=Object.keys(st.w).length>0

  return [{k:"ans",t:"Answer 50 questions",cur:d.ans,goal:50,cash:60,xp:100},{k:"wins",t:"Win 3 battles",cur:d.wins,goal:3,cash:60,xp:100},haveW?{k:"heal",t:"Heal 8 wounds at the Clinic",cur:d.heal,goal:8,cash:60,xp:100}:{k:"sj",t:"Clear 5 NCO Lounge scenarios",cur:d.sj,goal:5,cash:60,xp:100}]}
function checkDaily(){dailyList().forEach(m=>{if(m.cur>=m.goal&&!st.day.claimed.includes(m.k)){st.day.claimed.push(m.k)
setTimeout(()=>{toast("Daily order complete: "+m.t+". +$"+m.cash+", +"+m.xp+" XP")
sfx.cash()
gainCash(m.cash)
gainXP(m.xp)},400)}})
save()}
const QUESTS=[
 {id:"q1",who:"MTI Sgt Boone",t:"Report in",d:"Beat The Proctor at the BMT building.",ok:()=>chDone(0),cash:100,item:["coffee",2]},
 {id:"q2",who:"SSgt Rivera",t:"Range day",d:"Win 5 battles on the training range (the tall grass).",ok:()=>st.wilds>=5,cash:80,item:["intel",2]},
 {id:"q3",who:"MSgt Okafor",t:"Ribbon rack",d:"Earn 4 ribbons by beating building bosses.",ok:()=>ribbons()>=4,cash:200,item:["mre",1]},
 {id:"q4",who:"TSgt Marsh",t:"Desk warrior",d:"Score 400 or more in one Orderly Room shift.",ok:()=>st.best.rush>=400,cash:150,item:["hook",2]},
 {id:"q5",who:"Capt Doc Hayes",t:"Clean bill of health",d:"Heal 10 wounds at the Clinic (lifetime).",ok:()=>(st.healTotal||0)>=10,cash:100,item:["mre",1]},
 {id:"q6",who:"Chaplain Ruiz",t:"Judgment call",d:"Get 8 of 10 picks right in one NCO Lounge round.",ok:()=>(st.bestSJ||0)>=8,cash:100,item:["wingman",2]},
 {id:"q7",who:"Librarian Ms. Tate",t:"In order",d:"Get 5 sequences in perfect order.",ok:()=>st.seq.right>=5,cash:100,item:["hook",2]},
 {id:"q8",who:"MSgt Okafor",t:"Half rack",d:"Earn 8 ribbons.",ok:()=>ribbons()>=8,cash:300,item:["wingman",2]},
 {id:"q9",who:"CMSgt Bell",t:"Board ready",d:"Score 90 or higher at the Promotion Board.",ok:()=>st.boards.some(b=>b.pct>=90),cash:500,item:["mre",3]},
 {id:"q10",who:"CMSgt Bell",t:"Full rack",d:"Earn all 16 ribbons.",ok:()=>ribbons()>=16,cash:1000,item:["mre",3]},
 {id:"q11",who:"SSgt Ndiaye",t:"Kennel duty",d:"Adopt a pet from the BX pet aisle.",ok:()=>st.pets.own.length>0,cash:100,item:["coffee",3]},
 {id:"q13",who:"SSgt Rivera",t:"Gremlin wrangler",d:"Capture 5 gremlins on the training range.",ok:()=>(st.capTotal||0)>=5,cash:150,item:["mnet",1]},
 {id:"q14",who:"SSgt Rivera",t:"Gotta file 'em all",d:"Fill 8 entries in the Gremlin Dex.",ok:()=>Object.keys(st.dex).length>=8,cash:400,item:["mnet",2]},
 {id:"q12",who:"TSgt Marsh",t:"Fully kitted",d:"Equip a weapon, armor, and a charm at the same time.",ok:()=>Object.values(st.gear.eq).every(Boolean),cash:200,item:["intel",3]}
]

const ITEMDEF={coffee:{n:"Coffee",d:"Restores 15 HP",price:20},mre:{n:"MRE",d:"Restores all HP",price:60},intel:{n:"Intel report",d:"Removes two wrong answers",price:40},hook:{n:"Memory hook",d:"Shows the lesson's memory hook",price:25},wingman:{n:"Wingman call",d:"Skip a question with no damage. It comes back later",price:35},pass:{n:"Special pass",d:"Saves your daily streak if you miss one day. Used automatically",price:60},net:{n:"Capture net",d:"Throw it after you beat a range gremlin to catch it for your Dex",price:30},mnet:{n:"Master net",d:"A capture that never misses. Save it for Epics and Legendaries",price:300}}

/* Gear, pets, and looks. fx() sums every bonus from equipped gear plus the active pet. */
const GEAR={
 pen:{n:"Red Pen",slot:"weapon",price:120,d:"+15% strike damage. Every NCO's first weapon.",fx:{atk:.15}},
 binder:{n:"Tech Order Binder",slot:"weapon",price:300,d:"+30% strike damage. Heavy, and always right.",fx:{atk:.3}},
 laser:{n:"Briefing Laser Pointer",slot:"weapon",price:600,d:"+40% damage and a wider critical zone.",fx:{atk:.4,crit:.02}},
 belt:{n:"Reflective Belt",slot:"armor",price:100,d:"Take 1 less damage per hit. Mandatory after dark.",fx:{def:1}},
 vest:{n:"Flak Vest",slot:"armor",price:320,d:"Take 3 less damage per hit.",fx:{def:3}},
 mopp:{n:"MOPP 4 Ensemble",slot:"armor",price:650,d:"Take 5 less damage per hit (never below 1).",fx:{def:5}},
 
 quantum:{n:"Quantum PFE Decoder",slot:"charm",price:980,d:"+50% XP gain and double currency drops.",fx:{xp:.5,cash:.5}},
 exo:{n:"Tactical Exosuit Mk.IV",slot:"armor",price:1200,d:"Take 8 less damage per hit and massive resilience.",fx:{def:8}},
 stim:{n:"Neural Stimulant Injector",slot:"charm",price:850,d:"+30% critical strike chance and instant recovery.",fx:{crit:.3}},
coin:{n:"Commander's Coin",slot:"charm",price:220,d:"+25% per diem from everything.",fx:{cash:.25}},
 star:{n:"Gold Study Star",slot:"charm",price:260,d:"+20% XP from everything.",fx:{xp:.2}},
 whistle:{n:"Knock It Off Whistle",slot:"charm",price:300,d:"Boss questions get 5 extra seconds.",fx:{time:5}},
 wrench:{n:"Torque Wrench",slot:"weapon",price:200,d:"+20% damage and a slightly wider critical zone. Torqued to spec.",fx:{atk:.2,crit:.01}},
 clip:{n:"Tactical Clipboard",slot:"weapon",price:420,d:"+30% damage and take 1 less damage per hit.",fx:{atk:.3,def:1}},
 goldafh:{n:"Golden AFH 1",slot:"weapon",price:1200,d:"+55% damage and a much wider critical zone. The source of all truth.",fx:{atk:.55,crit:.03}},
 apecs:{n:"APECS Rain Jacket",slot:"armor",price:220,d:"Take 2 less damage per hit, +5% XP.",fx:{def:2,xp:.05}},
 plate:{n:"Plate Carrier",slot:"armor",price:900,d:"Take 7 less damage per hit (never below 1).",fx:{def:7}},
 tags:{n:"Lucky Dog Tags",slot:"charm",price:280,d:"A wider critical zone.",fx:{crit:.025}},
 patch:{n:"Morale Patch",slot:"charm",price:240,d:"+15% gremlin capture chance.",fx:{cap:.15}},
 shades:{n:"Aviator Shades",slot:"charm",price:500,d:"+12% XP and +12% per diem.",fx:{xp:.12,cash:.12}}
}

const SLOTN={weapon:"Weapon",armor:"Armor",charm:"Charm"}

const PETQ={rex:["*sits at attention* Woof. (Translation: the first hit is mine, Sarge.)","*sniffs your rucksack* Woof! (There's an MRE in there. Just saying.)","*tail wag* Rex is fully mission capable."],
 whiskers:["Mrrp. *drops a crumpled dollar at your boots*","*knocks your AFH 1 off the desk* Mrow. (Study break.)","*purrs* Sgt Whiskers outranks you in the dorms."],
 goose:["HONK.","HONK HONK. (The goose has no notes. It does have opinions.)","*stares at a passing gremlin* HONK. The gremlin leaves."],
 falcon:["*screech* The falcon circles once and lands on your shoulder.","*fluffs feathers* Keep your crit timing sharp, Airman.","*side eye* The falcon is judging your sit up form."]}

const PETS={
 rex:{n:"MWD Rex",price:450,d:"Military Working Dog. Takes the first hit in every fight.",fx:{block:1}},
 whiskers:{n:"Sgt Whiskers",price:300,d:"The dorm cat. Finds $2 every time you answer right.",fx:{find:2}},
 goose:{n:"Flight Line Goose",price:250,d:"+15% XP. Honks at gremlins. Fears nothing.",fx:{xp:.15}},
 falcon:{n:"Academy Falcon",price:800,d:"+10% damage and a wider critical zone.",fx:{atk:.1,crit:.03}}
}

const LOOKS={
 ocp:{n:"OCPs",t:"uni",price:0,d:"The everyday uniform."},pt:{n:"PT gear",t:"uni",price:80,d:"Comes with the reflective belt look."},
 blues:{n:"Service dress blues",t:"uni",price:150,d:"Ready for the promotion board."},flight:{n:"Flight suit",t:"uni",price:250,d:"Zoomie chic."},
 mess:{n:"Mess dress",t:"uni",price:500,d:"For the dining out you'll actually enjoy."},
 patrol:{n:"Patrol cap",t:"hat",price:0,d:"Standard cover."},none:{n:"No cover",t:"hat",price:0,d:"Indoors look."},
 ball:{n:"Unit ball cap",t:"hat",price:60,d:"Squadron pride."},beret:{n:"Beret",t:"hat",price:200,d:"Earned, not issued. In the game, bought."},
 ghillie:{n:"Ghillie suit",t:"uni",price:0,crate:true,d:"Care package exclusive. You can't see me."},sweater:{n:"Ugly holiday sweater",t:"uni",price:0,crate:true,d:"Care package exclusive. Mandatory fun, approved."},
 gold:{n:"Gold flight suit",t:"uni",price:0,crate:true,d:"Care package exclusive. Blinding."},crown:{n:"Gold crown",t:"hat",price:0,crate:true,d:"Care package exclusive. Chief's Group energy."},
 passjk:{n:"Sprint Pass jacket",t:"uni",price:0,pass:true,d:"Sprint Pass tier 9 reward."},goldberet:{n:"Gold beret",t:"hat",price:0,pass:true,d:"Sprint Pass tier 20 reward. The final flex."},
 nightops:{n:"Night ops suit",t:"uni",price:0,bm:true,d:"Black Market exclusive."},helmet:{n:"Tactical helmet",t:"hat",price:0,bm:true,d:"Black Market exclusive."}
}

/* Themes: the base map palette and the menu colors. */
const MAPTH={
 day:{n:"Summer day",price:0,d:"The default base.",g:"#3F8F4A",g2:"#4FA35A",g3:"#2F7A3A",tall:"#2F7A3A",blade:"#5DBB63",road:"#3B3F4A",line:"#E8C547",path:"#C9C0A8",path2:"#B5AB91",t1:"#1F5E2C",t2:"#2C7A3A",trunk:"#6B4A2B"},
 autumn:{n:"Autumn",price:150,d:"Orange leaves and gold grass.",g:"#6E8B3D",g2:"#8AA04A",g3:"#5A7332",tall:"#6E6A2F",blade:"#C9A227",road:"#3B3F4A",line:"#E8C547",path:"#C9B08A",path2:"#B09670",t1:"#B5521E",t2:"#E07B24",trunk:"#5A3A22"},
 winter:{n:"Winter",price:200,d:"Snow on the ground and falling.",g:"#E6EEF5",g2:"#FFFFFF",g3:"#CBD7E3",tall:"#B8C9D9",blade:"#FFFFFF",road:"#4A505C",line:"#E8C547",path:"#D7DDE5",path2:"#BFC8D2",t1:"#2E5E4A",t2:"#F2F6FA",trunk:"#5A4632",snow:true},
 desert:{n:"Desert deployment",price:250,d:"Sand, scrub, and heat.",g:"#D8B878",g2:"#E6C98E",g3:"#C4A060",tall:"#B89A55",blade:"#8C7A3A",road:"#5A4A3A",line:"#F2E86D",path:"#E9D5A6",path2:"#D2BC88",t1:"#6E7B3A",t2:"#8C9A4A",trunk:"#7A5A3A"},
 night:{n:"Night shift",price:300,d:"The base after dark.",g:"#1E3A2A",g2:"#28503A",g3:"#163024",tall:"#163024",blade:"#2E6A48",road:"#1C1F2A",line:"#C9A227",path:"#4A4A55",path2:"#3A3A45",t1:"#0E2A1A",t2:"#164A2C",trunk:"#3A2A1C",dark:.3},
 aurora:{n:"Aurora night",price:0,pass:true,d:"Sprint Pass tier 17 reward. Northern lights over the base.",g:"#1A3340",g2:"#224455",g3:"#132833",tall:"#132833",blade:"#2E6A68",road:"#1C1F2A",line:"#8FFFD0",path:"#3E4A55",path2:"#323C45",t1:"#0E2A2A",t2:"#164A44",trunk:"#3A2A1C",dark:.25,aurora:true}}

const UITH={
 night:{n:"Night blue",price:0,v:{bg:"#0B1020",panel:"#151D36",panel2:"#1C2747",line:"#2C3963",gold:"#FFC93C"}},
 ocp:{n:"OCP tan",price:120,v:{bg:"#15140C",panel:"#24221A",panel2:"#302D20",line:"#4F4A33",gold:"#E0B54A"}},
 blues:{n:"Service blues",price:120,v:{bg:"#07122A",panel:"#102248",panel2:"#16305F",line:"#2E4A80",gold:"#FFD25E"}},
 burner:{n:"Afterburner",price:180,v:{bg:"#1A0D08",panel:"#2A150D",panel2:"#3A1E12",line:"#5A3020",gold:"#FF8C42"}},
 stealth:{n:"Stealth gray",price:180,v:{bg:"#0E0F12",panel:"#1A1C21",panel2:"#23262D",line:"#3A3F4A",gold:"#C9D3E6"}},
 neon:{n:"Neon arcade cabinet",price:0,v:{bg:"#05060D",panel:"#0E1224",panel2:"#161C36",line:"#2A3B6C",gold:"#FFE600"}}}

/* Themes write translucent glass panels and a matching backdrop gradient so the glass style works in every color scheme. */
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16)
return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

/* ================= HD LIGHTING: modern light over pixel art =================
   Real-clock time of day: warm dawn, clean daylight with a soft sun, golden dusk, blue night with glowing windows,
   a lantern around you, and fireflies. Soft shadows ground people, trees, and buildings. Retro look turns it all off. */
const HD=()=>!st.retro

let HDL=[]

const hourNow=()=>{const d=new Date()
return d.getHours()+d.getMinutes()/60}

const isNight=()=>{const h=hourNow(),M=MAPTH[st.theme.map]||MAPTH.day
return !!M.dark||h>=20||h<5.5}

function hdShadow(px,py,W,H,s){cx.save()
cx.shadowColor="rgba(0,0,0,.5)"
cx.shadowBlur=12*s
cx.shadowOffsetX=4*s
cx.shadowOffsetY=7*s
cx.fillStyle="#0A0F1E"
cx.fillRect(px,py,W,H)
cx.restore()}
function hdGloss(px,py,W,H){const g=cx.createLinearGradient(0,py,0,py+H)
g.addColorStop(0,"rgba(255,255,255,.14)")
g.addColorStop(.35,"rgba(255,255,255,0)")
g.addColorStop(1,"rgba(0,0,0,.22)")
cx.fillStyle=g
cx.fillRect(px,py,W,H)}
function glow(x,y,r,c){const g=cx.createRadialGradient(x,y,0,x,y,r)
g.addColorStop(0,c)
g.addColorStop(1,"rgba(0,0,0,0)")
cx.fillStyle=g
cx.fillRect(x-r,y-r,r*2,r*2)}
function hdLight(t,s,plx,ply){if(!HD())return
const W=cv.width,H=cv.height,h=hourNow(),M=MAPTH[st.theme.map]||MAPTH.day,night=isNight()

  cx.save()

  if(night){if(!M.dark){cx.fillStyle="rgba(8,12,40,.5)"
cx.fillRect(0,0,W,H)}
    cx.globalCompositeOperation="lighter"

    for(const[x,y]of HDL)glow(x,y,16*s,"rgba(255,196,110,.30)")

    glow(plx,ply,58*s,"rgba(255,214,150,.20)")

    for(let i=0
i<14
i++){const fx=((i*131.7+Math.sin(t/2300+i)*40*s)%W+W)%W,fy=((i*89.3+Math.cos(t/2900+i*1.7)*30*s)%H+H)%H,a=.35+.35*Math.sin(t/400+i*2.1)
if(a>.2)glow(fx,fy,5*s,`rgba(200,255,120,${a.toFixed(2)})`)}}
  else{if(h<8||h>=17){cx.globalCompositeOperation="multiply"
cx.globalAlpha=h<8?Math.min(.35,.12*(8-h)):Math.min(.45,.12*(h-17)+.12)
cx.fillStyle=h<8?"#FF9A6A":"#FF7A45"
cx.fillRect(0,0,W,H)
cx.globalAlpha=1}
    cx.globalCompositeOperation="screen"
const sun=cx.createRadialGradient(W*.12,-H*.25,0,W*.12,-H*.25,W*1.15)
sun.addColorStop(0,h>=17||h<8?"rgba(255,190,120,.30)":"rgba(255,244,214,.26)")
sun.addColorStop(1,"rgba(0,0,0,0)")
cx.fillStyle=sun
cx.fillRect(0,0,W,H)

    cx.globalCompositeOperation="source-over"
cx.fillStyle="rgba(255,255,235,.55)"

    for(let i=0
i<16
i++){const mx=((i*157.1+t*.012*(1+i%3))%W+W)%W,my=((i*97.9-t*.008*(1+i%2))%H+H)%H+Math.sin(t/900+i)*4*s
cx.globalAlpha=.25+.25*Math.sin(t/700+i)
cx.fillRect(mx,my,1.2*s,1.2*s)}cx.globalAlpha=1}
  cx.globalCompositeOperation="source-over"
const v=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75)
v.addColorStop(0,"rgba(0,0,0,0)")
v.addColorStop(1,night?"rgba(0,0,10,.55)":"rgba(0,0,10,.32)")
cx.fillStyle=v
cx.fillRect(0,0,W,H)

  cx.restore()}
function applyLook(){document.body.classList.toggle("hd",HD())
const sg=$("#stage")
if(sg&&!sg.querySelector(".ts")){sg.insertAdjacentHTML("afterbegin",'<div class="ts ts1"></div><div class="ts ts2"></div>')}}
function applyUI(){const t=(UITH[st.theme.ui]||UITH.night).v
const r=document.documentElement.style

  /* Solid panels and a scanline backdrop: the handheld look has no frosted glass */
  r.setProperty("--bg",t.bg)
r.setProperty("--gold",t.gold)
r.setProperty("--panel",t.panel)
r.setProperty("--panel2",t.panel2)
r.setProperty("--line",t.line)

  r.setProperty("--bg-gradient",st.retro?`repeating-linear-gradient(0deg,transparent 0 2px,${hexA(t.panel,.45)} 2px 4px)`:`radial-gradient(1200px 650px at 15% -10%,${hexA(t.gold,.12)},transparent 60%),radial-gradient(1000px 600px at 90% 15%,rgba(56,189,248,.14),transparent 60%),linear-gradient(180deg,${t.bg} 0%,#040711 100%)`)
document.body.classList.toggle("th-neon",st.theme.ui==="neon"&&!!st.retro)
applyLook()}
if(!st.theme.own.includes("ui:neon"))st.theme.own.push("ui:neon")

if(!st.neonIntro){st.neonIntro=1
st.theme.ui="neon"
save()}
applyUI()


/* Daily login bonus: cash and XP the first time you open the game each day. Tracked apart from the study streak,
   so only days you actually answer questions count toward streak rewards like the Good Conduct Medal. */
(function(){const t=today()
st.login=st.login||{last:"",n:0}
if(st.login.last===t)return

  const d=st.login.last?dayDiff(st.login.last,t):99
st.login.n=d===1?(st.login.n||0)+1:1
st.login.last=t

  const bonusCash=75+Math.min(250,st.login.n*25),bonusXp=100+Math.min(500,st.login.n*50)
st.cash+=bonusCash
st.xp+=bonusXp
save()

  setTimeout(()=>toast(`★ DAILY LOGIN BONUS (Day ${st.login.n}): $${bonusCash} and ${bonusXp} XP. Come back tomorrow to grow it!`),1200)})()


/* Sprint Pass: a 20 tier season track filled by every XP you earn. */
const PASS_STEP=200

const careN=n=>{const out=[]
for(let i=0
i<n
i++)out.push(openCare().t)
setTimeout(()=>toast("Care packages: "+out.join(" / ")),300)}

const PASS=[{t:"$50",f:()=>gainCash(50)},{t:"3 Capture nets",f:()=>{st.items.net+=3}},{t:"3 Coffee",f:()=>{st.items.coffee+=3}},{t:"$100",f:()=>gainCash(100)},{t:"Care package",f:()=>careN(1)},
 {t:"5 Capture nets",f:()=>{st.items.net+=5}},{t:"2 Intel reports",f:()=>{st.items.intel+=2}},{t:"$150",f:()=>gainCash(150)},{t:"Sprint Pass jacket",f:()=>{if(!st.look.own.includes("passjk"))st.look.own.push("passjk")}},{t:"Master net",f:()=>{st.items.mnet++}},
 {t:"$200",f:()=>gainCash(200)},{t:"2 Care packages",f:()=>careN(2)},{t:"2 MRE + 2 Wingman",f:()=>{st.items.mre+=2
st.items.wingman+=2}},{t:"3 pet treats",f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+3
else gainCash(100)}},{t:"$300",f:()=>gainCash(300)},
 {t:"10 Capture nets",f:()=>{st.items.net+=10}},{t:"Aurora night theme",f:()=>{if(!st.theme.own.includes("th:aurora"))st.theme.own.push("th:aurora")}},{t:"3 Care packages",f:()=>careN(3)},{t:"2 Master nets",f:()=>{st.items.mnet+=2}},{t:"Gold beret + $500",f:()=>{if(!st.look.own.includes("goldberet"))st.look.own.push("goldberet")
gainCash(500)}}]

const passTier=()=>Math.min(PASS.length,Math.floor((st.pass.xp||0)/PASS_STEP))

const passReady=()=>Math.max(0,passTier()-st.pass.claimed)

/* BX extras: a daily deal (30% off one item you don't own), care packages, gear upgrades, pet treats. */
const CARE={price:80}

const owns=code=>{const[t,k]=code.split(":")
return t==="g"?st.gear.own.includes(k):t==="p"?st.pets.own.includes(k):t==="l"?st.look.own.includes(k):t==="th"||t==="ui"||t==="ar"||t==="or"?st.theme.own.includes(code)||(t==="ar"&&k==="classic")||(t==="or"&&k==="elemental"):t==="md"?!!(st.mods&&st.mods.own.includes(k)):false}

function dealCode(){if(st.dealDone===today())return""
const c=[...Object.keys(GEAR).map(k=>"g:"+k),...Object.keys(PETS).map(k=>"p:"+k),...Object.keys(LOOKS).filter(k=>LOOKS[k].price>0).map(k=>"l:"+k),...Object.keys(MAPTH).filter(k=>MAPTH[k].price>0).map(k=>"th:"+k),...Object.keys(UITH).filter(k=>UITH[k].price>0).map(k=>"ui:"+k),...Object.keys(ARENAS).filter(k=>ARENAS[k].price>0).map(k=>"ar:"+k),...Object.keys(ORBSK).filter(k=>ORBSK[k].price>0).map(k=>"or:"+k),...Object.keys(MODS).map(k=>"md:"+k)].filter(x=>!owns(x))
if(!c.length)return""
let h=7
for(const ch of today())h=(h*31+ch.charCodeAt(0))>>>0
return c[h%c.length]}
const codeName=code=>{const[t,k]=code.split(":")
return t==="g"?GEAR[k].n:t==="p"?PETS[k].n:t==="th"?"Theme: "+MAPTH[k].n:t==="ui"?"Colors: "+UITH[k].n:t==="ar"?"Arena: "+ARENAS[k].n:t==="or"?"Orbs: "+ORBSK[k].n:t==="b"?BOOSTS[k].n:t==="md"?"Mod: "+MODS[k].n:LOOKS[k].n}

/* Pity timer: after 7 care packages without a rare, the 8th is guaranteed rare (while rares remain). */
function openCare(){const r=Math.random(),ex=Object.keys(LOOKS).filter(k=>LOOKS[k].crate&&!st.look.own.includes(k))

  if((r<.15||st.carePity>=7)&&ex.length){st.carePity=0
const k=pick(ex)
st.look.own.push(k)
return{rare:true,t:"RARE DROP: "+LOOKS[k].n+"! It's in your Locker."}}
  st.carePity++

  if(r<.2){st.items.mnet++
return{rare:true,t:"A Master net!"}}
  if(r<.45){const n=40+Math.floor(Math.random()*121)
st.cash+=n
return{t:"$"+n+" in per diem."}}
  if(r<.6){st.items.mre++
st.items.wingman++
return{t:"An MRE and a Wingman call."}}
  if(r<.75){st.items.net+=4
return{t:"4 Capture nets."}}
  const ks=["coffee","intel","hook","wingman"],a=pick(ks),c2=pick(ks)
st.items[a]+=2
st.items[c2]++
return{t:"2 "+ITEMDEF[a].n+" and 1 "+ITEMDEF[c2].n+"."}}
function crateReveal(res,again){const d=document.createElement("div")
d.className="overlay"
if(res.rare){confetti()
sfx.rank()}else sfx.cash()

  d.innerHTML=`<div class="win stack" style="max-width:340px
text-align:center
align-items:center"><div class="lbl">Care package</div><svg width="72" height="60" viewBox="0 0 18 15" aria-hidden="true" style="image-rendering:pixelated"><rect x="1" y="4" width="16" height="10" fill="#6B5A3A"/><rect x="1" y="4" width="16" height="2" fill="#8C7650"/><rect x="8" y="4" width="2" height="10" fill="#C9A227"/><rect x="0" y="2" width="18" height="2" fill="#5E4E32"/></svg><h2 class="pix" style="font-size:13px
color:${res.rare?"var(--gold)":"var(--ink)"}">${esc(res.t)}</h2><button class="btn gold wide" id="crok">Nice</button></div>`

  document.body.appendChild(d)
d.querySelector("#crok").onclick=()=>{d.remove()
again()}
d.querySelector("#crok").focus()}
const SKINS=["#F1C27D","#E0AC69","#C68642","#8D5524","#5C3A21"]

/* Wardrobe expansion: more uniforms and covers (shop, care package, and Black Market), more gear and pets. */
Object.assign(LOOKS,{
 abu:{n:"ABUs",t:"uni",price:120,d:"The old tiger-stripe digitals. Retro and proud."},
 dcu:{n:"Desert DCUs",t:"uni",price:160,d:"Three-color desert. Deployment chic."},
 coveralls:{n:"Maintainer coveralls",t:"uni",price:140,d:"Hydraulic fluid not included."},
 scrubs:{n:"Medic scrubs",t:"uni",price:180,d:"For your Clinic shifts."},
 parka:{n:"Cold weather parka",t:"uni",price:220,d:"Thule-approved, fur-lined hood."},
 sf:{n:"Security Forces kit",t:"uni",price:300,d:"Defenders of the base. Vest included."},
 turnout:{n:"Firefighter turnouts",t:"uni",price:350,d:"Reflective stripes. First in, last out."},
 a2:{n:"A-2 leather jacket",t:"uni",price:400,d:"Heritage bomber jacket, Tuskegee Airmen style."},
 honor:{n:"Honor Guard ceremonial",t:"uni",price:650,d:"Silver aiguillette, white gloves, zero wrinkles."},
 ussf:{n:"Space Force service dress",t:"uni",price:700,d:"Diagonal closure. Built for orbit."},
 dragon:{n:"Dragon scale armor",t:"uni",price:0,crate:true,d:"Care package exclusive. The boss gremlins fear this."},
 astro:{n:"Astronaut suit",t:"uni",price:0,crate:true,d:"Care package exclusive. One small step for an Airman."},
 ghost:{n:"Ghost camo",t:"uni",price:0,bm:true,d:"Black Market exclusive. Urban gray, very quiet."},
 wheel:{n:"Service cap",t:"hat",price:180,d:"The wheel cap. Board-ready."},
 wedge:{n:"Flight cap",t:"hat",price:90,d:"The classic wedge. Fold it, don't crush it."},
 boonie:{n:"Boonie hat",t:"hat",price:120,d:"Sun's out on the range."},
 beanie:{n:"Watch cap",t:"hat",price:70,d:"Black fleece for cold mornings."},
 headset:{n:"Aircrew headset",t:"hat",price:260,d:"Comms check, one two."},
 firehat:{n:"Fire helmet",t:"hat",price:240,d:"Goes with the turnouts."},
 santa:{n:"Santa hat",t:"hat",price:0,crate:true,d:"Care package exclusive. Holiday party mandatory fun."},
 viking:{n:"Viking helm",t:"hat",price:0,crate:true,d:"Care package exclusive. For raiding AFH 1."}})

Object.assign(GEAR,{
 saber:{n:"Ceremonial Saber",slot:"weapon",price:900,d:"+45% damage and a wider critical zone. Present... arms.",fx:{atk:.45,crit:.02}},
 shield:{n:"Ballistic Shield",slot:"armor",price:1100,d:"Take 6 less damage per hit, and it blocks one hit every fight.",fx:{def:6,block:1}},
 cmsaf:{n:"CMSAF Coin",slot:"charm",price:1400,d:"+20% XP and +20% per diem. Handed to you in a handshake.",fx:{xp:.2,cash:.2}}})

Object.assign(PETS,{
 eagle:{n:"Liberty the Eagle",price:650,d:"Bald eagle mascot. +10% XP and +10% per diem.",fx:{xp:.1,cash:.1}},
 bot:{n:"EOD Robot",price:550,d:"Takes the first hit and armors you: 1 less damage per hit.",fx:{block:1,def:1}},
 raven:{n:"Phoenix Raven",price:500,d:"Security escort bird. +20% capture chance and wider crits.",fx:{cap:.2,crit:.01}}})

Object.assign(PETQ,{eagle:["*SCREECH* (Liberty approves of your study streak.)","*spreads wings* Liberty is mission ready.","*side eye* Liberty saw you skip the Clinic."],
 bot:["*beep boop* Threat assessed. Gremlin: neutralized.","*whirr* EOD bot extends a claw. It's a fist bump.","*beep* Battery 100%. Studying: recommended."],
 raven:["*caw* The Raven keeps watch on the flight line.","*tilts head* Your net throw form needs work.","*caw caw* (Translation: catch them all.)"]})

/* Permanent boosters in Supplies (the Black Market's daily deals are bigger but rotate). */
const BOOSTS={xp10:{n:"Double XP orders (10)",d:"Your next 10 right answers earn 2x XP.",price:70,f:()=>{st.boost.xp+=10}},
 cash10:{n:"Per diem voucher (10)",d:"Your next 10 right answers earn 2x per diem.",price:70,f:()=>{st.boost.cash+=10}},
 angel:{n:"Guardian angel patch",d:"The next time you'd be knocked out, you stay up at half HP.",price:180,f:()=>{st.boost.revive++}}}

/* Battle arena backdrops and answer orb skins. */
const ARENAS={classic:{n:"Stone ring",price:0,d:"The original arena."},
 flightline:{n:"Flight line at dusk",price:200,d:"Runway lights and a burnt-orange sky."},
 fob:{n:"Desert FOB",price:250,d:"Sand, heat shimmer, and HESCO walls."},
 thule:{n:"Arctic Thule",price:250,d:"Ice field under the northern lights."},
 hangar:{n:"Hangar 13 at night",price:300,d:"Sodium lights and polished concrete."},
 orbit:{n:"Orbital ops",price:400,d:"Fight above the curve of the Earth."},
 boardroom:{n:"The board room",price:600,d:"Mahogany, flags, and three Chiefs watching."}}

const ORBSK={elemental:{n:"Elemental",price:0,c:["#38bdf8","#4ade80","#f87171","#fbbf24"]},
 gilded:{n:"Gilded",price:150,c:["#fde68a","#fcd34d","#fbbf24","#f59e0b"]},
 cryo:{n:"Cryo",price:150,c:["#a5f3fc","#67e8f9","#bae6fd","#e0f2fe"]},
 plasma:{n:"Plasma",price:220,c:["#e879f9","#a78bfa","#22d3ee","#f472b6"]},
 stealth:{n:"Stealth",price:120,c:["#e2e8f0","#94a3b8","#cbd5e1","#64748b"]},
 inferno:{n:"Inferno",price:220,c:["#fb923c","#f87171","#facc15","#ef4444"]}}

if(!st.arena)st.arena="classic"
if(!st.orbs)st.orbs="elemental"

/* ===== BX mega expansion: about 50 of everything. Sprites come from shared templates (uniform patterns, hat shapes, pet bodies). ===== */
/* Uniforms: [key, name, price or "crate"/"bm", description, shirt, pants, detail, extra, pattern] */
const NEWUNI=[["woodland","Woodland BDUs",140,"Old school four-color woodland.","#5E6B3A","#4F5A31","#2F2A1E","#8C7A4A","camo"],
 ["tiger","Tiger stripe",220,"Vietnam-era jungle stripes.","#6E7A3A","#5A6630","#1E1E14","#A08C4A","camo"],
 ["multicam","Multicam",260,"Blends in almost anywhere.","#8C8564","#7A7457","#5E5A40","#A69E78","camo"],
 ["desertfs","Desert flight suit",240,"Tan zoomie for the AOR.","#C2A878","#B09868","#2C7AD6","#8C7652","zip"],
 ["redfs","Aggressor flight suit",450,"Play the bad guy at Red Flag.","#9E1B1B","#7E1414","#FFC93C","#5A0E0E","zip"],
 ["tbird","Demo team show suit",800,"Red, white, and blue air show flair.","#E8EEF7","#1D3E8C","#B22234","#1D3E8C","sash"],
 ["gsuit","Pilot G-suit",380,"Squeeze through the turns.","#5E6B3A","#3F4A28","#3A3F33","#2B2B2B","vest"],
 ["pj","Pararescue kit",520,"That Others May Live.","#6E6A50","#5E5A40","#3A3F33","#6B1F2B","vest"],
 ["cct","Combat Controller kit",520,"First There.","#6E6A50","#5E5A40","#2C3E52","#C8102E","vest"],
 ["tacp","TACP kit",480,"Calls for fire.","#6E6A50","#5E5A40","#1F1F1F","#C9A227","badge"],
 ["eodsuit","EOD bomb suit",600,"Initial success or total failure.","#4A5A3A","#3F4D31","#2B2B2B","#6B6B6B","armor"],
 ["hazmat","Hazmat suit",300,"Yellow, sealed, and sweaty.","#E8D44A","#D4C03A","#2B2B2B","#9AA3B5","zip"],
 ["chef","Chef whites",180,"The DFAC's finest.","#F2F2F2","#2B2B2B","#B22234","#C0C4CC","badge"],
 ["pthoodie","PT hoodie",110,"Gray hoodie for early runs.","#6B7280","#2B3A67","#E8C547","#4B5563","stripe"],
 ["tracksuit","Retro tracksuit",160,"Two stripes, all swagger.","#1D3E8C","#1D3E8C","#FFFFFF","#14213D","stripe"],
 ["redtail","Red Tail flight suit",650,"Honoring the Tuskegee Airmen.","#5E6B3A","#55613A","#B22234","#FFC93C","badge"],
 ["doolittle","Doolittle Raider jacket",600,"Thirty seconds over Tokyo.","#5A3A22","#4A4A52","#C9A227","#3A2214","zip"],
 ["cyber","Cyber ops hoodie",260,"Defend the network.","#111418","#1B1F24","#00FF88","#0B3D2A","zip"],
 ["slicker","Weather slicker",150,"For when the forecast was wrong.","#E8C547","#2B3A67","#1E1E14","#B89A2E","zip"],
 ["bibs","Winter maintainer bibs",200,"Flight line at 0400 in February.","#3A4A5A","#2B3A48","#E8C547","#1F2933","stripe"],
 ["chiefmess","Chief's mess dress",900,"All the chevrons and all the bling.","#14213D","#14213D","#FFC93C","#FFFFFF","suit"],
 ["tux","Tuxedo","bm","Black Market exclusive. Dining out, upgraded.","#111111","#111111","#FFFFFF","#B22234","suit"],
 ["hawaii","Hawaiian shirt","bm","Black Market exclusive. Off duty mode.","#2E8B57","#C9B58A","#FFC93C","#F472B6","dots"],
 ["knight","Knight's plate armor","crate","Care package exclusive. Straight out of the heritage museum.","#A8AFBA","#8A919C","#FFC93C","#6B7280","armor"],
 ["ninja","Ninja garb","crate","Care package exclusive. Silent. Studying.","#1A1A1A","#1A1A1A","#B22234","#333333","sash"],
 ["hero","Superhero suit","crate","Care package exclusive. Cape included.","#1D3E8C","#B22234","#B22234","#FFC93C","cape"],
 ["pirate","Pirate coat","crate","Care package exclusive. Arr, Article 92.","#5A1F1F","#2B2B2B","#C9A227","#FFFFFF","sash"]]

NEWUNI.forEach(([k,n,p,d])=>{LOOKS[k]={n,t:"uni",price:typeof p==="number"?p:0,d,crate:p==="crate"||undefined,bm:p==="bm"||undefined}})

/* Covers: [key, name, price or "crate"/"bm", shape, color, accent, description] */
const NEWHAT=[["redcap","Red ball cap",60,"ballcap","#B22234","#FFFFFF","Bright and loud."],["blackcap","Black ball cap",60,"ballcap","#1A1A1A","#C9A227","Low key."],
 ["sqcap","Squadron patch cap",90,"ballcap","#2B3A67","#FFC93C","Rep the squadron."],["pjberet","Maroon beret",300,"beret","#6B1F2B","#C9A227","Pararescue maroon."],
 ["tacpberet","Black beret",300,"beret","#1A1A1A","#B22234","TACP black."],["sfberet","Blue beret",280,"beret","#1D3E8C","#C0C4CC","Defender blue."],
 ["cctberet","Scarlet beret",300,"beret","#C8102E","#C9A227","Combat Control scarlet."],["srberet","Pewter beret",320,"beret","#6B7280","#C9A227","Special Reconnaissance gray."],
 ["wheelw","White service cap",220,"wheel","#F2F2F2","#111111","Honor Guard white top."],["wheelg","Braided service cap",450,"wheel","#1A2C4E","#C9A227","Scrambled eggs on the brim."],
 ["kevlar","Kevlar helmet",200,"helmet","#5E6B3A","#3F4A28","Old reliable."],["desertlid","Desert helmet",200,"helmet","#C2A878","#8C7652","Sand colored."],
 ["pilotlid","Pilot helmet",500,"pilot","#E8EEF7","#2C7AD6","Visor down."],["goldlid","Gold pilot helmet",900,"pilot","#C9A227","#FFC93C","Top gun energy."],
 ["redbeanie","Red watch cap",70,"beanie","#B22234","#FFFFFF","Pom pom included."],["bluebeanie","Blue watch cap",70,"beanie","#1D3E8C","#FFC93C","Cold mornings."],
 ["tanboonie","Tan boonie",120,"boonie","#C2A878","#8C7652","Desert brim."],["woodboonie","Woodland boonie",130,"boonie","#4F5A31","#2F2A1E","Jungle brim."],
 ["cowboy","Cowboy hat",250,"cowboy","#8B5A2B","#3A2214","Yeehaw, Airman."],["tophat","Top hat",300,"tophat","#1A1A1A","#B22234","Very formal."],
 ["chefhat","Chef hat",150,"chef","#FFFFFF","#DDDDDD","Toque blanche."],["bandana","Red bandana",90,"bandana","#B22234","#FFFFFF","Sweat management."],
 ["goggles","Flight goggles",180,"goggles","#8B5A2B","#7FB2FF","Barnstormer era."],["gamerset","Gamer headset",200,"headset","#00F0FF","#111111","RGB enabled."],
 ["mohawk","Red mohawk",250,"mohawk","#B22234","#7E1414","Out of regs. In the game, allowed."],
 ["party","Party hat","crate","party","#F472B6","#FFC93C","Care package exclusive. Promotion party mode."],["halo","Halo","crate","halo","#FFC93C","#FFF2B0","Care package exclusive. Perfect Clinic record."],
 ["horns","Devil horns","crate","horns","#B22234","#7E1414","Care package exclusive. For the boss fights."],["wizard","Wizard hat","crate","wizard","#4C1D95","#FFC93C","Care package exclusive. AFH 1 sorcery."],
 ["antlers","Reindeer antlers","crate","antlers","#8B5A2B","#5A3A22","Care package exclusive. Holiday spirit."],["pumpkin","Pumpkin head","crate","pumpkin","#F97316","#2F7A3A","Care package exclusive. Spooky."],
 ["pcrown","Platinum crown","bm","crown2","#E2E8F0","#38BDF8","Black Market exclusive. Above Chief."],["nvg","Night vision goggles","bm","goggles","#2E3238","#00FF88","Black Market exclusive. Own the dark."],
 ["piratehat","Pirate hat","bm","cowboy","#1A1A1A","#FFFFFF","Black Market exclusive. Yo ho."],["ushanka","Fur ushanka","bm","beanie","#6B4A2B","#C9B58A","Black Market exclusive. Thule winters."]]

NEWHAT.forEach(([k,n,p,sh,c,c2,d])=>{LOOKS[k]={n,t:"hat",price:typeof p==="number"?p:0,d,crate:p==="crate"||undefined,bm:p==="bm"||undefined}})

/* Pets: [key, name, body template, price, bonuses, colors, description] */
const NEWPET=[["maverick","MWD Maverick","dog",500,{block:1,atk:.05},["#3A2E24","#111111","#B22234"],"Belgian Malinois. Blocks the first hit and bites back."],
 ["sarge","Sarge the Bulldog","dog",350,{def:2},["#C9A27A","#8B5A2B","#1D3E8C"],"Unit mascot. 2 less damage per hit."],
 ["husky","Thule Husky","dog",420,{xp:.1,def:1},["#C0C4CC","#4A5060","#38BDF8"],"Born for the cold. +10% XP."],
 ["choclab","Chocolate Lab","dog",300,{find:2},["#5A3A22","#3A2214","#4ADE80"],"Retrieves $2 per right answer."],
 ["corgi","Admiral Corgi","dog",380,{cash:.1,xp:.05},["#E8913A","#FFFFFF","#B22234"],"Short legs, big per diem."],
 ["shadow","Hangar Cat Shadow","cat",280,{crit:.02},["#1A1A1A","#333333","#FFC93C"],"Lives in Hangar 13. Wider crits."],
 ["tabby","Ops Desk Tabby","cat",260,{find:1,xp:.05},["#C9A27A","#8B5A2B","#4ADE80"],"Sleeps on the keyboard."],
 ["snowball","Snowball","cat",300,{xp:.12},["#F2F2F2","#C0C4CC","#38BDF8"],"+12% XP. Judges you silently."],
 ["calico","Calico Chief","cat",420,{cash:.15},["#E8913A","#1A1A1A","#FFFFFF"],"+15% per diem. Runs the dorm."],
 ["hawk","Red-tailed Hawk","bird",520,{atk:.1,crit:.01},["#8B5A2B","#5A3A22","#B22234"],"+10% damage, wider crits."],
 ["osprey","Osprey","bird",600,{atk:.08,time:2},["#5A3A22","#3A2214","#FFFFFF"],"+8% damage, +2s boss timers."],
 ["parrot","Ops Parrot","bird",350,{xp:.1},["#2E8B57","#1D3E8C","#B22234"],"Repeats every briefing. +10% XP."],
 ["kestrel","Kestrel","bird",450,{crit:.02},["#C2410C","#7C2D12","#1D3E8C"],"Fast and precise. Wider crits."],
 ["hoot","Night Shift Owl","owl",400,{xp:.1,time:2},["#8B5A2B","#5A3A22","#FFC93C"],"Up all night studying with you."],
 ["snowyowl","Snowy Owl","owl",550,{xp:.15},["#F2F2F2","#C0C4CC","#FFC93C"],"+15% XP."],
 ["thumper","Thumper","bunny",220,{find:1},["#C0C4CC","#8A919C","#F9A8D4"],"Finds $1 per right answer."],
 ["jackrabbit","Jackrabbit","bunny",300,{time:3},["#C9A27A","#8B5A2B","#F9A8D4"],"+3 seconds on boss timers."],
 ["shelly","Shelly the Turtle","turtle",300,{def:2},["#86EFAC","#166534","#15803D"],"Slow and steady. 2 less damage."],
 ["tankturtle","Tank the Tortoise","turtle",500,{def:4},["#D6B98C","#713F12","#A16207"],"4 less damage per hit."],
 ["swift","Swift Fox","fox",380,{crit:.02,atk:.05},["#EA580C","#7C2D12","#FFFFFF"],"Quick strikes."],
 ["arcticfox","Arctic Fox","fox",450,{xp:.08,cap:.1},["#F2F2F2","#C0C4CC","#38BDF8"],"+10% capture chance."],
 ["mxbot","Maintenance Bot","bot",400,{def:1,find:1},["#C0C4CC","#6B7280","#38BDF8"],"Torques everything to spec."],
 ["sentry","Sentry Bot","bot",650,{block:1,def:2},["#3F4A28","#2B2B2B","#FF3B3B"],"Blocks a hit and armors you."],
 ["quad","Recon Quadcopter","drone",450,{cap:.15},["#2B2B2B","#6B7280","#38BDF8"],"+15% capture chance."],
 ["minireaper","Mini Reaper","drone",750,{atk:.15},["#9AA3B5","#6B7280","#FFC93C"],"+15% damage."],
 ["scout","Scout Drone","drone",350,{xp:.08},["#E8EEF7","#9AA3B5","#4ADE80"],"+8% XP."],
 ["ember","Ember the Dragon","dragon",1200,{atk:.2,crit:.02},["#B22234","#7E1414","#FFC93C"],"+20% damage, wider crits."],
 ["frost","Frost Drake","dragon",1200,{def:3,xp:.1},["#38BDF8","#1D4ED8","#E0F2FE"],"3 less damage, +10% XP."],
 ["wyrm","Storm Wyrm","dragon",1500,{atk:.15,cash:.15},["#6D28D9","#4C1D95","#FACC15"],"+15% damage and per diem."],
 ["goo","Goo Gremlin","slime",200,{cap:.1},["#4ADE80","#166534","#FFFFFF"],"A friendly gremlin. +10% capture."],
 ["hydro","Hydraulic Slime","slime",260,{find:1},["#F87171","#991B1B","#FFFFFF"],"Leaks $1 per right answer."],
 ["boo","Ghost of Inspections Past","ghost",500,{crit:.03},["#E8EEF7","#9AA3B5","#111111"],"Haunts the IG. Wider crits."],
 ["spectre","Spectre","ghost",700,{atk:.1,time:2},["#A5F3FC","#38BDF8","#0C4A6E"],"+10% damage, +2s boss timers."],
 ["nugget","Nugget the Hamster","hamster",180,{xp:.05,find:1},["#E8B04A","#A16207","#FFF3D6"],"Tiny, mighty."],
 ["biscuit","Biscuit","hamster",200,{cash:.08},["#F2F2F2","#C0C4CC","#FDE68A"],"+8% per diem."],
 ["waddles","Waddles","penguin",350,{def:1,xp:.05},["#1A1A1A","#FFFFFF","#FFA500"],"Antarctic detachment volunteer."],
 ["emperor","Emperor Penguin","penguin",600,{def:2,cash:.1},["#1E293B","#FFFFFF","#FACC15"],"Formal at all times."],
 ["croaker","Croaker","frog",200,{time:2},["#4ADE80","#166534","#FACC15"],"+2s boss timers."],
 ["dartfrog","Dart Frog","frog",450,{atk:.08,crit:.01},["#38BDF8","#1D4ED8","#111111"],"Small, dangerous."],
 ["noodle","Noodle the Snake","snake",300,{crit:.02},["#4ADE80","#166534","#FF3B3B"],"Wider crits."],
 ["viper","Pit Viper","snake",550,{atk:.12},["#A16207","#713F12","#FF3B3B"],"+12% damage."],
 ["smokey","Smokey","bear",500,{def:3},["#5A3A22","#3A2214","#C9A27A"],"Only you can prevent mishaps."],
 ["polar","Polar Bear","bear",700,{def:3,xp:.08},["#F2F2F2","#C0C4CC","#2B2B2B"],"Thule's finest. 3 less damage, +8% XP."]]

NEWPET.forEach(([k,n,tpl,price,fxo,c,d])=>{PETS[k]={n,price,d,fx:fxo,tpl,c}})

const petLine=k=>PETQ[k]?pick(PETQ[k]):pick(["*"+PETS[k].n+" looks ready for the next fight.*","*"+PETS[k].n+" nudges your AFH 1. Study time.*","*"+PETS[k].n+" is fully mission capable.*"])

/* Gear: [key, name, slot, price, bonuses, description] */
[["stapler","Heavy Duty Stapler","weapon",150,{atk:.18},"+18% damage. Staples bullets to the page."],["multitool","Multitool","weapon",260,{atk:.22,crit:.01},"+22% damage, wider crits."],
 ["lmr","Land Mobile Radio","weapon",340,{atk:.25,time:2},"+25% damage, +2s boss timers. Calls in fire."],["wands","Marshalling Wands","weapon",380,{atk:.28,crit:.015},"+28% damage, wider crits."],
 ["crashbar","Crash Recovery Bar","weapon",480,{atk:.35},"+35% damage."],["baton","Expandable Baton","weapon",550,{atk:.35,def:1},"+35% damage, 1 less damage taken."],
 ["stylus","Smart Board Stylus","weapon",650,{atk:.38,xp:.05},"+38% damage, +5% XP."],["plasma","Plasma Cutter","weapon",700,{atk:.42,crit:.01},"+42% damage, wider crits."],
 ["excalibur","Excalibur Pen","weapon",1500,{atk:.6,crit:.03},"+60% damage, much wider crits."],["railgun","Prototype Railgun","weapon",2000,{atk:.75,crit:.02},"+75% damage. Classified."],
 ["kneepads","Knee Pads","armor",90,{def:1},"1 less damage per hit."],["eyepro","Ballistic Eyewear","armor",120,{def:1,crit:.005},"1 less damage, slightly wider crits."],
 ["pcu","PCU Fleece","armor",150,{def:1,xp:.03},"1 less damage, +3% XP."],["goretex","Gore-Tex Parka","armor",280,{def:2,cash:.03},"2 less damage, +3% per diem."],
 ["lpu","LPU Life Vest","armor",340,{def:2,time:2},"2 less damage, +2s boss timers."],["ghillwrap","Ghillie Wrap","armor",420,{def:2,cap:.1},"2 less damage, +10% capture."],
 ["iotv","IOTV","armor",750,{def:5,xp:.03},"5 less damage, +3% XP."],["bombarmor","EOD Suit Armor","armor",1100,{def:8},"8 less damage per hit."],
 ["exo","Exoskeleton Frame","armor",1300,{def:7,atk:.1},"7 less damage, +10% damage."],["aegis","Aegis Plate","armor",1800,{def:9,block:1},"9 less damage and blocks a hit every fight."],
 ["rabbitfoot","Lucky Rabbit's Foot","charm",200,{crit:.015,find:1},"Wider crits, $1 per right answer."],["compass","Lensatic Compass","charm",240,{time:3},"+3s boss timers."],
 ["creedcard","Airman's Creed Card","charm",260,{xp:.1,def:1},"+10% XP, 1 less damage."],["guidonpin","Guidon Pin","charm",300,{atk:.08,xp:.05},"+8% damage, +5% XP."],
 ["oldtags","Grandpa's Dog Tags","charm",320,{xp:.12},"+12% XP."],["gremwhistle","Gremlin Whistle","charm",350,{cap:.2},"+20% capture chance."],
 ["bronzestar","Bronze Star Replica","charm",380,{cash:.18},"+18% per diem."],["hourglass","Pocket Hourglass","charm",500,{time:5},"+5s boss timers."],
 ["coinset","Coin Collection","charm",600,{cash:.2,xp:.1},"+20% per diem, +10% XP."],["chiefstar","Chief's Star","charm",1600,{xp:.25,cash:.25,crit:.02},"+25% XP and per diem, wider crits."]]
 .forEach(([k,n,slot,price,fxo,d])=>{GEAR[k]={n,slot,price,d,fx:fxo}})

/* Supplies: instant purchases (bundles, boosters, crates). Each runs once when bought. */
const addI=(k,n)=>()=>{st.items[k]=(st.items[k]||0)+n}

Object.assign(BOOSTS,{
 coffee5:{n:"Coffee 5-pack",d:"5 Coffees (+15 HP each).",price:85,f:addI("coffee",5)},coffee12:{n:"Coffee case",d:"12 Coffees. Bulk rate.",price:190,f:addI("coffee",12)},
 mre3:{n:"MRE 3-pack",d:"3 MREs (full heal).",price:160,f:addI("mre",3)},mre6:{n:"MRE case",d:"6 MREs.",price:300,f:addI("mre",6)},
 intel3:{n:"Intel 3-pack",d:"3 Intel reports.",price:105,f:addI("intel",3)},intel8:{n:"Intel stack",d:"8 Intel reports.",price:260,f:addI("intel",8)},
 hook5:{n:"Memory hook 5-pack",d:"5 Memory hooks.",price:105,f:addI("hook",5)},wing3:{n:"Wingman 3-pack",d:"3 Wingman calls.",price:90,f:addI("wingman",3)},
 wing8:{n:"Wingman squad",d:"8 Wingman calls.",price:230,f:addI("wingman",8)},pass2:{n:"Special pass 2-pack",d:"2 streak savers.",price:110,f:addI("pass",2)},
 pass5:{n:"Special pass 5-pack",d:"5 streak savers.",price:260,f:addI("pass",5)},net10:{n:"Capture net 10-pack",d:"10 nets.",price:250,f:addI("net",10)},
 net25:{n:"Capture net crate",d:"25 nets.",price:560,f:addI("net",25)},mnet2:{n:"Master net pair",d:"2 Master nets.",price:560,f:addI("mnet",2)},
 mnet5:{n:"Master net case",d:"5 Master nets.",price:1300,f:addI("mnet",5)},
 xp25:{n:"Double XP orders (25)",d:"Next 25 right answers earn 2x XP.",price:160,f:()=>{st.boost.xp+=25}},xp50:{n:"Double XP orders (50)",d:"Next 50 right answers earn 2x XP.",price:290,f:()=>{st.boost.xp+=50}},
 xp100:{n:"Double XP orders (100)",d:"Next 100 right answers earn 2x XP.",price:520,f:()=>{st.boost.xp+=100}},cash25:{n:"Per diem voucher (25)",d:"Next 25 right answers earn 2x per diem.",price:160,f:()=>{st.boost.cash+=25}},
 cash50:{n:"Per diem voucher (50)",d:"Next 50 right answers earn 2x per diem.",price:290,f:()=>{st.boost.cash+=50}},cash100:{n:"Per diem voucher (100)",d:"Next 100 right answers earn 2x per diem.",price:520,f:()=>{st.boost.cash+=100}},
 angel2:{n:"Guardian angel pair",d:"Two knockout saves.",price:340,f:()=>{st.boost.revive+=2}},angel5:{n:"Guardian angel squadron",d:"Five knockout saves.",price:800,f:()=>{st.boost.revive+=5}},
 bait5:{n:"Gremlin bait (5)",d:"+25% catch chance on your next 5 throws.",price:110,f:()=>{st.boost.bait+=5}},bait15:{n:"Gremlin bait (15)",d:"+25% catch chance on your next 15 throws.",price:300,f:()=>{st.boost.bait+=15}},
 care3:{n:"Care package 3-pack",d:"Open 3 care packages now.",price:220,f:()=>careN(3)},care10:{n:"Care package pallet",d:"Open 10 care packages now.",price:680,f:()=>careN(10)},
 treat5b:{n:"Pet treat bag",d:"5 treats for your active pet ($90 back if none).",price:90,f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+5
else st.cash+=90}},
 treat15:{n:"Pet treat barrel",d:"15 treats for your active pet ($250 back if none).",price:250,f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+15
else st.cash+=250}},
 fieldhosp:{n:"Field hospital",d:"Full HP right now.",price:40,f:()=>{st.hp=maxHP()}},
 starter:{n:"Starter kit",d:"2 Coffee, 1 Intel, 1 Hook, 1 Wingman, 2 nets.",price:120,f:()=>{addI("coffee",2)()
addI("intel",1)()
addI("hook",1)()
addI("wingman",1)()
addI("net",2)()}},
 bosskit:{n:"Boss kit",d:"2 MREs, 2 Intel, 2 Wingman calls.",price:260,f:()=>{addI("mre",2)()
addI("intel",2)()
addI("wingman",2)()}},
 coupon:{n:"Mod coupon",d:"40% off your next Mod.",price:250,f:()=>{st.coupon=true}},
 scratch:{n:"Per diem scratch card",d:"Scratch for $0 to $150.",price:30,f:()=>{const w=pick([0,0,5,10,20,25,40,60,150])
st.cash+=w
setTimeout(()=>toast(w?"Scratch card: you won $"+w+"!":"Scratch card: no luck this time."),300)}},
 passxp:{n:"Sprint Pass voucher",d:"+150 Sprint Pass XP.",price:150,f:()=>{st.pass.xp=(st.pass.xp||0)+150}},
 crateb:{n:"Bronze mystery crate",d:"2 random care package drops.",price:150,f:()=>careN(2)},
 crates:{n:"Silver mystery crate",d:"A guaranteed rare drop (if any exclusives are left).",price:420,f:()=>{st.carePity=7
careN(1)}},
 crateg:{n:"Gold mystery crate",d:"Two guaranteed rare drops plus a Master net.",price:900,f:()=>{st.carePity=7
careN(1)
st.carePity=7
careN(1)
st.items.mnet++}}})

/* Style: more battle arenas, orb skins, and menu color schemes */
Object.assign(ARENAS,{volcano:{n:"Volcanic range",price:350,d:"Lava glow and black rock."},jungle:{n:"Jungle airstrip",price:300,d:"Humid green canopy."},
 storm:{n:"Thunderstorm",price:320,d:"Lightning over the flight line."},beach:{n:"Beach PT",price:260,d:"Sunrise surf and sand."},
 synth:{n:"Synthwave grid",price:450,d:"Neon sunset, retro grid."},bunker:{n:"Underground bunker",price:380,d:"Concrete, red alert lights."},
 moon:{n:"Lunar base",price:550,d:"Low gravity, high stakes."},canyon:{n:"Red canyon",price:330,d:"Desert mesas at noon."}})

Object.assign(ORBSK,{emerald:{n:"Emerald",price:160,c:["#34d399","#10b981","#6ee7b7","#059669"]},ruby:{n:"Ruby",price:160,c:["#fb7185","#e11d48","#fda4af","#be123c"]},
 sapphire:{n:"Sapphire",price:160,c:["#60a5fa","#2563eb","#93c5fd","#1d4ed8"]},amethyst:{n:"Amethyst",price:180,c:["#c084fc","#9333ea","#d8b4fe","#7e22ce"]},
 citrus:{n:"Citrus",price:140,c:["#facc15","#fb923c","#a3e635","#fde047"]},ocean:{n:"Ocean",price:170,c:["#22d3ee","#0ea5e9","#2dd4bf","#38bdf8"]},
 sunset:{n:"Sunset",price:190,c:["#f97316","#ec4899","#f59e0b","#a855f7"]},camo:{n:"Camo",price:150,c:["#a3b18a","#588157","#dad7cd","#8d9b6a"]},
 rainbow:{n:"Rainbow",price:260,c:["#ef4444","#22c55e","#3b82f6","#eab308"]},mono:{n:"Monochrome",price:120,c:["#ffffff","#d4d4d4","#a3a3a3","#e5e5e5"]}})

Object.assign(UITH,{forest:{n:"Forest ops",price:150,v:{bg:"#08130C",panel:"#102418",panel2:"#173122",line:"#2C5A3D",gold:"#9BE15D"}},
 crimson:{n:"Crimson",price:150,v:{bg:"#14070A",panel:"#26101A",panel2:"#331622",line:"#5C2236",gold:"#FF5C7A"}},
 royal:{n:"Royal purple",price:160,v:{bg:"#0D0718",panel:"#1A1030",panel2:"#24163F",line:"#3F2A6B",gold:"#C9A2FF"}},
 ocean:{n:"Deep ocean",price:160,v:{bg:"#03121A",panel:"#08222F",panel2:"#0D2F40",line:"#16506B",gold:"#4FE3E3"}},
 desert:{n:"Desert storm",price:150,v:{bg:"#1A1206",panel:"#2C1F0E",panel2:"#3A2A14",line:"#6B4E22",gold:"#FFB347"}},
 arctic:{n:"Arctic",price:170,v:{bg:"#0A1220",panel:"#14223A",panel2:"#1C2E4C",line:"#36507A",gold:"#BFE6FF"}},
 gold:{n:"Chief's gold",price:300,v:{bg:"#0F0C04",panel:"#1E180A",panel2:"#2A2210",line:"#5A4818",gold:"#FFD700"}}})

/* Black Market: the exclusive looks above, plus discounted bulk deals on every supply */
const BMX=[["tux","Tuxedo",500],["hawaii","Hawaiian shirt",350],["pcrown","Platinum crown",700],["nvg","Night vision goggles",420],["piratehat","Pirate hat",320],["ushanka","Fur ushanka",300]]

/* Gear upgrades to Mk II and Mk III
 pets level up from treats. Both scale their bonuses by +50% per level. */
const gLv=k=>st.gear.lv[k]||1,pLv=k=>1+Math.min(2,Math.floor((st.pets.xp[k]||0)/3))

const MK=["","","Mk II","Mk III"]
const gname=k=>GEAR[k].n+(gLv(k)>1?" "+MK[gLv(k)]:"")

const upCost=k=>Math.round(GEAR[k].price*.8*gLv(k)),TREAT=20

function fx(){const o={atk:0,def:0,crit:0,cash:0,xp:0,time:0,block:0,find:0,cap:0}
if(st.fr)Object.values(st.fr).forEach(f=>{if((f.h||0)>=10){o.xp+=.02
o.cash+=.02}})
const dc=Object.keys(st.dex).length
if(dc>=4)o.xp+=.05
if(dc>=8)o.cash+=.1
if(dc>=13)o.crit+=.02

  const add=(d,lv)=>{if(!d||!d.fx)return
const s=1+.5*(lv-1)
Object.entries(d.fx).forEach(([a,v])=>o[a]+=a==="block"?lv:a==="def"||a==="find"||a==="time"?Math.round(v*s):v*s)}

  Object.values(st.gear.eq).forEach(k=>GEAR[k]&&add(GEAR[k],gLv(k)))
if(PETS[st.pets.on])add(PETS[st.pets.on],pLv(st.pets.on))
return o}
/* Decorations: one time milestone awards shown in the Menu. */
const DECOS=[
 {id:"afam",n:"Air and Space Achievement Medal",d:"Answer 250 questions right",ok:()=>Object.values(st.seen).reduce((a,s)=>a+(s.r||0),0)>=250,cash:100,c:["#2E5E9E","#FFFFFF"]},
 {id:"gcm",n:"Good Conduct Medal",d:"Study 7 days in a row",ok:()=>(st.streak.n||0)>=7,cash:150,c:["#B22234","#FFFFFF"]},
 {id:"afcm",n:"Air and Space Commendation Medal",d:"Earn 8 ribbons",ok:()=>ribbons()>=8,cash:200,c:["#1E7B3A","#FFC93C"]},
 {id:"dfc",n:"Distinguished Flying Cross",d:"Land 50 critical hits",ok:()=>(st.crits||0)>=50,cash:200,c:["#1D3E8C","#B22234"]},
 {id:"bsm",n:"Bronze Star Medal",d:"Redeem 25 missed questions in Hangar 13",ok:()=>st.gaunt.redeemed>=25,cash:250,c:["#B22234","#1D3E8C"]},
 {id:"am",n:"Airman's Medal",d:"Cash out a Hangar 13 run at 4.0x or higher",ok:()=>!!st.gaunt.big,cash:250,c:["#1D3E8C","#FFC93C"]},
 {id:"msm",n:"Meritorious Service Medal",d:"Score 90 or higher at the Promotion Board",ok:()=>st.boards.some(b=>b.pct>=90),cash:300,c:["#8B1A2B","#FFFFFF"]},
 {id:"ss",n:"Silver Star",d:"Beat 5 bosses with 3 stars",ok:()=>Object.values(st.boss).filter(v=>v>=3).length>=5,cash:400,c:["#1D3E8C","#FFFFFF"]}
]

const medalSVG=(d,on)=>`<svg width="34" height="20" viewBox="0 0 34 20" aria-hidden="true" style="opacity:${on?1:.2}
flex:none"><rect width="34" height="20" fill="${d.c[0]}"/><rect x="14" width="6" height="20" fill="${d.c[1]}"/><rect x="4" width="2" height="20" fill="${d.c[1]}"/><rect x="28" width="2" height="20" fill="${d.c[1]}"/></svg>`

function checkDecos(){DECOS.forEach(d=>{if(!st.decos.includes(d.id)&&d.ok()){st.decos.push(d.id)
setTimeout(()=>{toast("Decorated: "+d.n+"! +$"+d.cash)
sfx.rank()
gainCash(d.cash)},1500)}})}
function fxText(f){const t=[]
if(f.atk)t.push("+"+Math.round(f.atk*100)+"% damage")
if(f.crit)t.push("wider crits")
if(f.def)t.push("-"+f.def+" damage taken")
if(f.block)t.push("pet blocks "+f.block+" hit"+(f.block>1?"s":"")+" per fight")
if(f.cash)t.push("+"+Math.round(f.cash*100)+"% per diem")
if(f.xp)t.push("+"+Math.round(f.xp*100)+"% XP")
if(f.find)t.push("+$"+f.find+" per right answer")
if(f.time)t.push("+"+f.time+"s on boss timers")
if(f.cap)t.push("+"+Math.round(f.cap*100)+"% capture chance")
return t.length?t.join(" · "):"No bonuses yet. The BX sells gear and pets."}
function toggleEquip(code){const[t,k]=code.split(":")

  if(t==="g"){const sl=GEAR[k].slot
st.gear.eq[sl]=st.gear.eq[sl]===k?"":k}
  if(t==="p"){st.pets.on=st.pets.on===k?"":k
if(st.pets.on)placePet()}
  if(t==="l"){if(LOOKS[k].t==="uni")st.look.uni=k
else st.look.hat=k}
  if(t==="s")st.look.skin=+k

  if(t==="th")st.theme.map=k

  if(t==="ui"){st.theme.ui=k
applyUI()}
  if(t==="ar")st.arena=k

  if(t==="or")st.orbs=k

  save()
tone(600,.05)}
/* ================= ENGAGEMENT: readiness, hot streak, duty calendar, rival, coins, wheel ================= */
const itemScore=id=>{const h=st.hist[id]
if(!h)return .25
let c=0
for(const x of h)c+=+x
return c/h.length}

/* Strict readiness: only hand-written multiple choice counts (flashcards don't), scored on your last 3 tries
 unseen questions count as a 25% guess.
   Judgment uses your FIRST try on each scenario only (repeats can't inflate it)
 unseen scenarios count as 25%. Only honest boards (v2) from the last 3 days blend in. */
const mcqOf=ch=>ITEMS.filter(i=>i.ch===ch&&i.kind==="m"&&!i.off)

function chReady(ch){const its=mcqOf(ch)
return its.length?its.reduce((a,i)=>a+itemScore(i.id),0)/its.length:0}
const sjtReady=()=>SJT.reduce((a,s)=>a+(st.sjtFirst[s.id]!=null?st.sjtFirst[s.id]:.25),0)/SJT.length

function coverage(){const its=ITEMS.filter(i=>i.kind==="m"&&!i.off&&ROUTE.includes(i.ch)&&i.ch)
return its.filter(i=>st.hist[i.id]).length/its.length}
/* Knowledge covers all 24 chapters, each weighted by its ADTC sections (A 0.6, B 1, C 1.2): battles for the 15 core chapters, raids for the rest. */
function readiness(){const tw=ALLCH.reduce((a,c)=>a+(CHW[c]||1),0)
const k=ALLCH.reduce((a,c)=>a+knowReady(c)*(CHW[c]||1),0)/tw
let p=(k*60+sjtReady()*20)/80*100

  const rb=st.boards.filter(b=>b.v>=2&&dayDiff(b.d,today())<=3).slice(-2)
if(rb.length)p=p*.5+rb.reduce((a,b)=>a+b.pct,0)/rb.length*.5
return Math.round(p)}
const hotMult=()=>{const lk=st.mods?(st.mods.own.includes("luckystreak2")&&!st.mods.off.includes("luckystreak2")?2:st.mods.own.includes("luckystreak")&&!st.mods.off.includes("luckystreak")?1:0):0
return st.hot>=(lk>=2?15:25)?2:st.hot>=(lk>=2?7:10)?1.5:st.hot>=(lk?3:5)?1.2:1}

function hotTick(ok){if(ok){st.hot=(st.hot||0)+1
st.hotBest=Math.max(st.hotBest||0,st.hot)
if([5,10,25,50,100].includes(st.hot)){setTimeout(()=>popText("HOT STREAK "+st.hot+"! XP x"+hotMult(),"var(--bad)"),250)
sfx.crit()}}
  else{if(modOn("freeze")&&(st.hot||0)>0&&(st.freezeD===today()?st.freezeN||0:0)<modLv("freeze")){st.freezeN=st.freezeD===today()?(st.freezeN||0)+1:1
st.freezeD=today()
const h=st.hot
setTimeout(()=>{toast("Streak Freeze saved your "+h+" hot streak. It recharges tomorrow.")
popText("STREAK FROZEN","var(--sky)")},300)
return}
    const hb=st.hot||0
if(hb>=5)setTimeout(()=>toast("Hot streak broken at "+hb+". Start a new one."),300)
st.hot=0}}
const DUTY_N=10

const DUTY=[{t:"$30",f:()=>gainCash(30)},{t:"$40 + 2 Coffee",f:()=>{gainCash(40)
st.items.coffee+=2}},{t:"$50 + Intel report",f:()=>{gainCash(50)
st.items.intel++}},{t:"$60 + Special pass",f:()=>{gainCash(60)
st.items.pass++}},
 {t:"Care package",f:()=>{const r=openCare()
setTimeout(()=>toast("Care package: "+r.t),2800)}},{t:"$100 + MRE",f:()=>{gainCash(100)
st.items.mre++}},{t:"$200 + 2 MRE + Wingman",f:()=>{gainCash(200)
st.items.mre+=2
st.items.wingman++}}]

const dutyIdx=()=>((st.streak.n||1)-1)%7

function dutyCheck(){if(st.day.ans>=DUTY_N&&st.dutyDay!==today()){st.dutyDay=today()
const d=DUTY[dutyIdx()]
d.f()
save()
setTimeout(()=>{toast("Reported for duty, streak day "+(st.streak.n||1)+": "+d.t+"!")
sfx.cash()},700)}}
function rivalScore(){if(!st.rival)st.rival={start:today(),beat:0}
return Math.min(93,70+Math.max(0,dayDiff(st.rival.start,today()))*4)}
function coinCheck(ch){if(!ch||st.coins.includes(ch))return
if(chReady(ch)>=.9){st.coins.push(ch)
setTimeout(()=>{toast("Challenge coin earned: Ch "+ch+" "+CHN[ch]+"! +$100")
sfx.rank()
confetti()
gainCash(100)},900)}}
const coinSVG=(ch,on)=>{const[a,b]=RIBCOL[ch]
return `<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style="opacity:${on?1:.18}"><circle cx="22" cy="22" r="20" fill="${b}"/><circle cx="22" cy="22" r="16" fill="${a}"/><text x="22" y="27" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="10" fill="${b}">${ch}</text></svg>`}

const WHEEL=[{t:"$25",w:22,f:()=>gainCash(25)},{t:"$50",w:20,f:()=>gainCash(50)},{t:"$100",w:12,f:()=>gainCash(100)},{t:"2 Intel reports",w:12,f:()=>{st.items.intel+=2}},{t:"MRE",w:10,f:()=>{st.items.mre++}},{t:"Special pass",w:8,f:()=>{st.items.pass++}},
 {t:"Care package",w:10,f:()=>{const r=openCare()
setTimeout(()=>toast("Care package: "+r.t),400)}},{t:"Pet treat",w:3,f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+1
else gainCash(40)}},{t:"JACKPOT $500",w:3,f:()=>{gainCash(500)
confetti()}}]

function spinWheel(){if(st.day.spun||st.day.claimed.length<3)return
st.day.spun=true
save()
const tot=WHEEL.reduce((a,x)=>a+x.w,0)
let r=Math.random()*tot,win=WHEEL[0]
for(const x of WHEEL){if((r-=x.w)<0){win=x
break}}
  const d=document.createElement("div")
d.className="overlay"
d.innerHTML=`<div class="win stack" style="max-width:340px
width:100%
text-align:center
align-items:center"><div class="lbl">Per Diem Wheel</div><div class="pix" id="wh" style="font-size:15px
min-height:56px
display:grid
place-items:center
color:var(--gold)">...</div><button class="btn gold wide" id="whok" disabled>Spinning...</button></div>`
document.body.appendChild(d)

  let i=0,delay=50
const el=d.querySelector("#wh")
(function step(){el.textContent=WHEEL[i++%WHEEL.length].t
tone(500+(i%5)*80,.03)
delay*=1.13
if(delay<480)return setTimeout(step,delay)

    el.textContent=win.t
win.f()
save()
updHud()
sfx.win()
const b=d.querySelector("#whok")
b.disabled=false
b.textContent="Collect"
b.focus()
b.onclick=()=>{d.remove()
refresh()}})()}
/* ================= EXTRAS: boosters, Black Market, bounties, elite bosses, lightning round, titles ================= */
if(!st.boost)st.boost={xp:0,cash:0,bait:0,revive:0}
if(!st.elite)st.elite={}
if(!st.title)st.title="rookie"

/* Black Market: 4 offers a day from this pool, one of each. Boosters run on right answers, so they only pay off if you study. */
const BMPOOL=[
 {k:"xp2",n:"Double XP orders",d:"Your next 30 right answers earn 2x XP.",price:160,f:()=>{st.boost.xp+=30}},
 {k:"cash2",n:"Per diem voucher",d:"Your next 30 right answers earn 2x per diem.",price:160,f:()=>{st.boost.cash+=30}},
 {k:"bait",n:"Gremlin bait",d:"+25% catch chance on your next 5 net throws.",price:120,f:()=>{st.boost.bait+=5}},
 {k:"revive",n:"Guardian angel patch",d:"The next time you'd be knocked out, you stay up at half HP.",price:140,f:()=>{st.boost.revive++}},
 {k:"mnet3",n:"Master net crate",d:"3 Master nets at a bulk price.",price:700,f:()=>{st.items.mnet+=3}},
 {k:"nightops",n:"Night ops suit",d:"Black Market exclusive uniform.",price:450,look:"nightops"},
 {k:"helmet",n:"Tactical helmet",d:"Black Market exclusive cover.",price:300,look:"helmet"},
 {k:"treat5",n:"Pet treat sack",d:"5 treats for your active pet (or $80 back if you have none).",price:80,f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+5
else gainCash(80)}},
 {k:"pass2",n:"Two special passes",d:"Streak insurance for two missed days.",price:100,f:()=>{st.items.pass+=2}}]

/* Pool expansion: Black Market exclusive looks, then every supply bundle at 35% off */
BMX.forEach(([k,n,price])=>BMPOOL.push({k:"x"+k,n,d:"Black Market exclusive look.",price,look:k}))

Object.keys(BOOSTS).filter(k=>!["coupon","scratch","fieldhosp"].includes(k)).forEach(k=>{if(BMPOOL.length<50)BMPOOL.push({k:"d"+k,n:BOOSTS[k].n+" (black market)",d:BOOSTS[k].d+" 35% under BX price.",price:Math.round(BOOSTS[k].price*.65),f:BOOSTS[k].f})})

function bmOffers(){if(!st.bm||st.bm.d!==today())st.bm={d:today(),bought:[]}
let h=19
for(const c of today())h=(h*41+c.charCodeAt(0))>>>0

  const pool=BMPOOL.filter(o=>!o.look||!st.look.own.includes(o.look)),out=[]
while(out.length<6&&pool.length){const i=h%pool.length
out.push(pool.splice(i,1)[0])
h=(h*1103515245+12345)>>>0}return out}
function boostText(){const b=st.boost,t=[]
if(b.xp)t.push("2x XP for "+b.xp+" answers")
if(b.cash)t.push("2x per diem for "+b.cash+" answers")
if(b.bait)t.push("bait for "+b.bait+" throws")
if(b.revive)t.push(b.revive+" guardian angel")
return t.join(" · ")}
/* Daily bounties: one always targets your weakest chapter. */
function bounties(){if(!st.bnt||st.bnt.d!==today()){const wk=ROUTE.filter(c=>c).map(c=>[c,chReady(c)]).sort((a,b)=>a[1]-b[1])[0][0]
let h=11
for(const c of today())h=(h*31+c.charCodeAt(0))>>>0

    st.bnt={d:today(),ch:wk,b3:h%4,prog:0,base:{red:st.gaunt.redeemed,cap:st.capTotal||0},hot:0,boss0:false,done:[]}}
  const B=st.bnt
const third=[{t:"Redeem 5 questions in Hangar 13",cur:st.gaunt.redeemed-B.base.red,goal:5,go:{b:"hangar"}},{t:"Catch 2 gremlins on the range",cur:(st.capTotal||0)-B.base.cap,goal:2,go:{range:1}},{t:"Clear 6 NCO Lounge scenarios",cur:st.day.sj||0,goal:6,go:{b:"lounge"}},{t:"Hit a 15 answer hot streak",cur:B.hot,goal:15,go:null}][B.b3]

  return [{id:"b1",t:"Get 8 right in Ch "+B.ch+" "+CHN[B.ch]+" (your weakest)",cur:B.prog,goal:8,rw:"$120 + 3 nets",give:()=>{gainCash(120)
st.items.net+=3},go:{b:BUILD.find(x=>x.chs.includes(B.ch)).id}},
    {id:"b2",t:"Beat any boss with zero misses",cur:B.boss0?1:0,goal:1,rw:"$150 + Master net",give:()=>{gainCash(150)
st.items.mnet++},go:null},
    Object.assign({id:"b3",rw:"$100 + care package",give:()=>{gainCash(100)
const r=openCare()
setTimeout(()=>toast("Bounty care package: "+r.t),1800)}},third)]}
function bountyTick(){bounties().forEach(b=>{if(b.cur>=b.goal&&!st.bnt.done.includes(b.id)){st.bnt.done.push(b.id)
b.give()
setTimeout(()=>{toast("Bounty complete: "+b.t+". "+b.rw)
sfx.cash()},1100)}})}
/* Elite rematch: unlocks after a boss falls. Multiple choice only, 12 seconds, harder hits, double rewards. */
function startElite(ch){if(st.hp<maxHP()*.5){st.hp=maxHP()
toast("Doc Hayes patched you up for the Elite fight.")}const pool=shuffle(mcqOf(ch)).slice(0,20)
sfx.enc()

  startBattle({mode:"boss",elite:true,ch,title:"ELITE "+BOSS[ch],items:pool,requeue:true,atk:12,qtime:12+fx().time,bossHP:Math.min(12,pool.length)*15,intro:"Elite mode. Multiple choice only, 12 seconds, and I hit harder."})}
/* Lightning round: 60 seconds of multiple choice weighted to what you know least. */
let lt=null,ltTimer=null

function startLightning(){const pool=ITEMS.filter(i=>i.kind==="m"&&!i.off&&i.ch&&ROUTE.includes(i.ch)).map(i=>({i,w:1.2-itemScore(i.id)+Math.random()*.6})).sort((a,b)=>b.w-a.w).slice(0,80).map(x=>x.i)

  lt={q:shuffle(pool).map(it=>makeQ(it,true)),i:0,score:0,combo:0,right:0,wrong:0,t:60,last:Date.now()}
openScreen(renderLightning)
clearInterval(ltTimer)

  ltTimer=setInterval(()=>{if(!lt||screen!==renderLightning){clearInterval(ltTimer)
return}const now=Date.now()
lt.t-=(now-lt.last)/1000
lt.last=now
const e=$("#ltt")
if(e)e.textContent=Math.max(0,Math.ceil(lt.t))+"s"
const b=$("#ltb")
if(b)b.style.width=Math.max(0,lt.t/60*100)+"%"
if(lt.t<=0)endLightning()},100)}
function renderLightning(){if(!lt)return
const q=lt.q[lt.i%lt.q.length],m=1+Math.floor(lt.combo/3)

  view.innerHTML=`<div class="stack"><div class="win" style="display:grid
grid-template-columns:repeat(3,1fr)
text-align:center
padding:8px"><div><div class="lbl">Time</div><div class="pix" id="ltt" style="font-size:13px">${Math.ceil(lt.t)}s</div></div><div><div class="lbl">Score</div><div class="pix" style="font-size:13px
color:var(--gold)">${lt.score}</div></div><div><div class="lbl">Combo</div><div class="pix" style="font-size:13px">x${m}</div></div></div>
   <div class="bar gold"><i id="ltb" style="width:${Math.max(0,lt.t/60*100)}%"></i></div><div class="q">${esc(q.q)}</div><div class="opts">${q.opts.map((o,k)=>`<button class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
   <div class="small muted">Right: +10 times your combo. Wrong: minus 5 seconds, and you see the answer. Every 3 in a row raises the combo.</div></div>`

  view.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{if(!lt)return
const ok=q.opts[+b.dataset.k].ok
record(q.it.id,ok)

    if(ok){lt.combo++
lt.right++
const mm=1+Math.floor(lt.combo/3)
lt.score+=10*mm
sfx.ok(lt.combo)
popText("+"+10*mm,"var(--good)")}else{lt.combo=0
lt.wrong++
lt.t-=5
sfx.no()
popText("-5s","var(--bad)")
toast("Answer: "+q.opts.find(o=>o.ok).t)}
    lt.i++
if(lt.t>0)renderLightning()
else endLightning()})}
function endLightning(){clearInterval(ltTimer)
const r=lt
lt=null
if(!r)return
const best=st.best.bolt||0
if(r.score>best)st.best.bolt=r.score
const pay=Math.round(r.score/5)
gainCash(pay)
gainXP(r.right*6)
save()
checkQuests()
sfx.win()

  view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Lightning round</div><h1 class="pix" style="font-size:16px
color:var(--gold)">${r.score>best?"New best!":"Time!"}</h1><div class="score">${r.score}</div>
   <div class="win" style="text-align:left"><table class="br"><tr><td>Right</td><td>${r.right}</td></tr><tr><td>Wrong</td><td>${r.wrong}</td></tr><tr><td>Per diem</td><td>+$${pay}</td></tr><tr><td>Best</td><td>${st.best.bolt}</td></tr></table></div>
   <div class="small muted">Misses went to the Clinic.</div><button class="btn gold wide" id="lta">Go again</button><button class="btn wide" id="ltl">Back to the Library</button></div>`

  $("#lta").onclick=startLightning
$("#ltl").onclick=()=>openScreen(renderLibrary)}
/* Titles: earned by play, worn on your status card. */
const TITLES=[{id:"rookie",n:"Rookie",how:"Everyone starts here",ok:()=>true},{id:"medic",n:"Clinic Regular",how:"Heal 10 wounds",ok:()=>(st.healTotal||0)>=10},{id:"fire",n:"On Fire",how:"Hit a 25 answer hot streak",ok:()=>(st.hotBest||0)>=25},
 {id:"shark",n:"Hangar Shark",how:"Cash out $300 or more in Hangar 13",ok:()=>st.gaunt.best>=300},{id:"wrangler",n:"Gremlin Wrangler",how:"Catch 5 gremlins",ok:()=>(st.capTotal||0)>=5},{id:"rod",n:"Lightning Rod",how:"Score 300 in a Lightning round",ok:()=>(st.best.bolt||0)>=300},
 {id:"hunter",n:"Bounty Hunter",how:"Finish all 3 bounties in one day",ok:()=>!!(st.bnt&&st.bnt.done.length>=3)||!!st.hunter},{id:"elite",n:"Elite Slayer",how:"Beat 3 Elite bosses",ok:()=>Object.keys(st.elite).length>=3},
 {id:"dex",n:"Dex Master",how:"Fill all 13 Dex entries",ok:()=>Object.keys(st.dex).length>=13},{id:"ninety",n:"Board Certified",how:"Score 90+ on an honest Promotion Board",ok:()=>st.boards.some(b=>b.v===2&&b.pct>=90)}]

const titleName=()=>(TITLES.find(t=>t.id===st.title)||TITLES[0]).n

function checkQuests(){checkDecos()
bountyTick()
if(st.bnt&&st.bnt.done.length>=3)st.hunter=1
QUESTS.forEach(q=>{if(!st.quests.includes(q.id)&&q.ok()){st.quests.push(q.id)
setTimeout(()=>{toast("Quest complete: "+q.t+". +$"+q.cash+" and "+q.item[1]+" "+ITEMDEF[q.item[0]].n)
sfx.cash()
gainCash(q.cash)
st.items[q.item[0]]+=q.item[1]
save()},900)}})
save()}

/* ================= QUESTION BUILDER ================= */
const shapeOf=a=>({num:/\d/.test(a),money:/\$/.test(a),words:a.split(/\s+/).length,len:a.length})

/* Recall mode: number answers get typed instead of picked. Units don't matter, only the numbers. */
const nums=s=>(String(s).replace(/,(?=\d{3})/g,"").match(/\d+(\.\d+)?/g)||[]).map(Number)

const recallable=it=>it.kind==="c"&&/^\$?\d[\d,.]*\b/.test(it.a)&&it.a.length<30

/* Hand-written wrong answers for every flashcard: same kind of answer as the right one (sibling terms, near-miss numbers, swapped orders), each wrong per AFH 1. */
const CARDW={"c:0:0":["100: 75 knowledge items, then SJT from item 76","60: 50 knowledge items, then SJT from item 51","80: 70 knowledge items, then SJT from item 71"],"c:0:1":["40 points","50 points","60 points"],"c:0:4":["It counts as is, so the 45 minimum counts as 45","It's tripled, so 45 counts as 135","It replaces the SKT and always counts as 100"],"c:0:5":["250 (Promote Now only, prior EPBs don't count)","300 (Promote Now 250 plus 25 and 25 from two prior EPBs)","220 (Must Promote plus prior EPB credit)"],"c:1A:0":["Trust","Integrity","Loyalty"],"c:1A:1":["Integrity, service, excellence, respect","Honesty, courage, accountability, duty","Trust, discipline, teamwork, sacrifice"],"c:1A:2":["Technical proficiency","Unit cohesion and morale","Strict obedience to every order"],"c:1A:3":["Officer and enlisted Airmen on RegAF only","RegAF, Guard, and Reserve uniformed members only","Enlisted Airmen and civilians, not officers"],"c:1A:4":["When they earn the 7 skill level","When they graduate ALS","When they finish BMT and technical training"],"c:1A:5":["To follow every order without question","To reach the highest rank possible","To master their technical specialty above all"],"c:1B:0":["Gen Hap Arnold, first CSAF","Gen Curtis LeMay, 5th CSAF","CMSAF Paul Airey, 1st CMSAF"],"c:1B:1":["Aircraft","Technology","Funding"],"c:1B:2":["Mission first, people always, excellence everywhere","Air superiority, global strike, rapid mobility","Values based, rules driven, results focused"],"c:1B:3":["The President of the United States","The Department of the Air Force","The officers appointed over them"],"c:1C:0":["Duty, loyalty, respect","Mission, discipline, teamwork","Honesty, discipline, humility"],"c:1C:1":["Honesty, courage, accountability","Mission, discipline, teamwork","Duty, sacrifice, humility"],"c:1C:2":["Duty, loyalty, respect","Honesty, courage, accountability","Mission, innovation, teamwork"],"c:1C:3":["Courage","Accountability","Loyalty"],"c:1C:4":["Maintain discipline, seek promotion, take initiative","Report others, document everything, avoid risk","Maintain transparency, follow orders, avoid mistakes"],"c:1C:5":["The absence of fear in dangerous situations","Taking risks to earn recognition","Following orders even when they're wrong"],"c:1C:6":["The people you serve with, then the USAF, then the nation","Your unit, then your supervisor, then the nation","USAF values, then the nation, then your family"],"c:1C:7":["Individual Airmen's promotion potential","Unit mission readiness","Commanders' leadership styles"],"c:1C:8":["Self respect, peer respect, command respect","Mutual respect, cultural respect, rank respect","Organizational respect, rank respect, public respect"],"c:1D:0":["$20","$25","$50"],"c:1D:1":["Ignorance, peer pressure, fear","Uncertainty, conflicting orders, personal gain","Competing values, unclear guidance, time pressure"],"c:1D:2":["Whether the decision is legal under the UCMJ","Whether your supervisor would approve it","Whether it's good for the US, the USAF, then the unit"],"c:1D:3":["Good for you, then the unit, then the USAF, then the US","Good for the unit, then the USAF, then the US, then you","Good for the USAF, then the US, then the unit, then you"],"c:1D:4":["How the decision would look on the news or social media","Whether it's good for the nation first","Whether a chaplain would approve of it"],"c:1D:5":["Personal: risk of bodily harm. Physical: risk to career. Moral: upholding values when unpopular","Personal: upholding values when unpopular. Physical: risk of bodily harm. Moral: risk to career","Personal: risk to career. Physical: upholding values when unpopular. Moral: risk of bodily harm"],"c:1D:6":["Gen Ronald Fogleman, 15th CSAF, 1997","Gen John Jumper, 17th CSAF, 2004","Gen Norton Schwartz, 19th CSAF, 2009"],"c:1D:7":["Laws say what you should do
 ethics says what you can do","Laws and ethics mean the same thing in uniform","Ethics only apply when no law covers the situation"],"c:1D:8":["Gen Ronald Fogleman","Dr. Lawrence Kohlberg","Col John Boyd"],"c:1D:9":["Spear","Armor","Guard"],"c:1D:10":["Network, Legal, Divine","Mirror, Network, Golden Rule","United States of America, Unit, Self"],"c:1D:11":["Moral values: the systematic reflection of right and wrong. Ethics: what's right and wrong","Moral values: written laws. Ethics: unwritten customs","Moral values and ethics are the same thing"],"c:1D:13":["Only the UCMJ","Only the core values and the Airman's Creed","Only AFI 1-1 and the Joint Ethics Regulation"],"c:1D:14":["Giving up personal goals to get promoted","Accepting hardship only when ordered to","Putting your unit ahead of the mission"],"c:1D:15":["CMSAF Kaleth O. Wright, 18th CMSAF","CMSAF Paul W. Airey, 1st CMSAF","CMSAF James A. Cody, 17th CMSAF"],"c:5A:0":["President, CJCS, Combatant Commanders","President, SecDef, Service Chiefs","SecDef, CJCS, Service Secretaries"],"c:5A:1":["The CJCS can command combatant commanders directly","Service chiefs can direct combatant commanders","The SecDef can hand command authority to the CJCS"],"c:5A:2":["Organize, train, and equip the Air Force","Enforce federal law inside the United States","Provide disaster relief to allied nations"],"c:5A:3":["Secretary of Defense","Vice Chairman of the Joint Chiefs of Staff","National Security Advisor"],"c:5A:4":["Chairman of the Joint Chiefs of Staff","Secretary of State","National Security Advisor"],"c:5A:6":["CMSAF, Chief Master Sergeant of the Air Force","Sergeant Major of the Army","Command Senior Enlisted Leader of a combatant command"],"c:5A:7":["The CJCS","The President","The Deputy Secretary of Defense"],"c:5A:8":["The Chairman of the Joint Chiefs of Staff","The Secretary of the Air Force","The Deputy Secretary of Defense"],"c:5B:0":["Four: Army, Navy, Air Force, Marine Corps","Five: Army, Navy, Air Force, Marine Corps, Space Force","Two: Army and Navy"],"c:5B:1":["Department of the Navy","Department of Defense","Department of Justice"],"c:5B:2":["The National Security Act of 1947","The Goldwater Nichols Act of 1986","The Unified Command Plan"],"c:5B:3":["Air superiority, global strike, and space control","Rapid global mobility and precision attack","Global reach, global power, and global presence"],"c:5C:0":["Forces from two or more US military departments","A single service's forces under one commander","Forces formed for a temporary, limited mission"],"c:5C:1":["Forces from two or more allied nations","A short term task force for a limited mission","Forces from a single military department"],"c:5C:2":["9","10","12"],"c:5C:3":["Every year","Every four years","Only when a new President takes office"],"c:5C:4":["OPCON: service organizes, trains, equips, and cares for forces. ADCON: joint commander employs them","Both OPCON and ADCON belong to the joint commander","OPCON belongs to the President only. ADCON belongs to SecDef only"],"c:5C:5":["The combatant commander","The CJCS","The service chief"],"c:5C:6":["Offutt AFB","Peterson SFB","MacDill AFB"],"c:5C:7":["Scott AFB","Peterson SFB","Barksdale AFB"],"c:5C:8":["CENTCOM and SOUTHCOM","SOCOM and TRANSCOM","CENTCOM and NORTHCOM"],"c:5D:0":["Classic: ARC unit is host. Active: RegAF is host","Classic: Guard is host. Active: Reserve is host","Both: RegAF is always the host"],"c:5D:1":["The President","The Secretary of the Air Force","The Chief of the National Guard Bureau"],"c:5D:2":["The state governor","The MAJCOM commander","SecAF, verbally"],"c:5D:3":["Search and rescue, homeland security, flight training","Emergency services, cadet programs, border patrol","Aerospace education, disaster relief, recruiting"],"c:5D:4":["Air Education and Training Command","Air Mobility Command","Air Force Reserve Command"],"c:5D:5":["Air Force Reserve plus Civil Air Patrol","Air National Guard plus RegAF","Air Force Reserve plus Coast Guard Reserve"],"c:5D:6":["Five","Six","Eight"],"c:5D:7":["CAP, Coast Guard Auxiliary, Merchant Marine, Navy Reserve","CAP, Air Force Reserve, Merchant Marine, MARS","CAP, Coast Guard Auxiliary, National Guard, MARS"],"c:5E:0":["Directly to the CSAF","A MAJCOM commander","The Secretary of Defense"],"c:5E:1":["A HAF functional manager","A numbered air force","The Secretary of Defense"],"c:5E:2":["The flight","The group","The wing"],"c:5E:3":["1,500
 500
 50","750
 300
 25","1,000
 500
 50"],"c:5E:4":["Langley AFB, Virginia","Scott AFB, Illinois","Joint Base Andrews, Maryland"],"c:5E:5":["AFMC","ACC","AMC"],"c:5E:6":["Operational, support, training","Fighter, mobility, special operations","Operational, air base, expeditionary"],"c:5E:7":["ACC, 1992","AFGSC, 2009","AFSOC, 1990"],"c:5E:8":["ACC","AMC","AFMC"],"c:5E:9":["Military, a four star general","Military, the senior enlisted leader","Civilian, head of the Department of Defense"],"c:5E:10":["General officer appointed for two years
 presides over the Air Staff
 member of the JCS","General officer appointed for four years
 commands all combatant forces","Civilian appointed for four years
 heads the Department of the Air Force"],"c:7A:0":["Operational competence, tactical expertise, strategic vision","Tactical expertise, strategic vision, operational competence","Technical skill, supervisory skill, executive skill"],"c:7A:1":["Strategic vision only","Operational competence and strategic vision","Tactical expertise only"],"c:7A:2":["Developing Self, Developing Others, Developing Teams, Developing Missions","Leading People, Managing Resources, Improving Units, Driving the Mission","Developing Self, Developing Leaders, Developing Ideas, Developing Missions"],"c:7A:3":["Tactical expertise","Strategic vision","Technical mastery"],"c:7A:4":["AFI 36-2618, The Enlisted Force Structure","AFI 1-1, Air Force Standards","DAFMAN 36-2664, Personnel Assessment Program"],"c:7B:0":["SrA and SSgt","SSgt, TSgt, and MSgt","TSgt and MSgt"],"c:7B:1":["TSgt, MSgt, SMSgt","SMSgt and CMSgt","TSgt through CMSgt"],"c:7B:2":["NCO Academy","First Term Airmen Center","SNCO Academy"],"c:7B:3":["ALS","SNCO Academy","Chief Leadership Course"],"c:7B:4":["NCO Academy","Chief Leadership Course","ALS"],"c:7B:5":["Any SNCO","SMSgt and CMSgt","Any SNCO serving as a superintendent"],"c:7B:6":["SrA","TSgt","MSgt"],"c:7B:7":["BMT, First Term Airmen Center, Technical Training","Technical Training, BMT, First Term Airmen Center","BMT, Technical Training, ALS"],"c:7C:0":["Supervisor, Team Lead, Section Chief, Flight Chief, Manager, Chief","Supervisor, NCOIC, Section Chief, Flight Leader, Director, Chief","Trainer, NCOIC, Section Chief, Flight Chief, Manager, Commandant"],"c:7C:1":["As soon as they pin on SrA","After 36 months TIS, with or without ALS","Only after selection for SSgt"],"c:7C:2":["A single work center","A flight with at least two sections","A squadron's enlisted staff"],"c:7C:3":["Only the CSAF","The SecDef and the President only","Only MAJCOM commanders"],"c:7C:4":["Thomas N. Barnes, 1973","Paul W. Airey, 1959","Richard D. Kisling, 1971"],"c:7C:5":["All squadron superintendents","Career Assistance Advisors only","Group commanders"],"c:7D:0":["Occupational","Technical","Specialty"],"c:7D:1":["Foundational","Institutional","Leadership"],"c:7D:2":["All MAJCOM Command Chiefs","The CMSAF's personal staff","The 12 most senior CMSgts on active duty"],"c:7D:3":["AFVEC","vMPF","myEval"],"c:7D:4":["Every year","Every 10 years","Only when a career field merges"],"c:7E:0":["Job knowledge, job proficiency, job certification","Classroom, field, and online training","Task training, upgrade training, qualification training"],"c:7E:1":["At least SrA with a 5 skill level","At least TSgt with a 7 skill level","Any supervisor, with no minimum grade"],"c:7E:2":["SrA","TSgt","SSgt with 12 months TIG"],"c:7E:3":["MSgt","CMSgt","TSgt"],"c:7E:4":["DAF Form 623","DAF Form 623A","AF Form 1098"],"c:7E:5":["DAF Form 797","DAF Form 623A","AF Form 803"],"c:7E:6":["The unit training manager","The trainee","The commander"],"c:7F:0":["ALS, NCOA, SNCOA, Command Chief Course","FTAC, ALS, NCOA, SNCOA","ALS, NCOA, Chief Leadership Course, SNCOA"],"c:7F:1":["SNCO Academy","NCO Academy","ALS"],"c:7F:2":["JBSA Lackland, Texas","Keesler AFB, Mississippi","Joint Base Andrews, Maryland"],"c:7F:3":["Any SrA","RegAF SrA only","Guard and Reserve TSgts only"],"c:7F:4":["Kapaun NCO Academy, Germany","Keesler NCO Academy, Mississippi","Sheppard NCO Academy, Texas"],"c:7G:0":["Bachelor of Science","Associate of Arts","Associate of Science"],"c:7G:1":["64 semester hours","48 semester hours","120 semester hours"],"c:7G:2":["3 skill level","7 skill level","9 skill level"],"c:7G:3":["15","21","30"],"c:7G:4":["$3,000","$5,000","$10,000"],"c:7G:5":["GEM","MyVECTOR","AFCOOL"],"c:7H:0":["Tuition","Online courses","Graduate courses"],"c:7H:1":["$100 a month for 6 months","$50 a month for 24 months","$200 a month for 12 months"],"c:7H:2":["MyVECTOR","vMPF","myPers"],"c:7H:3":["CCAF and AU ABC","AFCOOL and GEM","CLEP and the GI Bill"],"c:7H:4":["SrA or above, 3 years TAFMS, 5 level, CCAF degree","TSgt, 8 years TAFMS, 7 level, bachelor's","SSgt, 5 years TAFMS, 7 level, master's degree"],"c:8A:0":["AF Form 932","AF Form 724","AF Form 724-A"],"c:8A:1":["AF Form 931","AF Form 724","DAF Form 948"],"c:8A:2":["Within the first 30 days of supervision","Within the first 90 days of supervision","At the midpoint of the rating period"],"c:8A:3":["If 30 days have passed since the last session","If 90 days have passed since the last session","Only at the midpoint of the rating period"],"c:8A:4":["The rater","The commander support staff","The MPF"],"c:8A:5":["Section I","Section IV","Section VI"],"c:8A:6":["Every 90 days","Every 120 days","Every 365 days"],"c:8B:0":["Enlisted Performance Report (EPR) on AF Form 910","Airman Comprehensive Assessment","Letter of Evaluation on DAF Form 77"],"c:8B:1":["Agreement with every comment and rating","Concurrence with the final rating only","A request for a supplemental review"],"c:8B:2":["The action and the award earned","The problem and the solution","The task and the time spent"],"c:8B:3":["DAF Form 77","AF Form 931","DAF Form 418"],"c:8B:4":["Enlisted Performance Brief","Airman Comprehensive Assessment worksheet","Application for correction of evaluation reports"],"c:8B:5":["Unclassified with no handling caveats","Confidential","Secret, when combat actions are described"],"c:8B:7":["The conviction can go in an optional comment at the rater's choice","The commander refers it only if the member asks","It becomes a referral only if the member was confined"],"c:8C:0":["Within 13 months of ETS","Within 6 months of ETS","Within 24 months of ETS"],"c:8C:1":["Within 15 months of ETS","Within 6 months of ETS","Within 24 months of ETS"],"c:8C:2":["DAF Form 948","DAF Form 77","AF Form 931"],"c:8C:3":["10 days to state intent, then 3 days to submit","3 days to state intent, then 30 days to submit","1 day to state intent, then 7 days to submit"],"c:8C:4":["24 to 35 months","43 to 55 months","12 to 24 months"],"c:8C:5":["At least 8 years TAFMS","At least 10 years TAFMS","At least 16 years TAFMS"],"c:8C:6":["24 months","36 months","72 months"],"c:8C:7":["$50,000","$90,000","$150,000"],"c:8D:0":["Up to two","One per approving authority","As many as the commander approves"],"c:8D:1":["The unit commander","The first sergeant","The MPF awards section"],"c:8D:2":["Capt Lance Sijan, 1968","A1C William Pitsenbarger, 1966","Maj Rudolph Anderson, 1962"],"c:8D:3":["Silver Star","Distinguished Flying Cross","Airman's Medal"],"c:8D:4":["Heroism in combat against an armed enemy","Meritorious service over a full tour","Aerial achievement on combat sorties"],"c:8D:5":["Decorations, achievement awards, badges","Campaign awards, personal awards, badges","Unit awards, individual awards, special duty ribbons"],"c:8D:6":["Air Force Outstanding Unit Award","Meritorious Unit Award","Joint Meritorious Unit Award"],"c:8D:7":["5 percent of eligible units","15 percent of eligible units","25 percent of eligible units"],"c:8D:9":["DAF Form 948","AF Form 910","DD Form 214"],"c:9A:0":["One time early promotion from SrA to SSgt, six months early","Early promotion from A1C to SrA, twelve months early","Any early promotion a commander approves"],"c:9A:1":["Stripes for Enlisted Professionals: automatic promotion to SrA","Senior Training and Education Program for MSgts","Stripes for Exceptional Performers: limited promotions to MSgt and above"],"c:9A:2":["The whole Air Force, all AFSCs together","Your duty AFSC as of the test date","Your MAJCOM as of PECD"],"c:9A:3":["The one with more TIG is promoted","None of the tied Airmen are promoted","The commander picks one"],"c:9A:4":["SKT 100, PFE 100, decorations 25, EPB 250","SKT 95, PFE 95, decorations 25, EPB 285","SKT 100, PFE 100, decorations 50, EPB 285"],"c:9A:5":["250, 200, 150","285, 250, 220","250, 225, 200"],"c:9B:0":["3 years TIS, 6 months TIG, 7 skill level","4 years TIS, 6 months TIG, 5 skill level","3 years TIS, 12 months TIG, 5 skill level"],"c:9B:1":["31 January","30 June","31 December"],"c:9B:2":["5 years TIS, 23 months TIG, 7 skill level, PECD 31 March","8 years TIS, 24 months TIG, 7 skill level, PECD 31 January","5 years TIS, 6 months TIG, 5 skill level, PECD 31 January"],"c:9B:3":["Test score, TIG, TIS","Date of rank, TIG, AFSC","WAPS score, date of birth, TAFMS"],"c:9B:4":["Verbally to the commander before the effective date","In writing to the commander after the effective date","By declining to take the promotion test"],"c:9C:1":["At least 30 days","At least 90 days","At least 14 days"],"c:9C:2":["Test when you return","Get an automatic waiver for that cycle","Test at the deployed location only"],"c:9C:3":["Single Unit Retrieval Format (SURF)","Enlisted Performance Brief","Leave and Earnings Statement"],"c:9C:4":["Your supervisor or first sergeant","Anyone who has already tested","Your study group, if no notes are shared"],"c:9C:5":["Your supervisor","The unit WAPS monitor","The first sergeant"],"c:9C:6":["Halfway through the testing window","On your scheduled test date only","Within 30 days after the window opens"],"c:9D:0":["AFPC, JBSA Randolph","Air University, Maxwell AFB","AETC Studies and Analysis Squadron, JBSA Lackland"],"c:9D:1":["SNCOs from each AFSC","Air University instructors","AFPC testing officers"],"c:9D:2":["40","45","60"],"c:9D:3":["Raw number correct, up to 80 points","Percent correct, rounded to the nearest whole number","A scaled score from 200 to 800"],"c:9D:4":["eWORLD","PFE Study Guide","AFPT Catalog"],"c:9E:0":["Two Colonels and one CMSgt","Three CMSgts","One Colonel, one CMSgt, and one SMSgt"],"c:9E:1":["1 to 10 in whole points","6 to 10 in whole points","5 to 10 in quarter points"],"c:9E:2":["300 to 450 (composite times 15)","180 to 300 (composite times 10)","270 to 450 (composite times 10)"],"c:9E:3":["Scores on one record differ by more than half a point","Scores on one record differ by more than two points","Two members score the record below 6"],"c:9E:4":["The senior CMSgt on the panel","AFPC","A second panel"],"c:11A:0":["$400,000","$250,000","$1,000,000"],"c:11A:1":["$100,000
 $20,000","$50,000
 $10,000","$500,000
 $100,000"],"c:11A:2":["DD Form 214","DD Form 2656","SGLV 8286"],"c:11A:3":["Person authorized to direct disposition
 must be the next of kin","Primary next of kin, for notification only","The unit's casualty assistance representative"],"c:11A:4":["DD Form 93","DAF Form 988","DD Form 2656"],"c:11A:6":["The Airman and Family Readiness Center","The first sergeant","The chaplain"],"c:11A:7":["2.5 percent per year of service","1.5 percent per year of service","3.0 percent per year of service"],"c:11A:8":["TRICARE Prime and TRICARE For Life","TRICARE Select and TRICARE Reserve Select","TRICARE Standard and TRICARE Dental"],"c:11B:0":["2.0 days","3.0 days","1.5 days"],"c:11B:1":["30 days","75 days","90 days"],"c:11B:3":["Up to 7 days non chargeable for any family member's death","Up to 14 days chargeable, regardless of balance","Up to 30 days non chargeable for death of spouse or child"],"c:11B:5":["6 weeks","8 weeks","16 weeks"],"c:11B:6":["DD Form 93","DAF Form 357","AF Form 332"],"c:11B:8":["The member's supervisor","The unit commander","The first sergeant"],"c:11C:0":["AF Aid Society, USO, Red Cross","Combined Federal Campaign, AF Aid Society, Fisher House","AF Enlisted Village, AF Sergeants Association, AF Aid Society"],"c:11C:1":["Four","Five","Eight"],"c:11C:2":["Air Force Assistance Fund","Navy-Marine Corps Relief Society","Emergency and disaster relief"],"c:11D:1":["GS 5 steps, hourly
 FWS 10 steps, annual salary","GS 15 steps, annual salary
 FWS 10 steps, hourly","Both have 10 steps and annual salaries"],"c:11D:2":["10 days, capped at 30","13 days, capped at 240 hours","26 days, no cap"],"c:11D:3":["30 days (60 overseas)","45 days (60 overseas)","60 days (90 overseas)"],"c:12A:0":["DD Form 214","DD Form 1351-2","DAF Form 988"],"c:12A:2":["An executive order from the SecDef","The DFAS annual pay table","Each service's budget office"],"c:12A:3":["Consumer Price Index","Producer Price Index","Federal Funds Rate"],"c:12A:5":["Any TDY with dependents","TDY over 15 days with dependents near the TDY site","PCS moves with dependents"],"c:12A:6":["Promotion readiness","Technical proficiency","Off duty education"],"c:12A:8":["$10,000","$25,000","$100,000"],"c:12A:9":["7 days","60 days","90 days"],"c:12B:0":["Within 3 business days of return","Within 10 business days of return","Within 30 days of return"],"c:12B:1":["TDY of 30 days or more, every 15 days","TDY of 60 days or more, every 45 days","Any TDY, every 30 days"],"c:12B:2":["61 days past due","45 days past due","11 days past due"],"c:12B:3":["61 days past due","126 days past due","181 days past due"],"c:12B:4":["126 days past due","211 days past due","96 days past due"],"c:12B:5":["1 working day before travel","5 working days before travel","7 working days before travel"],"c:12B:6":["1 month basic pay","6 months basic pay","3 months BAH"],"c:12B:7":["TLE: overseas. TLA: CONUS PCS","TLE: TDY lodging. TLA: PCS lodging","TLE and TLA both cover CONUS moves"],"c:12C:0":["Unit Personnel Management Roster (UPMR)","Unit Type Code (UTC)","Manpower Change Request"],"c:12C:1":["Officer, enlisted, civilian","Military, contractors, volunteers","RegAF, Guard, Reserve"],"c:12C:2":["Submit a DAF Form 948","Ask the MPF to update it","Send a memo to the MAJCOM commander"],"c:12D:0":["1 January to 31 December","1 July to 30 June","1 April to 31 March"],"c:12D:1":["Financial Management Working Group","The unit resource advisor","The wing comptroller"],"c:12D:2":["Planning, Programming, Budgeting, Evaluation","Planning, Procurement, Budgeting, Execution","Programming, Planning, Budgeting, Execution"],"c:12D:3":["DD Form 1149","AF Form 332","DD Form 362"],"c:12D:4":["The unit commander","The property custodian","Security Forces"],"c:12D:5":["AF Form 1067","DD Form 200","DAF Form 988"],"c:12D:6":["Planned work","Emergency work","Contract work"],"c:12D:7":["$1,000 or more","$2,500 or more","$10,000 or more"],"c:12D:8":["DD Form 1149","AF Form 332","DD Form 362"],"c:12D:9":["Fraud","Waste","Mismanagement"],"c:12D:10":["Abuse","Waste","Mismanagement"],"c:12E:0":["Compliance, restoration, sustainability","Prevention, response, recovery","Reduce, reuse, recycle"],"c:12E:1":["Plan, Execute, Review, Improve","Prepare, Do, Check, Adjust","Plan, Do, Correct, Assess"],"c:12E:2":["Compliance, prevention, recycling, NEPA","Restoration, energy, housing, NEPA","Compliance, restoration, sustainability, EMS audits"],"c:14A:0":["Respect","Communication","Loyalty"],"c:14A:1":["Forming, Norming, Storming, Performing","Forming, Storming, Performing, Adjourning","Norming, Forming, Storming, Performing"],"c:14A:2":["Forming","Norming","Performing"],"c:14A:3":["Compromising (moderate assertive, moderate cooperative)","Accommodating (low assertive, high cooperative)","Competing (high assertive, low cooperative)"],"c:14A:4":["Replace the weakest member","Make one person the team's only voice","Hold a team vote on every decision"],"c:14A:5":["Low assertiveness, high cooperativeness","High assertiveness, high cooperativeness","Low assertiveness, low cooperativeness"],"c:14A:6":["Rank, workload, personality","Communication, funding, leadership","Structural, cultural, generational"],"c:14B:0":["Art of controlling resources to meet a deadline","Science of directing Airmen through orders and regulations","Process of managing people, money, and materiel to standard"],"c:14B:1":["Management inspires
 leadership controls","Management and leadership are the same skill","Leadership gets people to do
 management gets them to want to do"],"c:14B:2":["Safety, physiological, esteem, belongingness, self actualization","Physiological, belongingness, safety, esteem, self actualization","Physiological, safety, esteem, belongingness, self actualization"],"c:14B:3":["Airman's Council, NCO Council, Top III, Chiefs' Group","Junior Enlisted Airmen Council, 5/6 Council, First Sergeants' Council, Chiefs' Group","Junior Enlisted Airmen Council, NCO Association, SNCO Association, Chiefs' Group"],"c:14C:1":["Complex personal problems that need long term growth","When the Airman needs to find their own solution","Formal performance feedback sessions"],"c:14C:2":["Identify the problem, assign blame, set a deadline, follow up","State the purpose, discuss the issues, assign punishment, record it","Listen, advise, direct, dismiss"],"c:14C:3":["The first sergeant","The unit commander","Any SNCO in the unit"],"c:14C:4":["T: Time management","N: Network building","O: Opportunities"],"c:14C:5":["AFI 36-2618","DAFMAN 36-2664","AFI 1-1"],"c:14C:6":["Like drill instructors: correct every error on the spot","Like counselors: listen without giving direction","Like commanders: issue orders and inspect results"],"c:14D:0":["Leader, mission, resources","Leader, follower, organization","Vision, mission, values"],"c:14D:1":["Management by exception active","Laissez faire","Contingent reward"],"c:14D:2":["Transformational","Passive avoidant","Laissez faire"],"c:14D:3":["Individualized consideration, intellectual stimulation, inspirational motivation, integrity","Influence, inspiration, innovation, integrity","Individualized consideration, idealized influence, inspirational motivation, initiative"],"c:14D:4":["Inspiring followers with an optimistic vision","Challenging followers to think creatively","Treating each follower as an individual"],"c:14D:5":["Position, reward, coercive, expert, referent","Position, task, personal, rank, knowledge","Legitimate, task, personal, relationship, expert"],"c:14D:6":["Management by exception passive","Contingent reward","Management by exception active"],"c:14D:7":["Gen David C. Jones","CMSAF Thomas N. Barnes","Gen Curtis E. LeMay"],"c:14D:8":["Set the example","Know your job","Develop teamwork"],"c:14D:9":["Comes automatically with rank and position","Is earned quickly through one great act","Once earned, can't be lost"],"c:15A:0":["Following orders exactly as given","Reporting others' mistakes promptly","Avoiding mistakes at all costs"],"c:15A:1":["Significance, discipline, independence","Motivation, self efficacy, recognition","Autonomy, mastery, purpose"],"c:15A:2":["Growth: abilities are permanent. Fixed: you can improve","Growth: you improve only with talent. Fixed: you improve with effort","Both mean you can improve with effort"],"c:15A:3":["Use willpower to resist it","Give in once to reduce the craving","Ignore it until it passes"],"c:15A:4":["Ignoring a stressor until it goes away","Blaming the stressor on others","Rating how threatening a stressor is"],"c:15B:0":["Speaker, listener, feedback","Sender, channel, receiver","Message, medium, response"],"c:15B:1":["Releasing press statements quickly","Briefing the commander daily","Posting on official social media"],"c:15B:2":["The first sergeant","The vice commander","The command chief"],"c:15B:3":["AFH 1","DAFI 33-360","AFMAN 33-326"],"c:15B:4":["1941","1952","1963"],"c:15C:0":["Focused, Organized, Concise, Understandable, Supported","Factual, Organized, Clear, Unbiased, Specific","Focused, Objective, Clear, Useful, Simple"],"c:15C:1":["Delivery","Grammar","Visual aids"],"c:15C:2":["Conduct research","Get organized","Draft"],"c:15C:3":["Edit the draft","Draft and publish","Analyze purpose and audience"],"c:15C:4":["Direct, inform, persuade, entertain","Inform, persuade, entertain, explain","Direct, inform, teach, inspire"],"c:15D:0":["Talking paper","Bullet background paper","Position paper"],"c:15D:1":["Point paper","Background paper","Staff study"],"c:15D:2":["Bullet background paper","Point paper","Position paper"],"c:15D:3":["Background paper","Talking paper","Staff summary sheet"],"c:15D:4":["Position paper","Background paper","Staff summary sheet"],"c:15D:5":["AF Form 1206, Staff Summary Sheet","DD Form 1768, Staff Summary Sheet","AF Form 1768, Coordination Sheet"],"c:15D:6":["Purpose, background, discussion, alternatives, recommendation","Problem, background, discussion, conclusion, recommendation","Purpose, facts, discussion, view of others, decision"],"c:15D:7":["Two pages, acronyms spelled out once","One page, acronyms allowed","No limit, but keep it brief"],"c:15D:8":["Point paper","Background paper","Position paper"],"c:15E:0":["Impromptu, prepared, memorized","Formal, informal, manuscript","Briefing, lecture, speech"],"c:15E:1":["Manuscript","Prepared","Briefing"],"c:15E:2":["Accuracy, brevity, confidence","Clarity, humor, brevity","Accuracy, detail, clarity"],"c:15E:3":["Formality","Visual aids","Audience size"],"c:15E:4":["Formal speech","Briefing","Impromptu remarks"],"c:15E:5":["Inform, persuade, direct","Inform, inspire, entertain","Direct, persuade, entertain"],"c:15E:6":["About 80 words per minute","About 160 words per minute","About 200 words per minute"],"c:15E:7":["Caged tiger","Statue","Wanderer"],"c:15E:8":["Life raft","Statue","Wanderer"],"c:15E:9":["Informative listening","Empathic listening","Active listening"],"c:15E:10":["Critical listening","Empathic listening","Passive listening"],"c:15E:11":["Articulation: correct. Pronunciation: distinct","Both mean speaking loudly enough","Articulation: speed. Pronunciation: tone"],"c:15F:0":["Four","Ten","Eight"],"c:15F:1":["Emphasis","Urgency","Formality"],"c:15F:2":["At the end of the message body","In the signature block","In the file name of each attachment"],"c:15F:3":["SIPRNet e-mail","Defense Information System Network","AFNet e-mail"],"c:15F:5":["The base help desk","The unit security manager","The communications squadron commander"],"c:15F:7":["10 point","14 point","16 point"],"c:17A:0":["Prevention, Protection, Response, Recovery, Restoration","Preparedness, Protection, Response, Recovery, Mitigation","Prevention, Detection, Response, Recovery, Mitigation"],"c:17A:1":["Prevention","Response","Recovery"],"c:17A:2":["Emergency Operations Center director","Installation commander","Unit control center chief"],"c:17A:3":["Security forces, civil engineers, public affairs","Fire, medical, chaplain","Medical, EOD, logistics"],"c:17A:5":["Emergency Operations Center","Command post","Unit control center"],"c:17B:0":["Choking, blister, blood, nerve, toxic industrial","Nerve, blister, biological, radiological, blood","Choking, burning, blood, incapacitating, nerve"],"c:17B:1":["Choking and blood agents","Blood and incapacitating agents","Nerve and choking agents"],"c:17B:2":["Shelter in place and seal the doors","Don your mask and stay put","Report it, then wait for orders"],"c:17B:4":["Natural, biological, chemical","Natural, accidental, hostile","Weather, fire, attack"],"c:17C:0":["Attack or hostile act imminent or in progress","All clear, return to normal","Severe weather watch"],"c:17C:1":["Disaster or incident imminent or in progress","All clear, return to normal","Exercise only"],"c:17C:2":["Attack probable in under 30 minutes
 MOPP 4","Attack imminent or in progress
 MOPP 2","Attack probable in under 60 minutes
 MOPP 1"],"c:17C:3":["Attack probable in under 30 minutes
 MOPP 4","Attack imminent or in progress
 MOPP 2","Attack over, CBRN or UXO present
 MOPP 4"],"c:17C:4":["Attack over, no hazards present
 MOPP 0","Attack imminent or in progress
 MOPP 4","Attack over, CBRN or UXO present
 MOPP 2"],"c:17C:5":["Mask and hood, overgarment, footwear, handwear","Footwear, overgarment, handwear, mask and hood","Overgarment, mask and hood, handwear, footwear"],"c:17C:6":["The EOC director","The unit commander","The command post controller"],"c:17C:7":["Shelter in place","Evacuate","Bomb threat"],"c:17C:8":["Overgarment and footwear covers (carry mask and gloves)","Mask only (carry the rest)","Nothing worn
 all items carried"],"c:17C:9":["Overgarment and footwear covers (carry mask and gloves)","Every item worn, including gloves","Overgarment and mask (carry footwear covers and gloves)"],"c:17D:0":["Size, Area, Location, Unit, Type, Equipment","Situation, Activity, Location, Uniform, Time, Equipment","Size, Activity, Location, Unit, Terrain, Enemy"],"c:17D:1":["Downhill and downwind","Uphill and downwind","Downhill and upwind"],"c:17D:2":["Don your mask, then run for a shelter","Report to the command post, then don your mask","Seek shelter, then sound the alarm"],"c:17D:3":["The EOC","Unit control centers","Security forces"],"c:17D:4":["M8 paper and M9 tape","M291 kit and M8 paper","M50 mask and M295 kit"],"c:17E:0":["$1,000,000, destroyed aircraft, or fatality","$2,000,000 or a lost workday injury","$5,000,000 only"],"c:17E:1":["$500,000 to under $2M, or 3+ hospitalized","$600,000 to under $2.5M, or a lost workday injury","$250,000 to under $1M"],"c:17E:2":["$50,000 to under $500,000, or lost workday injury","$60,000 to under $600,000, or a fatality","$25,000 to under $60,000"],"c:17E:3":["$20,000 to under $50,000","$60,000 to under $600,000","$10,000 to under $25,000"],"c:17E:4":["AF Form 332","DD Form 200","AF Form 1067"],"c:17E:5":["Within 72 hours","Within 7 days","By the end of the duty week"],"c:17E:6":["Within 3 duty days","Within 30 days","Within 24 hours"],"c:17E:7":["Equipment failure","Weather","Poor supervision"],"c:17E:8":["A minor lapse with no consequence","Acceptable if you're junior","Someone else's responsibility"],"c:17E:9":["Workplace hazards and flight line safety","Weapons handling and range safety","Motorcycle training only"],"c:17F:0":["Accept no risk
 decide at the lowest level
 integrate RM only in operations
 apply RM before missions","Accept necessary risk
 decide at the highest level
 integrate RM at all levels
 apply RM once per mission","Avoid all risk
 elevate every decision
 integrate RM in planning
 review RM annually"],"c:17F:1":["Assess hazards, identify hazards, develop controls and make decisions, implement controls, supervise and evaluate","Identify hazards, develop controls and make decisions, assess hazards, implement controls, supervise and evaluate","Identify hazards, assess hazards, implement controls, develop controls and make decisions, supervise and evaluate"],"c:17F:2":["Deliberate and strategic","Time critical and in depth","Planned and emergency"],"c:17F:3":["Only the mission commander","Only SNCOs and officers","Only safety representatives"],"c:17F:5":["Perception, comprehension, projection","Awareness, analysis, action","Observation, orientation, decision"],"c:17F:6":["Cost and benefit","Probability and exposure","Severity and cost"],"c:17F:7":["Every risk must be eliminated before acting","Only commanders may accept any risk","Risk decisions are made only during planning"],"c:13A:0":["Intellectual curiosity, intellectual courage, intellectual honesty","Critical thinking, creative thinking, systems thinking","Intellectual flexibility, intellectual discipline, intellectual humility"],"c:13A:1":["Scanning, planning, executing, assessing","Questioning, analyzing, deciding, acting","Observing, orienting, deciding, acting"],"c:13A:2":["Simple, Measurable, Agreed, Recorded, Tracked","Specific, Motivating, Attainable, Rewarded, Time-bound","Strategic, Measurable, Actionable, Relevant, Tested"],"c:13B:0":["People, money, equipment, facilities, time","Organization and people, training, doctrine, facilities, process","Leadership, technology, culture, budget, process"],"c:13B:1":["Doctrine, Operations, Training, Materiel, Logistics, Personnel, Facilities","Doctrine, Organization, Tactics, Maintenance, Leadership, Planning, Funding","Doctrine, Organization, Training, Manpower, Logistics, Policy, Facilities"],"c:13B:2":["Clear chain of command and strict control","Pooling expertise and resources","Standardized procedures and predictability"],"c:13B:3":["A single clear chain of command","Flexibility and worker satisfaction","Strict standardization"],"c:13C:0":["Fear, anger, denial, bargaining, acceptance","Distrust, apathy, confusion, fatigue, resistance","Uncertainty, fear, loss of status, cost, workload"],"c:13C:1":["Planning, changing, sustaining","Unfreezing, refreezing, changing","Awareness, desire, knowledge"],"c:13C:2":["Lean, Six Sigma, Agile, Total Quality Management","Lean, Kaizen, Business Process Reengineering, OODA Loop","Six Sigma, Theory of Constraints, PDCA, Balanced Scorecard"],"c:13C:3":["Quick fix, task force, strategic review","Just do it, working group, improvement project","Rapid improvement event, Six Sigma project, strategic plan"],"c:13C:4":["A program is temporary with an objective
 a project is ongoing","Both are ongoing
 projects are just bigger","A project has no set objective
 a program does"],"c:13C:5":["Unquestioning compliance","Cautious skepticism","Charismatic enthusiasm"],"c:13C:6":["Quality, people, funding","Risk, time, manpower","Quality, scope, staffing"],"c:18A:0":["Deny the enemy access to all information","Detect every threat before it reaches the base","Protect personnel from all risk"],"c:18A:1":["The MAJCOM commander","The EOC director","The command post"],"c:18A:2":["Deter","Detect","Assess"],"c:18A:3":["Arms and ammunition, fuel storage","Finance vaults and commissaries","Communications facilities and runways"],"c:18A:4":["Nuclear weapons and presidential aircraft","Command and control centers and alert aircraft","Dormitories and dining facilities"],"c:18A:5":["The fenced area inside the base perimeter","The restricted area around alert aircraft","The flight line controlled area"],"c:18B:0":["Identify threats, identify critical info, analyze vulnerabilities, assess risk, apply countermeasures","Identify critical info, analyze vulnerabilities, analyze threats, apply countermeasures, assess risk","Identify critical info, analyze threats, assess risk, apply countermeasures, monitor results"],"c:18B:1":["Difference between the standard profile and current actions","When and how long an indicator is observed","A single detectable activity"],"c:18B:2":["Sum of signatures and associations","When and how long an indicator is observed","An adversary's collection capability"],"c:18B:3":["Sum of signatures and associations","Difference between the standard profile and current actions","The number of people who know the information"],"c:18B:4":["Deny, deceive, destroy","Hide, protect, report","Conceal, mislead, encrypt"],"c:18C:0":["Serious damage","Damage","Grave damage"],"c:18C:1":["Exceptionally grave damage","Damage","Grave damage"],"c:18C:2":["Serious damage","Exceptionally grave damage","Minor damage"],"c:18C:4":["Clearance eligibility, signed SF 312, supervisor approval","Clearance eligibility, need to know, commander approval","Signed SF 312, need to know, unit assignment"],"c:18C:5":["Top Secret cover sheet","Confidential cover sheet","Activity Security Checklist"],"c:18C:6":["Secret cover sheet","Security Container Check Sheet","Classified Information Nondisclosure Agreement"],"c:18C:7":["Leave it in place and call security forces","Return it to the nearest safe","Read it to identify the owner"],"c:18C:8":["Banner lines, portion markings, declassification date","Cover sheets, banner lines, portion markings","Caveats, portion markings, page numbers"],"c:18C:9":["Unclassified info on a classified system","Personal data sent outside the unit","Any e-mail sent to the wrong person"],"c:18D:0":["10 workdays, plus one 20 workday extension","30 calendar days, no extension","20 workdays, no extension"],"c:18D:1":["The commander's approval","A FOIA request","The supervisor's verbal consent"],"c:18D:2":["Identify, Protect, Detect, Respond, Restore","Prevent, Protect, Detect, Respond, Recover","Identify, Protect, Deny, Respond, Recover"],"c:18D:3":["The base help desk, the next duty day","The unit security manager","Your supervisor, after you finish your work"],"c:18D:4":["Cryptosecurity, emission security, personnel security","Transmission security, network security, physical security","Cryptosecurity, information security, operations security"],"c:18D:5":["Insider threats","Phishing e-mails","Unauthorized physical access"],"c:18E:0":["Security Forces","The FBI","Air Force Intelligence (A2)"],"c:18E:1":["Your gym schedule","Your daily departure time only","Your choice of vehicle"],"c:18E:2":["Train security forces on new tactics","Reduce manning needs at the gate","Test Airmen's ID cards"],"c:18E:3":["Within 6 months before overseas travel","Within 30 days after arrival","Within 1 year before overseas travel"],"c:18E:4":["Damaging or destroying defense material, premises, or utilities","Collecting classified information for a foreign power","Using violence to coerce a government"],"c:18E:5":["Inciting DoD personnel to disobey or disrupt","Collecting classified information for a foreign power","Using violence to instill fear"],"c:18E:6":["Open it carefully away from others, then report it","Move it outside, then evacuate the building","Shake it gently to check it, then call security forces"],"c:19A:0":["Only during duty hours","Only on base or in uniform","Always, except while on leave"],"c:19A:1":["Written, posted, and briefed annually","Strict, flexible, and fair","Uniformly known, selectively enforced, regularly updated"],"c:19A:2":["Manuals tell what to do
 instructions tell how to","Both are nondirective guidance","Instructions apply to officers
 manuals to enlisted"],"c:19A:3":["Mandatory, punishable under Article 92","Apply only to civilians","Optional and not expected"],"c:19A:4":["Memorize, publish, inspect","Follow, ignore minor ones, report","Teach, test, waive"],"c:19B:0":["Military necessity, humanity, distinction, proportionality, restraint","Necessity, legality, distinction, proportionality, honor","Military necessity, humanity, neutrality, proportionality, honor"],"c:19B:1":["Incidental harm can't be excessive compared to the military advantage","Use only the force needed to win","Treat all prisoners humanely"],"c:19B:2":["Separate military objectives from civilians","Never attack an enemy who has surrendered","Use the same level of force the enemy uses"],"c:19B:4":["The nearest JAG only","The Red Cross","Your first sergeant only"],"c:19B:5":["Civilian contractors","All support personnel","Retired military members"],"c:19B:6":["Ruse","Espionage","Desertion"],"c:19C:1":["President Truman, 1950","President Eisenhower, 1953","President Kennedy, 1962"],"c:19C:2":["Name, rank, service number, unit","Name, rank, service number, home of record","Name, rank, date of birth, mission"],"c:19C:3":["Level A","Level B","No training required"],"c:19C:4":["Keep faith with fellow prisoners","Make every effort to escape","Give no information beyond name and rank"],"c:19C:5":["The senior officer of your own service","The longest held prisoner","Whoever the prisoners elect"],"c:20A:0":["The Unit Effectiveness Inspection (UEI)","The Management Internal Control Toolset","Wing Inspection Team exercises"],"c:20A:1":["The wing IG","The unit commander","The Wing Inspection Team"],"c:20A:2":["Managing resources, leading people, training Airmen, executing the mission","Compliance, readiness, discipline, the mission","Leading people, improving the unit, inspecting programs, executing the mission"],"c:20A:3":["IGEMS","ACES","MyVECTOR"],"c:20A:4":["Enforcers","Legal advisors","Disciplinarians"],"c:20B:1":["Only crimes punishable under the UCMJ","Only matters in your own chain of command","Nothing beyond your own complaints"],"c:20B:2":["0.05 percent or greater","0.10 percent or greater","Any measurable amount"],"c:20C:0":["The enlisted member (Article 92)","Both equally (Article 134)","The supervisor of both (Article 92)"],"c:20C:1":["Article 134","Article 15","Article 133"],"c:20C:2":["Discriminatory, sexual, bullying, hazing, retaliation, intimidation","Verbal, physical, sexual, bullying, hazing, reprisal","Discriminatory, sexual, cyber, hazing, stalking, reprisal"],"c:20C:3":["SARC, SAPR VA, commander, AFOSI","SARC, chaplain, first sergeant, healthcare personnel","Any supervisor in the chain of command"],"c:20C:4":["Only the first sergeant","Only the SARC","Security forces and the chaplain"],"c:20C:5":["30 calendar days","45 calendar days","180 calendar days"],"c:20C:7":["Advise, Defend, Prosecute","Advocate, Investigate, Protect","Represent, Report, Restore"],"c:20C:8":["The wing vice commander","The AFOSI detachment commander","The medical group commander"],"c:20D:0":["LOA, LOC, LOR","LOR, LOA, LOC","LOC, LOR, LOA"],"c:20D:1":["Beyond a reasonable doubt","Clear and convincing evidence","Probable cause"],"c:20D:2":["Three months","Twelve months","Until the next EPB"],"c:20D:3":["DAF Form 174","DAF Form 418","DAF Form 77"],"c:20D:4":["1 duty day","5 duty days","10 duty days"],"c:20D:6":["DAF Form 1058","DAF Form 77","AF Form 931"],"c:20D:7":["Honorable, general, dishonorable","Honorable, entry level, bad conduct","Honorable, general, uncharacterized"],"c:20D:8":["5 years from discharge","10 years from discharge","3 years from discharge"],"c:20D:9":["DD Form 149","DD Form 214","DAF Form 948"],"c:22A:0":["Waist to height ratio below 0.50","Abdominal circumference under 39 inches","BMI below 25"],"c:22A:1":["Every six months","With each fitness assessment","Annually in January"],"c:22A:2":["Immediate fitness failure and a UIF","6 month mandatory BCP run by the commander","A referral EPB"],"c:22A:3":["90.0","80.0","85.0"],"c:22A:4":["8","10","15"],"c:22A:5":["5 to 10 seconds, 1 to 2 repetitions","60 seconds, 1 repetition","30 to 60 seconds, 5 repetitions"],"c:22A:6":["Under 0.60","Under 0.50","Under 0.65"],"c:22B:0":["Two hours, same day","Any time within the same week","Four hours, same day"],"c:22B:1":["3 minutes","10 minutes","15 minutes"],"c:22B:2":["50","20","75"],"c:22B:3":["75 or higher, component minimums optional","70 or higher plus component minimums","80 or higher plus component minimums"],"c:22B:4":["30 days","42 days","180 days"],"c:22B:5":["AF Form 422","AF Form 1042","DAF Form 988"],"c:22C:0":["4, 9, 4","9, 4, 4","4, 4, 7"],"c:22C:1":["1:1","2:1","3:1"],"c:22C:2":["1,500 mg","3,000 mg","5,000 mg"],"c:22C:3":["2.0 L, 3.0 L","3.7 L, 2.7 L","2.7 L, 4.5 L"],"c:22C:4":["Fluid loss over 5 percent of body weight","Fluid loss over 1 percent of body weight","Any thirst at all"],"c:22C:5":["Sports drinks, milk, juice","Water and electrolyte drinks","Herbal tea and broth"],"c:22D:0":["The unit commander","The first sergeant","The member's supervisor"],"c:22D:1":["Only members charged with DUI","Members who self identify only","Only members with two or more incidents"],"c:22D:2":["25 feet
 50 feet","50 feet
 50 feet","100 feet
 200 feet"],"c:22D:3":["Completing a 30 day inpatient program","Passing three random drug tests","Staying incident free for 90 days"],"c:22D:5":["$500 million","$3.5 billion","$800 million"],"c:22D:6":["Obesity","Alcohol misuse","Physical inactivity"],"c:22D:7":["About 5 times","About 10 times","About 50 times"],"c:22E:0":["Assess, Counsel, Evaluate","Ask, Call, Evacuate","Approach, Comfort, Escort"],"c:22E:1":["Mental, Physical, Social, Financial","Mental, Physical, Emotional, Spiritual","Physical, Social, Family, Spiritual"],"c:22E:2":["Mental","Social","Physical"],"c:22E:3":["Emotional","Physical","Cognitive"],"c:22E:5":["Their full treatment notes","Nothing, ever","Diagnoses and medications"],"c:24A:0":["Stand at attention without saluting","Salute only on the last note","Salute until the flag is fully raised"],"c:24A:1":["Salute like you would in uniform","Stand at parade rest","Stand at attention with hands at your sides"],"c:24A:2":["Keep driving slowly","Stop, get out, and salute","Turn on your hazards and keep moving"],"c:24A:3":["Presidential ceremonies","Color guard at sporting events","Base gate security"],"c:24A:4":["Air, space, and cyberspace","The three enlisted tiers","Past, present, and future"],"c:24A:5":["John Philip Sousa","Irving Berlin","George M. Cohan"],"c:24B:0":["Only to foreign heads of state","Only at military funerals","Only to the President"],"c:24B:1":["Lower it directly to half staff","Raise it to half staff only","Lower to half staff, then raise to the peak at noon"],"c:24B:2":["Half staff all day","Full staff all day","Half staff after noon"],"c:24B:3":["Three paces before until three paces after","Ten paces before until ten paces after","Only as it passes directly in front"],"c:24B:5":["Speaker's left","Center rear of the platform","Audience's right"],"c:24B:6":["26 July 1947","1 August 1907","18 September 1949"],"c:24B:7":["Burying it","Cutting it into strips and recycling it","Returning it to the manufacturer"],"c:24B:8":["Post flag, 8 by 17 feet","Storm flag, 20 by 38 feet","Garrison flag, 10 by 19 feet"],"c:24B:9":["Post flag","Garrison flag","Field flag"],"c:24B:10":["At the foot, over the right shoulder","Centered on the casket","At the head, over the right shoulder"],"c:24C:0":["The senior member","Whoever sees the other first","Officers always salute first"],"c:24C:1":["On the senior's right","One pace behind the senior","Directly in front of the senior"],"c:24C:2":["Senior first
 junior enters last and exits first","Junior first
 junior exits first","Senior first
 senior exits first"],"c:24C:3":["Whenever you meet an officer","Never indoors","When the national anthem plays indoors"],"c:24C:6":["Everyone in the formation","Only the right flank member","Only the guidon bearer"],"c:24C:7":["Any O-6 and above","Any CMSgt","Anyone visiting from another base"],"c:24D:0":["End of the official duty day","Lights out","A mandatory formation"],"c:24D:1":["The command chief","The base honor guard","The MAJCOM commander"],"c:24D:2":["First duty day after the effective date","The first Friday of the month","The member's birthday"],"c:24D:3":["Dining in: spouses and guests welcome. Dining out: military only","Both are military only","Dining in: formal. Dining out: casual"],"c:24D:4":["The Airman's Medal","The Pitsenbarger Award","The Enlisted Excellence Award"],"c:24D:5":["Any SNCO","Only the unit commander","Only a chaplain"],"c:24D:6":["All first sergeants","The CSAF and MAJCOM commanders","The base honor guard"],"c:24D:7":["The officer oath. The enlisted oath doesn't","Both oaths include it","Neither oath includes it"],"c:24E:0":["At least three, no more than five","Exactly three","At least two, no more than six"],"c:24E:1":["30 inches","18 inches","36 inches"],"c:24E:2":["60 to 80 steps per minute","120 to 140 steps per minute","80 to 100 steps per minute"],"c:24E:3":["6 inches","18 inches","24 inches"],"c:24E:5":["First rank","Second rank","Third rank"],"c:24E:6":["Preparatory","Informational","Command of execution"],"c:24E:7":["Supplementary","Preparatory","Mass command"],"c:24E:8":["Supplementary command","Informational command","Two part command"],"c:24F:0":["National Museum of the USAF, Wright-Patterson AFB","Enlisted Heritage Hall, JBSA Lackland","Air Force Enlisted Village, Shalimar, Florida"],"c:24F:1":["Washington, DC","Colorado Springs, Colorado","Dayton, Ohio"],"c:24F:2":["18 September 2006, President George W. Bush","14 October 2001, President George W. Bush","11 November 2006, SecDef Donald Rumsfeld"],"c:24F:3":["200, 230, 270 feet","201, 231, 300 feet","150, 201, 231 feet"],"c:24F:4":["CMSAF Paul W. Airey","CMSAF Thomas N. Barnes","CMSAF Robert D. Gaylor"],"c:24F:5":["Honor","Integrity","Sacrifice"],"c:5C:9":["USSPACECOM","SOUTHCOM","TRANSCOM"],"c:14C:0":["Directive","Combined","Formal"],"c:22A:7":["A Letter of Counseling for exceeding the standard","Removal from promotion eligibility","A referral EPB"],"c:24C:4":["Yes, always salute officers while in PT gear","No, never salute in PT gear","Only when reporting to an officer indoors"]}

ITEMS.forEach(it=>{if(it.kind==="c"&&CARDW[it.id])it.wrong=CARDW[it.id]})

const recallOK=(typed,a)=>{const x=nums(typed),y=nums(a)
return x.length===y.length&&x.every((v,i)=>v===y[i])}

function makeQ(it,noRecall,noMirror){
  /* Facts you've gotten right twice in a row sometimes come back reshaped, so recognizing the wording isn't enough */
  if(!noRecall&&!noMirror&&st.mirror!==false&&/11$/.test(st.hist[it.id]||"")&&Math.random()<.35){const m=mirrorQ(it)
if(m)return m}
  if(it.kind==="m")return{it,q:it.q,opts:shuffle([{t:it.a,ok:true},...it.wrong.map(t=>({t,ok:false}))]),why:it.why}

  const sh=shapeOf(it.a)

  if(/^(yes|no)\b/i.test(it.a)){const yes=/^yes/i.test(it.a)
return{it,q:it.q,opts:[{t:"Yes",ok:yes},{t:"No",ok:!yes}],why:it.a.replace(/^(yes|no)\b[.,
]?\s*/i,"")}}
  if(st.recall&&!noRecall&&recallable(it))return{it,q:it.q,recall:true,opts:[{t:it.a,ok:true}],why:""}

  if(it.wrong&&it.wrong.length)return{it,q:it.q,opts:shuffle([{t:it.a,ok:true},...it.wrong.map(t=>({t,ok:false}))]),why:it.why}

  const pool=ITEMS.filter(x=>x.kind==="c"&&x.a!==it.a&&!/^(yes|no)\b/i.test(x.a)&&x.a.length<160).map(x=>{const s=shapeOf(x.a)
return{t:x.a,sc:(x.lid===it.lid?3:x.ch===it.ch?1.8:0)+(s.num===sh.num?1.5:0)+(s.money===sh.money?1.5:0)-Math.abs(s.words-sh.words)*.25-Math.abs(s.len-sh.len)/30+Math.random()*1.6}}).sort((a,b)=>b.sc-a.sc)

  const got=[]
for(const p of pool){if(got.length>=3)break
if(!got.includes(p.t)&&p.t.toLowerCase()!==it.a.toLowerCase())got.push(p.t)}
  return{it,q:it.q,opts:shuffle([{t:it.a,ok:true},...got.map(t=>({t,ok:false}))]),why:it.why}}

/* ================= WORLD MAP ================= */
const T=16,MW=56,MH=32

const BUILD=[
 {id:"bmt",n:"BMT Hall",x:2,y:22,w:6,h:4,door:"top",col:"#4A6FA5",roof:"#2C4A7A",chs:[0],desc:"Where every Airman starts. Learn how the 2026 PFE works before you fight anything else."},
 {id:"heritage",n:"Heritage Hall",x:2,y:2,w:7,h:4,door:"bottom",col:"#8C6A4A",roof:"#5E4430",chs:[1,24],desc:"Core values, the Airman's Creed, the flag, and every salute rule you were ever unsure about."},
 {id:"hq",n:"Wing HQ",x:10,y:2,w:6,h:4,door:"bottom",col:"#7A8796",roof:"#4C5866",chs:[5,19],desc:"Chain of command, combatant commands, the law of war, and the Code of Conduct."},
 {id:"mpf",n:"MPF",x:20,y:2,w:6,h:4,door:"bottom",col:"#6B8F71",roof:"#3F5E45",chs:[8,9,11],desc:"Feedback, awards, promotions, leave, and benefits. Paperwork bosses live here."},
 {id:"pme",n:"PME Center",x:27,y:2,w:7,h:4,door:"bottom",col:"#9B7BB5",roof:"#664B80",chs:[7,14,15],desc:"Enlisted force structure, PME, leadership, mentoring, and how to write and brief."},
 {id:"fin",n:"Finance",x:2,y:8,w:5,h:3,door:"bottom",col:"#3E8E8C",roof:"#22615F",chs:[12],desc:"Pay, allowances, travel, resources, and fraud, waste, and abuse."},
 {id:"orderly",n:"Orderly Room",x:8,y:8,w:6,h:3,door:"bottom",col:"#C9A227",roof:"#8E7016",chs:[],rush:true,desc:"Papa's Pizzeria, but it's the CSS. Airmen line up with problems. Work the tickets before they lose patience."},
 {id:"sq",n:"Squadron",x:21,y:8,w:6,h:3,door:"bottom",col:"#A44A3F",roof:"#6E2E27",chs:[20],desc:"The First Sergeant's office. Inspections, complaints, relationships, and discipline."},
 {id:"gym",n:"Fitness Center",x:28,y:8,w:6,h:3,door:"bottom",col:"#3D7A4F",roof:"#255033",chs:[22],desc:"Fitness program, nutrition, substance use, and resilience."},
 {id:"eoc",n:"Readiness EOC",x:2,y:16,w:6,h:4,door:"top",col:"#5F6B3A",roof:"#3C4523",chs:[17,18],desc:"Alarms, MOPP, mishaps, risk management, OPSEC, and classified info."},
 {id:"clinic",n:"Clinic",x:9,y:17,w:5,h:3,door:"top",col:"#D9DEE8",roof:"#C0392B",chs:[],clinic:true,desc:"Free full heal. The doc also treats your wounds: every question you missed lands here until you get it right on three different days."},
 {id:"bx",n:"BX",x:21,y:17,w:5,h:3,door:"top",col:"#2F5D9E",roof:"#1D3E6E",chs:[],shop:true,desc:"Supplies, gear, uniforms, and the pet aisle. Spend your per diem."},
 {id:"lounge",n:"NCO Lounge",x:27,y:17,w:6,h:3,door:"top",col:"#6E4A3A",roof:"#4A2F24",chs:[],sjt:true,desc:"The situational judgment arena. Pick the most and least effective move."},
 {id:"lib",n:"Library",x:27,y:22,w:6,h:3,door:"top",col:"#7D5A50",roof:"#553B34",chs:[],lib:true,desc:"Brain dump sheet and sequence drills."},
 {id:"board",n:"Promotion Board",x:9,y:22,w:6,h:4,door:"top",col:"#22264A",roof:"#FFC93C",chs:[],board:true,desc:"The final test. 80 items, scored like the real thing. Your target is 90."},
 {id:"spire",n:"The Spire",x:3,y:28,w:5,h:3,door:"top",col:"#3B2A5A",roof:"#7C3AED",chs:[],spire:true,short:true,desc:"A roguelite climb. Doctrines, elites, and the Gremlin General at the top."},
 {id:"desk",n:"Inspection Desk",x:10,y:28,w:5,h:3,door:"top",col:"#5A4A3A",roof:"#B45309",chs:[],desk:true,short:true,desc:"Stamp memos. Catch the forged AFH 1 facts before the shift clock runs out."},
 {id:"motor",n:"Motor Pool",x:29,y:28,w:5,h:3,door:"top",col:"#3F4A28",roof:"#E8C547",chs:[],motor:true,short:true,desc:"Bikes, carts, hoverboards, a jetpack, and a teleporter. Get around base in style."},
 {id:"hangar",n:"Hangar 13",x:20,y:28,w:7,h:3,door:"top",col:"#4E5566",roof:"#B03A2E",chs:[],gauntlet:true,short:true,desc:"Every question you ever missed, one after another. Bet your per diem and ride the multiplier. One miss and the house keeps it."},
 /* East District: the learning modes, each in its own building */
 {id:"drill",n:"Drill Hall",x:37,y:2,w:6,h:4,door:"bottom",col:"#B45309",roof:"#7C2D12",chs:[],drill:true,desc:"Power Drills. Fifteen questions, choices hidden until you call it."},
 {id:"studio",n:"Quiz Night",x:46,y:2,w:7,h:4,door:"bottom",col:"#4C1D95",roof:"#FACC15",chs:[],quiz:true,desc:"The game-show board, hosted by CMSgt (ret) Hale."},
 {id:"brief",n:"Briefing Room",x:37,y:8,w:6,h:3,door:"bottom",col:"#1E3A5F",roof:"#38BDF8",chs:[],brief:true,desc:"Teach it back. Explain a lesson, then score yourself against its key points."},
 {id:"comm",n:"Assessment",x:46,y:8,w:6,h:3,door:"bottom",col:"#0F766E",roof:"#5EEAD4",chs:[],assess:true,desc:"Your Knowledge Map: what you know, what's shaky, and what you keep missing. Take the assessment here."},
 {id:"bunker",n:"Survival Bunker",x:37,y:17,w:6,h:3,door:"top",col:"#3F3F46",roof:"#DC2626",chs:[],surv:true,desc:"Last Airman Standing. Three hearts, every chapter, sudden death."},
 {id:"chapel",n:"Chapel",x:46,y:17,w:5,h:3,door:"top",col:"#E7E5E4",roof:"#6D28D9",chs:[],chapel:true,desc:"Lights Out and Reveille. Close out the day and let sleep lock it in."}
]

const NPCS=[
 {id:"boone",n:"MTI Sgt Boone",x:16,y:21,c:"#2E5E3E",hat:true,lines:["Listen up, trainee! Walk with the arrows. Hit A to talk, read signs, and open doors.","Start at BMT Hall, down and to the left. Beat The Proctor and you'll know exactly how this test works.","Tall grass is the training range. Gremlins jump out of it. Each one is a pop quiz."],quest:"q1"},
 {id:"rivera",n:"SSgt Rivera",x:23,y:20,c:"#3E6E8C",lines:["Group study for the PFE is prohibited. Article 92. So this is a conversation about the weather.","The weather says: fight on the range. Five wins and I'll hook you up."],quest:"q2"},
 {id:"okafor",n:"MSgt Okafor",x:26,y:12,c:"#8C3E3E",lines:["I'm the First Sergeant. Bosses guard every building. Beat one and you earn its ribbon.","Bring me a rack of ribbons and we'll talk rewards."],quest:"q3"},
 {id:"marsh",n:"TSgt Marsh",x:12,y:12,c:"#C9A227",lines:["The Orderly Room line is out the door again. Grab a desk and work tickets.","Dial the right number, route to the right office, and don't let anyone's patience run out."],quest:"q4"},
 {id:"hayes",n:"Capt Doc Hayes",x:13,y:16,c:"#E8E8E8",lines:["Every miss you make turns into a wound. Wounds heal when you get the question right three times on different days.","That's spaced repetition. It's the most proven way to make facts stick."],quest:"q5"},
 {id:"ruiz",n:"Chaplain Ruiz",x:32,y:16,c:"#4A3A6E",lines:["SJT tip: life and safety come first. Then handle it at the lowest level that fits, privately, before you go formal.","Don't do your Airman's job for them. Don't toss a first time problem straight to the shirt either."],quest:"q6"},
 {id:"tate",n:"Ms. Tate",x:33,y:21,c:"#A0522D",lines:["Test writers love swapping steps two and three. Drill your sequences here.","The brain dump sheet has every number you can't afford to blank on."],quest:"q7"},
 {id:"bell",n:"CMSgt Bell",x:14,y:21,c:"#22264A",hat:true,lines:["The Promotion Board scores you like the real PFE. PFE only floor is 45.","You're not aiming for the floor. You're aiming for 90."],quest:"q9"},
 {id:"vega",n:"SSgt Vega",x:10,y:21,c:"#7A1F2B",get lines(){const rv=rivalScore()
return ["Oh, you're testing this cycle too? Cute. I put up a "+rv+"% on the Promotion Board today.","I do my reps every single day. Tomorrow I'll be at "+Math.min(93,rv+4)+"%. Try to keep up.",st.rival.beat>=rv?"...Fine. You beat me today. Enjoy it while it lasts.":"Your readiness is "+readiness()+"%. Mine's higher. Just saying."]}},
 {id:"vet",n:"Retired MSgt Cruz",x:6,y:12,c:"#5A5A5A",lines:["Back in my day the test had 100 questions. Now it's 80: 60 knowledge, then the judgment scenarios start at 61.","Don't trust every study guide you find. If it's not in AFH 1, it's not on your test."]},
 {id:"kennel",n:"SSgt Ndiaye",x:20,y:16,c:"#5A6B3A",lines:["I run the kennel. The BX pet aisle has a few recruits looking for a handler.","Rex takes a hit for you, Whiskers finds cash, the goose boosts XP, and the falcon sharpens your crits.","Face your pet and press A. They have things to say."],quest:"q11"},
 {id:"cook",n:"Amn Patel",x:27,y:12,c:"#C0392B",lines:["I'm on the Fitness Center line. Composite 75 to 89.99 is satisfactory. 90 is excellent.","Same number you want on the PFE. Funny how that works."]}
]

const SIGNS=[{x:16,y:24,t:"WELCOME TO SPRINT AFB. Home of the Road to SSgt. Test date: 27 Oct 2026."},{x:19,y:12,t:"North: Heritage Hall, Wing HQ, MPF, PME Center. Bosses guard every building."},{x:19,y:20,t:"TRAINING RANGE. Gremlins in the tall grass. Each battle is a pop quiz from what you've studied. Beat one, then throw a capture net to add it to your Gremlin Dex."},{x:8,y:15,t:"Coffee machines save your game and refill your HP. Ask anyone who's pulled a mid shift."},{x:16,y:28,t:"HANGAR 13. Every question you ever missed is waiting inside. Bet your per diem. Double or nothing."}]

const COFFEE=[{x:15,y:15},{x:20,y:7},{x:26,y:25}]

const CHESTS=[{id:"c1",x:1,y:12,loot:["intel",1]},{id:"c2",x:34,y:20,loot:["mre",1]},{id:"c3",x:34,y:7,loot:["hook",2]},{id:"c4",x:1,y:26,loot:["wingman",1]},{id:"c5",x:25,y:26,loot:["coffee",3]}]

SIGNS.push({x:43,y:12,t:"EAST DISTRICT. Drill Hall, Quiz Night, Briefing Room, Assessment Center, Survival Bunker, and the Chapel. Every building here trains recall."},{x:36,y:22,t:"EAST RANGE. More tall grass, more gremlins."})

COFFEE.push({x:53,y:22})
CHESTS.push({id:"c6",x:54,y:2,loot:["intel",3]},{id:"c7",x:54,y:29,loot:["mnet",1]},{id:"c8",x:36,y:30,loot:["wingman",3]})

let MAP=[]

function buildMap(){MAP=Array.from({length:MH},()=>Array(MW).fill("."))

  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<MW&&y<MH)MAP[y][x]=v}

  for(let x=0
x<MW
x++){set(x,0,"#")
set(x,MH-1,"#")}for(let y=0
y<MH
y++){set(0,y,"#")
set(MW-1,y,"#")}
  for(let x=20
x<=25
x++)for(let y=21
y<=26
y++)set(x,y,",")
for(let x=37
x<=42
x++)for(let y=23
y<=28
y++)set(x,y,",")
for(let x=47
x<=53
x++)for(let y=24
y<=28
y++)set(x,y,",")

  for(let x=29
x<=34
x++)for(let y=11
y<=15
y++)set(x,y,",")

  for(let x=1
x<=6
x++)for(let y=26
y<=26
y++)set(x,y,",")

  for(let x=1
x<MW-1
x++){set(x,13,"=")
set(x,14,"=")}
  for(let y=1
y<MH-1
y++){set(17,y,"=")
set(18,y,"=")}for(let y=1
y<MH-1
y++){set(44,y,"=")
set(45,y,"=")}
  set(17,MH-1,"=")
set(18,MH-1,"=")

  BUILD.forEach(b=>{for(let x=b.x
x<b.x+b.w
x++)for(let y=b.y
y<b.y+b.h
y++)set(x,y,"B")
const dx=b.x+Math.floor(b.w/2)
const dy=b.door==="bottom"?b.y+b.h-1:b.y
b.dx=dx
b.dy=dy
set(dx,dy,"D")

    const step=b.door==="bottom"?1:-1
let y=dy+step
while(y>0&&y<MH-1&&MAP[y][dx]!=="="&&!(b.short&&MAP[y][dx]!==".")){if(MAP[y][dx]==="."||MAP[y][dx]===",")set(dx,y,"-")
y+=step}})

  for(let x=19
x<23
x++)set(x,27,"-")

  [[30,29],[33,28],[2,29],[6,30],[10,28],[14,30],[34,30],[28,30]].forEach(([x,y])=>{if(MAP[y][x]===".")set(x,y,"#")})

  [[9,7],[16,7],[19,7],[26,7],[1,20],[8,20],[15,20],[19,24],[26,20],[34,25],[34,3],[26,5],[16,9],[19,10],[7,11],[14,10],[1,7],[27,11],[15,26],[19,26]].forEach(([x,y])=>{if(MAP[y][x]===".")set(x,y,"#")})

  [[36,3],[36,9],[43,3],[54,6],[54,11],[36,16],[43,20],[54,16],[52,20],[47,22],[54,24],[40,30],[50,30],[54,30],[36,26],[43,26]].forEach(([x,y])=>{if(MAP[y]&&MAP[y][x]===".")set(x,y,"#")})
SIGNS.forEach(s=>set(s.x,s.y,"S"))
COFFEE.forEach(c=>set(c.x,c.y,"C"))
CHESTS.forEach(c=>set(c.x,c.y,"T"))
set(19,16,"F")}
buildMap()

const solid=t=>"#BSCTF".includes(t)

function npcAt(x,y){return NPCS.find(n=>n.x===x&&n.y===y&&npcHere(n))}
/* NPCs stroll near their posts and look around. They never stand on or next to a door, never step next to you,
   and the BMT crew holds position so the BMT door pocket stays open. */
const NSTILL=["vega","bell","boone"]

function doorAdj(x,y){for(const[dx,dy]of[[0,0],[0,1],[0,-1],[1,0],[-1,0]]){const r=MAP[y+dy]&&MAP[y+dy][x+dx]
if(r==="D")return true}return false}
function npcTick(t){if(dlgOpen)return
for(const n of NPCS){if(n.hx==null){n.hx=n.x
n.hy=n.y
n.nt=t+1500+Math.random()*4000}
  if(t<n.nt)continue
n.nt=t+2500+Math.random()*4500

  if(Math.random()<.35||NSTILL.includes(n.id)||!npcHere(n)){n.dir=["down","left","right","up"][Math.floor(Math.random()*4)]
continue}
  const D=[[0,1,"down"],[0,-1,"up"],[-1,0,"left"],[1,0,"right"]][Math.floor(Math.random()*4)]
const nx=n.x+D[0],ny=n.y+D[1]

  if(Math.abs(nx-n.hx)>2||Math.abs(ny-n.hy)>2||nx<1||ny<1||nx>=MW-1||ny>=MH-1)continue

  if(solid(MAP[ny][nx])||MAP[ny][nx]==="-"||doorAdj(nx,ny)||Math.abs(nx-P.x)+Math.abs(ny-P.y)<=1||NPCS.some(o=>o!==n&&o.x===nx&&o.y===ny))continue

  n.fx=n.x
n.fy=n.y
n.mt=t
n.x=nx
n.y=ny
n.dir=D[2]}}
const npcPos=(n,t)=>{if(n.mt==null||t-n.mt>=320)return[n.x,n.y]
const k=(t-n.mt)/320
return[n.fx+(n.x-n.fx)*k,n.fy+(n.y-n.fy)*k]}

/* Each chat brings one new line and one PFE fact from their chapter. Facts you've missed come up first,
   then ones you haven't locked in, then new ones. A quick question gives you a beat to answer before they say it. */
function npcLesson(n,k){const fr=FRIENDS[n.id]
if(!fr)return[]
const pool=ITEMS.filter(it=>it.ch===fr.ch&&it.q.length<150&&it.a.length<130&&!/^(yes|no)\b/i.test(it.a))
if(!pool.length)return[]

  const wd=pool.filter(it=>st.w[it.id]),sh=pool.filter(it=>st.seen[it.id]&&!mxLocked(it.id)),nw=pool.filter(it=>!st.seen[it.id])

  const src=wd.length&&k%2===1?wd:sh.length&&k%3!==0?sh:nw.length?nw:pool
const it=src[(k*7+3)%src.length]
const who=n.n,q=it.q.replace(/\s*\(\d+\.\d+\.?\)\s*/g," ").trim()

  const aid=(memAid(it,null).find(x=>x.k!=="Lesson hook")||{}).t

  const F=[()=>[{who,t:"Pop quiz, since you're here. "+q},{who,t:"It's “"+it.a+".” Got it before I said it?"}],
    ()=>[{who,t:(wd.includes(it)?"Word is you missed this one. ":"Quick one. ")+q},{who,t:it.a+"."+(aid?" How I remember it: "+aid:"")}],
    ()=>[{who,t:"Ever get asked this? "+q},{who,t:"Answer: "+it.a+". Say it back to yourself once."}]]

  return F[k%3]()}

function blocked(x,y){if(x<0||y<0||x>=MW||y>=MH)return true
const t=MAP[y][x]
if(t==="D")return false
return solid(t)||!!npcAt(x,y)}

/* ================= WORLD RENDER ================= */
const cv=$("#cv")
let cx=cv.getContext("2d")

let VW=11,VH=9,SC=2,dpr=1

function sizeCanvas(){const w=$("#stage").clientWidth
dpr=Math.min(2,window.devicePixelRatio||1)
VW=w<420?11:w<520?13:15
const tile=Math.floor(w/VW)
const h=Math.min(Math.floor(innerHeight*.5),tile*11)
VH=Math.max(7,Math.floor(h/tile))

  cv.style.height=(tile*VH)+"px"
cv.width=Math.round(w*dpr)
cv.height=Math.round(tile*VH*dpr)
SC=(tile*dpr)/T
cx.imageSmoothingEnabled=false}
const hash=(x,y)=>((x*73856093)^(y*19349663))>>>0

function drawTile(t,x,y,px,py,s){
  const S=T*s
const r=(a,b,c,d,col)=>{cx.fillStyle=col
cx.fillRect(px+a*s,py+b*s,c*s,d*s)}

  const M=MAPTH[st.theme.map]||MAPTH.day

  if(t==="."||t==="S"||t==="C"||t==="T"||t==="F"||t==="#"){r(0,0,16,16,M.g)
const h=hash(x,y)
if(h%5===0){r(h%13,(h>>4)%13,1,1,M.g2)
r((h>>8)%13,(h>>12)%13,1,1,M.g3)}}
  if(t===","){r(0,0,16,16,M.tall)
const h=hash(x,y)
for(let i=0
i<4
i++){const bx=(h>>(i*5))%13+1,by=(h>>(i*3+2))%10+4
r(bx,by,1,3,M.blade)
r(bx+1,by-1,1,3,M.blade)}}
  if(t==="="){r(0,0,16,16,M.road)
if((x===17||x===18)&&y!==13&&y!==14){if(y%2===0)r(x===17?15:0,4,1,6,M.line)}else if(y===13||y===14){if(x%2===0)r(4,y===13?15:0,6,1,M.line)}}
  if(t==="-"){r(0,0,16,16,M.path)
r(0,0,16,1,M.path2)}
  if(t==="#"){if(HD()){cx.fillStyle="rgba(0,0,0,.25)"
cx.beginPath()
cx.ellipse(px+10*s,py+15*s,7*s,2.6*s,0,0,7)
cx.fill()}r(6,10,4,6,M.trunk)
cx.fillStyle=M.t1
cx.beginPath()
cx.arc(px+8*s,py+7*s,7*s,0,Math.PI*2)
cx.fill()
cx.fillStyle=M.t2
cx.beginPath()
cx.arc(px+6*s,py+5*s,3.5*s,0,Math.PI*2)
cx.fill()}
  if(t==="S"){r(7,8,2,8,"#6B4A2B")
r(2,3,12,7,"#D9C9A3")
r(2,3,12,1,"#8C6A4A")
r(4,5,8,1,"#6B4A2B")
r(4,7,6,1,"#6B4A2B")}
  if(t==="C"){r(3,2,10,14,"#B03A2E")
r(5,4,6,4,"#1A1A1A")
r(5,10,6,3,"#E8E8E8")
r(7,11,2,2,"#6B4A2B")}
  if(t==="T"){const open=st.chests.includes((CHESTS.find(c=>c.x===x&&c.y===y)||{}).id)
r(2,6,12,9,open?"#5A4A3A":"#8C5A2B")
r(2,6,12,2,open?"#3A2E24":"#B07A3A")
r(7,9,2,2,"#FFC93C")}
  if(t==="F"){r(7,0,2,16,"#C0C4CC")
r(9,1,6,4,"#B22234")
r(9,2,6,1,"#FFFFFF")
r(9,1,3,2,"#3C3B6E")}
}
function drawBuilding(b,ox,oy,s){const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s,H=b.h*T*s
if(HD())hdShadow(px,py,W,H,s)

  cx.fillStyle=b.col
cx.fillRect(px,py,W,H)
cx.fillStyle=b.roof
cx.fillRect(px,py,W,6*s)
cx.fillRect(px,py+H-2*s,W,2*s)

  cx.fillStyle="rgba(255,255,255,.08)"
cx.fillRect(px,py+6*s,W,2*s)

  for(let i=0
i<b.w
i++){if(b.x+i===b.dx)continue
const wy=py+(b.door==="bottom"?18:H/s-14)*s,lit=HD()&&isNight()
cx.fillStyle=lit?"#FFD98A":"#9FC4E8"
cx.fillRect(px+(i*T+4)*s,wy,8*s,6*s)
if(lit)HDL.push([px+(i*T+8)*s,wy+3*s])
cx.fillStyle="rgba(0,0,0,.2)"
cx.fillRect(px+(i*T+4)*s,py+(b.door==="bottom"?18:H/s-14)*s,8*s,1*s)}
  const dpx=(b.dx*T-ox)*s,dpy=(b.dy*T-oy)*s
cx.fillStyle="#3A2516"
cx.fillRect(dpx+3*s,dpy+(b.door==="bottom"?4:0)*s,10*s,12*s)
cx.fillStyle="#FFC93C"
cx.fillRect(dpx+10*s,dpy+(b.door==="bottom"?10:6)*s,1.5*s,1.5*s)

  if(HD())hdGloss(px,py,W,H)
const fs=Math.max(7,Math.round(5.5*s))
cx.font=HD()?`700 ${Math.round(fs*1.3)}px "Chakra Petch", sans-serif`:`${fs}px "Press Start 2P", monospace`
cx.textAlign="center"
cx.textBaseline="middle"
const lab=b.n.toUpperCase()
cx.fillStyle="rgba(0,0,0,.45)"
cx.fillText(lab,px+W/2+s,py+3.5*s+s)
cx.fillStyle="#FFFFFF"
cx.fillText(lab,px+W/2,py+3.5*s)

  if(b.chs.length&&b.chs.filter(c=>ROUTE.includes(c)).every(chDone)){cx.fillStyle="#FFC93C"
cx.fillRect(px+W-9*s,py+8*s,6*s,6*s)
cx.fillStyle="#1A1300"
cx.fillRect(px+W-7*s,py+10*s,2*s,2*s)}}
/* Who looks like what: skin (k), hair color (h), hair style (s). Buns and braids follow dress-and-appearance rules for anyone in uniform. */
const NLOOK={boone:{k:"#8D5524",h:"#141414",s:"fade"},rivera:{k:"#C68642",h:"#3B2416",s:"bun"},okafor:{k:"#5C3A21",h:"#141414",s:"braid"},marsh:{k:"#F1C27D",h:"#C9A45C",s:"bun"},
 hayes:{k:"#C68642",h:"#1A1A1A",s:"short"},ruiz:{k:"#A0703A",h:"#2B1B10",s:"short"},tate:{k:"#E0AC69",h:"#8A3B1E",s:"long"},bell:{k:"#5C3A21",h:"#9A9A9A",s:"bun"},
 vega:{k:"#A0703A",h:"#141414",s:"braid"},vet:{k:"#8D5524",h:"#B8B8B8",s:"bald"},kennel:{k:"#3B2219",h:"#141414",s:"curly"},cook:{k:"#A0703A",h:"#141414",s:"short"},
 lee:{k:"#F1C27D",h:"#5A3A1E",s:"short"},torres:{k:"#C68642",h:"#1A1A1A",s:"bun"},brooks:{k:"#5C3A21",h:"#141414",s:"fade"},shah:{k:"#A0703A",h:"#141414",s:"braid"},
 rollins:{k:"#F3D3B5",h:"#B5562B",s:"short"},walsh:{k:"#F3D3B5",h:"#D8B45A",s:"bun"},mensah:{k:"#3B2219",h:"#141414",s:"fade"},cole:{k:"#E0AC69",h:"#5A3A1E",s:"short"},
 zhao:{k:"#F1C27D",h:"#141414",s:"bun"},ortiz:{k:"#C68642",h:"#8A8A8A",s:"short"},grant:{k:"#5C3A21",h:"#1A1A1A",s:"curly"},hale:{k:"#F3D3B5",h:"#E8E8E8",s:"bald"}}

function hairOf(r,lk,b,dir){const c=lk.h
switch(lk.s){
  case "bald":r(5,4-b,1,2,c)
r(10,4-b,1,2,c)
break

  case "fade":r(5,2-b,6,1,c)
r(5,3-b,1,1,c)
r(10,3-b,1,1,c)
break

  case "curly":r(4,1-b,8,3,c)
r(4,4-b,1,2,c)
r(11,4-b,1,2,c)
break

  case "bun":r(5,2-b,6,2,c)
r(5,4-b,1,2,c)
r(10,4-b,1,2,c)
r(6,0-b,4,2,c)
break

  case "braid":r(5,2-b,6,2,c)
r(5,4-b,1,2,c)
r(10,4-b,1,2,c)
r(dir==="left"?11:4,5-b,1,5,c)
break

  case "long":r(4,2-b,8,2,c)
r(4,4-b,1,6,c)
r(11,4-b,1,6,c)
break

  default:r(5,2-b,6,2,c)}}
function drawPerson(px,py,s,shirt,dir,frame,hat,skin="#8D5524",lk){const r=(a,b,c,d,col)=>{cx.fillStyle=col
cx.fillRect(px+a*s,py+b*s,c*s,d*s)}
const bob=frame?1:0

  if(HD()){cx.fillStyle="rgba(0,0,0,.3)"
cx.beginPath()
cx.ellipse(px+8*s,py+15.5*s,5*s,1.8*s,0,0,7)
cx.fill()}else r(4,15,8,1,"rgba(0,0,0,.25)")

  r(4,9-bob,8,5,shirt)
r(3,10-bob,1,3,shirt)
r(12,10-bob,1,3,shirt)

  r(5,14-bob,2,2,"#2B2B2B")
r(9,14-bob,2,2,"#2B2B2B")
if(frame){r(5,14,2,2,"#2B2B2B")
r(9,13,2,2,"#2B2B2B")}
  r(5,3-bob,6,6,skin)
if(lk)hairOf(r,lk,bob,dir)
else r(5,2-bob,6,2,hat?"#3D4A2F":"#1A1A1A")
if(hat){r(5,2-bob,6,2,"#3D4A2F")
r(4,3-bob,8,1,"#3D4A2F")}
  if(dir==="down"){r(6,5-bob,1,1,"#111")
r(9,5-bob,1,1,"#111")}if(dir==="left")r(6,5-bob,1,1,"#111")
if(dir==="right")r(9,5-bob,1,1,"#111")}
const UNI={ocp:{s:"#7A7556",p:"#6B6648",d:"#5E5A40"},pt:{s:"#2B3A67",p:"#1E2A4A",d:"#E8C547"},blues:{s:"#1F3A68",p:"#1A2C4E",d:"#C0C4CC"},flight:{s:"#5E6B3A",p:"#55613A",d:"#2C7AD6"},mess:{s:"#14213D",p:"#14213D",d:"#FFFFFF"},ghillie:{s:"#4F6B2F",p:"#3F5A26",d:"#7E9B45"},sweater:{s:"#B22234",p:"#1E2A4A",d:"#2E8B57"},gold:{s:"#C9A227",p:"#A8861A",d:"#FFF2B0"},passjk:{s:"#1D3E8C",p:"#14213D",d:"#FFC93C"},nightops:{s:"#1B1F24",p:"#111418",d:"#00F0FF"}}

const HATC={patrol:"#3D4A2F",ball:"#1D3E8C",beret:"#7A1F2B",crown:"#FFC93C",goldberet:"#C9A227",helmet:"#4A5040"}

Object.assign(UNI,{abu:{s:"#6E7480",p:"#5D636E",d:"#3F4652"},dcu:{s:"#C9B58A",p:"#B8A47A",d:"#8C7652"},coveralls:{s:"#3E5A7A",p:"#3E5A7A",d:"#D0D4DA"},scrubs:{s:"#3E8E8A",p:"#3E8E8A",d:"#2F6E6B"},
 parka:{s:"#56603E",p:"#4A5236",d:"#E6DECB"},sf:{s:"#7A7556",p:"#6B6648",d:"#33382D"},turnout:{s:"#B8962E",p:"#A6852A",d:"#DCE85A"},a2:{s:"#6B3E22",p:"#4A4A52",d:"#3A2214"},
 honor:{s:"#14213D",p:"#14213D",d:"#E8EEF7"},ussf:{s:"#3A3F4A",p:"#2B2F38",d:"#C0C4CC"},dragon:{s:"#6B1F2B",p:"#3A1016",d:"#FFC93C"},astro:{s:"#E8EEF7",p:"#D0D6E0",d:"#B22234"},ghost:{s:"#9AA3B5",p:"#7A8294",d:"#C9D3E6"}})

Object.assign(HATC,{wheel:"#1A2C4E",wedge:"#1F3A68",boonie:"#7A7556",beanie:"#222428",headset:"#2E3238",firehat:"#B22234",santa:"#C8102E",viking:"#8C8C8C"})

/* Extra detail pixels for the new uniforms and covers
 r() already includes the walk bob. */
const UNIDRAW={
 abu:(r,u)=>{r(5,10,1,1,u.d)
r(8,11,2,1,u.d)
r(10,9,1,1,u.d)
r(6,12,1,1,"#8A8F7A")
r(11,11,1,1,"#8A8F7A")},
 dcu:(r,u)=>{r(5,10,2,1,u.d)
r(9,12,2,1,u.d)
r(7,11,1,1,"#6E5A3A")
r(10,9,1,1,"#E2D3AE")},
 coveralls:(r,u)=>{r(7,9,1,4,"#2C3E52")
r(9,10,2,1,u.d)
r(4,12,8,1,"#2C3E52")},
 scrubs:(r,u,sk)=>{r(7,9,2,1,sk)
r(10,10,1,1,u.d)},
 parka:(r,u)=>{r(3,9,10,4,u.s)
r(4,8,8,1,u.d)
r(3,12,10,1,"#3F4630")
r(7,10,1,2,"#3F4630")},
 sf:(r,u)=>{r(5,9,6,4,u.d)
r(6,10,1,1,"#C9A227")
r(9,11,1,1,"#111")},
 turnout:(r,u)=>{r(4,11,8,1,u.d)
r(5,13,6,1,u.d)
r(7,9,1,2,"#6E5414")},
 a2:(r,u)=>{r(6,9,4,1,u.d)
r(7,10,1,3,"#C9A227")
r(10,10,1,1,"#B22234")
r(4,12,8,1,u.d)},
 honor:(r,u)=>{r(10,9,1,3,u.d)
r(4,12,8,1,u.d)
r(3,12,1,1,"#FFFFFF")
r(12,12,1,1,"#FFFFFF")
r(7,9,2,1,"#C0C4CC")},
 ussf:(r,u)=>{r(6,9,4,1,"#1E2128")
r(9,9,1,1,u.d)
r(8,10,1,1,u.d)
r(7,11,1,1,u.d)
r(10,10,1,1,"#2C7AD6")},
 dragon:(r,u)=>{r(5,10,1,1,u.d)
r(7,11,1,1,u.d)
r(9,10,1,1,u.d)
r(10,12,1,1,u.d)
r(3,8,1,2,u.d)
r(12,8,1,2,u.d)},
 astro:(r,u)=>{r(6,10,4,2,"#9AA3B5")
r(7,10,1,1,u.d)
r(9,10,1,1,"#2C7AD6")
r(4,12,8,1,"#9AA3B5")},
 ghost:(r,u)=>{r(5,10,2,1,u.d)
r(9,12,2,1,u.d)
r(4,11,1,1,"#5A6274")
r(11,9,1,1,"#5A6274")}}

const HATDRAW={
 wheel:(r,c)=>{r(4,1,8,2,c)
r(5,3,6,1,"#0E0E14")
r(7,1,2,1,"#C0C4CC")},
 wedge:(r,c)=>{r(5,2,6,1,c)
r(6,1,4,1,c)
r(5,2,1,1,"#C0C4CC")},
 boonie:(r,c)=>{r(5,1,6,2,c)
r(3,3,10,1,c)
r(5,2,6,1,"#5E5A40")},
 beanie:(r,c)=>{r(5,1,6,3,c)
r(5,3,6,1,"#3A3D44")},
 headset:(r,c)=>{r(5,2,6,1,"#1A1A1A")
r(5,1,6,1,c)
r(4,4,1,3,c)
r(11,4,1,3,c)
r(10,7,2,1,"#444")},
 firehat:(r,c)=>{r(4,1,8,3,c)
r(3,3,10,1,c)
r(7,1,2,2,"#C9A227")},
 santa:(r,c)=>{r(5,1,6,2,c)
r(4,3,8,1,"#FFFFFF")
r(10,0,2,1,c)
r(12,0,1,1,"#FFFFFF")},
 viking:(r,c)=>{r(4,1,8,3,c)
r(4,3,8,1,"#6B6B6B")
r(3,0,1,2,"#E8E0C8")
r(12,0,1,2,"#E8E0C8")
r(2,0,1,1,"#E8E0C8")
r(13,0,1,1,"#E8E0C8")}}

function drawPlayer(px,py,s,dir,frame){const lk=st.look,u=UNI[lk.uni]||UNI.ocp,sk=SKINS[lk.skin]||SKINS[3]
const r=(a,b,c,d,col)=>{cx.fillStyle=col
cx.fillRect(px+a*s,py+b*s,c*s,d*s)}
const bob=frame?1:0

  if(HD()){cx.fillStyle="rgba(0,0,0,.3)"
cx.beginPath()
cx.ellipse(px+8*s,py+15.5*s,5*s,1.8*s,0,0,7)
cx.fill()}else r(4,15,8,1,"rgba(0,0,0,.25)")

  r(4,9-bob,8,5,u.s)
r(3,10-bob,1,3,u.s)
r(12,10-bob,1,3,u.s)
r(5,13-bob,6,1,u.p)

  r(5,14-bob,2,2,"#2B2B2B")
r(9,14-bob,2,2,"#2B2B2B")
if(frame){r(5,14,2,2,"#2B2B2B")
r(9,13,2,2,"#2B2B2B")}
  r(5,3-bob,6,6,sk)

  const rb=(a,b,c,d,col)=>r(a,b-bob,c,d,col)

  const hc=HATC[lk.hat]
if(HATDRAW[lk.hat])HATDRAW[lk.hat](rb,hc)
else if(!hc)r(5,2-bob,6,2,"#1A1A1A")
else if(lk.hat==="crown"){r(5,1-bob,6,2,hc)
r(5,0-bob,1,1,hc)
r(7,0-bob,2,1,hc)
r(10,0-bob,1,1,hc)
r(7,1-bob,2,1,"#B22234")}else if(lk.hat==="beret"||lk.hat==="goldberet"){r(4,2-bob,8,2,hc)
r(10,1-bob,2,1,hc)}else{r(5,2-bob,6,2,hc)
r(4,3-bob,8,1,hc)
if(lk.hat==="ball")r(dir==="left"?2:dir==="right"?11:5,4-bob,3,1,hc)}
  if(dir==="down"){r(6,5-bob,1,1,"#111")
r(9,5-bob,1,1,"#111")}if(dir==="left")r(6,5-bob,1,1,"#111")
if(dir==="right")r(9,5-bob,1,1,"#111")

  if(lk.uni==="ocp"){r(5,10-bob,2,1,u.d)
r(9,12-bob,2,1,u.d)
r(7,11-bob,1,1,"#9C9670")}
  if(lk.uni==="pt")r(4,11-bob,8,1,u.d)

  if(lk.uni==="blues"){r(7,9-bob,2,1,"#E8EEF7")
r(7,10-bob,1,2,"#14213D")
r(10,10-bob,1,1,u.d)}
  if(lk.uni==="flight"){r(5,10-bob,2,1,u.d)
r(9,10-bob,2,1,"#FFC93C")}
  if(lk.uni==="mess"){r(6,9-bob,4,1,"#FFFFFF")
r(7,10-bob,2,1,"#B22234")
r(4,10-bob,1,1,"#FFC93C")
r(11,10-bob,1,1,"#FFC93C")}
  if(lk.uni==="ghillie"){r(3,9-bob,1,2,u.d)
r(12,11-bob,1,2,u.d)
r(6,8-bob,2,1,u.d)
r(9,12-bob,2,1,u.d)
r(5,11-bob,1,1,"#2F4A1A")
r(10,9-bob,1,1,"#2F4A1A")}
  if(lk.uni==="sweater"){[5,7,9,11].forEach(x=>r(x-1,12-bob,1,1,"#FFFFFF"))
r(7,9-bob,2,1,u.d)
r(6,10-bob,4,1,u.d)
r(7,11-bob,2,1,"#FFC93C")}
  if(lk.uni==="nightops"){r(5,10-bob,1,1,u.d)
r(10,10-bob,1,1,u.d)
r(4,12-bob,8,1,"#2A3038")}
  if(lk.hat==="helmet"){r(4,1-bob,8,3,HATC.helmet)
r(4,3-bob,8,1,"#2E3228")
r(10,2-bob,2,1,"#00F0FF")}
  if(lk.uni==="passjk"){r(4,9-bob,1,5,u.d)
r(11,9-bob,1,5,u.d)
r(7,10-bob,2,2,"#FFFFFF")}
  if(lk.uni==="gold"){r(5,10-bob,1,2,u.d)
r(10,9-bob,1,1,u.d)
r(8,12-bob,2,1,u.d)}
  if(UNIDRAW[lk.uni])UNIDRAW[lk.uni](rb,u,sk)}
function drawPet(k,px,py,s,t){const r=(a,b,c,d,col)=>{cx.fillStyle=col
cx.fillRect(px+a*s,py+b*s,c*s,d*s)}
const hop=Math.floor(t/300)%2

  r(4,15,8,1,"rgba(0,0,0,.2)")

  if(k==="rex"){r(3,9-hop,9,4,"#8B5A2B")
r(5,9-hop,5,2,"#2B2B2B")
r(6,11-hop,3,1,"#1D3E8C")
r(11,6-hop,4,4,"#8B5A2B")
r(12,5-hop,1,2,"#2B2B2B")
r(14,8-hop,2,2,"#2B2B2B")
r(13,7-hop,1,1,"#111")
r(2,7-hop,1,3,"#8B5A2B")
[4,6,9,11].forEach(x=>r(x,13,1,2,"#5E3A1A"))}
  if(k==="whiskers"){r(4,10,7,3,"#E8913A")
r(6,10,1,3,"#C06A20")
r(8,10,1,3,"#C06A20")
r(10,7,4,4,"#E8913A")
r(10,6,1,1,"#E8913A")
r(13,6,1,1,"#E8913A")
r(12,8,1,1,"#111")
r(2,6+hop,1,5,"#E8913A")
r(5,13,1,2,"#C06A20")
r(9,13,1,2,"#C06A20")}
  if(k==="goose"){r(4,9,7,4,"#8C7B6A")
r(4,9,3,1,"#6B5A4A")
r(10,3+hop,2,7,"#1A1A1A")
r(11,4+hop,1,1,"#FFFFFF")
r(12,3+hop,2,1,"#1A1A1A")
r(6,13,1,2,"#1A1A1A")
r(8,13,1,2,"#1A1A1A")}
  if(k==="falcon"){const w=hop?-1:1
r(6,5,4,4,"#6B5A4A")
r(2,5+w,4,2,"#8C7B6A")
r(10,5+w,4,2,"#8C7B6A")
r(7,3,2,2,"#3A2E24")
r(9,4,1,1,"#FFC93C")
r(7,9,2,2,"#6B5A4A")}
  if(k==="eagle"){const w=hop?-1:0
r(5,7,6,6,"#4A2E1A")
r(2,8+w,3,3,"#5A3A22")
r(11,8+w,3,3,"#5A3A22")
r(8,3,4,4,"#FFFFFF")
r(12,5,2,1,"#FFC93C")
r(10,4,1,1,"#111")
r(4,12,2,2,"#FFFFFF")
r(6,13,1,2,"#FFC93C")
r(9,13,1,2,"#FFC93C")}
  if(k==="bot"){r(3,12,10,3,"#2B2B2B")
r(4,13,8,1,"#555")
r(5,8,6,4,"#C9A227")
r(6,9,4,1,"#8C6A12")
r(6,5,3,3,"#3A3F4A")
r(7,6,1,1,"#FF3B3B")
r(11,7-hop,3,1,"#888")
r(13,6-hop,1,2,"#888")}
  {const P0=PETS[k]
if(P0&&P0.tpl&&typeof PETTPL!=="undefined"&&PETTPL[P0.tpl])PETTPL[P0.tpl](r,P0.c,hop)}
  if(k==="raven"){r(5,8,6,4,"#14161C")
r(10,5,3,3,"#14161C")
r(13,6,2,1,"#3A3F4A")
r(11,6,1,1,"#E8EEF7")
r(3,7+hop,3,2,"#232733")
r(4,12,2,1,"#14161C")
r(7,12,1,2,"#3A3F4A")
r(9,12,1,2,"#3A3F4A")}}
/* ===== Sprite templates for the mega expansion ===== */
NEWUNI.forEach(([k,,,,s,p,d,e,pat])=>{UNI[k]={s,p,d,e,pat}})

const UPAT={
 camo:(r,u)=>{r(5,10,2,1,u.d)
r(9,12,2,1,u.d)
r(10,9,1,1,u.e)
r(6,12,1,1,u.e)
r(8,10,1,1,u.e)
r(11,11,1,1,u.d)},
 zip:(r,u)=>{r(7,9,1,4,u.d)
r(9,10,2,1,u.e)},stripe:(r,u)=>{r(4,11,8,1,u.d)
r(5,13,1,1,u.d)
r(10,13,1,1,u.d)},
 sash:(r,u)=>{r(5,9,1,1,u.d)
r(6,10,1,1,u.d)
r(7,11,1,1,u.d)
r(8,12,1,1,u.d)
r(10,9,1,1,u.e)},vest:(r,u)=>{r(5,9,6,4,u.d)
r(6,10,1,1,u.e)
r(9,11,1,1,u.e)},
 badge:(r,u)=>{r(9,10,1,1,u.d)
r(6,10,1,1,u.e)
r(4,12,8,1,u.e)},suit:(r,u)=>{r(6,9,4,1,"#FFFFFF")
r(7,10,2,1,u.e)
r(7,11,1,2,u.d)
r(4,10,1,1,u.d)
r(11,10,1,1,u.d)},
 armor:(r,u)=>{r(3,8,1,2,u.d)
r(12,8,1,2,u.d)
r(5,10,6,1,u.e)
r(6,12,4,1,u.e)},cape:(r,u)=>{r(3,9,1,5,u.d)
r(12,9,1,5,u.d)
r(7,10,2,1,u.e)},
 dots:(r,u)=>{r(5,10,1,1,u.d)
r(8,11,1,1,u.e)
r(10,9,1,1,u.d)
r(6,12,1,1,u.e)
r(10,12,1,1,u.d)}}

NEWUNI.forEach(([k,,,,,,,,pat])=>{UNIDRAW[k]=(r,u)=>UPAT[pat](r,u)})

const HSHAPE={
 ballcap:(r,c,c2)=>{r(5,2,6,2,c)
r(10,4,3,1,c)
r(7,2,1,1,c2)},beret:(r,c,c2)=>{r(4,2,8,2,c)
r(10,1,2,1,c)
r(5,2,1,1,c2)},
 helmet:(r,c,c2)=>{r(4,1,8,3,c)
r(4,3,8,1,c2)},beanie:(r,c,c2)=>{r(5,1,6,3,c)
r(5,3,6,1,c2)
r(7,0,2,1,c2)},
 boonie:(r,c,c2)=>{r(5,1,6,2,c)
r(3,3,10,1,c)
r(5,2,6,1,c2)},wheel:(r,c,c2)=>{r(4,1,8,2,c)
r(5,3,6,1,c2)
r(7,1,2,1,"#C9A227")},
 pilot:(r,c,c2)=>{r(4,1,8,3,c)
r(5,4,6,1,c2)
r(4,3,1,2,c)
r(11,3,1,2,c)},cowboy:(r,c,c2)=>{r(5,0,6,3,c)
r(2,3,12,1,c)
r(5,2,6,1,c2)},
 tophat:(r,c,c2)=>{r(5,0,6,3,c)
r(4,3,8,1,c)
r(5,2,6,1,c2)},chef:(r,c,c2)=>{r(5,0,6,3,c)
r(4,0,1,1,c)
r(11,0,1,1,c)
r(5,3,6,1,c2)},
 bandana:(r,c,c2)=>{r(5,2,6,1,"#1A1A1A")
r(5,3,6,1,c)
r(11,3,2,1,c)
r(7,3,1,1,c2)},goggles:(r,c,c2)=>{r(5,2,6,2,"#1A1A1A")
r(5,4,6,1,c)
r(6,4,1,1,c2)
r(9,4,1,1,c2)},
 headset:(r,c,c2)=>{r(5,2,6,1,"#1A1A1A")
r(5,1,6,1,c2)
r(4,4,1,3,c)
r(11,4,1,3,c)
r(10,7,2,1,c)},mohawk:(r,c,c2)=>{r(7,0,2,3,c)
r(7,0,2,1,c2)},
 party:(r,c,c2)=>{r(5,2,6,2,"#1A1A1A")
r(7,0,2,1,c2)
r(6,1,4,1,c)
r(5,2,6,1,c)
r(8,0,1,1,"#FFFFFF")},halo:(r,c,c2)=>{r(5,2,6,2,"#1A1A1A")
r(5,0,6,1,c)
r(6,0,4,1,c2)},
 horns:(r,c,c2)=>{r(5,2,6,2,"#1A1A1A")
r(4,1,1,2,c)
r(11,1,1,2,c)
r(4,0,1,1,c2)
r(11,0,1,1,c2)},
 wizard:(r,c,c2)=>{r(7,0,2,1,c)
r(6,1,4,1,c)
r(5,2,6,1,c)
r(3,3,10,1,c)
r(8,1,1,1,c2)},
 antlers:(r,c,c2)=>{r(5,2,6,2,"#1A1A1A")
r(3,0,1,3,c)
r(4,1,1,1,c2)
r(12,0,1,3,c)
r(11,1,1,1,c2)},
 pumpkin:(r,c,c2)=>{r(4,1,8,3,c)
r(7,0,2,1,c2)
r(6,2,1,1,"#111")
r(9,2,1,1,"#111")},
 crown2:(r,c,c2)=>{r(5,1,6,2,c)
r(5,0,1,1,c)
r(7,0,2,1,c)
r(10,0,1,1,c)
r(7,1,2,1,c2)}}

NEWHAT.forEach(([k,,,sh,c,c2])=>{HATC[k]=c
HATDRAW[k]=(r,cc)=>HSHAPE[sh](r,cc,c2)})

/* Pet bodies: c = [main, dark, accent] */
const PETTPL={
 dog:(r,c,h)=>{r(3,9-h,9,4,c[0])
r(5,9-h,5,1,c[1])
r(10,9-h,1,2,c[2])
r(11,6-h,4,4,c[0])
r(12,5-h,1,2,c[1])
r(14,8-h,2,2,c[1])
r(13,7-h,1,1,"#111")
r(2,7-h,1,3,c[0])
[4,6,9,11].forEach(x=>r(x,13,1,2,c[1]))},
 cat:(r,c,h)=>{r(4,10,7,3,c[0])
r(6,10,1,3,c[1])
r(8,10,1,3,c[1])
r(10,7,4,4,c[0])
r(10,6,1,1,c[0])
r(13,6,1,1,c[0])
r(12,8,1,1,c[2])
r(2,6+h,1,5,c[0])
r(5,13,1,2,c[1])
r(9,13,1,2,c[1])},
 bird:(r,c,h)=>{const w=h?-1:0
r(5,7,6,5,c[0])
r(2,8+w,3,3,c[1])
r(11,8+w,3,2,c[1])
r(9,4,4,4,c[0])
r(13,6,2,1,"#FFC93C")
r(11,5,1,1,"#111")
r(6,10,3,1,c[2])
r(6,12,1,2,"#FFC93C")
r(9,12,1,2,"#FFC93C")},
 owl:(r,c,h)=>{r(5,5,6,8,c[0])
r(5,4,1,1,c[1])
r(10,4,1,1,c[1])
r(6,6,2,2,"#FFF")
r(8,6,2,2,"#FFF")
r(7,7,1,1,"#111")
r(8,7,1,1,"#111")
r(7,9,2,1,c[2])
r(4,8+h,1,4,c[1])
r(11,8+h,1,4,c[1])
r(6,13,1,1,c[2])
r(9,13,1,1,c[2])},
 bunny:(r,c,h)=>{r(4,9-h,7,4,c[0])
r(10,6-h,4,4,c[0])
r(10,2-h,1,4,c[0])
r(12,2-h,1,4,c[0])
r(12,3-h,1,2,c[2])
r(12,7-h,1,1,"#111")
r(3,9-h,1,1,"#FFF")
r(5,13,2,1,c[1])
r(9,13,2,1,c[1])},
 turtle:(r,c,h)=>{r(4,8,8,4,c[2])
r(5,9,2,1,c[1])
r(9,10,2,1,c[1])
r(7,8,2,1,c[1])
r(12,9-h,2,2,c[0])
r(13,9-h,1,1,"#111")
r(4,12,2,2,c[0])
r(10,12,2,2,c[0])
r(3,10,1,1,c[0])},
 fox:(r,c,h)=>{r(3,9-h,9,4,c[0])
r(11,6-h,4,4,c[0])
r(11,5-h,1,1,c[0])
r(14,5-h,1,1,c[0])
r(14,8-h,2,1,c[2])
r(13,7-h,1,1,"#111")
r(0,8-h,3,2,c[0])
r(0,8-h,1,2,c[2])
r(5,12-h,5,1,c[2])
[4,6,9,11].forEach(x=>r(x,13,1,2,c[1]))},
 bot:(r,c,h)=>{r(3,12,10,3,"#2B2B2B")
r(4,13,8,1,"#555")
r(5,8,6,4,c[0])
r(6,9,4,1,c[1])
r(6,5,3,3,c[1])
r(7,6,1,1,c[2])
r(11,7-h,3,1,"#888")
r(13,6-h,1,2,"#888")},
 drone:(r,c,h)=>{r(6,6+h,4,2,c[0])
r(3,5+h,10,1,c[1])
r(2,4+h,3,1,c[2])
r(11,4+h,3,1,c[2])
r(7,8+h,2,1,"#FF3B3B")
r(5,13,6,1,"rgba(0,0,0,.2)")},
 dragon:(r,c,h)=>{r(4,8,7,4,c[0])
r(10,5,4,4,c[0])
r(11,4,1,1,c[2])
r(13,4,1,1,c[2])
r(5,4+h,4,4,c[1])
r(1,10,3,1,c[0])
r(0,9,1,1,c[1])
r(12,6,1,1,c[2])
r(14,7,1,1,"#FF7A00")
r(5,12,2,2,c[1])
r(9,12,2,2,c[1])},
 slime:(r,c,h)=>{r(4,9-h,8,5+h,c[0])
r(5,8-h,6,1,c[0])
r(5,10-h,2,1,c[2])
r(6,11,1,1,"#111")
r(9,11,1,1,"#111")
r(4,13,8,1,c[1])},
 ghost:(r,c,h)=>{r(5,4+h,6,8,c[0])
r(4,6+h,1,5,c[0])
r(11,6+h,1,5,c[0])
r(5,12+h,1,1,c[0])
r(7,12+h,1,1,c[0])
r(9,12+h,1,1,c[0])
r(6,7+h,1,2,c[2])
r(9,7+h,1,2,c[2])},
 hamster:(r,c,h)=>{r(5,10-h,6,4,c[0])
r(5,9-h,1,1,c[1])
r(10,9-h,1,1,c[1])
r(7,12-h,2,2,c[2])
r(9,11-h,1,1,"#111")
r(10,12-h,1,1,"#F9A8D4")
r(6,14,1,1,c[1])
r(9,14,1,1,c[1])},
 penguin:(r,c,h)=>{r(5,5,6,9,c[0])
r(6,7,4,6,c[1])
r(11,7,2,1,c[2])
r(9,6,1,1,"#111")
r(4,8+h,1,4,c[0])
r(11,8+h,1,4,c[0])
r(6,14,2,1,c[2])
r(9,14,2,1,c[2])},
 frog:(r,c,h)=>{r(4,10-h,8,3,c[0])
r(5,8-h,2,2,c[0])
r(9,8-h,2,2,c[0])
r(6,8-h,1,1,"#111")
r(10,8-h,1,1,"#111")
r(5,12,6,1,c[1])
r(3,12,2,2,c[0])
r(11,12,2,2,c[0])
r(7,11-h,2,1,c[2])},
 snake:(r,c,h)=>{r(3,12,4,1,c[0])
r(6,11-h,4,1,c[0])
r(9,12,4,1,c[0])
r(12,10-h,3,2,c[0])
r(14,10-h,1,1,"#111")
r(15,11-h,1,1,c[2])
r(5,12,1,1,c[1])
r(8,11-h,1,1,c[1])},
 bear:(r,c,h)=>{r(3,7,10,6,c[0])
r(10,4,5,5,c[0])
r(10,3,1,1,c[0])
r(14,3,1,1,c[0])
r(14,6,1,2,c[2])
r(12,5,1,1,"#111")
[4,6,9,11].forEach(x=>r(x,13,2,2,c[1]))}}

/* ===== BX doubled: 50 more in every section, built from the shared sprite templates with named palettes ===== */
const PAL=[["Arctic","#E8EEF7","#C0C4CC","#38BDF8","#94A3B8"],["Midnight","#1F2937","#111827","#818CF8","#374151"],["Crimson","#9F1239","#7F1D1D","#FCA5A5","#4C0519"],["Jade","#047857","#065F46","#A7F3D0","#064E3B"],["Sandstorm","#D6B98C","#B89A6A","#7C5A2E","#E7D3AE"],
 ["Ember","#C2410C","#7C2D12","#FDBA74","#431407"],["Royal","#5B21B6","#2E1065","#FACC15","#7C3AED"],["Storm","#475569","#334155","#E2E8F0","#1E293B"],["Copper","#B45309","#78350F","#FCD34D","#92400E"],["Ghost","#CBD5E1","#94A3B8","#F8FAFC","#64748B"]]

const exTag=(n,ex,txt)=>ex==="crate"?"Care package exclusive. "+n+" edition.":ex==="bm"?"Black Market exclusive. "+n+" edition.":txt

let gi2=0
PAL.forEach(([pn,s,p,d,e],pi)=>[["camo","camo fatigues",160],["zip","flight suit",240],["vest","tactical kit",320],["suit","dress uniform",420],["armor","battle armor",560]].forEach(([pat,gn,base])=>{
  const k="u2"+pi+pat,ex=gi2%9===4?"crate":gi2%11===7?"bm":null
LOOKS[k]={n:pn+" "+gn,t:"uni",price:ex?0:base+pi*20,d:exTag(pn,ex,"The "+pn.toLowerCase()+" edition "+gn+"."),crate:ex==="crate"||undefined,bm:ex==="bm"||undefined}
UNI[k]={s,p,d,e}
UNIDRAW[k]=(r,u)=>UPAT[pat](r,u)
gi2++}))

let hi2=0
PAL.forEach(([pn,c,,c2],pi)=>[["ballcap","ball cap",70],["beret","beret",260],["beanie","watch cap",80],["helmet","helmet",220],["pilot","flight helmet",480]].forEach(([sh,hn,base])=>{
  const k="h2"+pi+sh,ex=hi2%9===5?"crate":hi2%11===8?"bm":null
LOOKS[k]={n:pn+" "+hn,t:"hat",price:ex?0:base+pi*15,d:exTag(pn,ex,"A "+pn.toLowerCase()+" "+hn+"."),crate:ex==="crate"||undefined,bm:ex==="bm"||undefined}
HATC[k]=c
HATDRAW[k]=(r,cc)=>HSHAPE[sh](r,cc,c2)
hi2++}))

/* Pets: [name, body, main, dark, accent] with bonuses rotating through every stat */
const FXR=[{xp:.08},{cash:.1},{atk:.08},{def:2},{crit:.02},{cap:.12},{find:1},{time:2},{xp:.05,cash:.05},{atk:.05,def:1},{block:1},{atk:.1,crit:.01}]

[["German Shepherd","dog","#8B5A2B","#1A1A1A","#C9A227"],["Beagle","dog","#E8B04A","#5A3A22","#FFFFFF"],["Dalmatian","dog","#F2F2F2","#111111","#B22234"],["Siamese","cat","#F3E5C8","#5A3A22","#38BDF8"],["Maine Coon","cat","#8B5A2B","#3A2214","#4ADE80"],["Tuxedo Cat","cat","#1A1A1A","#FFFFFF","#FACC15"],
 ["Cardinal","bird","#DC2626","#7F1D1D","#111111"],["Blue Jay","bird","#3B82F6","#1E3A8A","#FFFFFF"],["Macaw","bird","#EF4444","#2563EB","#FACC15"],["Barn Owl","owl","#E8C9A0","#8B5A2B","#FFFFFF"],["Great Horned Owl","owl","#6B4A2B","#3A2214","#FACC15"],["Elf Owl","owl","#A8A29E","#57534E","#FDE68A"],
 ["Lop Bunny","bunny","#E8C9A0","#A16207","#F9A8D4"],["Snowshoe Hare","bunny","#FFFFFF","#C0C4CC","#F9A8D4"],["Dust Bunny","bunny","#9CA3AF","#4B5563","#E5E7EB"],["Box Turtle","turtle","#A3A635","#3F6212","#713F12"],["Sea Turtle","turtle","#5EEAD4","#0F766E","#0E7490"],["Snapping Turtle","turtle","#57534E","#292524","#44403C"],
 ["Red Fox","fox","#DC2626","#7F1D1D","#FFFFFF"],["Fennec Fox","fox","#F5D0A9","#A16207","#FFFFFF"],["Silver Fox","fox","#9CA3AF","#374151","#F8FAFC"],["Comms Bot","bot","#2563EB","#1E3A8A","#FACC15"],["Medic Bot","bot","#F8FAFC","#DC2626","#DC2626"],["Gold Bot","bot","#FACC15","#A16207","#38BDF8"],
 ["Delivery Drone","drone","#F97316","#7C2D12","#FFFFFF"],["Stealth Drone","drone","#111827","#374151","#22D3EE"],["Hover Drone","drone","#A78BFA","#5B21B6","#F0ABFC"],["Jade Dragon","dragon","#10B981","#065F46","#FDE68A"],["Shadow Dragon","dragon","#1F2937","#030712","#A78BFA"],["Sun Dragon","dragon","#F59E0B","#B45309","#FEF08A"],
 ["Glow Slime","slime","#A3E635","#4D7C0F","#FFFFFF"],["Royal Slime","slime","#8B5CF6","#4C1D95","#FACC15"],["Void Slime","slime","#111827","#000000","#F472B6"],["Poltergeist","ghost","#D1D5DB","#6B7280","#DC2626"],["Will-o'-Wisp","ghost","#67E8F9","#0891B2","#FFFFFF"],["Banshee","ghost","#F5D0FE","#A21CAF","#4A044E"],
 ["Pocket Hamster","hamster","#D6B98C","#8B5A2B","#FFF3D6"],["Golden Hamster","hamster","#FACC15","#A16207","#FEF3C7"],["Space Hamster","hamster","#C4B5FD","#5B21B6","#E0E7FF"],["Rockhopper","penguin","#111827","#F8FAFC","#FACC15"],["Gentoo","penguin","#1F2937","#FFFFFF","#F97316"],["King Penguin","penguin","#0F172A","#F8FAFC","#F59E0B"],
 ["Tree Frog","frog","#22C55E","#15803D","#DC2626"],["Bullfrog","frog","#65A30D","#365314","#FDE68A"],["Golden Frog","frog","#FACC15","#A16207","#111111"],["Coral Snake","snake","#DC2626","#111111","#FACC15"],["Python","snake","#A16207","#422006","#FDE68A"],["Cobra","snake","#57534E","#1C1917","#DC2626"],
 ["Grizzly","bear","#78350F","#451A03","#D6B98C"],["Panda","bear","#F8FAFC","#111111","#111111"]].forEach(([n,tpl,a,b2,c],i)=>{const leg=i%13===0,f0=FXR[i%FXR.length],fxo={}
Object.keys(f0).forEach(x=>fxo[x]=leg?f0[x]*2:f0[x])

  PETS["p2"+i]={n:(leg?"Legendary ":"")+n,price:leg?1100+i*10:240+(i%10)*55,d:fxText(fxo)+".",fx:fxo,tpl,c:[a,b2,c]}})

/* Gear: escalating weapons, armor, and charms */
["Ratchet Strap","Torque Driver","Safety Wire Pliers","Rivet Gun","Impact Wrench","Bore Scope","Crypto Key Loader","Signal Flare Gun","Rescue Hoist Hook","Fire Axe","MJ-1 Lift Arm","Training Rifle","Laser Designator","Arc Welder","Pulse Rifle","Plasma Saber","Ion Cannon"]
 .forEach((n,i)=>{GEAR["gw"+i]={n,slot:"weapon",price:180+i*115,d:"",fx:{atk:+(.2+i*.035).toFixed(3),crit:i%3===2?.01+i*.001:0}}})

["Ear Pros","Cold Weather Gloves","Rain Poncho","Flight Jacket","Chem Suit Liner","Helmet Liner","Load Bearing Vest","Survival Vest","Flight Line Coveralls","Ballistic Vest III","Riot Gear","Arctic Shell","Bomb Blanket","Kevlar Weave","Reactive Plate","Nano Weave Suit","Titan Armor"]
 .forEach((n,i)=>{GEAR["ga"+i]={n,slot:"armor",price:150+i*105,d:"",fx:{def:1+Math.floor(i/2),xp:i%2?.03:0,time:i%3===0?1:0}}})

["Unit Patch","Morale Coin","Lucky Penny","Challenge Ring","Pocket AFH 1","Lucky Dice","Mission Patch","Flight Wings Pin","Shadow Box","Chief's Mug","Commander's Pen","Golden Wrench Award","Airman of the Year Plaque","Handshake Coin","Order of the Sword","Medal of Honor Flag"]
 .forEach((n,i)=>{const t=["xp","cash","crit","time","cap","find"][i%6],v={xp:.06+i*.012,cash:.07+i*.012,crit:.01+i*.002,time:2+Math.floor(i/3),cap:.1+i*.01,find:1+Math.floor(i/4)}[t]
GEAR["gc"+i]={n,slot:"charm",price:180+i*105,d:"",fx:{[t]:+v.toFixed(3)}}})

Object.keys(GEAR).forEach(k=>{const G=GEAR[k]
Object.keys(G.fx).forEach(x=>{if(!G.fx[x])delete G.fx[x]})
if(!G.d)G.d=fxText(G.fx)+"."})

/* Supplies: bigger bundles, boosters, crates, kits */

const BXSUP={}

BXSUP.drone = {n:"Gator-AID Tactical Drone", d:"Two Wingman calls. Each one skips a question with no damage.", price:650, f:()=>{st.items.wingman=(st.items.wingman||0)+2}}

BXSUP.warp = {n:"Fast-Pass Key Ring", d:"Five Special passes. Each one saves your daily streak if you miss a day.", price:350, f:()=>{st.items.pass=(st.items.pass||0)+5}}

[[100,"xp"],[300,"xp"],[100,"cash"],[300,"cash"]].forEach(([n,t])=>{BXSUP[t+"b"+n]={n:(t==="xp"?"Double XP booster":"Per diem booster")+" ("+n+")",d:"Next "+n+" right answers earn 2x "+(t==="xp"?"XP":"per diem")+".",price:Math.round(n*4.2),f:()=>{st.boost[t]+=n}}})

BXSUP.care10={n:"Tactical Care Package (10-pack)",d:"Open 10 care packages packed with vital study gear.",price:680,f:()=>careN(10)}

BXSUP.stimpack={n:"Neural Stimulant Pack",d:"Instantly restores full HP.",price:450,f:()=>{st.hp=maxHP()
toast("Neural Stimulant Administered: HP Fully Restored!")}}

/* Restored bulk supplies, boosters, bait, angels, care packages, treats, and pass vouchers */
const unitP={coffee:20,mre:60,intel:40,hook:25,wingman:35,pass:60,net:30,mnet:300}

Object.keys(unitP).forEach(k=>[20,50].forEach(n=>{BXSUP["b"+k+n]={n:ITEMDEF[k].n+" bulk ("+n+")",d:n+" "+ITEMDEF[k].n+". Bulk pricing.",price:Math.round(unitP[k]*n*(n===50?.62:.72)),f:addI(k,n)}}))

[[200,"xp"],[500,"xp"],[200,"cash"],[500,"cash"]].forEach(([n,t])=>{BXSUP[t+"b"+n]={n:(t==="xp"?"Double XP orders":"Per diem voucher")+" ("+n+")",d:"Next "+n+" right answers earn 2x "+(t==="xp"?"XP":"per diem")+".",price:Math.round(n*4.6),f:()=>{st.boost[t]+=n}}})

BXSUP.bait30={n:"Gremlin bait (30)",d:"+25% catch chance on your next 30 throws.",price:540,f:()=>{st.boost.bait+=30}}
BXSUP.bait60={n:"Gremlin bait (60)",d:"+25% catch chance on your next 60 throws.",price:980,f:()=>{st.boost.bait+=60}}

BXSUP.angel10={n:"Guardian angel legion",d:"Ten knockout saves.",price:1500,f:()=>{st.boost.revive+=10}}

BXSUP.care25={n:"Care package container (25)",d:"Open 25 care packages now.",price:1600,f:()=>careN(25)}
BXSUP.care5={n:"Care package 5-pack",d:"Open 5 care packages now.",price:360,f:()=>careN(5)}

BXSUP.treat30={n:"Pet treat crate (30)",d:"30 treats for your active pet.",price:480,f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+30
else st.cash+=480}}

[300,600,1000].forEach(n=>{BXSUP["pxp"+n]={n:"Sprint Pass voucher ("+n+")",d:"+"+n+" Sprint Pass XP.",price:Math.round(n*.95),f:()=>{st.pass.xp=(st.pass.xp||0)+n}}})

BXSUP.scratchs={n:"Silver scratch card",d:"Scratch for $0 to $400.",price:75,f:()=>{const w=pick([0,0,10,25,50,75,100,150,400])
st.cash+=w
setTimeout(()=>toast(w?"Silver scratch: $"+w+"!":"Silver scratch: no luck."),300)}}

BXSUP.scratchg={n:"Gold scratch card",d:"Scratch for $0 to $1,200.",price:200,f:()=>{const w=pick([0,0,25,80,150,200,300,500,1200])
st.cash+=w
setTimeout(()=>toast(w?"Gold scratch: $"+w+"!":"Gold scratch: no luck."),300)}}

BXSUP.lotto={n:"Gremlin lottery ticket",d:"A 3% shot at $2,000.",price:50,f:()=>{const win=Math.random()<.03
if(win)st.cash+=2000
setTimeout(()=>toast(win?"JACKPOT! +$2,000!":"Lottery: not this time."),300)}}

BXSUP.cratep={n:"Platinum mystery crate",d:"Three guaranteed rare drops plus 2 Master nets.",price:1600,f:()=>{for(let i=0
i<3
i++){st.carePity=7
careN(1)}st.items.mnet+=2}}

BXSUP.crated={n:"Diamond mystery crate",d:"Five guaranteed rare drops.",price:2600,f:()=>{for(let i=0
i<5
i++){st.carePity=7
careN(1)}}}

const kit=(n,d,price,o)=>({n,d,price,f:()=>Object.entries(o).forEach(([k,v])=>addI(k,v)())})

Object.assign(BXSUP,{kdeploy:kit("Deployment kit","4 MREs, 4 Coffee, 2 Wingman, 2 passes.",420,{mre:4,coffee:4,wingman:2,pass:2}),kboard:kit("Board prep kit","5 Intel, 5 Memory hooks.",280,{intel:5,hook:5}),
 krecon:kit("Recon kit","3 Intel, 10 nets.",360,{intel:3,net:10}),ksurv:kit("Survival kit","3 MREs, 3 Coffee, 1 pass.",250,{mre:3,coffee:3,pass:1}),kelite:kit("Elite kit","3 MREs, 3 Intel, 3 Wingman.",380,{mre:3,intel:3,wingman:3}),
 kpt:kit("PT kit","6 Coffee and 2 MREs.",200,{coffee:6,mre:2}),kclinic:kit("Clinic kit","4 Hooks and 4 Intel.",260,{hook:4,intel:4}),khangar:kit("Hangar kit","6 Wingman calls.",190,{wingman:6}),
 kcapture:kit("Capture kit","15 nets and a Master net.",620,{net:15,mnet:1}),kmega:kit("Mega kit","10 of every supply, plus 2 Master nets.",3200,{coffee:10,mre:10,intel:10,hook:10,wingman:10,pass:10,net:10,mnet:2})})

BXSUP.xp500={n:"Field promotion XP",d:"+500 XP right now.",price:400,f:()=>gainXP(500)}
BXSUP.xp1500={n:"Senior rater endorsement",d:"+1,500 XP right now.",price:1000,f:()=>gainXP(1500)}

BXSUP.hosppro={n:"Field hospital pro",d:"Full HP now plus 2 MREs.",price:150,f:()=>{st.hp=maxHP()
addI("mre",2)()}}
BXSUP.xp5={n:"Double XP orders (5)",d:"Next 5 right answers earn 2x XP.",price:35,f:()=>{st.boost.xp+=5}}

BXSUP.cash5={n:"Per diem voucher (5)",d:"Next 5 right answers earn 2x per diem.",price:35,f:()=>{st.boost.cash+=5}}
BXSUP.bait3={n:"Gremlin bait (3)",d:"+25% catch on your next 3 throws.",price:70,f:()=>{st.boost.bait+=3}}

Object.keys(BXSUP).slice(0,50).forEach(k=>{BOOSTS[k]=BXSUP[k]})

/* Style: 10 arenas, 20 orb skins, 15 menu color schemes, 5 base map themes */
Object.assign(ARENAS,{carrier:{n:"Carrier deck",price:420,d:"Catapults and ocean spray."},cityroof:{n:"City rooftop",price:380,d:"Skyline lights at midnight."},nebula:{n:"Nebula drift",price:520,d:"Purple gas clouds and starlight."},
 cherry:{n:"Cherry blossom base",price:360,d:"Pacific spring, petals everywhere."},oasis:{n:"Desert oasis",price:340,d:"Palm shade and blue water."},nellis:{n:"Red Flag range",price:460,d:"Nevada desert, aggressor country."},
 glacier:{n:"Glacier crevasse",price:400,d:"Blue ice walls."},ruins:{n:"Ancient ruins",price:380,d:"Overgrown stone columns."},matrix:{n:"Code rain",price:500,d:"Green glyphs falling forever."},underwater:{n:"Sunken hangar",price:480,d:"Light shafts through deep water."}})

[["Pearl",["#fdf4ff","#fae8ff","#f5d0fe","#e9d5ff"]],["Toxic",["#a3e635","#84cc16","#d9f99d","#65a30d"]],["Blaze",["#f97316","#ea580c","#fdba74","#c2410c"]],["Glacier",["#bae6fd","#7dd3fc","#e0f2fe","#38bdf8"]],["Rose",["#fb7185","#f43f5e","#fecdd3","#e11d48"]],
 ["Lime",["#bef264","#a3e635","#ecfccb","#84cc16"]],["Ink",["#94a3b8","#64748b","#cbd5e1","#475569"]],["Honey",["#fde047","#facc15","#fef08a","#eab308"]],["Lagoon",["#2dd4bf","#14b8a6","#99f6e4","#0d9488"]],["Grape",["#a855f7","#9333ea","#e9d5ff","#7e22ce"]],
 ["Coral",["#fb923c","#f472b6","#fdba74","#fb7185"]],["Steel",["#cbd5e1","#94a3b8","#e2e8f0","#64748b"]],["Neon",["#22d3ee","#f0abfc","#a3e635","#fde047"]],["Aurora",["#34d399","#a78bfa","#22d3ee","#f472b6"]],["Blood moon",["#dc2626","#7f1d1d","#f87171","#991b1b"]],
 ["Forest",["#4ade80","#16a34a","#bbf7d0","#15803d"]],["Bronze",["#d97706","#b45309","#fcd34d","#92400e"]],["Ice fire",["#38bdf8","#f97316","#7dd3fc","#fb923c"]],["Galaxy",["#818cf8","#c084fc","#f0abfc","#6366f1"]],["Patriot",["#ef4444","#f8fafc","#3b82f6","#ef4444"]]]
 .forEach(([n,c],i)=>{ORBSK["o2"+i]={n,price:140+(i%6)*25,c}})

[["Thunderbird",["#0B1020","#16223F","#1E2D55","#2F4A80","#E8EEF7"]],["Ember glow",["#140805","#26120A","#331A0F","#5C2E18","#FF8A3D"]],["Mint",["#05140F","#0C2A20","#123A2C","#1F5C47","#6EE7B7"]],["Sakura",["#170A10","#2A1420","#381B2C","#5E2E49","#F9A8D4"]],
 ["Slate",["#0B0F14","#151B23","#1D2530","#33404F","#93C5FD"]],["Sand",["#16120A","#2A2314","#3A301C","#5E4E30","#FDE68A"]],["Cobalt",["#050A1F","#0B1640","#102057","#1E3A8A","#60A5FA"]],["Wine",["#14060C","#260B17","#33101F","#5C1D38","#FB7185"]],
 ["Toxic",["#081105","#10220A","#173010","#2A5A1C","#A3E635"]],["Ice",["#06121A","#0E2533","#143345","#235A78","#BAE6FD"]],["Copper",["#140C06","#26170C","#331F11","#5C381F","#FDBA74"]],["Amethyst",["#0F0716","#1C0E2A","#26133A","#43226B","#D8B4FE"]],
 ["Graphite",["#0A0A0A","#171717","#212121","#3A3A3A","#E5E5E5"]],["Ocean",["#03101A","#082033","#0C2D47","#164C78","#38BDF8"]],["Tiger",["#120A02","#241405","#331C08","#5C3410","#F59E0B"]]]
 .forEach(([n,v],i)=>{UITH["u2"+i]={n,price:150+(i%5)*20,v:{bg:v[0],panel:v[1],panel2:v[2],line:v[3],gold:v[4]}}})

Object.assign(MAPTH,{spring:{n:"Cherry spring",price:260,d:"Pink blossoms over the base.",g:"#5FA35A",g2:"#6FB86A",g3:"#4E8F4A",tall:"#4E8F4A",blade:"#8BD17F",road:"#3B3F4A",line:"#E8C547",path:"#D8C8B8",path2:"#C4B2A0",t1:"#E879A8",t2:"#F9A8D4",trunk:"#6B4A2B"},
 dusk:{n:"Golden dusk",price:280,d:"The base at sunset.",g:"#7A8F3D",g2:"#8DA34A",g3:"#647532",tall:"#5A6A2C",blade:"#C9A227",road:"#3A2F3F",line:"#FFB347",path:"#D9B98A",path2:"#C29E6E",t1:"#9A4A1E",t2:"#C9632A",trunk:"#4A2E1A",dark:.12},
 monsoon:{n:"Monsoon",price:300,d:"Deep green, rain-soaked.",g:"#2F6B3A",g2:"#3A7D45",g3:"#25582F",tall:"#1E4A27",blade:"#4FA35A",road:"#2A2E36",line:"#C9C9C9",path:"#7A7468",path2:"#666054",t1:"#14532D",t2:"#166534",trunk:"#3A2A1C",dark:.18},
 volcanic:{n:"Volcanic",price:340,d:"Black rock and glowing vents.",g:"#2A2522",g2:"#3A322D",g3:"#1E1A18",tall:"#3F2A20",blade:"#C2410C",road:"#151312",line:"#F97316",path:"#4A3A30",path2:"#3A2E26",t1:"#7C2D12",t2:"#B45309",trunk:"#1C1410",dark:.2},
 neoncity:{n:"Neon city",price:420,d:"Cyberpunk base after hours.",g:"#1A1030",g2:"#24163F",g3:"#130C24",tall:"#2E1A50",blade:"#A855F7",road:"#0A0A14",line:"#22D3EE",path:"#2A2340",path2:"#1F1A33",t1:"#7C3AED",t2:"#EC4899",trunk:"#1A1030",dark:.3}})

/* Black Market: every new exclusive look, then more bulk deals, up to 100 offers */
Object.keys(LOOKS).filter(k=>LOOKS[k].bm&&!BMPOOL.some(o=>o.look===k)).forEach(k=>BMPOOL.push({k:"x"+k,n:LOOKS[k].n,d:"Black Market exclusive look.",price:LOOKS[k].t==="uni"?480:320,look:k}))

Object.keys(BOOSTS).filter(k=>!["coupon","scratch","fieldhosp","lotto","scratchs","scratchg"].includes(k)&&!BMPOOL.some(o=>o.k==="d"+k)).forEach(k=>{if(BMPOOL.length<100)BMPOOL.push({k:"d"+k,n:BOOSTS[k].n+" (black market)",d:BOOSTS[k].d+" 35% under BX price.",price:Math.round(BOOSTS[k].price*.65),f:BOOSTS[k].f})})

applyUI()

let P={x:st.pos.x||17,y:st.pos.y||25,dir:st.pos.dir||"up",fx:0,fy:0,moving:false,frame:0}

if(blocked(P.x,P.y)){P.x=17
P.y=25}
let PET={x:P.x,y:P.y,fx:0,fy:0}

function placePet(){const c=[[0,1],[0,-1],[-1,0],[1,0]].map(([dx,dy])=>({x:P.x+dx,y:P.y+dy})).find(p=>!blocked(p.x,p.y))
Object.assign(PET,c||{x:P.x,y:P.y},{fx:0,fy:0})}
placePet()

let lastT=0,animT=0

function render(t){if(mode!=="world")return
animT=t

  const s=SC
const camX=Math.max(0,Math.min(MW*T-VW*T,(P.x+P.fx)*T+8-VW*T/2)),camY=Math.max(0,Math.min(MH*T-VH*T,(P.y+P.fy)*T+8-VH*T/2))

  cx.fillStyle="#0A0F1E"
cx.fillRect(0,0,cv.width,cv.height)
HDL=[]

  const x0=Math.floor(camX/T),y0=Math.floor(camY/T)

  for(let y=y0
y<=y0+VH+1&&y<MH
y++)for(let x=x0
x<=x0+VW+1&&x<MW
x++){const t2=MAP[y][x]
if(t2==="B"||t2==="D")continue
drawTile(t2,x,y,(x*T-camX)*s,(y*T-camY)*s,s)}
  BUILD.forEach(b=>{if(b.x+b.w<x0-1||b.x>x0+VW+1||b.y+b.h<y0-1||b.y>y0+VH+1)return
drawBuilding(b,camX,camY,s)})

  if(st.nav&&navPath){cx.fillStyle="rgba(255,201,60,.8)"
navPath.forEach(([x,y],i)=>{if(i===navPath.length-1)return
const sz=(i%2?2:3)*s
cx.fillRect((x*T-camX+8)*s-sz/2,(y*T-camY+8)*s-sz/2,sz,sz)})}
  const MT=MAPTH[st.theme.map]||MAPTH.day
if(MT.dark){cx.fillStyle=`rgba(5,8,25,${MT.dark})`
cx.fillRect(0,0,cv.width,cv.height)}
  if(MT.aurora){for(let i=0
i<3
i++){cx.fillStyle=i===1?"rgba(190,120,255,.10)":"rgba(90,255,180,.10)"
cx.beginPath()
cx.moveTo(0,0)
for(let xx=0
xx<=cv.width
xx+=cv.width/12)cx.lineTo(xx,cv.height*(.18+i*.07)+Math.sin(xx/80+t/900+i)*cv.height*.05)
cx.lineTo(cv.width,0)
cx.fill()}}
  npcTick(t)
NPCS.forEach(n=>{if(Math.abs(n.x-P.x)>VW||Math.abs(n.y-P.y)>VH||!npcHere(n))return
const[nx_,ny_]=npcPos(n,t)
{const fv=favFor(n.id)
if(fv&&!fv.done){cx.fillStyle="#7FB2FF"
cx.font=`${Math.round(8*s)}px "Press Start 2P", monospace`
cx.textAlign="center"
cx.fillText("?",(nx_*T-camX+8)*s,(ny_*T-camY-3+Math.sin(t/200+1)*1.5)*s)}}const walking=n.mt!=null&&t-n.mt<320
const bob=walking?Math.floor((t-n.mt)/160)%2:Math.floor(t/600+n.x)%2
const lk=NLOOK[n.id]
drawPerson((nx_*T-camX)*s,(ny_*T-camY)*s,s,n.c,n.dir||"down",bob,n.hat,lk?lk.k:"#A0703A",lk)
drawTeachMark(n,(nx_*T-camX)*s,(ny_*T-camY)*s,s,t)

    if(!st.quests.includes(n.quest)&&n.quest&&QUESTS.find(q=>q.id===n.quest)){cx.fillStyle="#FFC93C"
cx.font=`${Math.round(8*s)}px "Press Start 2P", monospace`
cx.textAlign="center"
cx.fillText("!",(nx_*T-camX+8)*s,(ny_*T-camY-3+Math.sin(t/200)*1.5)*s)}})

  if(PETS[st.pets.on])drawPet(st.pets.on,((PET.x+PET.fx)*T-camX)*s,((PET.y+PET.fy)*T-camY)*s,s,t)

  {const vx=((P.x+P.fx)*T-camX)*s,vy=((P.y+P.fy)*T-camY)*s,lift=vehLift(t)*s
drawVehicle(st.garage.on,vx,vy,s,P.dir,t,"under")
drawPlayer(vx,vy-lift,s,P.dir,P.moving&&!vehRide()?(Math.floor(t/120)%2):0)
drawVehicle(st.garage.on,vx,vy-lift,s,P.dir,t,"over")}
  hdLight(t,s,((P.x+P.fx)*T-camX+8)*s,((P.y+P.fy)*T-camY+8)*s)
const tg=st.nav&&navTarget(st.nav)
if(tg){const W=cv.width,H=cv.height,mx=(tg.x*T-camX+8)*s,my=(tg.y*T-camY-3+Math.sin(t/180)*2)*s
cx.fillStyle="#FFC93C"
cx.strokeStyle="#1A1300"
cx.lineWidth=Math.max(1,s/2)

    if(mx>0&&mx<W&&my>0&&my<H){cx.beginPath()
cx.moveTo(mx-5*s,my-7*s)
cx.lineTo(mx+5*s,my-7*s)
cx.lineTo(mx,my)
cx.closePath()
cx.fill()
cx.stroke()}
    else{const ang=Math.atan2(my-H/2,mx-W/2),ex=Math.max(12*s,Math.min(W-12*s,W/2+Math.cos(ang)*W)),ey=Math.max(26*s,Math.min(H-12*s,H/2+Math.sin(ang)*H))
cx.save()
cx.translate(ex,ey)
cx.rotate(ang)
cx.beginPath()
cx.moveTo(9*s,0)
cx.lineTo(-5*s,-7*s)
cx.lineTo(-5*s,7*s)
cx.closePath()
cx.fill()
cx.stroke()
cx.restore()}}
  if(MT.snow||evNow().id==="storm"){cx.fillStyle="rgba(255,255,255,.85)"
for(let i=0
i<46
i++){const sx=((i*97.3+t*.02*(1+i%3))%cv.width+cv.width)%cv.width,sy=((i*61.7+t*.04*(1+i%2))%cv.height)
cx.fillRect(sx+Math.sin(t/600+i)*6,sy,2*s/2,2*s/2)}}
  requestAnimationFrame(render)}

/* ================= WORLD INPUT & MOVEMENT ================= */
let mode="world",held=null,dlgOpen=false,stepping=false

const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}

function tryMove(d){if(stepping||dlgOpen||mode!=="world")return
P.dir=d
const[dx,dy]=DIRS[d]
const nx=P.x+dx,ny=P.y+dy
{const nb=npcAt(nx,ny)
if(nb&&!npcYield(nb,!!autoWalk))return}
  if(blocked(nx,ny)&&!(vehFly()&&MAP[ny]&&MAP[ny][nx]==="#"&&nx>0&&ny>0&&nx<MW-1&&ny<MH-1&&!npcAt(nx,ny))){return}
  stepping=true
P.moving=true
const t0=performance.now()
const dur=vehDur()
const ox=P.x,oy=P.y,px0=PET.x,py0=PET.y

  (function anim(now){const k=Math.min(1,(now-t0)/dur)
P.fx=dx*k
P.fy=dy*k
PET.fx=(ox-px0)*k
PET.fy=(oy-py0)*k
if(k<1)return requestAnimationFrame(anim)
P.x=nx
P.y=ny
P.fx=0
P.fy=0
PET.x=ox
PET.y=oy
PET.fx=0
PET.fy=0
stepping=false
sfx.step()
arrive()
if(held&&mode==="world"&&!dlgOpen)tryMove(held)
else P.moving=false})(t0)}
/* ================= RECOMMENDATIONS + NAVIGATION ================= */
/* Each recommendation estimates the readiness points it could add: a chapter is 1/15 of the 60 knowledge items, so lifting a chapter from r to 100% adds (1 - r) x 5 points
 each SJT pick is worth 1.25. */
const bldFor=ch=>BUILD.find(b=>b.chs.includes(ch))

const ptsFor=ids=>ids.reduce((a,id)=>{const it=IBY[id]
if(!it||!it.ch||it.kind!=="m"||it.off||!ROUTE.includes(it.ch))return a
return a+(1-itemScore(id))/mcqOf(it.ch).length*5},0)

function recs(){const out=[]
const due=dueWounds()

  if(due.length)out.push({t:"Treat "+due.length+" wound"+(due.length>1?"s":"")+" at the Clinic",why:"Questions you missed are due for review today. Spaced reps lock them in.",go:{b:"clinic"},gain:ptsFor(due),icon:"Clinic"})

  ROUTE.filter(c=>c).map(c=>[c,chReady(c)]).sort((a,b)=>a[1]-b[1]).slice(0,4).forEach(([c,r])=>{const b=bldFor(c)
const ls=L.filter(l=>l.ch===c).map(l=>{const ids=ITEMS.filter(i=>i.lid===l.id&&i.kind==="m"&&!i.off).map(i=>i.id)
return{l,ids,s:ids.reduce((a,id)=>a+itemScore(id),0)/Math.max(1,ids.length)}}).filter(x=>x.ids.length).sort((x,y)=>(x.s-y.s)||(ptsFor(y.ids)-ptsFor(x.ids)))

    const w=ls[0]
const allStarred=L.filter(l=>l.ch===c).every(l=>(st.stars[l.id]||0)>=2)

    if(allStarred&&!chDone(c))out.push({t:"Fight "+BOSS[c],why:"Ch "+c+" "+CHN[c]+" is at "+Math.round(r*100)+"%. Your rooms are done
 the boss mixes the whole chapter.",go:{b:b.id,boss:c},gain:(1-r)*5*.4,icon:b.n})

    else out.push({t:"Train "+w.l.id+" "+w.l.t,why:"Ch "+c+" "+CHN[c]+" is at "+Math.round(r*100)+"%, and this room is its weakest spot ("+Math.round(w.s*100)+"%).",go:{b:b.id,lid:w.l.id},gain:ptsFor(w.ids),icon:b.n})})

  const sa=sjtReady(),sjSeen=Object.keys(st.sjtFirst).length
if(sa<.85)out.push({t:"Play NCO Lounge scenarios",why:sjSeen?"Your first-try judgment score is "+Math.round(sa*100)+"% ("+sjSeen+" of "+SJT.length+" scenarios tried). Items 61 to 80 are a quarter of the test.":"You haven't tried any judgment scenarios yet. Items 61 to 80 are a quarter of the test.",go:{b:"lounge"},gain:Math.max(.5,(.9-sa)*25),icon:"NCO Lounge"})

  const mp=missPool().length
if(mp>=10&&due.length<3)out.push({t:"Run Hangar 13",why:mp+" missed questions are waiting. Redeem them for cash and readiness.",go:{b:"hangar"},gain:ptsFor(missPool().slice(0,10))*.6,icon:"Hangar 13"})

  const rd=readiness()
if(rd>=70&&!st.boards.some(b=>b.d===today()))out.push({t:"Take a Promotion Board",why:"You're at "+rd+"% readiness. A full 80 item board checks it for real and sharpens the estimate.",go:{b:"board"},gain:rd>=85?6:2,icon:"Promotion Board"})

  return out.sort((a,b)=>b.gain-a.gain).slice(0,5)}
/* Quest navigation targets */
const QGO={q1:{b:"bmt"},q2:{range:1},q3:{b:"sq"},q4:{b:"orderly"},q5:{b:"clinic"},q6:{b:"lounge"},q7:{b:"lib"},q8:{b:"sq"},q9:{b:"board"},q10:{b:"board"},q11:{b:"bx"},q12:{b:"bx"},q13:{range:1},q14:{range:1}}

let navPath=null,autoWalk=false

function navTarget(go){if(!go)return null
if(go.b){const b=BUILD.find(x=>x.id===go.b)
return b?{x:b.dx,y:b.dy,name:b.n}:null}if(go.range)return{x:22,y:23,name:"Training range"}
if(go.npc){const n=NPCS.find(x=>x.id===go.npc)
return n?{x:n.x,y:n.y,name:n.n}:null}return null}
function findPath(tx,ty){const K=(x,y)=>y*MW+x,start=K(P.x,P.y)

  const run=avoid=>{const prev=new Map([[start,-1]])
const q=[[P.x,P.y]]
let h=0
while(h<q.length){const[x,y]=q[h++]

    if((x===tx&&y===ty)||(blocked(tx,ty)&&MAP[ty][tx]!=="D"&&Math.abs(x-tx)+Math.abs(y-ty)===1)){const path=[]
let k=K(x,y)
while(k!==start){path.unshift([k%MW,Math.floor(k/MW)])
k=prev.get(k)}return path}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=K(nx,ny)
if(prev.has(k)||blockedT(nx,ny))continue
const t=MAP[ny][nx],goal=nx===tx&&ny===ty
if(t==="D"&&!goal)continue
if(avoid&&t===","&&!goal)continue
prev.set(k,K(x,y))
q.push([nx,ny])}}return null}

  return run(true)||run(false)}
function setNav(go,label){const tg=navTarget(go)
if(!tg){toast("Can't find that place on the map.")
return}st.nav=Object.assign({},go,{label:label||tg.name})
autoWalk=false
navPath=findPath(tg.x,tg.y)
save()
updHud()
if(!navPath)toast("No route found from here.")}
function clearNav(){st.nav=null
navPath=null
autoWalk=false
save()
updHud()}
function navRefresh(){if(!st.nav){navPath=null
return}const tg=navTarget(st.nav)
navPath=tg?findPath(tg.x,tg.y):null}
function autoStep(){if(!autoWalk||mode!=="world"||dlgOpen||stepping||!st.nav)return
let p=navPath&&navPath[0]

  if(p&&blockedT(p[0],p[1])){navRefresh()
p=navPath&&navPath[0]}
  if(!p||blockedT(p[0],p[1])){autoWalk=false
updHud()
if(p||!navPath)toast("The route is blocked. Step around it, then tap Auto-walk again.")
return}tryMove(p[0]>P.x?"right":p[0]<P.x?"left":p[1]>P.y?"down":"up")}
function nextMove(){if(st.nav){autoWalk=!autoWalk
updHud()
if(autoWalk){navRefresh()
autoStep()}return}const r=recs()[0]
if(!r){toast("Nothing urgent. Run a Promotion Board to check your score.")
return}setNav(r.go,r.t)
toast("Next move: "+r.t+". "+r.why)}
function arrive(){st.pos={x:P.x,y:P.y,dir:P.dir}
const t=MAP[P.y][P.x]
updLoc()
if(st.nav){navRefresh()
if(st.nav.range&&t===","){clearNav()
toast("You're on the range. Walk the tall grass to find gremlins.")}}
  if(t==="D"){const b=BUILD.find(b=>b.dx===P.x&&b.dy===P.y)
held=null
P.moving=false
autoWalk=false

    const back=b.door==="bottom"?1:-1
P.y+=back
st.pos.y=P.y
save()
enterBuilding(b)
return}
  if(t===","&&!vehGlide()&&Math.random()<.13){held=null
P.moving=false
autoWalk=false
save()
wildEncounter()
return}
  if(evNow().id==="exercise"&&t!=="D"&&Math.random()<.015&&Object.keys(st.seen).length>=10){save()
alarmRed()
return}
  if(t==="="&&Math.random()<.012*(evNow().id==="uei"?3:1)&&Object.keys(st.seen).length>=10){held=null
P.moving=false
autoWalk=false
save()
igInspect()
return}
  if(Math.random()<.05)save()
updHud()
if(autoWalk)setTimeout(autoStep,25)}
function facing(){const[dx,dy]=DIRS[P.dir]
return{x:P.x+dx,y:P.y+dy}}
function interact(){if(dlgOpen){advanceDlg()
return}if(mode!=="world")return
const f=facing()
const n=npcAt(f.x,f.y)

  if(n){talkTo(n)
return}
  if(PETS[st.pets.on]&&f.x===PET.x&&f.y===PET.y){sfx.talk()
dialog([{who:PETS[st.pets.on].n,t:petLine(st.pets.on)}])
return}
  const t=MAP[f.y]&&MAP[f.y][f.x]

  if(t==="S"){const s=SIGNS.find(s=>s.x===f.x&&s.y===f.y)
dialog([{who:"Sign",t:s.t}])
return}
  if(t==="C"){st.hp=maxHP()
save()
updHud()
sfx.cash()
dialog([{who:"Coffee machine",t:"You grab a cup of burnt coffee. HP fully restored. Game saved."}])
return}
  if(t==="T"){const c=CHESTS.find(c=>c.x===f.x&&c.y===f.y)
if(st.chests.includes(c.id)){dialog([{who:"Footlocker",t:"Empty. Somebody already raided it."}])
return}st.chests.push(c.id)
st.items[c.loot[0]]+=c.loot[1]
save()
sfx.cash()
dialog([{who:"Footlocker",t:"You found "+c.loot[1]+" "+ITEMDEF[c.loot[0]].n+"!"}])
return}
  if(t==="F"){dialog([{who:"Flagpole",t:"Salute a passing flag six paces before and hold until six paces after. A cased flag gets no salute."}])
return}
  if(t==="D"){const b=BUILD.find(b=>b.dx===f.x&&b.dy===f.y)
if(b)enterBuilding(b)}}
function talkTo(n){if(st.nav&&st.nav.npc===n.id)clearNav()
if(npcTeach(n))return
st.tk=st.tk||{}
const k=st.tk[n.id]=(st.tk[n.id]||0)+1,L0=n.lines,again=!!st.talked[n.id]

  n.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir]||"down"
n.nt=performance.now()+6000

  const lines=again?[{who:n.n,t:L0[(k-1)%L0.length]},...npcLesson(n,k)]:L0.map(t=>({who:n.n,t}))
const q=QUESTS.find(q=>q.id===n.quest)

  if(q){if(st.quests.includes(q.id))lines.push({who:n.n,t:"Quest \""+q.t+"\" done. Outstanding work."})
else lines.push({who:n.n,t:"Quest: "+q.t+". "+q.d+" Reward: $"+q.cash+" and "+q.item[1]+" "+ITEMDEF[q.item[0]].n+"."})}
  st.talked[n.id]=1
save()
dialog(lines,()=>{frNow=n
frQuiz=null
openScreen(renderFriend)})}
let dq=[],typing=null

function dialog(lines,cb){dq=lines.slice()
dlgOpen=true
held=null
$("#dlg").hidden=false
$("#dlg")._cb=cb
showLine()}
function showLine(){const l=dq.shift()
if(!l){$("#dlg").hidden=true
dlgOpen=false
const cb=$("#dlg")._cb
$("#dlg")._cb=null
if(cb)cb()
return}
  $("#dlgWho").textContent=l.who
const el=$("#dlgTxt")
el.textContent=""
let i=0
clearInterval(typing)
const full=l.t
el.dataset.full=full

  typing=setInterval(()=>{i+=2
el.textContent=full.slice(0,i)
if(i%6===0)sfx.talk()
if(i>=full.length){clearInterval(typing)
typing=null}},18)}
function advanceDlg(){const el=$("#dlgTxt")
if(typing){clearInterval(typing)
typing=null
el.textContent=el.dataset.full
return}showLine()}
$("#dlg").onclick=advanceDlg

document.querySelectorAll("#dpad button").forEach(b=>{const d=b.dataset.d

  b.addEventListener("pointerdown",e=>{e.preventDefault()
b.classList.add("on")
held=d
autoWalk=false
if(dlgOpen){advanceDlg()
return}tryMove(d)})

  const up=()=>{b.classList.remove("on")
if(held===d)held=null}
b.addEventListener("pointerup",up)
b.addEventListener("pointerleave",up)
b.addEventListener("pointercancel",up)})

$("#aBtn").addEventListener("click",interact)

const KEYD={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right"}

document.addEventListener("keydown",e=>{if(mode==="world"){const d=KEYD[e.key]
if(d){e.preventDefault()
held=d
autoWalk=false
if(dlgOpen)return
tryMove(d)}else if(e.key===" "||e.key==="Enter"||e.key==="z"){e.preventDefault()
interact()}}else if(mode==="battle")battleKey(e)})

document.addEventListener("keyup",e=>{const d=KEYD[e.key]
if(d&&held===d)held=null})

/* Map touch: drag anywhere to walk (hold to keep walking), or tap a side of the map to step that way
 tap the middle to interact. */
let drag=null

cv.addEventListener("pointerdown",e=>{if(dlgOpen){advanceDlg()
return}drag={x:e.clientX,y:e.clientY,moved:false}
try{cv.setPointerCapture(e.pointerId)}catch(_){}})

cv.addEventListener("pointermove",e=>{if(!drag)return
const dx=e.clientX-drag.x,dy=e.clientY-drag.y
if(Math.hypot(dx,dy)<22)return
drag.moved=true
const d=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up")
if(held!==d){held=d
autoWalk=false
tryMove(d)}})

const endDrag=e=>{if(!drag)return
const was=drag
drag=null
held=null
if(was.moved||e.type!=="pointerup")return

  const r=cv.getBoundingClientRect()
const tx=(e.clientX-r.left)/r.width,ty=(e.clientY-r.top)/r.height
const dx=tx-.5,dy=ty-.5
if(Math.abs(dx)<.08&&Math.abs(dy)<.08){interact()
return}autoWalk=false
tryMove(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"))}

cv.addEventListener("pointerup",endDrag)
cv.addEventListener("pointercancel",endDrag)


function updHud(){const mh=maxHP()
$("#hHp").style.width=Math.max(0,st.hp/mh*100)+"%"
$("#hHp").parentElement.classList.toggle("low",st.hp/mh<.3)

  const lv=level(st.xp),a=25*(lv-1)**2,b=25*lv**2
$("#hXp").style.width=((st.xp-a)/(b-a)*100)+"%"
$("#hLv").textContent="LV"+lv
$("#hRank").textContent=RANKS[rankIdx(st.xp)].a+" "+st.hp+"/"+mh
$("#hCash").textContent="$"+st.cash

  const dl=dayDiff(today(),TEST)
const rd=readiness()
const hap=happy()
$("#orderTxt").innerHTML=`${hap.on?`<b class="hhpill">HAPPY HOUR 2x &middot
 ${hap.left}m</b><br>`:""}<b style="color:${rd>=90?"var(--good)":rd>=75?"var(--gold)":"var(--bad)"}">Readiness ${rd}%</b> of 90 &middot
 ${dl>0?dl+" days to test":"Test day"}`

  $("#menuBtn").textContent=passReady()?"Menu ("+passReady()+")":"Menu"
{const tb=$("#tpBtn")
if(tb)tb.hidden=!(st.garage&&st.garage.tele)}
  const nl=$("#navloc")
if(st.nav){nl.hidden=false
nl.textContent="> "+st.nav.label+(navPath?" · "+navPath.length+" steps":"")+"  [x]"}else nl.hidden=true

  $("#nextBtn").textContent=st.nav?(autoWalk?"Stop walking":"Auto-walk"):"Next move"

  const hh=$("#hHot")
hh.hidden=(st.hot||0)<3
hh.textContent="HOT "+st.hot+(hotMult()>1?" x"+hotMult():"")
}
function updLoc(){const near=BUILD.find(b=>Math.abs(b.dx-P.x)+Math.abs(b.dy-P.y)<=2)
const t=MAP[P.y][P.x]
$("#loc").textContent=t===","?"TRAINING RANGE":near?near.n.toUpperCase():"SPRINT AFB"}
$("#menuBtn").onclick=()=>openScreen(renderMenu)
$("#tpBtn").onclick=()=>openScreen(renderTeleport)

$("#ordersBtn").onclick=()=>openScreen(renderOrders)

$("#nextBtn").onclick=nextMove
$("#navloc").onclick=()=>{clearNav()
toast("Navigation canceled.")}


/* ================= SCREEN MANAGER ================= */
let screen=null

function openScreen(fn){mode=fn===renderBattle?"battle":"screen"
screen=fn
held=null
$("#world").hidden=true
view.hidden=false
fn()
window.scrollTo(0,0)
if(HD()){view.classList.remove("vin")
void view.offsetWidth
view.classList.add("vin")}}
/* HUD mission ring: today's lock-in progress, always on screen. Tap it for a Power Drill. */
function ringUpd(){const R=$("#hRing")
if(!R||typeof mxDayGet!=="function")return
const D=mxDayGet(),p=Math.min(1,D.lk/Math.max(1,D.goal)),left=Math.max(0,D.goal-D.lk)

  R.style.setProperty("--p",Math.round(p*100))
R.classList.toggle("done",!left)
$("#hRingT").textContent=left?left:"✓"
R.title=left?left+" more to lock in today":"Mission done"
if(!R.onclick)R.onclick=()=>startDrill("pd")}
const updHud0=updHud
updHud=function(){updHud0.apply(this,arguments)
try{ringUpd()}catch(e){}}

/* Particle burst from a right answer
 bigger as the combo grows */
function burstAt(el,n){if(!el)return
const b=el.getBoundingClientRect(),cx0=b.left+b.width*.18,cy0=b.top+b.height/2,N=8+Math.min(n||0,12)

  for(let i=0
i<N
i++){const d=document.createElement("span")
d.className="burstp"
d.style.left=cx0+"px"
d.style.top=cy0+"px"
d.style.background=i%3?"var(--gold)":"var(--good)"
document.body.appendChild(d)

    const a=Math.random()*Math.PI*2,r=30+Math.random()*(40+4*Math.min(n||0,12))
const an=d.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.3)`,opacity:0}],{duration:520+Math.random()*240,easing:"cubic-bezier(.2,.8,.2,1)"})
an.onfinish=()=>d.remove()}}
function toWorld(){navRefresh()
mode="world"
screen=null
battle=null
view.hidden=true
$("#world").hidden=false
view.innerHTML=""
sizeCanvas()
updHud()
updLoc()
requestAnimationFrame(render)
checkQuests()}
function refresh(){if(mode==="world"){updHud()}else if(screen)screen()}
const backBtn=(label="Back to base")=>`<button class="btn sm" data-back>${label}</button>`

function wireBack(){view.querySelectorAll("[data-back]").forEach(b=>b.onclick=toWorld)}
const starSVG=on=>`<svg viewBox="0 0 24 24" class="${on?"on":""}"><path fill="currentColor" d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6Z"/></svg>`

const stars=n=>`<span class="stars" aria-label="${n} of 3 stars">${[0,1,2].map(i=>starSVG(i<n)).join("")}</span>`

function ribbonSVG(ch,w=60,h=18){const[a,b]=RIBCOL[ch]
return `<svg width="${w}" height="${h}" viewBox="0 0 60 18" aria-hidden="true"><rect width="60" height="18" fill="${a}"/><rect x="26" width="8" height="18" fill="${b}"/><rect x="6" width="3" height="18" fill="${b}" opacity=".7"/><rect x="51" width="3" height="18" fill="${b}" opacity=".7"/></svg>`}

/* ================= MENU / STATUS ================= */
function renderMenu(){const ri=rankIdx(st.xp),r=RANKS[ri],nx=RANKS[ri+1]
const lv=level(st.xp)
const dl=dayDiff(today(),TEST)

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:16px">Status</h1>${backBtn()}</div>
   <div class="win" style="display:grid
grid-template-columns:auto 1fr
gap:12px
align-items:center">${insignia(r.s,60)}<div class="stack" style="gap:6px
min-width:0"><div class="pix" style="font-size:12px">${esc(r.n)}</div><div class="small" style="color:var(--gold)">"${esc(titleName())}"</div>${boostText()?`<div class="small" style="color:var(--sky)">Boosts: ${esc(boostText())}</div>`:""}<div class="small muted">Level ${lv} &middot
 HP ${st.hp}/${maxHP()} &middot
 $${st.cash}</div><div class="bar xp"><i style="width:${nx?(st.xp-r.xp)/(nx.xp-r.xp)*100:100}%"></i></div><div class="small muted">${st.xp} XP${nx?" &middot
 "+(nx.xp-st.xp)+" to "+nx.a:""}</div></div></div>
   <div class="win"><div class="row" style="justify-content:space-between"><span class="lbl">Test in</span><span class="pix" style="font-size:12px">${dl>0?dl+" days":"today"}</span></div><div class="row" style="justify-content:space-between
margin-top:6px"><span class="lbl">Best board</span><span class="pix" style="font-size:12px
color:var(--gold)">${st.boards.length?Math.max(...st.boards.map(b=>b.pct))+"%":"none yet"}</span></div><div class="row" style="justify-content:space-between
margin-top:6px"><span class="lbl">Streak</span><span class="pix" style="font-size:12px">${st.streak.last===today()||st.streak.last===addDays(today(),-1)?st.streak.n:0} days</span></div></div>
   <div class="win stack"><h2 class="pix" style="font-size:12px">Ribbon rack ${ribbons()}/16</h2><div class="ribbons">${ROUTE.map(c=>`<div><div style="opacity:${chDone(c)?1:.18}">${ribbonSVG(c,"100%",22)}</div><div class="ribbonname">${c===0?"BMT":"Ch "+c}</div></div>`).join("")}</div></div>
   <div class="win stack"><h2 class="pix" style="font-size:12px">Challenge coins ${st.coins.length}/15</h2><div class="small muted">Get a chapter to 90% readiness to earn its coin and $100.</div><div style="display:grid
grid-template-columns:repeat(5,1fr)
gap:6px
justify-items:center">${ROUTE.filter(c=>c).map(c=>`<div style="text-align:center">${coinSVG(c,st.coins.includes(c))}<div class="ribbonname">${Math.round(chReady(c)*100)}%</div></div>`).join("")}</div></div>
   <div class="win stack"><div class="row" style="justify-content:space-between"><span class="lbl">Hot streak</span><span class="pix" style="font-size:12px
color:var(--bad)">${st.hot||0} <span class="muted" style="font-size:9px">best ${st.hotBest||0}</span></span></div><div class="small muted">Right answers in a row, across everything. 5 in a row: XP x1.2. 10: x1.5. 25: x2. One miss resets it.</div></div>
   <div class="win stack" style="gap:0"><h2 class="pix" style="font-size:12px
margin-bottom:4px">Decorations ${st.decos.length}/${DECOS.length}</h2>${DECOS.map(d=>{const on=st.decos.includes(d.id)
return `<div class="item"><div style="display:flex
gap:10px
align-items:center
min-width:0">${medalSVG(d,on)}<div style="min-width:0"><b>${esc(d.n)}</b><div class="small muted">${esc(d.d)}</div></div></div>${on?`<span class="chip good">Awarded</span>`:`<span class="chip gold">$${d.cash}</span>`}</div>`}).join("")}</div>
   <button class="btn gold wide" id="lockerBtn">Locker: uniform, gear, pets</button>
   <div style="display:grid
grid-template-columns:1fr 1fr
gap:8px"><button class="btn wide" id="frBtn" style="grid-column:1/-1">Friends: ${st.fr?Object.values(st.fr).filter(f=>f.h>=10).length:0} best friends</button><button class="btn wide" id="dexBtn">Gremlin Dex ${Object.keys(st.dex).length}/${SPECIES.length}</button><button class="btn ${passReady()?"gold":""} wide" id="passBtn">Sprint Pass ${passReady()?"("+passReady()+" to claim)":"T"+passTier()}</button></div>
   <div class="win stack"><h2 class="pix" style="font-size:12px">Rucksack</h2>${Object.keys(ITEMDEF).map(k=>`<div class="item"><div><b>${ITEMDEF[k].n}</b><div class="small muted">${ITEMDEF[k].d}</div></div><div class="row"><span class="chip">x${st.items[k]}</span>${(k==="coffee"||k==="mre")&&st.items[k]&&st.hp<maxHP()?`<button class="btn sm" data-use="${k}">Use</button>`:""}</div></div>`).join("")}</div>
   <div class="win stack"><h2 class="pix" style="font-size:12px">Quest log</h2>${QUESTS.map(q=>`<div class="item"><div><b>${esc(q.t)}</b> <span class="small muted">(${esc(q.who)})</span><div class="small muted">${esc(q.d)}</div></div>${st.quests.includes(q.id)?`<span class="chip good">Done</span>`:`<div class="stack" style="gap:4px
align-items:flex-end"><span class="chip gold">$${q.cash}</span>${QGO[q.id]?`<button class="btn sm" data-qgo="${q.id}">Navigate</button>`:""}</div>`}</div>`).join("")}</div>
   <div class="win stack"><h2 class="pix" style="font-size:12px">Settings</h2><div class="item"><div><span>Visual style</span><div class="small muted">HD: lighting, shadows, time of day, and a modern interface. Retro: the original pixel handheld.</div></div><button class="btn sm" id="lookBtn">${st.retro?"Retro":"HD"}</button></div><div class="item"><span>Sound</span><button class="btn sm" id="snd">${st.sound?"On":"Off"}</button></div><div class="item"><div><span>Quick strikes</span><div class="small muted">Skip the timing bar after right answers</div></div><button class="btn sm" id="qk">${st.quick?"On":"Off"}</button></div><div class="item"><div><span>Confidence bets</span><div class="small muted">Bet Sure, Think so, or Guess before each battle answer. Sure and right pays extra, sure and wrong hits harder</div></div><button class="btn sm" id="bets">${st.bets!==false?"On":"Off"}</button></div><div class="item"><div><span>Mirror questions</span><div class="small muted">Facts you've nailed twice sometimes come back flipped or as "which is false"</div></div><button class="btn sm" id="mir">${st.mirror!==false?"On":"Off"}</button></div><div class="item"><div><span>Backup</span><div class="small muted">Export or restore your save. Do this before clearing your browser or switching devices.</div></div><button class="btn sm" id="bkp">Open</button></div></div>
  </div>`
wireBack()
$("#lockerBtn").onclick=()=>openScreen(renderLocker)
$("#bkp").onclick=()=>openScreen(renderBackup)

  view.querySelectorAll("[data-qgo]").forEach(b=>b.onclick=()=>{const q=QUESTS.find(x=>x.id===b.dataset.qgo)
setNav(QGO[q.id],"Quest: "+q.t)
toWorld()
toast("Quest: "+q.t+". "+q.d)})
$("#dexBtn").onclick=()=>openScreen(renderDex)
$("#frBtn").onclick=()=>openScreen(renderFriends)
$("#passBtn").onclick=()=>openScreen(renderPass)
{const lb=$("#lookBtn")
if(lb)lb.onclick=()=>{st.retro=!st.retro
save()
applyUI()
renderMenu()}}$("#bets").onclick=()=>{st.bets=st.bets===false
save()
renderMenu()}
$("#mir").onclick=()=>{st.mirror=st.mirror===false
save()
renderMenu()}

  view.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{const k=b.dataset.use
st.items[k]--
st.hp=k==="mre"?maxHP():Math.min(maxHP(),st.hp+15)
save()
sfx.cash()
renderMenu()})

  $("#snd").onclick=()=>{st.sound=!st.sound
save()
renderMenu()}
$("#qk").onclick=()=>{st.quick=!st.quick
save()
renderMenu()}}
function renderOrders(){const o=orders()
const dl=dayDiff(today(),TEST)
const wd=dueWounds().length

  const where=ch=>BUILD.find(b=>b.chs.includes(ch))

  const RECS=recs(),rd=readiness(),weakest=ALLCH.map(c=>[c,knowReady(c)]).sort((a,b)=>a[1]-b[1]).slice(0,5)
const di=dutyIdx(),dutyDone=st.dutyDay===today()

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:16px">Today's orders</h1>${backBtn()}</div>${mxCard()}
   <div class="win stack"><div class="row" style="justify-content:space-between"><span class="lbl">Readiness (predicted board score)</span><span class="pix" style="font-size:16px
color:${rd>=90?"var(--good)":rd>=75?"var(--gold)":"var(--bad)"}">${rd}%</span></div>
    <div class="bar" style="height:14px
position:relative"><i style="width:${rd}%
background:${rd>=90?"var(--good)":rd>=75?"var(--gold)":"var(--bad)"}"></i><span style="position:absolute
left:90%
top:-3px
bottom:-3px
width:3px
background:var(--ink)"></span></div>
    <div class="small muted">26E5 WAPS Catalog Mode (AFPT 00035): All 15 testable AFH 1 chapters count (1, 5, 7, 8, 9, 11, 12, 14, 15, 17, 18, 19, 20, 22, 24), weighted by the official ADTC chart. Scored on hand-written multiple choice (last 3 tries). Unseen items count as a 25% guess. SJT counts your first try on each scenario. Boards from the last 3 days count for half. The white line is 90.</div>
    <div class="row" style="justify-content:space-between"><span class="small">Battle questions answered at least once</span><span class="pix" style="font-size:11px">${Math.round(coverage()*100)}%</span></div><div class="bar"><i style="width:${Math.round(coverage()*100)}%
background:var(--sky)"></i></div>
    <div class="row" style="justify-content:space-between"><span class="small">AFH 1 passages raided</span><span class="pix" style="font-size:11px">${Math.round(afhCoverage()*100)}%</span></div><div class="bar"><i style="width:${Math.round(afhCoverage()*100)}%
background:var(--good)"></i></div>
    <div class="lbl" style="margin-top:4px">Weakest chapters: train these first</div>${weakest.map(([c,v])=>`<div style="display:grid
grid-template-columns:1fr 70px 36px auto
gap:8px
align-items:center"><span class="small">Ch ${c} ${esc(chNm(c))}</span><div class="bar"><i style="width:${Math.round(v*100)}%
background:${v>=.9?"var(--good)":v>=.75?"var(--gold)":"var(--bad)"}"></i></div><span class="small" style="text-align:right">${Math.round(v*100)}%</span>${OFFR.includes(c)?`<button class="btn sm" data-raid="${c}">Raid</button>`:`<span></span>`}</div>`).join("")}
    <div class="lbl" style="margin-top:4px">Confidence check</div>${calHTML()}</div>
   ${(()=>{const hh=happy(),c=st.chk||{n:0,last:0,paid:false},nextAt=c.last?new Date(c.last+2*3600e3):null
return `<div class="win stack" style="border-color:var(--gold)!important"><div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px">Today's triggers</h2>${hh.on?`<span class="chip gold">Happy Hour on</span>`:""}</div>
    <div class="item"><div style="min-width:0"><b>Today on base: ${esc(evNow().n)}</b><div class="small muted">${esc(evNow().d)} Tomorrow: ${esc(evFor(addDays(today(),1)).n)}.</div></div><span class="chip gold">Event</span></div>
    <div class="item"><div style="min-width:0"><b>Happy Hour</b><div class="small muted">Two surprise 20 minute windows a day of 2x XP and 2x per diem.</div></div><span class="chip ${hh.on?"gold":""}">${hh.on?hh.left+"m left":hh.next!=null?"Next "+fmtMin(hh.next):"Tomorrow"}</span></div>
    <div class="item"><div style="min-width:0"><b>Check-ins ${Math.min(3,c.n)}/3</b><div class="small muted">Open the game 3 times today, at least 2 hours apart: +$100 and a Master net.${!c.paid&&c.n<3&&nextAt?" Next check-in counts after "+fmtMin(nextAt.getHours()*60+nextAt.getMinutes())+".":""}</div></div><span class="chip ${c.paid?"good":""}">${c.paid?"Paid":"$100"}</span></div>
    <div class="item"><div style="min-width:0"><b>Daily Op #${dopNum()}</b><div class="small muted">Five questions, same all day, one shot. Share your grid. Streak: ${st.dop.streak||0}.</div></div>${st.dop.d===today()?`<span class="chip good">${st.dop.res.filter(Boolean).length}/5</span>`:`<button class="btn sm gold" id="dopgo">Play</button>`}</div>
    <div class="item"><div style="min-width:0"><b>The Spire and the Inspection Desk</b><div class="small muted">New buildings south of BMT: a roguelite climb and a forgery-spotting shift. Both count toward readiness.</div></div><span class="chip">New</span></div>
    <div class="item"><div style="min-width:0"><b>Mods ${st.mods.own.length}/${Object.keys(MODS).length}</b><div class="small muted">Game-changing upgrades at the BX. Every level up opens a free care package, and strong battles can drop surprise supply crates.</div></div>${st.coupon?`<span class="chip good">Coupon</span>`:""}</div></div>`})()}
   <div class="win stack"><div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px">Report for duty</h2><span class="chip ${dutyDone?"good":"gold"}">${dutyDone?"Claimed":Math.min(st.day.ans,DUTY_N)+"/"+DUTY_N}</span></div>
    <div class="small muted">Answer ${DUTY_N} questions a day to claim. Rewards grow every day of your streak (${st.streak.n||0} so far). Miss a day and it resets, unless you carry a Special pass (you have ${st.items.pass}).</div>
    <div style="display:grid
grid-template-columns:repeat(7,1fr)
gap:4px">${DUTY.map((d,i)=>`<div style="border:2px solid ${i===di?"var(--gold)":"var(--line)"}
border-radius:4px
padding:4px 2px
text-align:center
font-size:10px
line-height:1.2
background:${i<di||(i===di&&dutyDone)?"#123B2A":"transparent"}"><div class="lbl" style="font-size:8px">D${i+1}</div>${esc(d.t)}</div>`).join("")}</div></div>
   <div class="win stack"><div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px">Path to 90</h2><span class="small muted">${rd>=90?"On target. Keep it there.":"Need "+(90-rd)+" more points"}</span></div>
    <div class="small muted">Ranked by how many readiness points each move can add. Tap Go and a gold trail leads you there. Arrive and the room or boss opens for you.</div>
    ${RECS.length?RECS.map((r,i)=>`<div class="item"><div style="min-width:0"><b>${i===0?`<span class="chip gold" style="margin-right:6px">Best</span>`:""}${esc(r.t)}</b><div class="small muted">${esc(r.why)}</div><div class="small" style="color:var(--good)">Up to +${r.gain.toFixed(1)} pts &middot
 ${esc(r.icon)}</div></div><button class="btn sm ${i===0?"gold":""}" data-go="${i}">Go</button></div>`).join(""):`<div class="small">Nothing urgent. Run a Promotion Board to check your score.</div>`}</div>
   <div class="win stack"><p style="margin:0">${o.left?`${o.left} bosses left and ${dl>0?dl:0} days to the test. Beat <b>${o.chs.length}</b> today to clear every building in time.`:"Every building is cleared. Run the Promotion Board and the Clinic daily until test day."}</p>
   ${o.chs.map(c=>`<div class="item"><div><b>${c===0?"":"Ch "+c+" "}${esc(CHN[c])}</b><div class="small muted">Boss: ${esc(BOSS[c])} in ${esc(where(c).n)}</div></div><span class="chip">${Math.round(chProgress(c)*100)}%</span></div>`).join("")}
   ${wd?`<div class="item"><div><b>Clinic</b><div class="small muted">${wd} wound${wd>1?"s":""} due for treatment</div></div><span class="chip gold">${wd}</span></div>`:""}
   ${o.daysLeft<=2||!o.left?`<div class="item"><div><b>Promotion Board</b><div class="small muted">Full 80 item practice test. Target 90.</div></div><span class="chip gold">Go</span></div>`:""}</div>
   <div class="win stack"><div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px">Bounties</h2><span class="small muted">New set every day</span></div>${bounties().map((bt,i)=>{const done=st.bnt.done.includes(bt.id)
return `<div class="item"><div style="min-width:0"><b>${esc(bt.t)}</b><div class="small" style="color:var(--gold)">${esc(bt.rw)}</div><div class="bar gold" style="margin-top:6px"><i style="width:${Math.min(100,bt.cur/bt.goal*100)}%"></i></div></div><div class="stack" style="gap:4px
align-items:flex-end"><span class="chip ${done?"good":""}">${done?"Done":Math.min(bt.cur,bt.goal)+"/"+bt.goal}</span>${!done&&bt.go?`<button class="btn sm" data-bgo="${i}">Go</button>`:""}</div></div>`}).join("")}</div>
   <div class="win stack"><h2 class="pix" style="font-size:12px">Daily orders</h2>${dailyList().map(m=>`<div class="item"><div style="min-width:0"><b>${esc(m.t)}</b><div class="bar gold" style="margin-top:6px"><i style="width:${Math.min(100,m.cur/m.goal*100)}%"></i></div></div><span class="chip ${m.cur>=m.goal?"good":""}">${Math.min(m.cur,m.goal)}/${m.goal}</span></div>`).join("")}
    <button class="btn ${st.day.claimed.length>=3&&!st.day.spun?"gold":""} wide" id="spin" ${st.day.claimed.length>=3&&!st.day.spun?"":"disabled"}>${st.day.spun?"Wheel spun today. Back tomorrow":st.day.claimed.length>=3?"Spin the Per Diem Wheel":"Finish all 3 daily orders to spin the wheel"}</button></div>
   <div class="win small muted">Walk into a building's door to enter it. Buildings with a gold square on the roof are cleared.</div></div>`
wireBack()
$("#spin").onclick=spinWheel

  view.querySelectorAll("[data-bgo]").forEach(b=>b.onclick=()=>{const bt=bounties()[+b.dataset.bgo]
setNav(bt.go,"Bounty: "+bt.t)
toWorld()
toast("Bounty: "+bt.t)})

  view.querySelectorAll("[data-raid]").forEach(b=>b.onclick=()=>startRaid(+b.dataset.raid))
{const dg=$("#dopgo")
if(dg)dg.onclick=()=>openScreen(renderDailyOp)}wireMx()

  view.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const r=RECS[+b.dataset.go]
setNav(r.go,r.t)
toWorld()
toast("Follow the gold trail, or tap Auto-walk.")})}

/* ================= BUILDINGS ================= */
let curB=null

function enterBuilding(b){curB=b
tone(392,.08)
tone(523,.1,"square",.04,.08)

  if(st.nav&&st.nav.b===b.id){const nv=st.nav
clearNav()
if(nv.lid&&LBY[nv.lid])return openBrief(nv.lid)
if(nv.boss!=null)return startBoss(nv.boss)}
  if(b.drill)return startDrill("pd")
if(b.quiz)return startQuizNight()
if(b.brief){brf=null
return openScreen(renderBriefRoom)}if(b.assess){kOpen=null
return openScreen(renderKnow)}if(b.surv)return openScreen(renderSurvIntro)
if(b.chapel)return openScreen(renderChapel)
if(b.gauntlet)return openScreen(renderHangar)
if(b.spire)return openScreen(renderSpire)
if(b.motor)return openScreen(renderMotor)
if(b.desk)return openScreen(renderDesk)

  if(b.rush)return openScreen(renderRushIntro)
if(b.shop)return openScreen(renderShop)
if(b.clinic)return openScreen(renderClinic)
if(b.sjt)return openScreen(renderLounge)
if(b.lib)return openScreen(renderLibrary)
if(b.board)return openScreen(renderBoard)

  openScreen(renderBuilding)}
function renderBuilding(){const b=curB
const RL=new Set(recs().map(r=>r.go.lid).filter(Boolean))

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(b.n)}</h1>${backBtn("Exit")}</div>
   <div class="win small">${esc(b.desc)}</div>
   ${b.chs.map(ch=>{const ls=L.filter(l=>l.ch===ch)
return `<div class="win stack"><div class="row" style="justify-content:space-between"><div><div class="lbl">${ch===0?"Orientation":"Chapter "+ch}</div><h2 style="font-size:19px">${esc(CHN[ch])}</h2></div>${chDone(ch)?ribbonSVG(ch,54,16):`<span class="chip">${Math.round(chProgress(ch)*100)}%</span>`}</div>
     ${ls.map(l=>`<button class="lesson" data-l="${l.id}"><div style="min-width:0"><div style="font-weight:700">${l.id==="0"?"":esc(l.id)+" "}${esc(l.t)}${RL.has(l.id)?` <span class="chip gold">Recommended</span>`:""}</div><div class="small muted">Training room &middot
 ${l.lv?esc(LV[l.lv]):"Start here"} &middot
 ${l.mcq.length+l.cards.length} gremlins</div></div>${stars(lessonStars(l.id))}</button>`).join("")}
     <button class="boss" data-boss="${ch}"><canvas width="40" height="40" class="mini" data-seed="${ch}" style="width:40px
height:40px
image-rendering:pixelated"></canvas><div><div class="lbl" style="color:var(--gold)">Boss</div><div class="pix" style="font-size:11px">${esc(BOSS[ch])}</div><div class="small muted">20 seconds per question. Ribbon on victory.</div></div>${chDone(ch)?stars(st.boss[ch]):`<span class="chip gold">Fight</span>`}</button>
     ${chDone(ch)?`<button class="boss" data-elite="${ch}" style="border-color:var(--bad)
background:#2A1018"><span class="pix" style="font-size:18px
color:var(--bad)">!</span><div><div class="lbl" style="color:var(--bad)">Elite rematch</div><div class="pix" style="font-size:11px">ELITE ${esc(BOSS[ch])}</div><div class="small muted">Multiple choice only, 12 seconds, harder hits. Double rewards.</div></div>${st.elite[ch]?stars(st.elite[ch]):`<span class="chip" style="color:var(--bad)
border-color:var(--bad)">Fight</span>`}</button>`:""}</div>`}).join("")}</div>`

  wireBack()
view.querySelectorAll(".mini").forEach(c=>drawMonster(c,+c.dataset.seed*7+3,RIBCOL[+c.dataset.seed][0],true))

  view.querySelectorAll("[data-l]").forEach(x=>x.onclick=()=>openBrief(x.dataset.l))
view.querySelectorAll("[data-boss]").forEach(x=>x.onclick=()=>startBoss(+x.dataset.boss))
view.querySelectorAll("[data-elite]").forEach(x=>x.onclick=()=>startElite(+x.dataset.elite))}

/* ================= BRIEFING ================= */
let brief=null

const synthOK=typeof window.speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined"

function stopSpeak(){try{synthOK&&speechSynthesis.cancel()}catch(e){}}
function say(t){if(!synthOK)return
stopSpeak()
try{speechSynthesis.speak(new SpeechSynthesisUtterance(t))}catch(e){}}
const INSTR={0:"MTI Sgt Boone",1:"SMSgt Grey",5:"Lt Col Ames",7:"MSgt Lane",8:"TSgt Ortiz",9:"SMSgt Kaur",11:"MSgt Webb",12:"TSgt Reyes",13:"MSgt Dunn",14:"MSgt Dunn",15:"TSgt Ito",17:"MSgt Price",18:"TSgt Vance",19:"Capt Hale",20:"MSgt Okafor",22:"TSgt Fox",24:"MSgt Gray"}

function openBrief(lid){const l=LBY[lid]
brief={l,cards:[{k:"hook",t:l.hook}].concat(l.pts.map(p=>({k:"pt",t:p}))).concat([{k:"end"}]),i:0}
openScreen(renderBrief)}
function renderBrief(){const{l,cards,i}=brief
const c=cards[i]

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="bk">Back</button><span class="chip">${l.lv?esc(LV[l.lv]):"Orientation"}</span></div>
   <div><div class="lbl">Training room ${esc(l.id)}</div><h1 style="font-size:22px">${esc(l.t)}</h1></div>
   <div class="dots">${cards.map((_,k)=>`<i class="${k<=i?"on":""}"></i>`).join("")}</div>
   <div class="win intel"><div class="lbl" style="color:var(--gold)
margin-bottom:8px">${esc(INSTR[l.ch]||"Instructor")} ${c.k==="hook"?"(mission brief)":c.k==="pt"?"(intel "+i+" of "+(cards.length-2)+")":"(before the fight)"}</div>
   ${c.k==="end"?`<div class="stack" style="font-size:16px"><div><span class="lbl" style="color:var(--gold)">Memory hook</span><div>${esc(l.mn)}</div></div><div><span class="lbl" style="color:var(--bad)">Watch out</span><div>${esc(l.trap)}</div></div><div class="small muted">${l.mcq.length+l.cards.length} gremlins are waiting. Every one you miss comes back, and it goes to the Clinic as a wound.</div></div>`:`<div>${esc(c.t)}</div>`}</div>
   <div style="display:grid
grid-template-columns:1fr 2fr
gap:8px">${i>0?`<button class="btn" id="pv">Back</button>`:`<button class="btn" id="sk">Skip intel</button>`}${c.k==="end"?`<button class="btn gold" id="ft">Fight!</button>`:`<button class="btn gold" id="nx">Next</button>`}</div>
   ${synthOK&&c.k!=="end"?`<button class="btn sm" id="rd">Read it to me</button>`:""}</div>`

  $("#bk").onclick=()=>{stopSpeak()
curB?openScreen(renderBuilding):toWorld()}

  const g=(id,f)=>{const e=$(id)
if(e)e.onclick=f}

  g("#nx",()=>{brief.i++
stopSpeak()
renderBrief()})
g("#pv",()=>{brief.i--
stopSpeak()
renderBrief()})
g("#sk",()=>startTraining(l.id))
g("#ft",()=>startTraining(l.id))
g("#rd",()=>say(c.t))}

/* ================= MONSTERS ================= */
function rng(seed){let s=seed>>>0||1
return()=>{s^=s<<13
s^=s>>>17
s^=s<<5
return(s>>>0)/4294967296}}
function drawMonster(c,seed,color,boss){const g=c.getContext("2d")
const n=boss?12:9
const R=rng(seed*2654435761)
const px=c.width/(n+2)
g.clearRect(0,0,c.width,c.height)

  const grid=[]
for(let y=0
y<n
y++){grid[y]=[]
for(let x=0
x<Math.ceil(n/2)
x++){const edge=y===0||y===n-1
grid[y][x]=R()<(edge?.3:.62)}}
  for(let y=0
y<n
y++)for(let x=0
x<n
x++){const sx=x<Math.ceil(n/2)?x:n-1-x
if(!grid[y][sx])continue
g.fillStyle=color
g.fillRect((x+1)*px,(y+1)*px,px,px)}
  const ey=Math.floor(n*.35)
g.fillStyle="#FFFFFF"
g.fillRect((Math.floor(n/2)-2+1)*px,(ey+1)*px,px*1.2,px*1.2)
g.fillRect((Math.ceil(n/2)+1+ (n%2?0:0))*px,(ey+1)*px,px*1.2,px*1.2)

  g.fillStyle="#0B1020"
g.fillRect((Math.floor(n/2)-2+1.3)*px,(ey+1.3)*px,px*.6,px*.6)
g.fillRect((Math.ceil(n/2)+1.3)*px,(ey+1.3)*px,px*.6,px*.6)

  if(boss){g.fillStyle="#FFC93C"
for(let i=0
i<3
i++)g.fillRect((n/2-2+i*1.5+1)*px,0,px,px*1.2)}}
const GREM=["Rumor Mill","Paperwork Slime","Procrastination Bat","FOD Gremlin","Brain Fog","Shortcut Imp","Excuse Goblin","Snooze Wraith","Clutter Golem","Doubt Sprite","Reg Weasel","Acronym Hydra"]

const GCOL=["#7FB2FF","#4AD991","#FF8C42","#C86BFA","#FF6B6B","#F2E86D","#5CE1E6","#E07AB5"]


/* ================= BATTLE ENGINE ================= */
let battle=null,timerId=null,timingAnim=null

function clearTimers(){if(timerId){clearInterval(timerId)
timerId=null}if(timingAnim){cancelAnimationFrame(timingAnim)
timingAnim=null}}
/* Gremlin species: fixed look per species, weighted by rarity. One non-legendary species is featured each day (3x spawns, +15% capture). */
const SPECIES=[
 {n:"Rumor Mill",r:"C",col:"#7FB2FF"},{n:"Paperwork Slime",r:"C",col:"#4AD991"},{n:"Snooze Wraith",r:"C",col:"#9FA8C7"},{n:"Clutter Golem",r:"C",col:"#B08A5A"},
 {n:"Procrastination Bat",r:"U",col:"#C86BFA"},{n:"FOD Gremlin",r:"U",col:"#FF8C42"},{n:"Excuse Goblin",r:"U",col:"#E07AB5"},{n:"Doubt Sprite",r:"U",col:"#5CE1E6"},
 {n:"Brain Fog",r:"R",col:"#C0C4CC"},{n:"Shortcut Imp",r:"R",col:"#FF6B6B"},{n:"Reg Weasel",r:"R",col:"#F2E86D"},
 {n:"Acronym Hydra",r:"E",col:"#2ECC71"},{n:"Golden Gremlin",r:"L",col:"#FFC93C"}]

const GOLD_SP=SPECIES.length-1

const RAR={C:{n:"Common",w:50,cap:.7,col:"#A6B0CC",atk:2},U:{n:"Uncommon",w:30,cap:.5,col:"#4AD991",atk:3},R:{n:"Rare",w:15,cap:.35,col:"#7FB2FF",atk:5},E:{n:"Epic",w:5,cap:.22,col:"#C86BFA",atk:8},L:{n:"Legendary",w:0,cap:.15,col:"#FFC93C",atk:12}}

const spSeed=i=>i===GOLD_SP?777:i*97+11

function featuredSp(){let h=3
for(const c of today())h=(h*37+c.charCodeAt(0))>>>0
return h%GOLD_SP}
function rollSpecies(){const f=featuredSp()
const ws=SPECIES.map((s,i)=>RAR[s.r].w*(i===f?3:1))
let r=Math.random()*ws.reduce((a,b)=>a+b,0)
for(let i=0
i<ws.length
i++){if((r-=ws[i])<0)return i}return 0}
/* Partner level: catches plus battles fought together (3 partner XP per level), up to Lv 10 */
if(!st.pxp)st.pxp={}

const dexLv=i=>Math.min(10,1+Math.floor(((st.dex[i]||1)-1)/2)+Math.floor((st.pxp[i]||0)/3))

const pxpToNext=i=>dexLv(i)>=10?0:3-((st.pxp[i]||0)%3)

/* Each species has a battle skill. Uses per battle: 1, 2 at Lv 5, 3 at Lv 10. */
const SKILL=[{k:"remove1",n:"Scuttlebutt",d:"Cross out one wrong answer (two at Lv 5+)."},{k:"shield",n:"Red Tape",d:"Your next wrong answer does no damage."},
 {k:"freeze",n:"Time Warp",d:"Stop the question timer and heal 5 HP."},{k:"heal",n:"Rock Wall",d:"Heal 10 HP, +2 per level."},
 {k:"hookplus",n:"Echolocation",d:"Show the memory hook and cross out one wrong answer."},{k:"scavenge",n:"Scavenge",d:"Find $10 (+$3 per level) and a random supply."},
 {k:"alibi",n:"Alibi",d:"Skip this question with no damage. It comes back later."},{k:"remove2",n:"Second Guess",d:"Cross out two wrong answers."},
 {k:"mist",n:"Mist Veil",d:"Your next wrong answer does no damage and keeps your combo."},{k:"overdrive",n:"Shortcut",d:"Fill your Overdrive meter instantly."},
 {k:"loophole",n:"Loophole",d:"Your next right answer pays triple XP and per diem."},{k:"triplebite",n:"Triple Bite",d:"Your next right answer is a guaranteed x3 strike."},
 {k:"midas",n:"Midas Touch",d:"Gain $30 (+$10 per level) and 2x per diem for 5 answers."}]

const skillUses=i=>1+Math.floor(dexLv(i)/5)

const partnerAtk=()=>st.partner!=null&&st.dex[st.partner]?RAR[SPECIES[st.partner].r].atk*dexLv(st.partner):0

function newFoe(boss,ch){if(boss)return{n:BOSS[ch],seed:ch*7+3,col:RIBCOL[ch][0],boss:true}
const i=rollSpecies(),s=SPECIES[i]
return{n:s.n,seed:spSeed(i),col:s.col,boss:false,sp:i}}
function capChance(b){const sp=SPECIES[b.foe.sp],fv=Object.values(b.firstTry),acc=fv.length?fv.filter(Boolean).length/fv.length:0
return Math.min(.95,RAR[sp.r].cap+acc*.15+fx().cap+(modOn("hunter")?.05+.05*modLv("hunter"):0)+(featuredSp()===b.foe.sp?.15:0)+(st.boost.bait>0?.25:0))}
function tryCapture(b,master){const spi=b.foe.sp,sp=SPECIES[spi]
if(master){if(!st.items.mnet)return
st.items.mnet--}else{if(!st.items.net)return
st.items.net--}
  const chance=capChance(b)
if(!master&&st.boost.bait>0)st.boost.bait--
const ok=master||Math.random()<chance
b.capOK=false
save()

  const d=document.createElement("div")
d.className="overlay"
d.innerHTML=`<div class="win stack" style="max-width:340px
width:100%
text-align:center
align-items:center"><div class="lbl">${master?"Master net":"Capture net"}</div><canvas id="capcv" width="96" height="96" style="width:120px
height:120px
image-rendering:pixelated"></canvas><div class="pix" id="capt" style="font-size:12px
min-height:44px
display:grid
place-items:center">Throwing...</div><button class="btn gold wide" id="capok" disabled>...</button></div>`
document.body.appendChild(d)

  const c=d.querySelector("#capcv")
drawMonster(c,b.foe.seed,b.foe.col,false)
const tt=d.querySelector("#capt")
let n=0

  const shake=()=>{n++
c.classList.remove("shake")
void c.offsetWidth
c.classList.add("shake")
tone(300+n*120,.08)
tt.textContent="*wobble*".slice(0,2+n*2)
if(n<3)return setTimeout(shake,650)

    if(ok){const first=!st.dex[spi]
st.dex[spi]=(st.dex[spi]||0)+1
st.capTotal=(st.capTotal||0)+1
st.day.caught=(st.day.caught||0)+1
if(st.partner==null)st.partner=spi

      tt.innerHTML=`<span style="color:var(--gold)">Gotcha! ${esc(sp.n)}${first?" is new in your Dex!":" is now Lv "+dexLv(spi)}</span>`
sfx.rank()
confetti()}
    else{const saved=modOn("netsaver")&&Math.random()<.25+.25*modLv("netsaver")
if(saved){if(master)st.items.mnet++
else st.items.net++}tt.innerHTML=`<span style="color:var(--bad)">It broke free and ran off!</span>${saved?`<br><span style="color:var(--good)">Net Saver: you got your net back.</span>`:""}`
sfx.no()}
    save()
checkQuests()
const bt=d.querySelector("#capok")
bt.disabled=false
bt.textContent="Continue"
bt.focus()
bt.onclick=()=>{d.remove()
toWorld()}

    /* Show what the catch does and let you field it right away */
    if(ok){const sk=SKILL[spi],info=document.createElement("div")
info.className="small"
info.style.textAlign="left"
info.innerHTML=`<b style="color:var(--gold)">Skill: ${esc(sk.n)}</b> ${esc(sk.d)}<br><span class="muted">Partner damage +${RAR[sp.r].atk*dexLv(spi)} per strike. Partners level up by winning battles with you.</span>`
bt.before(info)

      if(st.partner!==spi){const pb=document.createElement("button")
pb.className="btn gold wide"
pb.textContent="Make it your partner"
pb.onclick=()=>{st.partner=spi
save()
toast(sp.n+" is your partner. Use its skill in battle.")
d.remove()
toWorld()}
bt.before(pb)
bt.className="btn wide"}}}

  setTimeout(shake,400)}
function startBattle(cfg){clearTimers()
if(st.hp<=0)st.hp=Math.ceil(maxHP()/2)

  battle=Object.assign({i:0,correct:0,wrong:0,combo:0,maxCombo:0,firstTry:{},misses:[],phase:"q",active:true,xp:0,cash:0,crits:0,foesBeaten:0,removed:[]},cfg)

  battle.queue=cfg.queue||battle.items.map(it=>makeQ(it))
battle.foe=cfg.foe||newFoe(cfg.mode==="boss",cfg.ch)

  {const q0=battle.queue[0]
if(modOn("recon")&&cfg.mode!=="medic"&&q0&&!q0.recall&&q0.opts.length>2){const w=q0.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0)
battle.removed=[pick(w)]}}battle.foeHP=battle.mode==="boss"?battle.bossHP:100
battle.foeMax=battle.foeHP
openScreen(renderBattle)

}
function startTraining(lid){const its=ITEMS.filter(x=>x.lid===lid)
stopSpeak()
startBattle({mode:"train",lid,ch:LBY[lid].ch,title:"Training room "+lid,items:shuffle(its),requeue:true,atk:3,safe:true})}
function startBoss(ch,force){if(!force&&st.hp<maxHP()*.5){openScreen(()=>lowHP(ch))
return}const its=ITEMS.filter(x=>x.ch===ch)
const sc=it=>(st.w[it.id]?-5:0)+((st.seen[it.id]||{}).r||0)+Math.random()*1.5

  const pool=its.slice().sort((a,b)=>sc(a)-sc(b)).slice(0,26)
sfx.enc()

  startBattle({mode:"boss",ch,title:BOSS[ch],items:shuffle(pool),requeue:true,atk:8,qtime:20+fx().time,bossHP:Math.min(10,pool.length)*15,intro:TAUNT[ch]})}
function wildEncounter(){sfx.enc()
const studied=ITEMS.filter(it=>st.seen[it.id]||st.stars[it.lid])
const base=studied.length>=8?studied:ITEMS.filter(it=>ROUTE.slice(0,4).includes(it.ch))

  const due=dueWounds().map(id=>IBY[id])
const pool=shuffle(due).slice(0,2).concat(shuffle(base)).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4)

  const flash=document.createElement("div")
flash.className="overlay"
flash.style.background="#FFFFFF"
flash.style.transition="opacity .4s"
document.body.appendChild(flash)
setTimeout(()=>{flash.style.opacity=0},80)
setTimeout(()=>flash.remove(),500)

  const gold=Math.random()<.08*(1+modLv("treasure"))

  setTimeout(()=>{startBattle({mode:"wild",title:gold?"Golden Gremlin!":"Training range",items:pool,requeue:false,atk:4,golden:gold})
if(gold){battle.foe={n:"Golden Gremlin",seed:777,col:"#FFC93C",boss:false,sp:GOLD_SP}
renderBattle()
sfx.rank()
toast("A Golden Gremlin! Triple per diem if you beat it.")}},220)}
function igInspect(){const seen=ITEMS.filter(it=>st.seen[it.id])
sfx.enc()

  dialog([{who:"Inspector General",t:"Surprise inspection! Three questions, right here on the road. Ace all three for $50."}],()=>{startBattle({mode:"wild",ig:true,title:"IG snap inspection",items:shuffle(seen).slice(0,3),requeue:false,atk:5})
battle.foe={n:"Inspector General",seed:4242,col:"#C0C4CC",boss:false}
renderBattle()})}
function lowHP(ch){const mh=maxHP()
view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:14px
color:var(--bad)">Low HP</h1><div class="win">You're at ${st.hp}/${mh} HP. ${esc(BOSS[ch])} hits hard. Heal up first.</div>
  <div class="win stack"><button class="btn" id="lc" ${st.items.coffee?"":"disabled"}>Drink coffee (+15) x${st.items.coffee}</button><button class="btn" id="lm" ${st.items.mre?"":"disabled"}>Eat an MRE (full) x${st.items.mre}</button><button class="btn" id="lk">Go to the Clinic (free full heal)</button></div>
  <button class="btn gold wide" id="lf">Fight anyway</button><button class="btn wide" id="lb">Back</button></div>`

  $("#lc").onclick=()=>{st.items.coffee--
st.hp=Math.min(mh,st.hp+15)
save()
sfx.cash()
startBoss(ch)}
$("#lm").onclick=()=>{st.items.mre--
st.hp=mh
save()
sfx.cash()
startBoss(ch)}

  $("#lk").onclick=()=>{st.hp=mh
save()
toast("Doc Hayes patched you up. HP full.")
startBoss(ch)}
$("#lf").onclick=()=>startBoss(ch,true)
$("#lb").onclick=()=>curB?openScreen(renderBuilding):toWorld()}
function startClinic(){const ids=dueWounds().slice(0,15)
if(!ids.length){toast("No wounds are due right now.")
return}startBattle({mode:"medic",title:"Clinic treatment",items:shuffle(ids.map(id=>IBY[id])),requeue:false,atk:0})}

function renderBattle(){const b=battle
if(!b)return
const q=b.queue[b.i]
if(!q&&b.phase!=="end"){return endBattle()}
  const mh=maxHP()
const foeLeft=b.mode==="boss"?b.foeHP/b.foeMax:(b.queue.length-b.i-(b.phase!=="q"?1:0))/Math.max(1,b.queue.length)

  const answered=b.phase!=="q"

  /* Arena stage: crest counter, floating foe HUD, your Airman and pet on the ring, then the squad deck */
  const foeLv=b.mode==="boss"?(b.ch||"B"):b.mode==="medic"?"+":Math.min(99,level(st.xp)+(b.foesBeaten||0))

  const counter=b.mode==="boss"?"BOSS HP "+Math.max(0,b.foeHP):b.mode==="medic"?(b.queue.length-b.i)+" WOUNDS LEFT":"QUESTION "+Math.min(b.i+1,b.queue.length)+" / "+b.queue.length

  const pet=PETS[st.pets.on]?st.pets.on:null,par=st.partner!=null&&SPECIES[st.partner]&&st.dex[st.partner]?st.partner:null,od=b.od||0,hpP=Math.max(0,st.hp/mh*100)

  view.innerHTML=`<div class="stack bt">
   <div class="row" style="justify-content:space-between"><button class="btn sm" id="run">${b.mode==="boss"?"Retreat":b.mode==="medic"?"Leave":"Run"}</button><span class="lbl">${esc(b.title)}</span></div>
   <div class="arena ${st.arena&&st.arena!=="classic"&&ARENAS[st.arena]?"ar-"+st.arena+(b.golden?" tint-gold":b.mode==="boss"?" tint-boss":b.mode==="medic"?" tint-medic":""):b.golden?"gold":b.mode==="boss"?"boss":b.mode==="medic"?"medic":""}">
    <div class="crest">${counter}${b.enraged?`<small>ENRAGED</small>`:""}</div>
    <div class="arena-floor"></div>
    ${b.mode==="boss"&&b.intro?`<div class="taunt">“${esc(b.lastOk===false?pick(["Is that all you studied?","Wrong! Back to the books.","Close isn't a stripe."]):b.intro)}”</div>`:""}
    <div class="foe-spot"><div class="fhud"><div class="lvd" title="Level"><span>${foeLv}</span></div><div class="fbars"><div class="fbar" role="progressbar" aria-label="${esc(b.foe.n)} health" aria-valuenow="${Math.round(Math.max(0,foeLeft*100))}" aria-valuemin="0" aria-valuemax="100"><i id="foeHp" style="width:${Math.max(0,foeLeft*100)}%"></i></div>${b.qtime&&b.phase==="q"?`<div class="fbar mana" aria-label="Time left"><i id="qt" style="width:100%
transition:width .1s linear"></i></div>`:""}</div></div><canvas id="foeCv" width="96" height="96" aria-hidden="true"></canvas><div class="fname" style="${b.golden?"color:var(--rim-lt)":""}">${esc(b.foe.n)}</div></div>
    <div class="hero-spot" aria-hidden="true"><canvas id="heroCv" width="64" height="64"></canvas>${pet?`<canvas id="petCv" width="64" height="64"></canvas>`:""}</div>
    ${b.combo>1?`<div class="combo">x${b.combo} COMBO</div>`:""}
   </div>
   <div class="deck">
    <div class="hcard active"><canvas id="hcYou" width="40" height="34" aria-hidden="true"></canvas><div class="hg"><div class="hn">You ${st.hp}/${mh}</div><div class="fbar ${st.hp/mh<.3?"low":"hpg"}" role="progressbar" aria-label="Your health" aria-valuenow="${st.hp}" aria-valuemin="0" aria-valuemax="${mh}"><i style="width:${hpP}%"></i></div>${b.mode!=="medic"?`<div class="fbar od" role="progressbar" aria-label="Overdrive" aria-valuenow="${od}" aria-valuemin="0" aria-valuemax="${odMax()}"><i style="width:${Math.min(100,od/odMax()*100)}%"></i></div>`:""}</div></div>
    ${pet?`<div class="hcard"><canvas id="hcPet" width="40" height="34" aria-hidden="true"></canvas><div class="hg"><div class="hn">${esc(PETS[pet].n)}</div><div class="hn gold">${PETS[pet].fx.block?"Guard":PETS[pet].fx.find?"+$"+PETS[pet].fx.find:PETS[pet].fx.xp?"+XP":"Ally"}</div></div></div>`:""}
    ${par!=null?`<div class="hcard"><canvas id="hcPar" width="48" height="40" aria-hidden="true"></canvas><div class="hg"><div class="hn">${esc(SPECIES[par].n)}</div><div class="hn gold">Lv ${dexLv(par)} ${esc(SKILL[par].n)}</div></div></div>`:""}
    ${b.mode!=="medic"?`<div class="odr">${od>=odMax()?"OVERDRIVE<br>READY":od>=odMax()-1?"OVERDRIVE<br>1 TO GO":"OD "+od+"/"+odMax()}${(b.swUsed||0)<modLv("secondwind")&&b.mode!=="medic"?"<br>2ND WIND x"+(modLv("secondwind")-(b.swUsed||0)):""}</div>`:""}
   </div>
   ${q?`<div class="slab" id="qtxt"><span class="sr">${esc(q.q)}</span><span aria-hidden="true" id="qtype">${b.typedFor===q?esc(q.q):""}</span></div>
   ${b.hook?`<div class="why" style="border-color:var(--gold)"><span class="lbl" style="color:var(--gold)">Memory hook</span><div>${esc(LBY[q.it.lid].mn)}</div></div>`:""}
   ${q.recall?(answered?`<div class="opts"><div class="opt ok"><span class="k">=</span><span>${esc(q.opts[0].t)}</span></div>${b.lastOk?"":`<div class="opt no"><span class="k">X</span><span>${esc(b.typed||"(no answer)")}</span></div>`}</div>`:`<form id="rcf" class="stack" style="gap:8px"><input id="rci" inputmode="decimal" autocomplete="off" placeholder="Type the number" aria-label="Your answer" style="font:inherit
font-size:20px
padding:12px
border-radius:6px
border:3px solid var(--frame)
background:#0A0F1E
color:var(--ink)"><button class="btn gold wide">Lock it in</button><div class="small muted">Recall mode: no choices to lean on. Only the numbers count, not the units. +6 XP if you nail it.</div></form>`)
   :`${!answered&&b.mode!=="medic"&&st.bets!==false?`<div class="bets" role="radiogroup" aria-label="How sure are you?"><span class="lbl">Bet</span>${[["s","Sure"],["t","Think so"],["g","Guess"]].map(([k,t])=>`<button class="bet ${(b.conf||"t")===k?"on":""}" data-bet="${k}" role="radio" aria-checked="${(b.conf||"t")===k}">${t}</button>`).join("")}</div>`:""}<div class="opts orbs">${q.opts.map((o,k)=>{let cls=""
if(answered){if(o.ok)cls="ok"
else if(k===b.pick)cls="no"}else if(b.removed.includes(k))cls="gone"
return `<button class="opt orbopt ${cls}" data-k="${k}" ${answered?"disabled":""}><span class="orb" style="color:${(ORBSK[st.orbs]||ORBSK.elemental).c[k%4]}" aria-hidden="true">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>`}`:""}
   ${b.phase==="timing"?`<div class="stack" style="gap:6px"><div class="lbl" style="color:var(--gold)
text-align:center">Strike! Tap when the bar hits gold</div><div class="timing" id="timing"><i id="tm" style="left:0"></i></div></div>`:""}
   ${b.phase==="result"?`<div class="why ${b.lastOk?"ok":"no"}"><b>${b.lastOk?b.strikeMsg||"Hit!":b.pick===-1?"Time's up!":"Ouch."}</b> ${explainHTML(q,b.pick)||((b.lastOk?"":"Answer: "+esc(q.opts.find(o=>o.ok).t)+". ")+esc(q.why||""))}${b.betMsg?`<div class="small" style="margin-top:6px
color:${b.lastOk?"var(--gold)":"var(--bad)"}"><b>${esc(b.betMsg)}</b></div>`:""}${!b.lastOk&&LBY[q.it.lid]&&!explainHTML(q,b.pick)?`<div class="small muted" style="margin-top:6px">Memory hook: ${esc(LBY[q.it.lid].mn)}</div>`:""}</div><button class="btn gold wide" id="nq">${b.over?"Finish":"Next"}</button>`:""}
   ${b.phase==="q"&&b.mode!=="medic"?`${par!=null?`<button class="btn wide skillbtn" id="skillBtn" ${(b.skillUsed||0)<skillUses(par)?"":"disabled"}>${esc(SPECIES[par].n)}: ${esc(SKILL[par].n)} (${skillUses(par)-(b.skillUsed||0)} left)</button>`:""}${Object.keys(st.dex).length>=(par!=null?2:1)?`<button class="btn wide" id="swapBtn">${par!=null?"Swap partner":"Pick a partner"} (${Object.keys(st.dex).length} caught)</button>`:""}<div class="cmds"><button class="btn" data-it="intel" ${st.items.intel&&!b.removed.length&&q.opts.length>2?"":"disabled"}>Intel x${st.items.intel}</button><button class="btn" data-it="hook" ${st.items.hook&&!b.hook?"":"disabled"}>Hook x${st.items.hook}</button><button class="btn" data-it="coffee" ${st.items.coffee&&st.hp<mh?"":"disabled"}>Coffee x${st.items.coffee}</button><button class="btn" data-it="wingman" ${st.items.wingman?"":"disabled"}>Wingman x${st.items.wingman}</button></div>`:""}
  </div>`

  drawMonster($("#foeCv"),b.foe.seed,b.foe.col,b.foe.boss)

  /* Squad portraits reuse the map sprites by pointing the shared map context at each small canvas */
  const sprite=(id,fn)=>{const c=$(id)
if(!c)return
const g=c.getContext("2d")
g.imageSmoothingEnabled=false
g.clearRect(0,0,c.width,c.height)
const o=cx
cx=g
try{fn()}finally{cx=o}}

  sprite("#heroCv",()=>drawPlayer(0,0,4,"right",0))
if(pet)sprite("#petCv",()=>drawPet(pet,0,0,4,0))

  sprite("#hcYou",()=>drawPlayer(4,1,2,"down",0))
if(pet)sprite("#hcPet",()=>drawPet(pet,4,1,2,0))

  if(par!=null){const c=$("#hcPar")
if(c)drawMonster(c,spSeed(par),SPECIES[par].col,false)}
  /* Each new question types out once with soft blips
 tap the slab to show it all */
  const qty=$("#qtype")
if(qty&&q&&b.typedFor!==q){b.typedFor=q
b.qShown=Date.now()
if(matchMedia("(prefers-reduced-motion: reduce)").matches)qty.textContent=q.q
else typeQ(qty,q.q)}
  view.querySelectorAll("[data-bet]").forEach(x=>x.onclick=()=>{b.conf=x.dataset.bet
tone(b.conf==="s"?880:b.conf==="g"?330:550,.05)
view.querySelectorAll("[data-bet]").forEach(y=>{const on=y.dataset.bet===b.conf
y.classList.toggle("on",on)
y.setAttribute("aria-checked",on)})})

  $("#run").onclick=()=>{if(b.mode==="boss"&&b.phase!=="end"&&!b.confirmRun){b.confirmRun=1
toast("Tap Retreat again to leave. The boss keeps its HP reset.")
return}clearTimers()
battle.active=false
if(b.mode==="mirror")openScreen(renderLibrary)
else if(curB&&b.mode!=="wild"&&b.mode!=="medic")openScreen(curB.clinic?renderClinic:renderBuilding)
else if(b.mode==="medic")openScreen(renderClinic)
else toWorld()}

  view.querySelectorAll("button.opt:not([disabled]):not(.gone)").forEach(o=>o.onclick=()=>answer(+o.dataset.k))

  const rcf=$("#rcf")
if(rcf){const inp=$("#rci")
inp.focus({preventScroll:true})
rcf.onsubmit=e=>{e.preventDefault()
b.typed=inp.value.trim()
answer(recallOK(b.typed,q.opts[0].t)?0:-2)}}
  view.querySelectorAll("[data-it]").forEach(x=>x.onclick=()=>useItem(x.dataset.it))

  const nq=$("#nq")
if(nq){nq.onclick=nextQ
nq.focus({preventScroll:true})}
  if(b.phase==="timing")runTiming()

  if(b.qtime&&b.phase==="q"&&!b.frozen)startQTimer()
const skb=$("#skillBtn")
if(skb)skb.onclick=useSkill
{const swb=$("#swapBtn")
if(swb)swb.onclick=openSwap}}
let qTyper=null

function typeQ(el,full){clearInterval(qTyper)
let i=0
const step=full.length>140?3:2

  const done=()=>{clearInterval(qTyper)
qTyper=null
el.textContent=full}
const sl=el.closest(".slab")
if(sl)sl.onclick=done

  qTyper=setInterval(()=>{if(!el.isConnected){clearInterval(qTyper)
return}i+=step
el.textContent=full.slice(0,i)
if(i%6<step)tone(480+(i%5)*30,.02,"square",.016)
if(i>=full.length)done()},14)}
/* Partner skill: the active gremlin's ability, a limited number of times per battle */
function useSkill(){const b=battle,p=st.partner
if(!b||b.phase!=="q"||p==null||!st.dex[p]||b.mode==="medic"||(b.skillUsed||0)>=skillUses(p))return

  const sk=SKILL[p],lv=dexLv(p),q=b.queue[b.i]
b.skillUsed=(b.skillUsed||0)+1

  const cross=n=>{if(q.recall)return
const w=shuffle(q.opts.map((o,i)=>o.ok||b.removed.includes(i)?-1:i).filter(i=>i>=0)).slice(0,n)
b.removed=b.removed.concat(w)}

  switch(sk.k){case"remove1":cross(lv>=5?2:1)
break
case"remove2":cross(2)
break
case"shield":b.shield=true
break

   case"freeze":b.frozen=true
clearTimers()
st.hp=Math.min(maxHP(),st.hp+5)
break
case"heal":st.hp=Math.min(maxHP(),st.hp+10+2*lv)
break

   case"hookplus":b.hook=true
cross(1)
break

   case"scavenge":{gainCash(10+3*lv)
const k=pick(["coffee","intel","hook","wingman","net"])
st.items[k]++
toast("Scavenged $"+(10+3*lv)+" and 1 "+ITEMDEF[k].n+".")
break}
   case"alibi":b.queue.push(makeQ(q.it))
b.i++
b.removed=[]
b.hook=false
clearTimers()
break

   case"mist":b.shield=true
b.swFree=true
break
case"overdrive":b.od=odMax()
break
case"loophole":b.loop=true
break
case"triplebite":b.autocrit=true
break

   case"midas":gainCash(30+10*lv)
st.boost.cash+=5
break}
  popText(sk.n.toUpperCase()+"!","var(--gold)")
sfx.crit()
save()
renderBattle()}
function useItem(k){const b=battle
if(!st.items[k])return
st.items[k]--

  if(k==="coffee"){st.hp=Math.min(maxHP(),st.hp+15)
popText("+15 HP","var(--good)")
sfx.cash()}
  if(k==="intel"){const q=b.queue[b.i]
const wrong=q.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0)
b.removed=shuffle(wrong).slice(0,2)
tone(880,.1)}
  if(k==="hook"){b.hook=true
tone(700,.1)}
  if(k==="wingman"){const q=b.queue[b.i]
b.queue.push(makeQ(q.it))
b.i++
b.removed=[]
b.hook=false
popText("Wingman's got it","var(--sky)")
clearTimers()}
  save()
renderBattle()}
function startQTimer(){clearTimers()
const b=battle
b.qt0=Date.now()
timerId=setInterval(()=>{if(!battle||battle.phase!=="q"){clearTimers()
return}const rem=b.qtime-(Date.now()-b.qt0)/1000
const e=$("#qt")
if(e)e.style.width=Math.max(0,rem/b.qtime*100)+"%"
if(rem<=0){clearTimers()
answer(-1)}},100)}
function answer(k){const b=battle
if(!b||b.phase!=="q")return
clearTimers()
const q=b.queue[b.i]
const ok=k>=0&&q.opts[k].ok
b.pick=k
b.lastOk=ok
const id=q.it.id
if(ok&&myHooks()[id]&&!q.recall&&!q.mirror){gainXP(10)
setTimeout(()=>toast("Your hook worked! +10 XP"),250)}
  if(!(id in b.firstTry))b.firstTry[id]=ok

  /* Confidence bet: sure and right pays extra, sure and wrong hits harder, a lucky guess still goes to the Clinic */
  const cf=b.mode==="medic"||q.recall||st.bets===false?null:(b.conf||"t")
b.cf=cf
b.betMsg=""

  if(cf){st.cal[cf][1]++
if(ok)st.cal[cf][0]++

    if(cf==="s"&&ok){gainXP(6)
gainCash(3)
b.xp+=6
b.cash+=3
b.betMsg="Called it. Sure bet pays +6 XP, +$3."
st.sureRun=(st.sureRun||0)+1}
    else if(cf==="s"){st.hc=st.hc||{}
st.hc[q.it.id]=today()
b.betMsg="Overconfident. You were sure and wrong. That's the most dangerous kind of miss on test day, so sure-and-wrong hits harder."
st.sureRun=0}
    else if(cf==="g"&&ok)b.betMsg="Lucky guess. It counts, but it's going to the Clinic until you actually know it."}
  if(b.mode==="medic"){if(ok){if(heal(id)){st.healTotal=(st.healTotal||0)+1
const cp=1+modLv("clinicpass")
gainXP(20*cp)
gainCash(10*cp)
b.xp+=20*cp
b.cash+=10*cp
popText("Healed! +$"+10*cp)}else{gainXP(8)
b.xp+=8
popText("+8 XP")}}else wound(id)
st.day.ans++
touchStreak()
learned(id,ok)
checkDaily()
checkQuests()
save()}
  else record(id,ok)

  if(ok&&cf==="g"&&IBY[id])wound(id)

  if(ok&&b.mode!=="medic"){const fd=fx().find
if(fd){st.cash+=fd
b.cash+=fd}}
  if(ok&&b.mode!=="medic")b.od=Math.min(odMax(),(b.od||0)+1)

  /* Mods that fire on a right answer */
  b.ansMs=b.qShown?Date.now()-b.qShown:99999

  if(ok&&b.mode!=="medic"){
    if(modOn("medkit"))st.hp=Math.min(maxHP(),st.hp+2*modLv("medkit"))
if(modOn("hype")&&(b.combo+1)%10===0){const hv=15*modLv("hype")
gainCash(hv)
b.cash+=hv
setTimeout(()=>popText("HYPE! +$"+hv,"var(--gold)"),500)}
    if(q.mirror&&modOn("scholar")){const m=[0,5,8,12,16,20][modLv("scholar")]
gainCash(m)
b.cash+=m}
    if(modOn("clover")&&Math.random()<.05+.05*modLv("clover")){const k=pick(["coffee","intel","hook","wingman","net"])
st.items[k]++
setTimeout(()=>popText("CLOVER: +1 "+ITEMDEF[k].n,"var(--good)"),450)}}
  if(ok){b.correct++
b.combo++
b.maxCombo=Math.max(b.maxCombo,b.combo)
sfx.ok(b.combo)
if(st.w[id]&&b.mode!=="medic")heal(id)

    if(b.mode==="medic"){b.phase="result"
b.strikeMsg="Treated."
b.over=b.i>=b.queue.length-1
renderBattle()
return}
    if(st.quick){strike(modOn("autoaim")?(modLv("autoaim")>=3||(modLv("autoaim")===2&&Math.random()<.3)?.5:.5-(.06+fx().crit)-.03):.25)
return}
    b.phase="timing"
renderBattle()
return}
  b.wrong++
if(b.swFree){b.swFree=false
setTimeout(()=>popText("MIST VEIL","var(--sky)"),150)}else if((b.swUsed||0)<modLv("secondwind")&&b.mode!=="medic"){b.swUsed=(b.swUsed||0)+1
setTimeout(()=>popText("SECOND WIND","var(--sky)"),150)}else{b.combo=0
b.od=0}sfx.no()
b.misses.push(q.it)
if(b.requeue)b.queue.push(makeQ(q.it))

  const gf=fx()
if(b.shield&&b.atk){b.shield=false
setTimeout(()=>popText("SKILL SHIELD","var(--sky)"),50)}else if(b.atk&&(b.blocked||0)<gf.block){b.blocked=(b.blocked||0)+1
setTimeout(()=>popText(PETS[st.pets.on].n+" took the hit!","var(--sky)"),50)}
  else if(b.atk){const dmg=Math.max(1,b.atk+Math.floor(Math.random()*3)-gf.def+(cf==="s"?4:0))
st.hp=Math.max(b.safe?1:0,st.hp-dmg)
if(st.hp<=0&&st.boost.revive>0){st.boost.revive--
st.hp=Math.ceil(maxHP()/2)
setTimeout(()=>{popText("GUARDIAN ANGEL","var(--sky)")
toast("Your guardian angel patch kept you in the fight.")},300)}if(b.safe&&st.hp===1&&!b.warned){b.warned=1
setTimeout(()=>toast("Your instructor won't let you quit. Finish the room, then grab coffee."),400)}save()
setTimeout(()=>popText("-"+dmg+" HP","var(--bad)"),50)
const w=$(".wrap")
w.classList.remove("shake")
void w.offsetWidth
w.classList.add("shake")}
  b.phase="result"
b.over=st.hp<=0||(b.mode!=="boss"&&b.i>=b.queue.length-1&&!b.requeue)
renderBattle()

  const ar=$(".arena")
if(ar)ar.classList.add("miss")}
function runTiming(){const el=$("#tm"),box=$("#timing")
if(!el)return
const t0=performance.now()
const period=1100+440*modLv("steady")
let done=false

  const pos=now=>{const ph=((now-t0)%(period*2))/period
return ph<=1?ph:2-ph}

  const tick=now=>{if(done)return
const p=pos(now)
el.style.left=`calc(${p*100}% - 3px)`
if(now-t0>period*4){done=true
strike(.3+Math.random()*.1)
return}timingAnim=requestAnimationFrame(tick)}
timingAnim=requestAnimationFrame(tick)

  const hit=e=>{if(done)return
e&&e.preventDefault()
done=true
cancelAnimationFrame(timingAnim)
strike(pos(performance.now()))}

  box.addEventListener("pointerdown",hit)
battle._hit=hit}
function strike(p){const b=battle
const gf=fx()
const cw=.06+gf.crit
const d=Math.abs(p-.5)
let mult,msg

  if((b.od||0)>=odMax()){mult=modLv("overcharge")>=4?5:modLv("overcharge")>=3?4:3
msg="OVERDRIVE!"
b.od=0
b.crits++
st.crits=(st.crits||0)+1
sfx.crit()
sfx.rank()}
  else if(d<=cw){mult=2
msg="CRITICAL!"
b.crits++
st.crits=(st.crits||0)+1
sfx.crit()}else if(d<=cw+.06){mult=1.5
msg="Great hit!"}else if(d<=.3){mult=1.1
msg="Hit!"}else{mult=.8
msg="Glancing hit."}
  if(b.autocrit){b.autocrit=false
if(mult<3){mult=3
msg="TRIPLE BITE!"}}
  /* Mods that shape the strike */
  const qd=modOn("quickdraw")&&b.ansMs<4000+2000*modLv("quickdraw"),cb=modOn("comeback")&&st.hp/maxHP()<.2+.1*modLv("comeback")
if(b.mode==="boss"&&modOn("bossbreaker"))mult*=1+.25*modLv("bossbreaker")
if(mult>=2&&modOn("siphon")){st.hp=Math.min(maxHP(),st.hp+5*modLv("siphon"))
setTimeout(()=>popText("SIPHON +"+5*modLv("siphon")+" HP","var(--good)"),400)}if(qd){mult*=1.5
msg="QUICK DRAW! "+msg}if(cb){mult*=1.6
msg="COMEBACK! "+msg}
  sfx.hit()
const lv=level(st.xp)
const base=b.mode==="boss"?12+Math.floor(lv/2):10+lv
const pb=partnerAtk()
const dmg=Math.round(base*mult*(1+gf.atk))+pb

  const xp=Math.round((8+Math.min(b.combo-1,5+5*modLv("combo"))*2+(mult>=2?6:0)+(b.queue[b.i]&&b.queue[b.i].recall?6*(modLv("scholar")?modLv("scholar")+2:1):0)+(qd?4:0))*(modOn("rested")&&st.day.ans<=20*modLv("rested")?1.5:1))
const cash=(b.mode==="wild"?4:3)*(b.golden?3:1)*(b.mode==="wild"&&modOn("hunter")?2+modLv("hunter"):1)
b.xp+=xp
b.cash+=cash+(mult>=2?3:0)
gainXP(xp)
gainCash(cash+(mult>=2?3:0))
if(b.loop){b.loop=false
const lc=(cash+(mult>=2?3:0))*2
gainXP(xp*2)
gainCash(lc)
b.xp+=xp*2
b.cash+=lc
msg="LOOPHOLE x3! "+msg}
  if(b.mode==="boss"){b.foeHP-=dmg
if(!b.enraged&&b.foeHP>0&&b.foeHP<=b.foeMax/2){b.enraged=true
b.qtime=Math.max(10,b.qtime-5)
b.atk=Math.round(b.atk*1.5)
setTimeout(()=>popText(b.foe.n+" is ENRAGED!","var(--bad)"),500)}}
  b.strikeMsg=msg+" "+dmg+" damage"+(pb?" (+"+pb+" from "+SPECIES[st.partner].n+")":"")+". +"+xp+" XP"
popText(mult>=2?"CRIT "+dmg:String(dmg),mult>=2?"var(--gold)":"var(--ink)")

  b.phase="result"

  if(b.mode==="boss")b.over=b.foeHP<=0
else b.over=b.i>=b.queue.length-1

  renderBattle()
const f=$("#foeCv")
if(f){f.classList.remove("flash")
void f.offsetWidth
f.classList.add("flash")}
  const hero=$("#heroCv")
if(hero)hero.classList.add("lunge")
const ar=$(".arena")
if(ar){ar.classList.add("hitstop")
setTimeout(()=>ar.classList.remove("hitstop"),mult>=2?140:80)}}
function nextQ(){const b=battle
if(!b)return
if(b.over||st.hp<=0)return endBattle()
b.i++
b.phase="q"
b.pick=null
b.removed=[]
b.hook=false
b.strikeMsg=""
b.betMsg=""
b.conf="t"
b.frozen=false
{const qn=b.queue[b.i]
if(qn&&modOn("recon")&&b.i<modLv("recon")&&b.mode!=="medic"&&!qn.recall&&qn.opts.length>2){const w=qn.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0)
b.removed=[pick(w)]}}
  if(b.mode!=="boss"&&b.mode!=="medic"&&b.correct>0&&b.correct%4===0&&b.i<b.queue.length&&!b.lastSwap&&!b.golden&&!b.ig){b.foesBeaten++
b.foe=newFoe(false)
b.lastSwap=true
popText("Another gremlin appears!","var(--sky)")}else b.lastSwap=false

  if(b.i>=b.queue.length&&b.mode==="boss"&&b.foeHP>0)b.queue.push(...shuffle(b.items).map(it=>makeQ(it)))
if(b.i>=b.queue.length)return endBattle()
renderBattle()
window.scrollTo(0,0)}
function battleKey(e){const b=battle
if(!b||(e.target&&e.target.tagName==="INPUT"))return
if(b.phase==="q"){const k="1234".indexOf(e.key)>=0?"1234".indexOf(e.key):"abcd".indexOf(e.key.toLowerCase())
if(k>=0&&b.queue[b.i].opts[k]&&!b.removed.includes(k))answer(k)}else if(b.phase==="timing"&&(e.key===" "||e.key==="Enter")){e.preventDefault()
b._hit&&b._hit()}else if(b.phase==="result"&&e.key==="Enter"){e.preventDefault()
nextQ()}}
function endBattle(){const b=battle
if(!b||!b.active)return
b.active=false
b.phase="end"
clearTimers()

  const fv=Object.values(b.firstTry)
const acc=fv.length?fv.filter(Boolean).length/fv.length:0
const ko=st.hp<=0
let title="",msg="",starsN=0,bonusX=0,bonusC=0,drop=null

  if(ko){title="Knocked out"
const lost=Math.floor(st.cash*.1)
st.cash-=lost
st.hp=Math.ceil(maxHP()/2)
msg="You wake up at the Clinic with half HP"+(lost?" and $"+lost+" lighter":"")+". Review the misses below, then go again."}
  else if(b.mode==="train"){starsN=acc>=.9?3:acc>=.7?2:1
if(starsN>(st.stars[b.lid]||0))st.stars[b.lid]=starsN
bonusX=20*starsN
bonusC=10*starsN
st.day.wins++
title="Room cleared"
st.hp=maxHP()
msg=Math.round(acc*100)+"% right on the first try. You hit the chow hall after: HP restored."}
  else if(b.mode==="boss"&&b.elite){if(b.foeHP<=0){starsN=b.wrong===0?3:b.wrong<=2?2:1
const first=!st.elite[b.ch]
if(starsN>(st.elite[b.ch]||0))st.elite[b.ch]=starsN
bonusX=300
bonusC=first?300:80
if(modOn("bigbounty")){const bb=1+modLv("bigbounty")
bonusX*=bb
bonusC*=bb}st.day.wins++
if(b.wrong===0){bounties()
st.bnt.boss0=true}title=b.title+" defeated!"
msg=first?"Elite clear. Double rewards, and your Elite badge for Chapter "+b.ch+".":"Elite rematch won."}else{title="Retreated"
msg="The Elite boss is still standing."}}
  else if(b.mode==="boss"){if(b.foeHP<=0&&b.wrong===0){bounties()
st.bnt.boss0=true}if(b.foeHP<=0){starsN=b.wrong===0?3:b.wrong<=2?2:1
const first=!st.boss[b.ch]
if(starsN>(st.boss[b.ch]||0))st.boss[b.ch]=starsN
bonusX=150
bonusC=first?150:40
if(evNow().id==="uei"){bonusX=225
bonusC=Math.round(bonusC*1.5)}st.day.wins++
title=b.title+" defeated!"
msg=first?"You earned the "+(b.ch===0?"BMT":"Chapter "+b.ch)+" ribbon.":"Rematch won."}else{title="Retreated"
msg="The boss is still standing."}}
  else if(b.mode==="wild"&&b.ig){if(fv.length&&fv.every(Boolean)){title="Inspection: Outstanding"
bonusC=(evNow().id==="uei"?100:50)+(st.rep.int>=70?50:0)
bonusX=30
st.day.wins++
msg="Zero findings. The IG is impressed."}else{title="Inspection: findings noted"
if(st.rep.int<30)st.cash=Math.max(0,st.cash-25)
msg="The IG wrote you up. Your misses went to the Clinic."}}
  else if(b.mode==="wild"){if(b.correct>=Math.ceil(b.queue.length/2)){st.wilds=(st.wilds||0)+1
st.day.wins++
title=b.golden?"Golden Gremlin defeated!":b.foe.n+" defeated"
bonusC=b.golden?40:8
b.capOK=b.foe.sp!=null
bonusX=10
if(Math.random()<.35){drop=pick(["coffee","coffee","intel","hook","wingman"])
st.items[drop]++}}else{title="It got away"
msg="Gremlins feed on missed questions. Hit the Clinic."}}
  else if(b.mode==="mirror"){if(acc>=.75){title="Mirror shattered"
bonusX=80
bonusC=40
st.day.wins++
msg=Math.round(acc*100)+"% on facts asked a new way. You own these, not just the wording."}else{title="The mirror held"
msg=Math.round(acc*100)+"% when the same facts were flipped. You recognized the wording but didn't own the fact. The misses went to the Clinic."}st.mirrorBest=Math.max(st.mirrorBest||0,Math.round(acc*100))}
  else if(b.mode==="medic"){title="Treatment done"
msg="Treated "+b.correct+" of "+fv.length+". Healed wounds are gone for good. The rest come back on a later day."}
  if(bonusX)gainXP(bonusX)
if(bonusC)gainCash(bonusC)
if(starsN&&!ko)sfx.win()
if(b.mode==="boss"&&b.foeHP<=0){confetti()}
  /* Double or Nothing mod, surprise supply drops, and the closest goals left today */
  let diceLine="",dropLine=""
const fights=b.mode!=="medic"&&fv.length>=4

  if(modOn("dice")&&fights&&!ko){const pot=b.cash+bonusC
if(acc>=.85-.05*modLv("dice")){st.cash+=pot
diceLine="Double or Nothing: "+Math.round(acc*100)+"% first try. Per diem doubled, +$"+pot+"."}else if(acc<.6){const lost=Math.floor(pot*.25)
st.cash=Math.max(0,st.cash-lost)
diceLine="Double or Nothing: "+Math.round(acc*100)+"% first try. You lost $"+lost+"."}else diceLine="Double or Nothing: "+Math.round(acc*100)+"% first try. Push, no change."}
  if(fights&&!ko&&acc>=.6&&Math.random()<.18){dropLine="SUPPLY DROP! A crate hit the ground: "+supplyDrop()+"."
setTimeout(()=>{sfx.rank()
confetti()},300)}
  let partnerLine=""
if(st.partner!=null&&st.dex[st.partner]&&fights&&!ko&&acc>=.5){const pp=st.partner,l0=dexLv(pp)
st.pxp[pp]=(st.pxp[pp]||0)+(b.mode==="boss"?3:1)
const l1=dexLv(pp)

    partnerLine=SPECIES[pp].n+(l1>l0?" leveled up to Lv "+l1+"! Stronger strikes"+(skillUses(pp)>1?", "+skillUses(pp)+" skill uses per battle":"")+".":" gained partner XP ("+(l1>=10?"max level":pxpToNext(pp)+" more win"+(pxpToNext(pp)>1?"s":"")+" to Lv "+(l1+1))+").")
if(l1>l0)setTimeout(()=>{sfx.rank()
popText(SPECIES[pp].n+" LV "+l1,"var(--gold)")},500)
save()}
  const close=soClose()

  checkDaily()
checkQuests()
save()

  const uniq=[...new Map(b.misses.map(m=>[m.id,m])).values()]

  screen=()=>{view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">${esc(b.title)}</div><h1 class="pix" style="font-size:16px
color:${ko?"var(--bad)":"var(--gold)"}">${esc(title)}</h1>
   ${b.mode==="boss"&&b.foeHP<=0?`<div style="display:flex
justify-content:center">${ribbonSVG(b.ch,120,36)}</div>`:""}
   ${starsN?`<div style="display:flex
justify-content:center
gap:6px
color:var(--line)">${[0,1,2].map(i=>`<span style="width:44px
height:44px
display:inline-block">${starSVG(i<starsN).replace("<svg ",'<svg width="44" height="44" ')}</span>`).join("")}</div>`:""}
   ${msg?`<p class="muted" style="margin:0">${esc(msg)}</p>`:""}
   ${dropLine?`<div class="win small" style="text-align:left
border-color:var(--gold)!important"><b style="color:var(--gold)">${esc(dropLine)}</b></div>`:""}
   ${diceLine?`<div class="win small" style="text-align:left">${esc(diceLine)}</div>`:""}
   ${partnerLine?`<div class="win small" style="text-align:left
border-color:var(--gold)!important"><b style="color:var(--gold)">Partner:</b> ${esc(partnerLine)}</div>`:""}
   ${close.length&&!ko?`<div class="win small" style="text-align:left
border-color:var(--sky)!important"><div class="lbl" style="color:var(--sky)">So close</div><ul style="margin:6px 0 0
padding-left:18px">${close.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>`:""}
   <div class="win" style="text-align:left"><table class="br"><tr><td>XP</td><td>+${b.xp+bonusX}</td></tr><tr><td>Per diem</td><td>+$${b.cash+bonusC}</td></tr><tr><td>Best combo</td><td>${b.maxCombo}</td></tr><tr><td>Critical hits</td><td>${b.crits}</td></tr>${drop?`<tr><td>Dropped</td><td>${ITEMDEF[drop].n}</td></tr>`:""}</table></div>
   ${uniq.length?`<div class="win stack" style="text-align:left"><h2 class="pix" style="font-size:11px">New wounds</h2><div class="misslist">${uniq.slice(0,12).map(m=>`<div class="miss"><div class="small muted">${esc(m.q)}</div><div style="font-weight:600">${esc(m.a)}</div></div>`).join("")}</div></div>`:""}
   <div class="stack">${endButtons(b,ko)}</div></div>`

   view.querySelectorAll("[data-seed2]").forEach(c=>drawMonster(c,+c.dataset.seed2,c.dataset.col,false))

   view.querySelectorAll("[data-act]").forEach(x=>x.onclick=()=>{const a=x.dataset.act

     if(a==="again"){b.mode==="train"?startTraining(b.lid):b.mode==="boss"?(b.elite?startElite(b.ch):startBoss(b.ch)):b.mode==="medic"?startClinic():b.mode==="mirror"?startMirror():toWorld()}
     else if(a==="lib")openScreen(renderLibrary)
     else if(a==="next"){const ls=L.filter(l=>l.ch===b.ch)
const k=ls.findIndex(l=>l.id===b.lid)
openBrief(ls[k+1].id)}
     else if(a==="boss")startBoss(b.ch)
     else if(a==="bld")openScreen(renderBuilding)
     else if(a==="clinic"){curB=BUILD.find(x=>x.clinic)
openScreen(renderClinic)}
     else if(a==="cap"||a==="mcap")tryCapture(b,a==="mcap")
     else toWorld()})}

  screen()
window.scrollTo(0,0)}
function endButtons(b,ko){if(ko)return `<button class="btn gold wide" data-act="clinic">Go to the Clinic</button><button class="btn wide" data-act="world">Back to base</button>`

  if(b.mode==="train"){const ls=L.filter(l=>l.ch===b.ch)
const k=ls.findIndex(l=>l.id===b.lid)
return (k<ls.length-1?`<button class="btn gold wide" data-act="next">Next room: ${esc(ls[k+1].t)}</button>`:`<button class="btn gold wide" data-act="boss">Fight ${esc(BOSS[b.ch])}</button>`)+`<button class="btn wide" data-act="again">Run it again for more stars</button><button class="btn wide" data-act="bld">Back to ${esc(curB?curB.n:"building")}</button>`}
  if(b.mode==="boss")return `<button class="btn gold wide" data-act="bld">Back to ${esc(curB?curB.n:"building")}</button><button class="btn wide" data-act="again">${b.foeHP<=0?"Fight again for 3 stars":"Rematch"}</button>`

  if(b.mode==="mirror")return `<button class="btn gold wide" data-act="again">Another Mirror Match</button><button class="btn wide" data-act="lib">Back to the Library</button>`

  if(b.mode==="medic")return `<button class="btn gold wide" data-act="clinic">Back to the Clinic</button><button class="btn wide" data-act="world">Back to base</button>`

  if(b.capOK){const sp=SPECIES[b.foe.sp],rr=RAR[sp.r]
return `<div class="win small" style="text-align:left
display:grid
grid-template-columns:auto 1fr
gap:10px
align-items:center"><canvas class="mini" data-seed2="${b.foe.seed}" data-col="${b.foe.col}" width="48" height="48" style="width:48px
height:48px
image-rendering:pixelated"></canvas><div><b>${esc(sp.n)}</b> is stunned. <span style="color:${rr.col}">${rr.n}</span>${st.dex[b.foe.sp]?` &middot
 caught ${st.dex[b.foe.sp]}x`:` &middot
 <span style="color:var(--gold)">not in your Dex yet</span>`}<div class="muted">Catch chance about ${Math.round(capChance(b)*100)}%${featuredSp()===b.foe.sp?" (featured today, +15%)":""}. Better accuracy in the fight helps.</div></div></div>
   ${st.items.mnet?`<button class="btn gold wide" data-act="mcap">Master net, never misses (x${st.items.mnet})</button>`:""}<button class="btn ${st.items.net?"gold":""} wide" data-act="cap" ${st.items.net?"":"disabled"}>${st.items.net?"Throw a capture net (x"+st.items.net+")":"No capture nets left. The BX sells them"}</button><button class="btn wide" data-act="world">Let it go</button>`}
  return `<button class="btn gold wide" data-act="world">Back to the range</button>`}

/* ================= CLINIC / SHOP ================= */
function renderClinic(){const due=dueWounds()
const all=Object.keys(st.w).filter(id=>IBY[id])
if(st.hp<maxHP()){st.hp=maxHP()
save()}
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Clinic</h1>${backBtn("Exit")}</div>
   <div class="win small">Doc Hayes patched you up. HP is full. Wounds are questions you missed. Get one right today, then again in a day, then two days later, and it heals for good.</div>
   <div class="win" style="display:grid
grid-template-columns:repeat(3,1fr)
gap:8px
text-align:center"><div><div class="lbl">Due</div><div class="pix" style="font-size:16px">${due.length}</div></div><div><div class="lbl">Total</div><div class="pix" style="font-size:16px">${all.length}</div></div><div><div class="lbl">Healed today</div><div class="pix" style="font-size:16px">${st.day.heal}</div></div></div>
   <button class="btn wide" id="journal" ${all.length?"":"disabled"}>Mistake Journal: why each answer is right (${all.length})</button>
   <button class="btn gold wide" id="treat" ${due.length?"":"disabled"}>${due.length?"Treat "+Math.min(15,due.length)+" wounds":"Nothing due right now"}</button>
   ${all.length?`<div class="win stack"><h2 class="pix" style="font-size:11px">Chart</h2><div class="misslist">${all.slice(0,25).map(id=>`<div class="miss"><div class="small muted">${esc(IBY[id].q)}</div><div style="font-weight:600">${esc(IBY[id].a)}</div></div>`).join("")}</div></div>`:""}</div>`

  wireBack()
const t=$("#treat")
if(t)t.onclick=startClinic
const jb=$("#journal")
if(jb)jb.onclick=()=>openScreen(renderJournal)}
/* ================= HANGAR 13: missed questions, double or nothing ================= */
let gr=null,gTimer=null
const G_BETS=[10,25,50,100,250,500],G_SEC=15

const missPool=()=>Object.keys(st.seen).filter(id=>IBY[id]&&st.seen[id].w>0).sort((a,b)=>(st.w[b]?1:0)-(st.w[a]?1:0)||st.seen[b].w-st.seen[a].w)

const gMult=n=>1+n*.5

function renderHangar(){if(gr)return renderG()
const pool=missPool(),g=st.gaunt

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Hangar 13</h1>${backBtn("Exit")}</div>
   <div class="win stack small"><div>Every question you've ever missed, toughest first. Place a bet. Each right answer adds <b style="color:var(--gold)">+0.5x</b> to your multiplier, and you can cash out after any of them.</div>
   <div><b style="color:var(--bad)">One wrong answer or timeout and the house keeps your bet.</b> ${G_SEC} seconds a question. No items, no wingman, no pets.</div>
   <div class="muted">Right answers here heal Clinic wounds. Clear the whole list and the payout doubles.</div></div>
   <div class="win" style="display:grid
grid-template-columns:repeat(4,1fr)
gap:6px
text-align:center"><div><div class="lbl">Missed</div><div class="pix" style="font-size:13px">${pool.length}</div></div><div><div class="lbl">Best pay</div><div class="pix" style="font-size:13px
color:var(--gold)">$${g.best}</div></div><div><div class="lbl">Streak</div><div class="pix" style="font-size:13px">${g.bestStreak}</div></div><div><div class="lbl">Redeemed</div><div class="pix" style="font-size:13px">${g.redeemed}</div></div></div>
   ${pool.length<3?`<div class="win small">You need at least 3 missed questions on your record first. The range and the bosses will take care of that.</div>`:`<div class="win stack"><div class="lbl">Place your bet. You have $${st.cash}</div><div style="display:grid
grid-template-columns:repeat(3,1fr)
gap:6px">${G_BETS.map(v=>`<button class="btn ${st.cash>=v?"gold":""}" data-bet="${v}" ${st.cash>=v?"":"disabled"}>$${v}</button>`).join("")}</div><div class="small muted">Example: a $50 bet with 4 right in a row pays $${Math.floor(50*gMult(4))}.</div></div>`}</div>`

  wireBack()
view.querySelectorAll("[data-bet]").forEach(b=>b.onclick=()=>startG(+b.dataset.bet))}
function startG(bet){if(st.cash<bet)return
st.cash-=bet
st.gaunt.runs++
save()
updHud()
sfx.enc()

  gr={bet,n:0,q:shuffle(missPool().slice(0,60)).map(id=>makeQ(IBY[id],true)),i:0,phase:"q"}
renderG()
window.scrollTo(0,0)}
function renderG(){clearInterval(gTimer)
const g=gr,q=g.q[g.i]
const pay=Math.floor(g.bet*gMult(g.n)),next=Math.floor(g.bet*gMult(g.n+1))

  const opts=reveal=>`<div class="opts">${q.opts.map((o,k)=>reveal?`<div class="opt ${o.ok?"ok":k===g.pick?"no":""}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></div>`:`<button class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>`

  view.innerHTML=`<div class="stack"><div class="win" style="display:grid
grid-template-columns:repeat(3,1fr)
text-align:center
padding:8px"><div><div class="lbl">Bet</div><div class="pix" style="font-size:13px">$${g.bet}</div></div><div><div class="lbl">Multiplier</div><div class="pix" style="font-size:13px
color:var(--gold)">${gMult(g.n).toFixed(1)}x</div></div><div><div class="lbl">On the line</div><div class="pix" style="font-size:13px
color:${g.phase==="lose"?"var(--bad)":"var(--good)"}">$${pay}</div></div></div>
   ${g.phase==="q"?`<div class="bar gold"><i id="gt" style="width:100%
transition:width .1s linear"></i></div><div class="lbl">Question ${g.i+1} of ${g.q.length} &middot
 you've missed this ${st.seen[q.it.id].w}x</div><div class="q">${esc(q.q)}</div>${opts(false)}`:""}
   ${g.phase==="win"?`<div class="q">${esc(q.q)}</div>${opts(true)}<div class="why ok"><b>Redeemed.</b> ${esc(q.why||"")}</div><button class="btn gold wide" id="gk">Let it ride: next right answer pays $${next}</button><button class="btn wide" id="gc">Cash out $${pay}</button>`:""}
   ${g.phase==="lose"?`<div class="q">${esc(q.q)}</div>${opts(true)}<div class="why no"><b>${g.pick===-1?"Time's up.":"Wrong."}</b> ${esc(q.why||"")} It's back in the Clinic.</div><div class="win" style="text-align:center"><div class="small muted">The house keeps</div><div class="score" style="color:var(--bad)">$${g.bet}</div>${g.n?`<div class="small muted">You were at ${gMult(g.n).toFixed(1)}x. Cashing out would have paid $${pay}.</div>`:""}</div><button class="btn gold wide" id="gl">Back to Hangar 13</button>`:""}</div>`

  if(g.phase==="q"){g.t0=Date.now()
gTimer=setInterval(()=>{if(!gr||gr.phase!=="q"||screen!==renderHangar){clearInterval(gTimer)
return}const rem=G_SEC-(Date.now()-g.t0)/1000
const e=$("#gt")
if(e)e.style.width=Math.max(0,rem/G_SEC*100)+"%"
if(rem<=0){clearInterval(gTimer)
gAnswer(-1)}},100)

    view.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>gAnswer(+b.dataset.k))}
  const g2=(id,f)=>{const e=$(id)
if(e)e.onclick=f}

  g2("#gk",()=>{g.i++
g.phase="q"
g.pick=null
renderG()
window.scrollTo(0,0)})
g2("#gc",()=>gCash(false))
g2("#gl",()=>{gr=null
renderHangar()})}
function gAnswer(k){const g=gr
if(!g||g.phase!=="q")return
clearInterval(gTimer)
const q=g.q[g.i],id=q.it.id,ok=k>=0&&q.opts[k].ok
g.pick=k
record(id,ok)

  if(ok){g.n++
if(st.w[id])heal(id)
st.gaunt.redeemed++
st.gaunt.bestStreak=Math.max(st.gaunt.bestStreak,g.n)
gainXP(10+g.n*2)
sfx.ok(g.n)
save()
checkQuests()
if(g.i>=g.q.length-1)return gCash(true)
g.phase="win"}
  else{sfx.no()
g.phase="lose"
const w=$(".wrap")
w.classList.remove("shake")
void w.offsetWidth
w.classList.add("shake")
save()}
  renderG()}
function gCash(sweep){const g=gr
gr=null
let pay=Math.floor(g.bet*gMult(g.n))
if(sweep)pay*=2
st.cash+=pay
st.gaunt.best=Math.max(st.gaunt.best,pay)
if(gMult(g.n)>=4)st.gaunt.big=true
save()
updHud()
sfx.win()
if(pay>=g.bet*3)confetti()
checkQuests()

  view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Hangar 13</div><h1 class="pix" style="font-size:16px
color:var(--gold)">${sweep?"Clean sweep! Payout doubled":"Cashed out"}</h1><div class="score">+$${pay}</div><p class="muted" style="margin:0">${g.n} right in a row at ${gMult(g.n).toFixed(1)}x on a $${g.bet} bet.</p><button class="btn gold wide" id="ga">Bet again</button><button class="btn wide" data-back>Back to base</button></div>`

  wireBack()
$("#ga").onclick=()=>renderHangar()}
let shopTab="sup"

const lrow=(n,d,act,tag)=>`<div class="item"><div style="min-width:0"><b>${esc(n)}</b>${tag||""}<div class="small muted">${esc(d)}</div></div>${act}</div>`

const buyBtn=(code,price)=>`<button class="btn sm ${st.cash>=price?"gold":""}" data-buy="${code}" ${st.cash>=price?"":"disabled"}>$${price}</button>`

const basePrice=code=>{const[t,k]=code.split(":")
return t==="i"?ITEMDEF[k].price:t==="g"?GEAR[k].price:t==="p"?PETS[k].price:t==="l"?LOOKS[k].price:t==="th"?MAPTH[k].price:t==="ui"?UITH[k].price:t==="bm"?(BMPOOL.find(o=>o.k===k)||{price:0}).price:t==="c"?CARE.price:t==="u"?upCost(k):t==="b"?BOOSTS[k].price:t==="ar"?ARENAS[k].price:t==="or"?ORBSK[k].price:t==="md"?MODS[k].price:TREAT}

/* Best single discount wins: deal of the day 30% off, or a Mod coupon 40% off a Mod */
const priceOf=code=>{const b=basePrice(code)
let f=code===dealCode()?.7:1
if(code.startsWith("md:")&&st.coupon)f=Math.min(f,.6)
return evPrice(Math.round(b*f))}

function wireLocker(again){view.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const code=b.dataset.buy,[t,k]=code.split(":"),pr=priceOf(code)
if(st.cash<pr)return
if(t==="bm"){bmOffers()
if(st.bm.bought.includes(k))return}if(code===dealCode())st.dealDone=today()
st.cash-=pr

    if(t==="i")st.items[k]++

    if(t==="bm"){const o=BMPOOL.find(x=>x.k===k)
st.bm.bought.push(k)
if(o.look){st.look.own.push(o.look)
toggleEquip("l:"+o.look)}else o.f()
toast("Black Market: "+o.n+".")}
    if(t==="c"){const res=openCare()
save()
updHud()
return crateReveal(res,again)}
    if(t==="th"||t==="ui"||t==="ar"||t==="or"){st.theme.own.push(code)
toggleEquip(code)
toast("Applied: "+codeName(code)+".")}
    if(t==="b"){BOOSTS[k].f()
toast(BOOSTS[k].n+" active.")}
    if(t==="md"){if(st.coupon&&pr<=Math.round(basePrice(code)*.6))st.coupon=false
st.mods.own.push(k)
st.mods.off=st.mods.off.filter(x=>x!==k)
toast("Mod installed: "+MODS[k].n+". "+MODS[k].d)
sfx.rank()}
    if(t==="u"){st.gear.lv[k]=gLv(k)+1
toast(gname(k)+" ready.")
popText("UPGRADED","var(--gold)")}
    if(t==="t"){const l0=pLv(k)
st.pets.xp[k]=(st.pets.xp[k]||0)+1
toast(petLine(k))
if(pLv(k)>l0){popText(PETS[k].n+" LV "+pLv(k),"var(--gold)")
sfx.rank()}}
    if(t==="g"){st.gear.own.push(k)
st.gear.eq[GEAR[k].slot]=k
toast(GEAR[k].n+" equipped.")}
    if(t==="p"){st.pets.own.push(k)
st.pets.on=k
placePet()
toast(PETS[k].n+" joined your squad.")}
    if(t==="l"){st.look.own.push(k)
toggleEquip(code)
toast("Now wearing: "+LOOKS[k].n+".")}
    save()
sfx.cash()
updHud()
again()})

  view.querySelectorAll("[data-eq]").forEach(b=>b.onclick=()=>{toggleEquip(b.dataset.eq)
again()})

  view.querySelectorAll("[data-sell]").forEach(b=>b.onclick=()=>{const k=b.dataset.sell,val=Math.floor(GEAR[k].price*.5*gLv(k))
if(b.dataset.armed!=="1"){b.dataset.armed="1"
b.textContent="Confirm $"+val
return}
    st.gear.own=st.gear.own.filter(x=>x!==k)
delete st.gear.lv[k]
st.cash+=val
save()
sfx.cash()
updHud()
toast("Sold "+GEAR[k].n+" for $"+val+".")
again()})}
const eqBtn=(code,on,onTxt,offTxt)=>`<button class="btn sm ${on?"":"gold"}" data-eq="${code}">${on?onTxt:offTxt}</button>`

/* ===== BX storefront: product cards with live previews ===== */
const SVGI=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`

const ICONS={coffee:'<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4"/>',
 mre:'<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M5 9h14M9 13h6M9 16h4"/>',intel:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9 12h7M9 16h5"/>',
 hook:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',wingman:'<path d="M5 13l7-5 7 5M5 19l7-5 7 5"/>',
 pass:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 8v8" stroke-dasharray="2 2"/>',net:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
 mnet:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16M6.5 6.5l11 11M17.5 6.5l-11 11"/><circle cx="12" cy="12" r="3"/>',crate:'<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',angel:'<path d="M12 4l7 3v5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V7z"/><path d="M9 12l2 2 4-4"/>',
 weapon:'<path d="M20 4L9 15M14 4h6v6M7 13l4 4M5 19l3-3"/>',armor:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 7v10M8 11h8"/>',
 charm:'<circle cx="12" cy="15" r="5"/><path d="M8 3l4 7 4-7"/><path d="M12 12.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
 mask:'<path d="M4 9c2-3 14-3 16 0-1 6-5 9-8 9s-7-3-8-9z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/>'}

const RARITY=p=>p>=1000?["Legendary","#fbbf24"]:p>=600?["Epic","#c084fc"]:p>=250?["Rare","#38bdf8"]:["Common","#94a3b8"]

const prodCard=o=>`<div class="prod ${o.on?"on":""}" style="--rc:${o.rc||"#94a3b8"}"><div class="pv ${o.pvc||""}">${o.prev}${o.tag?`<span class="ptag">${esc(o.tag)}</span>`:""}${o.on?`<span class="pown">${esc(o.onTxt||"Equipped")}</span>`:o.own?`<span class="pown own">Owned</span>`:""}</div><div class="pb"><b class="pn">${esc(o.n)}</b><div class="pd">${esc(o.d)}</div></div><div class="pf">${o.act}</div></div>`

const lookPrev=k=>`<canvas class="pcv" data-look="${k}" width="18" height="18"></canvas>`

const lockChip=t=>`<span class="chip" style="width:100%
justify-content:center">${t}</span>`

function shopPreviews(){view.querySelectorAll("[data-look]").forEach(c=>{const k=c.dataset.look,L0=LOOKS[k]
const g=c.getContext("2d")
g.imageSmoothingEnabled=false
const o=cx,keep={uni:st.look.uni,hat:st.look.hat}
cx=g
st.look[L0.t]=k
try{drawPlayer(1,1,1,"down",0)}finally{cx=o
st.look.uni=keep.uni
st.look.hat=keep.hat}})

  view.querySelectorAll("[data-petp]").forEach(c=>{const g=c.getContext("2d")
g.imageSmoothingEnabled=false
const o=cx
cx=g
try{drawPet(c.dataset.petp,1,1,1,0)}finally{cx=o}})}
function renderShop(){const tabs=[["mods","Mods"],["sup","Supplies"],["gear","Gear"],["look","Uniforms"],["hat","Covers"],["pet","Pets"],["style","Style"],["bm","Black Market"]]
let body=""

  /* Your stuff first: equipped, then owned, then everything else in its usual order */
  const ownRank=c=>c.startsWith('<div class="prod on')?0:c.includes('class="pown')?1:2

  const grid=(h,cards)=>(h?`<div class="sh">${h}</div>`:"")+`<div class="shopgrid">${cards.map((c,i)=>[c,i]).sort((a,b)=>ownRank(a[0])-ownRank(b[0])||a[1]-b[1]).map(x=>x[0]).join("")}</div>`

  const lookCards=ty=>Object.keys(LOOKS).filter(k=>LOOKS[k].t===ty).map(k=>{const L0=LOOKS[k],own=st.look.own.includes(k),on=st.look[ty]===k
const [rn,rc]=L0.crate?["Exclusive","#f472b6"]:L0.pass?["Pass","#fbbf24"]:L0.bm?["Black Market","#f87171"]:RARITY(L0.price)

    return prodCard({n:L0.n,d:L0.d,prev:lookPrev(k),tag:rn,rc,own,on,onTxt:"Wearing",act:own?(on?lockChip("Wearing"):eqBtn("l:"+k,false,"","Wear")):L0.crate?lockChip("Care package"):L0.pass?lockChip("Sprint Pass"):L0.bm?lockChip("Black Market"):buyBtn("l:"+k,priceOf("l:"+k))})})

  if(shopTab==="sup")body=grid("Mystery",[prodCard({n:"Care package",d:"Per diem, supplies, nets, a Master net, or a rare exclusive look. "+(Object.keys(LOOKS).some(k=>LOOKS[k].crate&&!st.look.own.includes(k))?"Rare guaranteed within "+Math.max(1,8-st.carePity)+".":"You own every exclusive."),prev:SVGI(ICONS.crate),tag:"Mystery",rc:"#f472b6",act:buyBtn("c:box",CARE.price)})])
    +grid("Field supplies",Object.keys(ITEMDEF).map(k=>prodCard({n:ITEMDEF[k].n,d:ITEMDEF[k].d,prev:SVGI(ICONS[k]||ICONS.crate),tag:"Have "+st.items[k],rc:k==="mnet"?"#fbbf24":k==="pass"?"#c084fc":"#38bdf8",act:buyBtn("i:"+k,ITEMDEF[k].price)})))
    +grid("Boosters",Object.keys(BOOSTS).map(k=>prodCard({n:BOOSTS[k].n,d:BOOSTS[k].d,prev:SVGI(k==="angel"?ICONS.angel:ICONS.bolt),tag:"Booster",rc:k==="angel"?"#a5f3fc":"#facc15",act:buyBtn("b:"+k,BOOSTS[k].price)})))
    +(boostText()?`<div class="small muted" style="padding:2px">Active: ${esc(boostText())}.</div>`:"")

  if(shopTab==="gear")body=Object.keys(SLOTN).map(sl=>grid(SLOTN[sl],Object.keys(GEAR).filter(k=>GEAR[k].slot===sl).map(k=>{const G=GEAR[k],own=st.gear.own.includes(k),on=st.gear.eq[sl]===k,[rn,rc]=RARITY(G.price)

    return prodCard({n:own?gname(k):G.n,d:G.d+(own&&gLv(k)<3?" Upgrade: +50% more.":""),prev:SVGI(ICONS[sl]),tag:rn,rc,own,on,act:own?eqBtn("g:"+k,on,"Unequip","Equip")+(gLv(k)<3?`<button class="btn sm ${st.cash>=upCost(k)?"gold":""}" data-buy="u:${k}" ${st.cash>=upCost(k)?"":"disabled"}>${MK[gLv(k)+1]} $${upCost(k)}</button>`:`<span class="chip good">Max</span>`):buyBtn("g:"+k,priceOf("g:"+k))})}))).join("")

  if(shopTab==="mods"){const n=st.mods.own.length
body=`<div class="small muted" style="padding:2px">Mods change how battles play. Every one pays off for answering right or answering fast, and you can switch any of them off. The Promotion Board ignores them. Installed: <b style="color:var(--gold)">${n}/${Object.keys(MODS).length}</b>.${st.coupon?` <b style="color:var(--good)">Mod coupon active: 40% off your next Mod.</b>`:""}</div>`
    +[["Battle mods",k=>!MODS[k].base&&!["treasure","netsaver","clinicpass","passboost","coffeemaker","rested","bigbounty","luckystreak","hunter","raider"].includes(k)],["Economy and progress mods",k=>!MODS[k].base&&["treasure","netsaver","clinicpass","passboost","coffeemaker","rested","bigbounty","luckystreak","hunter","raider"].includes(k)],["Upgrades: Mk II to Mk V",k=>!!MODS[k].base]]
     .map(([h,f])=>grid(h,Object.keys(MODS).filter(f).map(k=>{const M=MODS[k],own=st.mods.own.includes(k),on=modActive(k),locked=M.needs&&!st.mods.own.includes(M.needs)

      return prodCard({n:M.n,d:M.d,prev:SVGI(ICONS.bolt),tag:own?(on?"On":"Off"):M.lv?"Mk "+ROMAN[M.lv]:st.coupon?"-40%":RARITY(M.price)[0],rc:MODC[k],own,on,onTxt:"Installed",
       act:own?`<button class="btn sm ${on?"":"gold"}" data-mod="${k}">${on?"Switch off":"Switch on"}</button>`:locked?lockChip("Needs "+MODS[M.needs].n):buyBtn("md:"+k,priceOf("md:"+k))})}))).join("")}
  if(shopTab==="look")body=grid("",lookCards("uni"))

  if(shopTab==="hat")body=grid("",lookCards("hat"))

  if(shopTab==="pet")body=grid("",Object.keys(PETS).map(k=>{const P0=PETS[k],own=st.pets.own.includes(k),lv=pLv(k),on=st.pets.on===k,[rn,rc]=RARITY(P0.price)

    return prodCard({n:P0.n+(own?" LV "+lv:""),d:P0.d+(own&&lv<3?" Treats: "+((st.pets.xp[k]||0)%3)+"/3 to next level.":""),prev:`<canvas class="pcv" data-petp="${k}" width="18" height="18"></canvas>`,tag:rn,rc,own,on,onTxt:"With you",act:own?eqBtn("p:"+k,on,"Send home","Bring along")+(lv<3?buyBtn("t:"+k,TREAT).replace(">$"+TREAT,">Treat $"+TREAT):""):buyBtn("p:"+k,priceOf("p:"+k))})}))

  if(shopTab==="style"){const apply=(code,on)=>on?lockChip("Active"):eqBtn(code,false,"","Apply")

    body=grid("Battle arenas",Object.keys(ARENAS).map(k=>{const code="ar:"+k,A=ARENAS[k],own=owns(code),on=(st.arena||"classic")===k
return prodCard({n:A.n,d:A.d,prev:`<div class="arena amini ${k==="classic"?"":"ar-"+k}"><div class="arena-floor"></div></div>`,pvc:"pvfull",tag:RARITY(A.price)[0],rc:RARITY(A.price)[1],own,on,onTxt:"Active",act:own?apply(code,on):buyBtn(code,priceOf(code))})}))
     +grid("Answer orbs",Object.keys(ORBSK).map(k=>{const code="or:"+k,O=ORBSK[k],own=owns(code),on=(st.orbs||"elemental")===k
return prodCard({n:O.n,d:"Recolors the A, B, C, D orbs in battle.",prev:`<div class="orbset">${O.c.map((c,i)=>`<i style="color:${c}">${"ABCD"[i]}</i>`).join("")}</div>`,tag:RARITY(O.price)[0],rc:O.c[0],own,on,onTxt:"Active",act:own?apply(code,on):buyBtn(code,priceOf(code))})}))
     +grid("Base map themes",Object.keys(MAPTH).map(k=>{const code="th:"+k,t=MAPTH[k],own=owns(code),on=st.theme.map===k
return prodCard({n:t.n,d:t.d,prev:`<div class="swatch" style="background:linear-gradient(135deg,${t.g2} 0 38%,${t.road} 38% 52%,${t.line} 52% 54%,${t.road} 54% 66%,${t.t1} 66%)"></div>`,tag:t.pass?"Pass":RARITY(t.price)[0],rc:t.pass?"#fbbf24":RARITY(t.price)[1],own,on,onTxt:"Active",act:own?apply(code,on):t.pass?lockChip("Sprint Pass"):buyBtn(code,priceOf(code))})}))
     +grid("Menu colors",Object.keys(UITH).map(k=>{const code="ui:"+k,t=UITH[k],own=owns(code),on=st.theme.ui===k
return prodCard({n:t.n,d:"Recolors every menu and screen.",prev:`<div class="swatches">${Object.values(t.v).map(c=>`<i style="background:${c}"></i>`).join("")}</div>`,tag:RARITY(t.price)[0],rc:t.v.gold,own,on,onTxt:"Active",act:own?apply(code,on):buyBtn(code,priceOf(code))})}))}
  if(shopTab==="bm"){const offs=bmOffers()
body=`<div class="small muted" style="padding:2px 2px 4px">Four deals a day, one of each. New stock at midnight. Boosters only tick down on right answers.${boostText()?" Active: "+esc(boostText())+".":""}</div>`
    +grid("",offs.map(o=>{const sold=st.bm.bought.includes(o.k)
return prodCard({n:o.n,d:o.d,prev:o.look?lookPrev(o.look):SVGI(ICONS.mask),tag:sold?"Sold":"1 left",rc:"#f87171",own:sold,act:sold?lockChip("Bought"):buyBtn("bm:"+o.k,o.price)})}))}
  const dc=dealCode()

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">BX</h1><div class="row" style="gap:8px"><span class="cashpill">$${st.cash}</span>${backBtn("Exit")}</div></div>
  ${dc?`<div class="deal"><div class="dl"><span class="ptag" style="position:static">Deal of the day &middot
 30% off</span><b class="pn" style="font-size:18px">${esc(codeName(dc))}</b><div class="small muted">Was <s>$${basePrice(dc)}</s>. Today only, resets at midnight.</div></div>${buyBtn(dc,priceOf(dc))}</div>`:`<div class="win small muted">Today's deal is sold out. A new one drops tomorrow.</div>`}
  <div class="seg" role="tablist">${tabs.map(([k,n])=>`<button role="tab" aria-selected="${shopTab===k}" class="${shopTab===k?"on":""}" data-tab="${k}">${n}</button>`).join("")}</div>
  ${body}
  <div class="win small muted">Active bonuses: ${esc(fxText(fx()))}</div></div>`

  view.querySelectorAll("[data-mod]").forEach(b=>b.onclick=()=>{const k=b.dataset.mod
st.mods.off=modActive(k)?[...st.mods.off,k]:st.mods.off.filter(x=>x!==k)
save()
tone(600,.05)
renderShop()})

  wireBack()
shopPreviews()
view.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{shopTab=b.dataset.tab
renderShop()
const s=view.querySelector(".seg button.on")
s&&s.scrollIntoView({inline:"center",block:"nearest"})})
wireLocker(renderShop)}
/* ================= GREMLIN DEX + SPRINT PASS ================= */
function renderDex(){const caught=Object.keys(st.dex).length,f=featuredSp()

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Gremlin Dex</h1><button class="btn sm" id="dxb">Back</button></div>
   <div class="win stack small"><div>Caught <b style="color:var(--gold)">${caught}/${SPECIES.length}</b> species. Beat a gremlin on the range, then throw a net.</div>
   <div class="muted">Collection bonuses: 4 species: +5% XP${caught>=4?" (active)":""}. 8 species: +10% per diem${caught>=8?" (active)":""}. All 13: wider crits${caught>=13?" (active)":""}.</div>
   <div>Featured today: <b style="color:var(--gold)">${esc(SPECIES[f].n)}</b>, spawning 3x as often with +15% catch chance.</div>
   <div class="muted">Your partner adds bonus damage to every strike. Catching duplicates levels a species up (to Lv 5).</div></div>
   <div style="display:grid
grid-template-columns:repeat(2,1fr)
gap:8px">${SPECIES.map((s,i)=>{const n=st.dex[i]||0,rr=RAR[s.r]
return `<div class="win stack" style="padding:10px
gap:6px
align-items:center
text-align:center${st.partner===i?"
border-color:var(--gold)":""}"><canvas data-dx="${i}" width="64" height="64" style="width:64px
height:64px
image-rendering:pixelated"></canvas>
     <div style="font-weight:700
font-size:14px">${n?esc(s.n):"???"}</div><div class="small" style="color:${rr.col}">${rr.n}${i===f?" &middot
 featured":""}</div>
     ${n?`<div class="small muted">Lv ${dexLv(i)} &middot
 caught ${n}x &middot
 +${rr.atk*dexLv(i)} dmg${dexLv(i)<10?" &middot
 "+pxpToNext(i)+" win"+(pxpToNext(i)>1?"s":"")+" to next Lv":" &middot
 max"}</div><div class="small" style="color:var(--gold)">${esc(SKILL[i].n)}: <span class="muted">${esc(SKILL[i].d)}</span></div>${st.partner===i?`<span class="chip gold">Partner</span>`:`<button class="btn sm" data-ptn="${i}">Make partner</button>`}`:`<div class="small muted">Not caught yet</div>`}</div>`}).join("")}</div></div>`

  $("#dxb").onclick=()=>openScreen(renderMenu)

  view.querySelectorAll("[data-dx]").forEach(c=>{const i=+c.dataset.dx
drawMonster(c,spSeed(i),st.dex[i]?SPECIES[i].col:"#2C3963",SPECIES[i].r==="L"||SPECIES[i].r==="E")})

  view.querySelectorAll("[data-ptn]").forEach(b=>b.onclick=()=>{st.partner=+b.dataset.ptn
save()
tone(600,.05)
renderDex()})}
function renderPass(){const tier=passTier(),into=(st.pass.xp||0)-tier*PASS_STEP,done=tier>=PASS.length

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Sprint Pass</h1><button class="btn sm" id="psb">Back</button></div>
   <div class="win stack small"><div>Every XP you earn fills the pass. ${PASS_STEP} XP per tier, ${PASS.length} tiers, exclusive rewards at tiers 9, 17, and 20.</div>
   <div class="row" style="justify-content:space-between"><span class="lbl">Tier ${tier}/${PASS.length}</span><span class="small muted">${done?"Pass complete":into+"/"+PASS_STEP+" XP to tier "+(tier+1)}</span></div><div class="bar gold"><i style="width:${done?100:into/PASS_STEP*100}%"></i></div></div>
   <div class="win stack" style="gap:0">${PASS.map((p,i)=>{const n=i+1,claimed=st.pass.claimed>=n,ready=!claimed&&tier>=n&&st.pass.claimed===i,ex=[9,17,20].includes(n)
return `<div class="item"><div style="display:flex
gap:10px
align-items:center
min-width:0"><span class="pix" style="font-size:10px
width:28px
color:${ex?"var(--gold)":"var(--muted)"}">${n}</span><b style="${ex?"color:var(--gold)":""}">${esc(p.t)}</b></div>${claimed?`<span class="chip good">Claimed</span>`:ready?`<button class="btn sm gold" data-pc="${i}">Claim</button>`:tier>=n?`<span class="chip">Claim in order</span>`:`<span class="chip">Locked</span>`}</div>`}).join("")}</div></div>`

  $("#psb").onclick=()=>openScreen(renderMenu)

  view.querySelectorAll("[data-pc]").forEach(b=>b.onclick=()=>{const i=+b.dataset.pc
if(st.pass.claimed!==i||passTier()<=i)return
st.pass.claimed=i+1
PASS[i].f()
save()
sfx.cash()
popText("Tier "+(i+1)+" claimed","var(--gold)")
if([9,17,20].includes(i+1)){confetti()
sfx.rank()}updHud()
renderPass()})}
/* ================= BACKUP: copy-paste export and import (works inside any browser frame, no downloads needed) ================= */
/* Rebuild a clean copy of this page: only the game's own scripts, the starting screen state, and the current save embedded up front. */
function buildSaveHTML(){save()
const root=document.documentElement.cloneNode(true)
root.removeAttribute("style")
const body=root.querySelector("body")
body.classList.remove("th-neon")

  root.querySelectorAll("script").forEach(s=>{const t=s.textContent||""
if(s.src||!(t.includes("LESSONS. mcq")||t.includes("CONTENT PREP")))s.remove()})

  const v=root.querySelector("#view")
if(v){v.innerHTML=""
v.setAttribute("hidden","")}const w=root.querySelector("#world")
if(w)w.removeAttribute("hidden")
const d=root.querySelector("#dlg")
if(d)d.setAttribute("hidden","")

  root.querySelectorAll(".overlay,.toast,.pop,a[download]").forEach(e=>e.remove())

  const emb=document.createElement("script")
emb.textContent="window.__EMBED_SAVE="+JSON.stringify(st).replace(/</g,"\\u003c")+"
"
body.insertBefore(emb,body.firstChild)

  return "<!doctype html>\n"+root.outerHTML}
function renderBackup(){const code=JSON.stringify(st)

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Backup</h1><button class="btn sm" id="bkb">Back</button></div>
   <div class="win stack small"><div><b>Export.</b> Copy this whole code and keep it somewhere safe, like a note or an email to yourself. It holds all your progress: ${Object.keys(st.seen).length} questions answered, ${st.xp} XP, $${st.cash}.</div>
    <textarea id="bkout" readonly rows="5" style="width:100%
font:12px monospace
background:#0A0F1E
color:var(--ink)
border:2px solid var(--line)
border-radius:6px
padding:8px">${esc(code)}</textarea>
    <button class="btn gold wide" id="bkcopy">Copy save code</button></div>
   <div class="win stack small"><div><b>Game file with your save.</b> Download the whole game as one HTML file with your current progress built in. Open it in any browser, even offline, and you pick up right where you are now.</div>
    <button class="btn gold wide" id="bkhtml">Download HTML with my save</button></div>
   <div class="win stack small"><div><b>Import.</b> Paste a save code here to restore it. This replaces your current progress.</div>
    <textarea id="bkin" rows="5" placeholder="Paste your save code" style="width:100%
font:12px monospace
background:#0A0F1E
color:var(--ink)
border:2px solid var(--line)
border-radius:6px
padding:8px"></textarea>
    <button class="btn wide" id="bkload">Restore this save</button></div></div>`

  $("#bkb").onclick=()=>openScreen(renderMenu)

  $("#bkhtml").onclick=async()=>{const html=buildSaveHTML(),name="ssgt-pfe-sprint-save-"+today()+".html"
let dl=null
try{dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null}catch(e){}
    if(dl){try{await dl.save({filename:name,data:new Blob([html])})
toast("Saved "+name+".")}catch(e){toast(e&&e.code==="declined"?"Download canceled.":"Downloads aren't available here. Use Copy save code instead.")}return}
    try{const a=document.createElement("a")
a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}))
a.download=name
document.body.appendChild(a)
a.click()
a.remove()
toast("Downloading "+name+".")}catch(e){toast("Downloads aren't available here. Use Copy save code instead.")}}

  $("#bkcopy").onclick=async()=>{const ta=$("#bkout")
ta.focus()
ta.select()
let ok=false
try{await navigator.clipboard.writeText(code)
ok=true}catch(e){try{ok=document.execCommand("copy")}catch(_){}}toast(ok?"Save code copied.":"Code selected. Copy it with your device's copy command.")}

  let armed=0
$("#bkload").onclick=()=>{let d
try{d=JSON.parse($("#bkin").value.trim())}catch(e){toast("That isn't a valid save code.")
return}
    if(!d||typeof d!=="object"||d.xp==null||!d.seen){toast("That code doesn't look like an SSgt PFE Sprint save.")
return}
    if(Date.now()-armed>4000){armed=Date.now()
toast("Tap Restore again to replace your current progress.")
return}
    try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){toast("Couldn't write the save on this device.")
return}location.reload()}}
function renderLocker(){const gn=sl=>st.gear.eq[sl]?gname(st.gear.eq[sl]):"none"
const ownedGear=st.gear.own.filter(k=>GEAR[k])

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Locker</h1><button class="btn sm" id="lkb">Back</button></div>
   <div class="win" style="display:grid
grid-template-columns:auto 1fr
gap:12px
align-items:center"><canvas id="lkcv" width="72" height="60" style="width:108px
height:90px
image-rendering:pixelated
background:#3F8F4A
border-radius:4px"></canvas>
    <div class="small stack" style="gap:4px
min-width:0"><b>${esc(LOOKS[st.look.uni].n)}, ${esc(LOOKS[st.look.hat].n)}</b><div class="muted">Weapon: ${esc(gn("weapon"))}<br>Armor: ${esc(gn("armor"))}<br>Charm: ${esc(gn("charm"))}${st.pets.on?"<br>Pet: "+esc(PETS[st.pets.on].n):""}</div><div style="color:var(--gold)">${esc(fxText(fx()))}</div></div></div>
   <div class="win stack" style="gap:0"><div class="lbl">Title</div>${TITLES.map(t=>{const ok=t.ok(),on=st.title===t.id
return lrow(t.n,t.how,on?`<span class="chip good">Wearing</span>`:ok?`<button class="btn sm gold" data-ttl="${t.id}">Wear</button>`:`<span class="chip">Locked</span>`)}).join("")}</div>
   <div class="win stack"><div class="lbl">Skin tone</div><div class="row">${SKINS.map((c,i)=>`<button data-eq="s:${i}" aria-label="Skin tone ${i+1}" style="width:40px
height:40px
border-radius:50%
background:${c}
border:3px solid ${st.look.skin===i?"var(--gold)":"var(--line)"}
cursor:pointer"></button>`).join("")}</div></div>
   <div class="win stack" style="gap:0"><div class="lbl">Uniforms and covers</div>${st.look.own.filter(k=>LOOKS[k]).map(k=>{const on=st.look[LOOKS[k].t]===k
return lrow(LOOKS[k].n,LOOKS[k].d,on?`<span class="chip good">Wearing</span>`:eqBtn("l:"+k,false,"","Wear"))}).join("")}</div>
   <div class="win stack" style="gap:0"><div class="lbl">Gear</div>${ownedGear.length?ownedGear.map(k=>{const on=st.gear.eq[GEAR[k].slot]===k
return lrow(gname(k),SLOTN[GEAR[k].slot]+". "+GEAR[k].d,`<div class="row" style="gap:6px
flex-wrap:nowrap">${eqBtn("g:"+k,on,"Unequip","Equip")}${on?"":`<button class="btn sm" data-sell="${k}">Sell $${Math.floor(GEAR[k].price*.5*gLv(k))}</button>`}</div>`)}).join(""):`<div class="small muted" style="padding:8px 0">Nothing yet. The BX sells weapons, armor, and charms.</div>`}</div>
   <div class="win stack" style="gap:0"><div class="lbl">Gremlin squad: your partner fights beside you</div>${(()=>{const caught=SPECIES.map((_,i)=>i).filter(i=>st.dex[i])
return caught.length?caught.map(i=>`<div class="item"><div style="display:flex
gap:10px
align-items:center
min-width:0"><canvas data-sq="${i}" width="48" height="48" style="width:48px
height:48px
flex:none
image-rendering:pixelated"></canvas><div style="min-width:0"><b>${esc(SPECIES[i].n)} Lv ${dexLv(i)}</b><div class="small" style="color:var(--gold)">${esc(SKILL[i].n)} x${skillUses(i)} per battle</div><div class="small muted">${esc(SKILL[i].d)} Strikes +${RAR[SPECIES[i].r].atk*dexLv(i)} dmg.</div></div></div>${st.partner===i?`<span class="chip gold">Partner</span>`:`<button class="btn sm gold" data-ptn="${i}">Field it</button>`}</div>`).join(""):`<div class="small muted" style="padding:8px 0">No gremlins yet. Win a range battle in the tall grass, then throw a capture net.</div>`})()}</div>
   <div class="win stack" style="gap:0"><div class="lbl">Pets</div>${st.pets.own.length?st.pets.own.map(k=>lrow(PETS[k].n+" LV "+pLv(k),PETS[k].d,eqBtn("p:"+k,st.pets.on===k,"Send home","Bring along"))).join(""):`<div class="small muted" style="padding:8px 0">No pets yet. Check the BX pet aisle.</div>`}</div></div>`

  $("#lkb").onclick=()=>openScreen(renderMenu)
wireLocker(renderLocker)

  view.querySelectorAll("[data-sq]").forEach(c=>{const i=+c.dataset.sq
drawMonster(c,spSeed(i),SPECIES[i].col,SPECIES[i].r==="L"||SPECIES[i].r==="E")})

  view.querySelectorAll("[data-ptn]").forEach(b=>b.onclick=()=>{st.partner=+b.dataset.ptn
save()
tone(600,.05)
toast(SPECIES[st.partner].n+" is your partner now.")
renderLocker()})
view.querySelectorAll("[data-ttl]").forEach(b=>b.onclick=()=>{st.title=b.dataset.ttl
save()
tone(600,.05)
renderLocker()})

  const c=$("#lkcv").getContext("2d")
c.imageSmoothingEnabled=false
const o=cx
cx=c
drawPlayer(6,6,3,"down",0)
if(PETS[st.pets.on])drawPet(st.pets.on,40,28,2,0)
cx=o}

/* ================= NCO LOUNGE (SJT) ================= */
let sj=null

function renderLounge(){if(sj)return renderSJ()

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">NCO Lounge</h1>${backBtn("Exit")}</div>
   <div class="win stack small"><div>From item 61 on, the PFE gives you scenarios. Each one asks for the most effective and the least effective action. There's nothing to memorize. You train judgment with reps.</div>
   <div><b>Priority order.</b> 1. Life and safety first. Stop unsafe work, and never leave someone in distress alone. 2. Handle it at the lowest level that fits, privately, before going formal. 3. Correct the behavior and its impact, not the person. 4. Follow the rules and tech data, and bring in your supervisor when it's beyond your authority.</div>
   <div class="muted"><b>Common wrong picks.</b> Doing your Airman's job for them. Sending a first time problem straight to the shirt or commander. Ignoring it. Calling someone out in public. Picking paperwork over a safety or suicide risk.</div></div>
   <div class="win" style="display:grid
grid-template-columns:repeat(3,1fr)
gap:8px
text-align:center"><div><div class="lbl">Scenarios</div><div class="pix" style="font-size:14px">${SJT.length}</div></div><div><div class="lbl">Picks right</div><div class="pix" style="font-size:14px">${st.sjt.done?Math.round(st.sjt.right/(st.sjt.done*2)*100)+"%":"--"}</div></div><div><div class="lbl">Best round</div><div class="pix" style="font-size:14px">${st.bestSJ||0}/10</div></div></div>
   <button class="btn gold wide" id="sjgo">Play 5 scenarios</button></div>`

  wireBack()
$("#sjgo").onclick=()=>{sj={list:shuffle(SJT).slice(0,5),i:0,step:"m",m:null,l:null,right:0}
renderSJ()}}
function renderSJ(){const s=sj.list[sj.i]

  if(!s){const r=sj.right
st.bestSJ=Math.max(st.bestSJ||0,r)
sj=null
gainCash(r*4)
checkQuests()
save()
sfx.win()
view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">NCO Lounge</div><h1 class="pix" style="font-size:16px">Round complete</h1><div class="score">${r}/10</div><p class="muted" style="margin:0">Correct picks. +$${r*4}</p><button class="btn gold wide" id="ag">Another round</button><button class="btn wide" data-back>Back to base</button></div>`
$("#ag").onclick=()=>{sj={list:shuffle(SJT).slice(0,5),i:0,step:"m",m:null,l:null,right:0}
renderSJ()}
wireBack()
return}
  const rev=sj.step==="r"

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="sx">Quit</button><span class="lbl">Scenario ${sj.i+1} of 5</span></div>
   <div class="win stack"><span class="chip">${esc(s.c)}</span><div style="font-size:17px">${esc(s.t)}</div></div>
   <div class="pix" style="font-size:11px
color:${sj.step==="l"?"var(--bad)":"var(--good)"}">${rev?"Debrief":sj.step==="m"?"Pick the MOST effective":"Now the LEAST effective"}</div>
   <div class="opts">${s.o.map((o,k)=>{let cls="",tags=""
if(rev){if(k===s.m)cls="ok"
else if(k===s.l)cls="no"
if(k===s.m)tags+=`<span class="tag m">Most</span> `
if(k===s.l)tags+=`<span class="tag l">Least</span> `
if(k===sj.m&&k!==s.m)tags+=`<span class="tag" style="background:var(--line)">Your most</span> `
if(k===sj.l&&k!==s.l)tags+=`<span class="tag" style="background:var(--line)">Your least</span>`}
     const dis=rev||(sj.step==="l"&&k===sj.m)
return `<button class="opt ${cls}" data-k="${k}" ${dis?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o)} ${tags}${!rev&&k===sj.m?`<span class="tag m">Most</span>`:""}</span></button>`}).join("")}</div>
   ${rev?`<div class="why ${sj.m===s.m&&sj.l===s.l?"ok":"no"}"><b>${(sj.m===s.m)+(sj.l===s.l)}/2 right.</b> ${esc(s.w)}</div><button class="btn gold wide" id="sn">${sj.i<4?"Next scenario":"Finish round"}</button>`:""}</div>`

  $("#sx").onclick=()=>{sj=null
renderLounge()}

  view.querySelectorAll(".opt:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.k
if(sj.step==="m"){sj.m=k
sj.step="l"
tone(520,.05)
renderSJ()}else if(sj.step==="l"){sj.l=k
sj.step="r"
const pts=(sj.m===s.m)+(sj.l===s.l)
sj.right+=pts
if(st.sjtFirst[s.id]==null)st.sjtFirst[s.id]=pts/2
st.sjt.done++
st.sjt.right+=pts
st.day.sj++
touchStreak()
if(pts)gainXP(15*pts)
pts===2?sfx.ok(3):pts?sfx.ok(0):sfx.no()
checkDaily()
save()
renderSJ()}})

  const sn=$("#sn")
if(sn)sn.onclick=()=>{sj.i++
sj.step="m"
sj.m=null
sj.l=null
renderSJ()
window.scrollTo(0,0)}}

/* ================= LIBRARY: DUMP + SEQUENCES ================= */
function renderLibrary(){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Library</h1>${backBtn("Exit")}</div>
  <div class="win stack" style="border-color:var(--gold)"><h2 class="pix" style="font-size:11px
color:var(--gold)">AFH 1 Raids</h2><p class="small muted" style="margin:0">The real handbook, word for word, with key words knocked out. Covers all 24 chapters, including the 9 the battles skip. ${Math.round(afhCoverage()*100)}% raided so far.</p><button class="btn gold wide" id="rdgo">Open the raid map</button></div>
  <div class="win stack"><h2 class="pix" style="font-size:11px">Hall of Mirrors</h2><p class="small muted" style="margin:0">12 facts you've gotten right before, asked a different way: flipped, or hidden among true statements. If you only memorized the wording, the Mirror wins.${st.mirrorBest!=null?" Best: "+st.mirrorBest+"%.":""}</p><button class="btn wide" id="mrgo">Face the Mirror</button></div>
  <div class="win stack"><h2 class="pix" style="font-size:11px">Lightning round</h2><p class="small muted" style="margin:0">60 seconds of multiple choice, weighted toward what you know least. Combos multiply your score
 a miss costs 5 seconds and shows you the answer. Best: ${st.best.bolt||0}.</p><button class="btn gold wide" id="ltgo">Start the clock</button></div>
  <div class="win stack"><h2 class="pix" style="font-size:11px">Sequence drill</h2><p class="small muted" style="margin:0">Test writers swap steps to catch you. Put each process back in order. Perfect order pays $10. ${st.seq.done?st.seq.right+" of "+st.seq.done+" perfect so far.":""}</p><button class="btn gold wide" id="seqgo">Start 5 sequences</button></div>
  <div class="win stack"><h2 class="pix" style="font-size:11px">Brain dump sheet</h2><p class="small muted" style="margin:0">Every line is from AFH 1 (15 Feb 2025) or DAFI 36-2502 (2 Jul 2026). Read it before bed and the morning of the test. Don't bring notes into the test.</p>${synthOK?`<button class="btn sm" id="dr">Read it to me</button>`:""}</div>
  ${DUMP.map(d=>`<div class="win"><h2 class="pix" style="font-size:10px
margin-bottom:8px
color:var(--gold)">${esc(d.h)}</h2><ul style="margin:0
padding-left:18px
display:flex
flex-direction:column
gap:4px">${d.l.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>`

  wireBack()
$("#seqgo").onclick=startSeq
$("#ltgo").onclick=startLightning
$("#rdgo").onclick=()=>openScreen(renderRaidHub)
$("#mrgo").onclick=startMirror
const dr=$("#dr")
if(dr)dr.onclick=()=>{stopSpeak()
try{DUMP.forEach(d=>speechSynthesis.speak(new SpeechSynthesisUtterance(d.h+". "+d.l.join(". "))))}catch(e){}}}
let sq=null

function startSeq(){sq={list:shuffle(SEQ).slice(0,5),i:0,picked:[],right:0}
openScreen(renderSeq)}
function renderSeq(){const s=sq.list[sq.i]

  if(!s){const r=sq.right
view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Sequence drill</div><h1 class="pix" style="font-size:16px">Round complete</h1><div class="score">${r}/5</div><button class="btn gold wide" id="sa">Another round</button><button class="btn wide" id="sl">Back to the Library</button></div>`
$("#sa").onclick=startSeq
$("#sl").onclick=()=>openScreen(renderLibrary)
checkQuests()
if(r>=4)sfx.win()
return}
  if(!sq.pool)sq.pool=shuffle(s.o.map((t,k)=>({t,k})))
const done=sq.picked.length===s.o.length
const ok=done&&sq.picked.every((p,k)=>p.k===k)

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="sqx">Quit</button><span class="lbl">Sequence ${sq.i+1} of 5</span></div>
   <div><div class="lbl">${s.ch?"Ch "+s.ch+" "+esc(CHN[s.ch]):""}</div><h1 style="font-size:20px">${esc(s.t)}</h1><p class="small muted" style="margin:4px 0 0">Tap the steps in order.</p></div>
   <div class="win stack" style="gap:6px">${s.o.map((_,k)=>{const p=sq.picked[k]
const cls=done?(p.k===k?"ok":"no"):""
return `<div class="opt ${cls}" style="cursor:default"><span class="k">${k+1}</span><span>${p?esc(p.t):`<span class="muted">...</span>`}</span></div>`}).join("")}</div>
   ${done?`<div class="why ${ok?"ok":"no"}"><b>${ok?"Perfect order. +$10":"Not quite. The right order:"}</b>${ok?"":`<ol style="margin:6px 0 0
padding-left:20px">${s.o.map(t=>`<li>${esc(t)}</li>`).join("")}</ol>`}${s.note?`<div class="small" style="margin-top:6px">${esc(s.note)}</div>`:""}</div><button class="btn gold wide" id="sqn">${sq.i<4?"Next":"Finish"}</button>`:`<div class="opts">${sq.pool.filter(p=>!sq.picked.includes(p)).map(p=>`<button class="opt" data-k="${p.k}"><span class="k">+</span><span>${esc(p.t)}</span></button>`).join("")}</div>${sq.picked.length?`<button class="btn sm" id="squ">Undo</button>`:""}`}</div>`

  $("#sqx").onclick=()=>{sq=null
openScreen(renderLibrary)}

  view.querySelectorAll(".opts .opt").forEach(b=>b.onclick=()=>{const p=sq.pool.find(x=>x.k===+b.dataset.k)
sq.picked.push(p)

    if(sq.picked.length===s.o.length){const good=sq.picked.every((q,k)=>q.k===k)
st.seq.done++
if(good){sq.right++
st.seq.right++
gainXP(30)
gainCash(10)
popText("+$10")
sfx.ok(3)}else sfx.no()
touchStreak()
save()}else tone(520,.05)
renderSeq()})

  const u=$("#squ")
if(u)u.onclick=()=>{sq.picked.pop()
renderSeq()}

  const n=$("#sqn")
if(n)n.onclick=()=>{sq.i++
sq.picked=[]
sq.pool=null
renderSeq()
window.scrollTo(0,0)}}

/* ================= PROMOTION BOARD ================= */
let bd=null

/* 15 knowledge items for the 9 chapters battles skip, roughly in proportion to their ADTC weight */
const BOARD_RAID={}

function renderBoard(){if(bd)return renderBD()
const hist=st.boards.slice(-5).reverse()
const pr=predictRange(),gh=ghostScore()

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">Promotion Board</h1>${backBtn("Exit")}</div>
   <div class="win small">CMSgt Bell looks up from a stack of folders. "80 items. 60 knowledge questions across your 15 WAPS Catalog chapters (AFPT 00035), then 10 scenarios with a most and least pick each. No feedback until the end. Budget about 90 minutes."</div>
   <div class="win small"><b>26E5 WAPS Catalog Mode (AFPT 00035).</b> 60 hand-written multiple choice items—4 from each of your 15 testable AFH 1 chapters (1, 5, 7, 8, 9, 11, 12, 14, 15, 17, 18, 19, 20, 22, 24)—prioritizing questions you haven't seen on a board yet, followed by 20 SJT picks. Zero off-catalog filler. No hints, no feedback until the end.</div>
   ${pr?`<div class="win stack" style="border-color:var(--sky)"><div class="row" style="justify-content:space-between"><span class="lbl">Test day estimate</span><span class="pix" style="font-size:13px
color:var(--sky)">${pr[0]} to ${pr[1]}</span></div><div class="small muted">From your last ${pr[2]} full-coverage board${pr[2]>1?"s":""}, minus a margin because the real test words things differently. It's a rough guess, not a measured conversion. Push the low end past 90.</div></div>`:""}
   ${boardTrend()?`<div class="win stack"><span class="lbl">Board scores, oldest to newest</span>${boardTrend()}</div>`:""}
   ${gh!=null?`<div class="win small" style="border-color:var(--sky)"><b>Ghost: yesterday's you</b> scored <b style="color:var(--sky)">${gh}%</b>. ${st.ghostDay===today()?`<span style="color:var(--good)">Beaten today.</span>`:`Beat it for <b style="color:var(--gold)">$75</b>.`}</div>`:""}
   <div class="win small">Real scoring is percent correct to two decimals, worth up to 100 points. PFE only testers need at least 45. Your target is 90. <span class="muted">Source: DAFI 36-2502 (2 Jul 2026), Table 2.4.</span></div>
   <div class="win small" style="border-color:var(--bad)"><b>Rival: SSgt Vega</b> is testing in your cycle and studies every day. Vega's best board today: <b style="color:var(--bad)">${rivalScore()}%</b>, and it climbs 4 points a day until 93. ${st.rival.beat>=rivalScore()?`<span style="color:var(--good)">You've already beaten today's score.</span>`:`Beat it for <b style="color:var(--gold)">$150</b>.`}</div>
   <button class="btn gold wide" id="bgo">Face the board</button>
   ${hist.length?`<div class="win"><h2 class="pix" style="font-size:11px
margin-bottom:6px">Recent boards</h2><table class="br">${hist.map(h=>`<tr><td>${esc(h.d)} &middot
 ${h.k}/60, SJT ${h.s}/20</td><td>${h.pct}%</td></tr>`).join("")}</table></div>`:""}</div>`

  wireBack()
$("#bgo").onclick=()=>{
    /* Honest board: 4 hand-written multiple choice questions per chapter (no auto-built flashcards), questions you haven't seen on a board first, and the least-used scenarios first. */
    let items=[]
const used=new Set(st.boardQ||[])
if(!st.sjtUse)st.sjtUse={}

    ROUTE.filter(c=>c).forEach(c=>{const ms=mcqOf(c)
items=items.concat(shuffle(ms.filter(x=>!used.has(x.id))).concat(shuffle(ms.filter(x=>used.has(x.id)))).slice(0,4))})

    const rq=[]

    const sj=SJT.map(s=>({s,u:st.sjtUse[s.id]||0,r:Math.random()})).sort((a,b)=>a.u-b.u||a.r-b.r).slice(0,10).map(x=>x.s)

    st.boardQ=[...used,...items.map(x=>x.id)]
save()

    bd={k:shuffle(items.map(it=>makeQ(it,true)).concat(rq)),s:sj,rep:sj.filter(s=>st.sjtUse[s.id]).length,i:0,ans:[],sAns:[],step:"m",tm:null,t0:Date.now()}
renderBD()}}
function renderBD(){
  if(bd.i<60){const q=bd.k[bd.i]
view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="bx">End board</button><span class="lbl">Item ${bd.i+1} of 80 &middot
 ${Math.round((Date.now()-bd.t0)/60000)} min</span></div><div class="bar gold"><i style="width:${bd.i/80*100}%"></i></div><div class="q">${esc(q.q)}</div><div class="opts">${q.opts.map((o,k)=>`<button class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div></div>`

    view.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{bd.ans[bd.i]=+b.dataset.k
bd.i++
renderBD()
window.scrollTo(0,0)})}
  else if(bd.i-60<bd.s.length){const s=bd.s[bd.i-60]
const no=61+(bd.i-60)*2+(bd.step==="l"?1:0)

    view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="bx">End board</button><span class="lbl">Item ${no} of 80</span></div><div class="bar gold"><i style="width:${(no-1)/80*100}%"></i></div><div class="win stack"><span class="chip">${esc(s.c)}</span><div>${esc(s.t)}</div></div><div class="pix" style="font-size:11px
color:${bd.step==="l"?"var(--bad)":"var(--good)"}">${bd.step==="m"?"Most effective":"Least effective"}</div><div class="opts">${s.o.map((o,k)=>`<button class="opt" data-k="${k}" ${bd.step==="l"&&k===bd.tm?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div></div>`

    view.querySelectorAll(".opt:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.k
if(bd.step==="m"){bd.tm=k
bd.step="l"}else{bd.sAns.push([bd.tm,k])
bd.step="m"
bd.tm=null
bd.i++}renderBD()
window.scrollTo(0,0)})}
  else return finishBD()

  let armed=0
$("#bx").onclick=()=>{if(Date.now()-armed<3000){bd=null
renderBoard()}else{armed=Date.now()
toast("Tap End board again to quit without a score.")}}}
function finishBD(){let k=0
const miss={}
bd.k.forEach((q,i)=>{const ok=q.opts[bd.ans[i]]&&q.opts[bd.ans[i]].ok
if(ok)k++
else miss[q.it.ch]=(miss[q.it.ch]||0)+1
if(q.it.kind!=="r")record(q.it.id,!!ok)})

  let s=0
bd.s.forEach((x,i)=>{const a=bd.sAns[i]
let p=0
if(a){if(a[0]===x.m)p++
if(a[1]===x.l)p++}s+=p
st.sjtUse[x.id]=(st.sjtUse[x.id]||0)+1
if(st.sjtFirst[x.id]==null)st.sjtFirst[x.id]=p/2})

  const pct=Math.round((k+s)/80*10000)/100
const mins=Math.round((Date.now()-bd.t0)/60000)
const rep=bd.rep
const gh=ghostScore()
st.boards.push({d:today(),k,s,pct,v:3,rep})

  let ghostLine=""
if(gh!=null){if(pct>gh&&st.ghostDay!==today()){st.ghostDay=today()
gainCash(75)
ghostLine=`You beat yesterday's you (${gh}%). +$75.`}else if(pct<=gh)ghostLine=`Yesterday's you scored ${gh}%. Not beaten yet.`}gainXP(Math.round(pct*3))
gainCash(Math.round(pct*2)*(evNow().id==="release"?2:1))
save()
checkQuests()
if(pct>=90){sfx.win()
confetti()}
  const rv=rivalScore()
let rivalLine=""
if(pct>rv&&st.rival.beat<rv){st.rival.beat=rv
gainCash(150)
save()
rivalLine=`You beat SSgt Vega's ${rv}%. +$150. Vega will be back tomorrow with a higher score.`}else if(pct<=rv)rivalLine=`SSgt Vega's ${rv}% still beats you by ${Math.round((rv-pct)*100)/100} points.`

  const weak=Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,4)

  const missedQs=bd.k.map((q,i)=>({q,a:bd.ans[i]})).filter(x=>!(x.q.opts[x.a]&&x.q.opts[x.a].ok))

  const verdict=pct>=90?"On target. Walk in at 90 plus. Keep it there with daily reps.":pct>=75?"Strong, but short of 90. Clear the Clinic and work the weak chapters below.":pct>=45?"Above the 45 floor, but far from 90. Hit the weak chapters below, then retake.":"Below 45, which would be a non select for a PFE only tester. Work the weak chapters, then retake."

  bd=null
view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Board results</div><div class="score">${pct.toFixed(2)}</div><p class="muted" style="margin:0">percent &middot
 ${mins} min &middot
 +$${Math.round(pct*2)}</p>
   <div class="win" style="text-align:left"><b>${esc(verdict)}</b><table class="br" style="margin-top:8px"><tr><td>Knowledge (items 1 to 60)</td><td>${k}/60</td></tr><tr><td>Judgment (items 61 to 80)</td><td>${s}/20</td></tr>${weak.map(([c,n])=>`<tr><td>Missed in Ch ${c} ${esc(chNm(c))}</td><td>${n}</td></tr>`).join("")}</table></div>
   ${ghostLine?`<div class="win small" style="border-color:var(--sky)">${esc(ghostLine)}</div>`:""}
   ${rivalLine?`<div class="win small" style="border-color:${pct>rv?"var(--good)":"var(--bad)"}">${esc(rivalLine)}</div>`:""}
   ${rep?`<div class="win small" style="border-color:var(--gold)">${rep} of 10 scenarios were ones you'd seen on an earlier board, so your judgment score may run a little high. The scenario answer keys are my best judgment, not the Air Force's official key.</div>`:`<div class="small muted">All 10 scenarios were new to you on a board. Their answer keys are my best judgment, not the official key.</div>`}
   ${missedQs.length?`<div class="win stack" style="text-align:left
gap:10px"><div class="lbl">Review your ${missedQs.length} knowledge miss${missedQs.length>1?"es":""}</div>${missedQs.map(({q,a})=>`<div class="stack" style="gap:4px
border-top:2px solid var(--line)
padding-top:8px"><div style="font-weight:600">${esc(q.q.length>240?q.q.slice(0,240)+"...":q.q)}</div>${q.it.kind==="r"?`<div class="xw"><b>Your pick:</b> ${esc(a!=null&&q.opts[a]?q.opts[a].t:"no answer")}</div><div class="xr"><b>Real word:</b> ${esc(q.opts.find(o=>o.ok).t)}. ${esc(q.why||"")}</div>`:explainHTML(q,a)}</div>`).join("")}</div>`:""}
   <div class="small muted">Every knowledge miss went to the Clinic. Readiness is now ${readiness()}%.</div><button class="btn gold wide" id="tm">Go to the Clinic</button><button class="btn wide" data-back>Back to base</button></div>`

  wireBack()
$("#tm").onclick=()=>{curB=BUILD.find(x=>x.clinic)
openScreen(renderClinic)}}

/* ================= ORDERLY ROOM RUSH ================= */
let rush=null,rushTick=null

function renderRushIntro(){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">Orderly Room</h1>${backBtn("Exit")}</div>
  <div class="win stack small"><div>A 3 minute duty shift. Airmen line up at the counter with problems. Pick a ticket and work it at two stations:</div><div><b>1. Intake.</b> Tag what kind of problem it is.</div><div><b>2. Desk.</b> Dial the right number and unit, route the file to the right office, pick the right answer, or put the steps in order.</div><div>Fast and right earns tips. Wrong answers pile up clutter. Five clutter and the shift ends. Anyone who waits too long walks out and adds clutter too.</div></div>
  <div class="win" style="display:flex
justify-content:space-between
align-items:center"><span class="lbl">Best shift</span><span class="pix" style="color:var(--gold)">${st.best.rush}</span></div>
  <button class="btn gold wide" id="rgo">Start shift</button></div>`
wireBack()
$("#rgo").onclick=startRush}
function startRush(){clearInterval(rushTick)
rush={t:180,score:0,clutter:0,slots:[null,null,null],deck:shuffle(TICKETS),sel:null,stage:null,done:0,tips:0,last:Date.now(),spawnIn:1}
spawnTicket()
spawnTicket()

  rushTick=setInterval(()=>{if(!rush||screen!==renderRush){clearInterval(rushTick)
return}const now=Date.now()
const dt=(now-rush.last)/1000
rush.last=now
rush.t-=dt
rush.spawnIn-=dt

    rush.slots.forEach((s,i)=>{if(!s)return
s.pat-=dt*(i===rush.sel?.35:1)
if(s.pat<=0){rush.slots[i]=null
rush.clutter++
sfx.no()
toast(s.who+" got tired of waiting and walked out.")
if(rush.sel===i){rush.sel=null
rush.stage=null
setTimeout(()=>{if(rush)renderRush()},0)}}})

    if(rush.spawnIn<=0){spawnTicket()
rush.spawnIn=Math.max(9,20-rush.done)}
    if(rush.t<=0||rush.clutter>=5)return endRush()
updRush()},250)
openScreen(renderRush)}
function spawnTicket(){const i=rush.slots.findIndex(s=>!s)
if(i<0)return
if(!rush.deck.length)rush.deck=shuffle(TICKETS)
const tk=rush.deck.pop()
rush.slots[i]=Object.assign({},tk,{pat:55,max:55,tags:shuffle([tk.tag,...shuffle(TAGS.filter(x=>x!==tk.tag)).slice(0,3)])})
tone(990,.05)}
function updRush(){const c=$("#rclock")
if(!c)return
c.textContent=Math.max(0,Math.ceil(rush.t))+"s"
$("#rscore").textContent=rush.score
$("#rclut").textContent=rush.clutter+"/5"
rush.slots.forEach((s,i)=>{const e=document.querySelector(`[data-pat="${i}"]`)
if(e&&s)e.style.width=Math.max(0,s.pat/s.max*100)+"%"})
if(rush.slots.some((s,i)=>!!s!==!!document.querySelector(`[data-tk="${i}"]`))){const c2=$("#counter")
if(c2){c2.innerHTML=counterHTML()
bindTickets()}}}
function counterHTML(){return rush.slots.map((s,i)=>s?`<button class="ticket ${rush.sel===i?"sel":""}" data-tk="${i}"><span class="who">${esc(s.who)}</span><span>${esc(s.t.length>70?s.t.slice(0,68)+"...":s.t)}</span><span class="pat"><i data-pat="${i}" style="width:${s.pat/s.max*100}%"></i></span></button>`:`<div class="ticket empty">Next in line...</div>`).join("")}
function bindTickets(){view.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{const i=+b.dataset.tk
if(rush.sel===i)return
rush.sel=i
rush.stage="intake"
rush.dial=0
rush.unit=null
rush.seqPick=[]
renderRush()})}
function renderRush(){if(!rush)return
const sel=rush.sel!=null?rush.slots[rush.sel]:null

  view.innerHTML=`<div class="stack"><div class="win" style="display:grid
grid-template-columns:repeat(3,1fr)
text-align:center
padding:8px"><div><div class="lbl">Shift</div><div class="pix" id="rclock" style="font-size:13px">${Math.ceil(rush.t)}s</div></div><div><div class="lbl">Score</div><div class="pix" id="rscore" style="font-size:13px
color:var(--gold)">${rush.score}</div></div><div><div class="lbl">Clutter</div><div class="pix" id="rclut" style="font-size:13px
color:${rush.clutter>=3?"var(--bad)":"var(--ink)"}">${rush.clutter}/5</div></div></div>
   <div class="counter" id="counter">${counterHTML()}</div>
   ${rush.fb?`<div class="why ${rush.fb.ok?"ok":"no"} small"><b>${rush.fb.ok?"Squared away.":"Not right."}</b> ${esc(rush.fb.who)}: ${rush.fb.ok||!rush.fb.ans?"":"Answer: "+esc(rush.fb.ans)+". "}${esc(rush.fb.why)}</div>`:""}
   ${sel?rushDesk(sel):`<div class="win small muted" style="text-align:center">Tap a ticket to take it to your desk.</div>`}
   <button class="btn sm" id="rq">Clock out early</button></div>`

  bindTickets()

  view.querySelectorAll("[data-tag]").forEach(b=>b.onclick=()=>{const ok=b.dataset.tag===sel.tag
if(ok){rush.score+=25
sfx.ok(1)
popText("+25")}else{rush.clutter++
sfx.no()
popText("Wrong tag: "+sel.tag,"var(--bad)")}rush.stage="desk"
renderRush()})

  view.querySelectorAll("[data-dial]").forEach(b=>b.onclick=()=>{rush.dial=Math.max(0,Math.round((rush.dial+ +b.dataset.dial)*10)/10)
tone(700,.03)
renderRush()})

  view.querySelectorAll("[data-unit]").forEach(b=>b.onclick=()=>{rush.unit=b.dataset.unit
tone(600,.03)
renderRush()})

  const sub=$("#rsub")
if(sub)sub.onclick=()=>finishTicket(rush.dial===sel.a.n&&rush.unit===sel.a.u,"You set "+rush.dial+" "+(rush.unit||"(no unit)")+".")

  view.querySelectorAll("[data-route]").forEach(b=>b.onclick=()=>finishTicket(b.dataset.route===(sel.a.ans),""))

  view.querySelectorAll("[data-sq]").forEach(b=>b.onclick=()=>{rush.seqPick.push(+b.dataset.sq)
tone(520,.04)
const seq=SEQ[sel.a.i]
if(rush.seqPick.length===seq.o.length)finishTicket(rush.seqPick.every((v,k)=>v===k),"")
else renderRush()})

  const rq=$("#rq")
rq.onclick=()=>{if(rush.armed&&Date.now()-rush.armed<3000)return endRush()
rush.armed=Date.now()
toast("Tap again to clock out now.")}}
function rushDesk(s){if(rush.stage==="intake")return `<div class="win stack"><div class="lbl" style="color:var(--gold)">Station 1: Intake</div><div style="font-size:16px"><b>${esc(s.who)}:</b> "${esc(s.t)}"</div><div class="small muted">What kind of problem is this?</div><div class="trays">${s.tags.map(t=>`<button class="btn sm" data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>`

  const a=s.a
let body=""

  if(a.type==="dial")body=`<div class="lbl" style="color:var(--gold)">Station 2: Reg terminal</div><div class="small">${esc(s.t)}</div><div class="dialnum">${a.u==="$"?"$":""}${rush.dial.toLocaleString()}</div><div class="dial">${(a.u==="$"?[-10000,-1000,1000,10000]:[-10,-1,1,10]).map(v=>`<button class="btn sm" data-dial="${v}">${v>0?"+":""}${v.toLocaleString()}</button>`).join("")}${a.n%1?`<button class="btn sm" data-dial="-0.5">-0.5</button><button class="btn sm" data-dial="0.5">+0.5</button>`:""}</div><div class="units">${UNITS.map(u=>`<button class="btn sm ${rush.unit===u?"on":""}" data-unit="${u}">${u}</button>`).join("")}</div><button class="btn gold wide" id="rsub">Stamp it</button>`

  if(a.type==="route"){if(!s._ro)s._ro=shuffle([a.ans,...a.no])
body=`<div class="lbl" style="color:var(--gold)">Station 2: Routing trays</div><div class="small">${esc(s.t)}</div><div class="trays">${s._ro.map(o=>`<button class="btn sm" data-route="${esc(o)}">${esc(o)}</button>`).join("")}</div>`}
  if(a.type==="pick"){if(!s._opts)s._opts=shuffle([a.ans,...a.no])
body=`<div class="lbl" style="color:var(--gold)">Station 2: Reg terminal</div><div class="small">${esc(s.t)}</div><div class="opts">${s._opts.map(o=>`<button class="opt" data-route="${esc(o)}"><span class="k">&#9654
</span><span>${esc(o)}</span></button>`).join("")}</div>`}
  if(a.type==="seq"){const seq=SEQ[a.i]
if(!s._pool)s._pool=shuffle(seq.o.map((t,k)=>({t,k})))
body=`<div class="lbl" style="color:var(--gold)">Station 2: Sequence hopper</div><div class="small">${esc(s.t)}</div><div class="small muted">${rush.seqPick.map((k,i)=>(i+1)+". "+esc(seq.o[k])).join("<br>")||"Tap steps in order."}</div><div class="opts">${s._pool.filter(p=>!rush.seqPick.includes(p.k)).map(p=>`<button class="opt" data-sq="${p.k}"><span class="k">+</span><span>${esc(p.t)}</span></button>`).join("")}</div>`}
  return `<div class="win stack">${body}</div>`}
function finishTicket(ok,extra){const s=rush.slots[rush.sel]
if(!s){renderRush()
return}const speed=Math.round(s.pat/s.max*50)

  if(ok){const pts=100+speed
rush.score+=pts
rush.tips+=Math.round(pts/20)
rush.done++
sfx.cash()
popText("+"+pts)}else{rush.clutter++
sfx.no()
popText("Rejected","var(--bad)")}
  const ans=s.a.type==="dial"?(s.a.u==="$"?"$"+s.a.n.toLocaleString():s.a.n+" "+s.a.u):s.a.type==="seq"?SEQ[s.a.i].o.join(", "):s.a.ans

  rush.slots[rush.sel]=null
rush.sel=null
rush.stage=null

  rush.fb={ok,who:s.who,ans:s.a.type==="seq"?"":ans,why:s.why}

  renderRush()}
function endRush(){clearInterval(rushTick)
const r=rush
rush=null
const pay=Math.round(r.score/10)
if(r.score>st.best.rush)st.best.rush=r.score
gainCash(pay)
gainXP(Math.round(r.score/8))
st.day.wins+=r.done>=5?1:0
checkDaily()
checkQuests()
save()
if(r.score>=400)sfx.win()

  screen=renderRushIntro
view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Shift over</div><h1 class="pix" style="font-size:16px">${r.clutter>=5?"Buried in clutter":"End of duty day"}</h1><div class="score">${r.score}</div><div class="win" style="text-align:left"><table class="br"><tr><td>Tickets squared away</td><td>${r.done}</td></tr><tr><td>Clutter</td><td>${Math.min(5,r.clutter)}/5</td></tr><tr><td>Pay</td><td>+$${pay}</td></tr><tr><td>Best shift</td><td>${st.best.rush}</td></tr></table></div><button class="btn gold wide" id="ra">Work another shift</button><button class="btn wide" data-back>Back to base</button></div>`

  wireBack()
$("#ra").onclick=startRush}

/* ================= AFH 1 RAIDS: real handbook text, fill the blanks =================
   The ADTC (AFH 1 pp. 12-14) rates every chapter testable for SSgt
 battles cover 15 of them. Raids cover all 24. */
const ALLCH=[1,5,7,8,9,11,12,14,15,17,18,19,20,22,24]

const OFFR=ALLCH.filter(c=>!ROUTE.includes(c))

const CHX={2:"Aviation History",3:"Air Force Heritage",4:"Air and Cyberpower",6:"Doctrine and Joint Force",10:"Assignments and Codes",13:"Developing Organizations",16:"Developing Ideas",21:"Military Justice",23:"Dress and Appearance"}

const chNm=c=>CHX[c]||CHN[c]

const LVW={A:.6,B:1,C:1.2}

const CHW={}
Object.entries(ADTC).forEach(([s,l])=>{const c=parseInt(s)
if(LVW[l])CHW[c]=(CHW[c]||0)+LVW[l]})

const chLv=c=>{const l=Object.entries(ADTC).filter(([s])=>parseInt(s)===c).map(x=>x[1])
return l.includes("C")?"C":l.includes("B")?"B":"A"}

const RPOOL={},RGLOB={N:[],Y:[],A:[],P:[],K:[]}

Object.entries(RAID).forEach(([c,cs])=>{const p={N:new Set(),Y:new Set(),A:new Set(),P:new Set(),K:new Set()}
cs.forEach(x=>x[3].forEach(([s,l,t])=>p[t].add(x[2].substr(s,l))))
RPOOL[c]={}
Object.keys(p).forEach(t=>{RPOOL[c][t]=[...p[t]]
RGLOB[t].push(...p[t])})})

if(!st.raid)st.raid={}
if(!st.cal)st.cal={s:[0,0],t:[0,0],g:[0,0]}

const rKey=(c,i)=>c+":"+i

const raidScore=(c,i)=>{const r=st.raid[rKey(c,i)]
return r?r.s:.25}

function raidReady(c){const cs=RAID[c]||[]
return cs.length?cs.reduce((a,_,i)=>a+raidScore(c,i),0)/cs.length:0}
const raidCleared=c=>(RAID[c]||[]).filter((_,i)=>{const r=st.raid[rKey(c,i)]
return r&&r.b>=1}).length

function afhCoverage(){let n=0,t=0
ALLCH.forEach(c=>{const cs=RAID[c]||[]
t+=cs.length
n+=cs.filter((_,i)=>st.raid[rKey(c,i)]).length})
return t?n/t:0}
/* Knowledge per chapter: battle questions for the 15 core chapters, raids for the other 9 (Ch 13 blends both). */
function knowReady(c){return ROUTE.includes(c)?chReady(c):raidReady(c)}
function numVariants(term){const n=parseFloat(term.replace(/,/g,""))
const dec=(term.split(".")[1]||"").length

  const fmt=v=>{let s=dec?v.toFixed(dec):String(Math.round(v))
if(/,/.test(term))s=Number(s).toLocaleString("en-US")
return s}

  return [n+1,n-1,n*2,n/2,n+5,n+10,n-5,n*3,n+2].filter(v=>v>0&&(dec||Math.abs(v-Math.round(v))<1e-9)).map(fmt)}
function raidOpts(c,term,type){const lc=term.toLowerCase()
const mine=(RPOOL[c]&&RPOOL[c][type])||[]
let cand=[]

  if(type==="Y"){const y=+term
const near=mine.concat(RGLOB.Y).filter(v=>v!==term&&Math.abs(+v-y)<=30)
const gen=[]
for(let d=1
d<=12
d++)gen.push(String(y+d),String(y-d))
cand=shuffle([...new Set(near)]).slice(0,2).concat(shuffle(gen))}
  else if(type==="N"){const n=parseFloat(term.replace(/,/g,""))
const near=mine.filter(v=>{const m=parseFloat(v.replace(/,/g,""))
return m!==n&&m>0&&m/n<4&&n/m<4})
cand=shuffle(near).slice(0,2).concat(shuffle(numVariants(term)))}
  else{const wc=term.split(" ").length,lw=s=>s.toLowerCase().split(" ").pop()
const sc=v=>(mine.includes(v)?2:0)+(wc>1&&lw(v)===lw(term)?2.5:0)-Math.abs(v.split(" ").length-wc)*.7-(type==="A"?Math.abs(v.length-term.length)*.4:0)+Math.random()*1.5

    /* "six months" gets "three months", not "wing commander" */
    const NW=["one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","fifteen","twenty","thirty","sixty","ninety"]
const nm=term.match(new RegExp("\\b("+NW.join("|")+")\\b","i"))

    if(nm)cand=shuffle(NW.filter(w=>w!==nm[1].toLowerCase())).slice(0,3).map(w=>term.replace(nm[0],nm[0][0]===nm[0][0].toUpperCase()?w[0].toUpperCase()+w.slice(1):w))

    else cand=shuffle([...new Set(mine.concat(RGLOB[type]))].filter(v=>v.toLowerCase()!==lc).map(v=>[v,sc(v)]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]))}
  let got=[]
for(const v of cand){if(got.length>=3)break
if(v.toLowerCase()!==lc&&!got.some(g=>g.toLowerCase()===v.toLowerCase()))got.push(v)}
  if(type==="K"){const up=/^[A-Z]/.test(term)
got=got.map(g=>(up?g[0].toUpperCase():g[0].toLowerCase())+g.slice(1))}
  return shuffle([{t:term,ok:true},...got.map(t=>({t,ok:false}))])}
/* One blank from a real passage, used on the Promotion Board for the chapters battles don't cover */
function makeRaidQ(c,i){const x=RAID[c][i]
const bl=x[3]
const [s,l,t]=pick(bl)
const term=x[2].substr(s,l)

  return{it:{id:"r:"+c+":"+i,ch:c,kind:"r"},q:"Fill in the blank: "+x[2].slice(0,s)+"_____"+x[2].slice(s+l),opts:raidOpts(c,term,t),why:"AFH 1 para "+x[0]+", "+x[1]+"."}}
let rd=null

function pickRaid(c,n=5){return (RAID[c]||[]).map((_,i)=>{const r=st.raid[rKey(c,i)]
return{i,w:(r?(r.b>=1?3+r.s:r.s):-1)+Math.random()*.8}}).sort((a,b)=>a.w-b.w).slice(0,n).map(x=>x.i)}
function startRaid(c,list){rd={c,list:list||pickRaid(c),i:0,b:0,pp:[],right:0,tot:0,perfect:0,opts:null,streak:0}
sfx.enc()
openScreen(renderRaid)}
function renderRaid(){const c=rd.c,ix=rd.list[rd.i]
if(ix==null)return endRaid()
const [pid,ttl,txt,bl,sec]=RAID[c][ix]
const done=rd.b>=bl.length

  if(!done&&!rd.opts){const [s,l,t]=bl[rd.b]
rd.opts=raidOpts(c,txt.substr(s,l),t)}
  let h="",p=0
bl.forEach(([s,l],k)=>{h+=esc(txt.slice(p,s))
const term=txt.substr(s,l)
h+=k<rd.b?`<span class="blk ${rd.pp[k]?"ok":"no"}">${esc(term)}</span>`:`<span class="blk ${k===rd.b?"cur":""}">${k+1}</span>`
p=s+l})
h+=esc(txt.slice(p))

  const perfect=done&&rd.pp.every(Boolean)

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="rx">Leave</button><span class="lbl">Raid &middot
 Ch ${c} &middot
 ${rd.i+1} of ${rd.list.length}</span></div>
   <div class="small muted">AFH 1 para ${esc(pid)} ${esc(ttl)} &middot
 Section ${esc(sec)}, SSgt level ${esc(ADTC[sec]||"B")}</div>
   <div class="win psg">${h}</div>
   ${done?`<div class="why ${perfect?"ok":"no"}"><b>${perfect?"Passage cleared! +$"+(5+10*modLv("raider")):rd.pp.filter(Boolean).length+" of "+bl.length+" right."}</b> ${perfect?"It lights up on the chapter map.":"Red blanks show the real words. This passage comes back in your next raid until it's perfect."}</div><button class="btn gold wide" id="rn">${rd.i<rd.list.length-1?"Next passage":"Finish raid"}</button>`
   :`<div class="lbl" style="color:var(--gold)">Blank ${rd.b+1} of ${bl.length}${rd.streak>1?` &middot
 x${rd.streak} streak`:""}</div><div class="opts">${rd.opts.map((o,k)=>`<button class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>`}</div>`

  $("#rx").onclick=()=>{rd=null
openScreen(renderRaidHub)}

  const rn=$("#rn")
if(rn){rn.onclick=()=>{rd.i++
rd.b=0
rd.pp=[]
rd.opts=null
renderRaid()
window.scrollTo(0,0)}
rn.focus({preventScroll:true})}
  view.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const ok=rd.opts[+b.dataset.k].ok
rd.pp.push(ok)
rd.tot++

    if(ok){rd.right++
rd.streak++
sfx.ok(rd.streak)
gainXP((4+Math.min(rd.streak,6))*(1+modLv("raider")))
gainCash(1+modLv("raider"))}else{rd.streak=0
sfx.no()
popText("Real word: "+txt.substr(bl[rd.b][0],bl[rd.b][1]),"var(--bad)")}
    hotTick(ok)
st.day.ans++
touchStreak()
rd.b++
rd.opts=null

    if(rd.b>=bl.length){const s=rd.pp.filter(Boolean).length/bl.length
const k=rKey(c,ix)
const r=st.raid[k]||{s:0,b:0,n:0}
r.s=s
r.b=Math.max(r.b,s)
r.n++
st.raid[k]=r
st.raidN=(st.raidN||0)+1
if(s>=1){rd.perfect++
gainCash(5+10*modLv("raider"))
gainXP(10)
sfx.win()}checkDaily()
checkQuests()}
    save()
renderRaid()})}
function endRaid(){const c=rd.c,r=rd
rd=null
const acc=r.tot?r.right/r.tot:0
if(acc>=.9&&r.list.length>=5){gainCash(25)
confetti()}
  view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Raid complete &middot
 Ch ${c} ${esc(chNm(c))}</div><div class="score">${r.right}/${r.tot}</div>
   <p class="muted" style="margin:0">${r.perfect} passage${r.perfect===1?"":"s"} cleared${acc>=.9&&r.list.length>=5?" &middot
 90% raid bonus +$25":""}</p>
   <div class="win" style="text-align:left"><table class="br"><tr><td>Chapter ${c} mastery</td><td>${Math.round(raidReady(c)*100)}%</td></tr><tr><td>Passages cleared</td><td>${raidCleared(c)}/${RAID[c].length}</td></tr><tr><td>AFH 1 raided</td><td>${Math.round(afhCoverage()*100)}%</td></tr></table></div>
   <button class="btn gold wide" id="ra">Raid again</button><button class="btn wide" id="rh">Back to Raids</button></div>`

  $("#ra").onclick=()=>startRaid(c)
$("#rh").onclick=()=>openScreen(renderRaidHub)}
const weakRaid=()=>ALLCH.slice().sort((a,b)=>raidReady(a)*(CHW[b]||1)-raidReady(b)*(CHW[a]||1)||raidReady(a)-raidReady(b))[0]

function renderRaidHub(){const cov=afhCoverage(),w=weakRaid()

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">AFH 1 Raids</h1><button class="btn sm" id="rhb">Library</button></div>
   <div class="win small">Real AFH 1 text (15 Feb 2025), word for word, with key terms knocked out across your <b>15 official 2026 SSgt WAPS Catalog chapters (AFPT 00035)</b>. Fill every blank in a passage to clear it.</div>
   <div class="win stack"><div class="row" style="justify-content:space-between"><span class="lbl">Handbook raided</span><span class="pix" style="font-size:12px">${Math.round(cov*100)}%</span></div><div class="bar"><i style="width:${cov*100}%
background:var(--sky)"></i></div></div>
   <button class="btn gold wide" id="rw">Raid my weakest gap: Ch ${w} ${esc(chNm(w))}</button>
   ${ALLCH.map(c=>{const n=(RAID[c]||[]).length,cl=raidCleared(c)
return `<button class="lesson" data-rc="${c}"><div style="min-width:0
width:100%"><div style="font-weight:700">Ch ${c} ${esc(chNm(c))}${OFFR.includes(c)?` <span class="chip gold">Not in battles</span>`:""}</div><div class="small muted">SSgt level ${chLv(c)} &middot
 ${cl}/${n} cleared &middot
 mastery ${Math.round(raidReady(c)*100)}%</div><div class="bar" style="margin-top:6px"><i style="width:${n?cl/n*100:0}%
background:var(--good)"></i></div></div></button>`}).join("")}</div>`

  $("#rhb").onclick=()=>openScreen(renderLibrary)
$("#rw").onclick=()=>startRaid(w)
view.querySelectorAll("[data-rc]").forEach(b=>b.onclick=()=>{raidCh=+b.dataset.rc
openScreen(renderRaidCh)})}
let raidCh=1

function renderRaidCh(){const c=raidCh,cs=RAID[c]||[]

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:13px">Ch ${c} ${esc(chNm(c))}</h1><button class="btn sm" id="rcb">Raids</button></div>
   <div class="win small">Each square is one passage of the real chapter, in order. <span style="color:var(--good)">Green</span> is cleared, <span style="color:var(--gold)">gold</span> is attempted, dark is untouched. Tap a square to raid that passage.</div>
   <button class="btn gold wide" id="r5">Raid 5 passages</button>
   <div class="win"><div class="rmap">${cs.map((x,i)=>{const r=st.raid[rKey(c,i)]
return `<button class="rc ${r?r.b>=1?"ok":"try":""}" data-ri="${i}" title="Para ${esc(x[0])}" aria-label="Passage ${i+1}, paragraph ${esc(x[0])}${r?r.b>=1?", cleared":", attempted":""}"></button>`}).join("")}</div></div></div>`

  $("#rcb").onclick=()=>openScreen(renderRaidHub)
$("#r5").onclick=()=>startRaid(c)
view.querySelectorAll("[data-ri]").forEach(b=>b.onclick=()=>startRaid(c,[+b.dataset.ri]))}

/* ================= MIRROR MATCHES: the same fact, asked a different way ================= */
const MPOOL={}
ITEMS.forEach(i=>{if(!i.off&&i.q.length<130&&i.a.length<90&&!/^(yes|no)\b/i.test(i.a))(MPOOL[i.ch]=MPOOL[i.ch]||[]).push(i)})

const stmt=(q,a)=>q.replace(/\s*[?:]\s*$/,"")+": "+a

function mirrorQ(it){if(/^(yes|no)\b/i.test(it.a))return null
const same=(MPOOL[it.ch]||[]).filter(x=>x.id!==it.id&&x.a!==it.a&&x.q!==it.q)
if(same.length<3)return null

  /* "Which is false" only uses hand-written wrong answers
 a flashcard's borrowed distractor would make the false one obvious */
  if(!(it.wrong&&it.wrong.length)||Math.random()<.5)return{it,mirror:true,q:"MIRROR: Which question has this answer? “"+it.a+"”",opts:shuffle([{t:it.q,ok:true},...shuffle(same).slice(0,3).map(x=>({t:x.q,ok:false}))]),why:"Same fact, flipped around. "+(it.why||"")}

  const wrong=pick(it.wrong)
if(!wrong)return null

  const trues=shuffle(same.filter(x=>x.lid===it.lid)).concat(shuffle(same)).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3)

  return{it,mirror:true,q:"MIRROR: Three of these are true. Which one is FALSE?",opts:shuffle([{t:stmt(it.q,wrong),ok:true},...trues.map(x=>({t:stmt(x.q,x.a),ok:false}))]),why:"That one is false. The real answer: "+it.a+". "+(it.why||"")}}
function startMirror(){const known=ITEMS.filter(i=>!i.off&&i.ch&&/1$/.test(st.hist[i.id]||""))
const qs=shuffle(known).map(mirrorQ).filter(Boolean).slice(0,12)

  if(qs.length<6){toast("The Mirror only reflects what you already know. Win a few battles first.")
return}sfx.enc()

  startBattle({mode:"mirror",title:"Hall of Mirrors",items:qs.map(q=>q.it),queue:qs,requeue:false,atk:5,foe:{n:"Mirror Gremlin",seed:9091,col:"#B8E1FF",boss:false}})}

/* ================= CONFIDENCE BETS: say how sure you are before you answer ================= */
const calPct=k=>st.cal[k][1]?Math.round(st.cal[k][0]/st.cal[k][1]*100):null

function calHTML(){const s=calPct("s"),g=calPct("g")
if(!st.cal.s[1]&&!st.cal.g[1])return `<div class="small muted">Bet Sure, Think so, or Guess before each answer in battle. This tracks whether your "sure" is really sure.</div>`

  return `<div class="small">When you bet <b>Sure</b>, you're right <b style="color:${s>=90?"var(--good)":s>=75?"var(--gold)":"var(--bad)"}">${s==null?"-":s+"%"}</b> of the time (${st.cal.s[1]} bets).${g!=null?` Your guesses land ${g}% (${st.cal.g[1]}).`:""}</div><div class="small muted">${s==null?"":s>=90?"Your confidence is earned. Trust it on test day.":"Under 90% means some facts you're sure of are wrong. Those are the ones that cost points on test day, and every one of them is in the Clinic now."}</div>`}

/* ================= BOARD TREND, PREDICTION, GHOST ================= */
function boardTrend(){const bs=st.boards.filter(b=>b.v>=2).slice(-10)
if(bs.length<2)return ""
const W=300,H=90,x=i=>10+i*(W-20)/(bs.length-1),y=v=>H-6-(v/100)*(H-12)

  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Board scores, oldest to newest: ${bs.map(b=>b.pct).join(", ")}"><line x1="0" x2="${W}" y1="${y(90)}" y2="${y(90)}" stroke="var(--good)" stroke-dasharray="4 4" stroke-width="1"/><line x1="0" x2="${W}" y1="${y(45)}" y2="${y(45)}" stroke="var(--bad)" stroke-dasharray="2 4" stroke-width="1"/><polyline fill="none" stroke="var(--gold)" stroke-width="2.5" points="${bs.map((b,i)=>x(i)+","+y(b.pct)).join(" ")}"/>${bs.map((b,i)=>`<circle cx="${x(i)}" cy="${y(b.pct)}" r="3.5" fill="var(--gold)"/>`).join("")}<text x="${W-4}" y="${y(90)-4}" text-anchor="end" font-size="9" fill="var(--good)">90</text><text x="${W-4}" y="${y(45)-4}" text-anchor="end" font-size="9" fill="var(--bad)">45</text></svg>`}
function predictRange(){const bs=st.boards.filter(b=>b.v>=3).slice(-3)
if(!bs.length)return null
const m=bs.reduce((a,b)=>a+b.pct,0)/bs.length
return[Math.max(0,Math.round(m-12)),Math.round(Math.min(100,m-2)),bs.length]}
const ghostScore=()=>{const old=st.boards.filter(b=>b.v>=2&&b.d<today())
return old.length?Math.max(...old.filter(b=>b.d===old[old.length-1].d).map(b=>b.pct)):null}


/* ================= MODS: permanent BX upgrades that change how battles play =================
   Every mod pays off for accuracy or speed, so buying one never replaces knowing the answer. The Promotion Board ignores them. */
const MODS={
 secondwind:{n:"Second Wind",price:400,d:"Your first miss in each battle doesn't break your combo or overdrive."},
 medkit:{n:"Field Medic Kit",price:350,d:"Every right answer in battle heals 2 HP."},
 overcharge:{n:"Overcharge Core",price:500,d:"Overdrive fires after 4 right in a row instead of 5."},
 quickdraw:{n:"Quick Draw",price:450,d:"Answer right within 6 seconds of the question appearing: +50% damage and +4 XP."},
 comeback:{n:"Comeback Kid",price:300,d:"Below 30% HP, your strikes hit 60% harder."},
 combo:{n:"Combo Amplifier",price:550,d:"Combo XP keeps climbing to a 10 streak instead of capping at 5."},
 scholar:{n:"Scholar's Lens",price:350,d:"Typed recall answers earn 3x bonus XP, and every Mirror question you beat pays $5."},
 clover:{n:"Four-Leaf Clover",price:600,d:"Each right answer has a 10% chance to drop a free supply."},
 freeze:{n:"Streak Freeze",price:500,d:"Once a day, a miss doesn't break your hot streak."},
 raider:{n:"Raid Multiplier",price:400,d:"Raid blanks pay double, and perfect passages pay $15."},
 hunter:{n:"Bounty Hunter",price:450,d:"Range gremlins pay 3x per diem, and you get +10% capture chance."},
 dice:{n:"Double or Nothing",price:300,d:"After a battle, 80%+ first-try accuracy doubles its per diem. Under 60% costs a quarter of it."}}

const MODC={secondwind:"#38bdf8",medkit:"#4ade80",overcharge:"#facc15",quickdraw:"#f472b6",comeback:"#f87171",combo:"#fb923c",scholar:"#a78bfa",clover:"#4ade80",freeze:"#a5f3fc",raider:"#fbbf24",hunter:"#f87171",dice:"#e879f9"}

Object.assign(MODS,{
 siphon:{n:"Siphon Strike",price:450,d:"Critical hits heal 5 HP."},
 steady:{n:"Steady Hands",price:350,d:"The strike timing bar moves 40% slower, so crits are easier to land."},
 autoaim:{n:"Auto Aim",price:400,d:"With Quick strikes on, every hit lands as a Great hit instead of a plain one."},
 recon:{n:"Recon Drone",price:500,d:"The first question of every battle starts with one wrong answer crossed out."},
 hype:{n:"Hype Man",price:350,d:"Every 10 answer combo pays a $15 bonus."},
 bossbreaker:{n:"Boss Breaker",price:600,d:"+25% damage against bosses and Elites."},
 treasure:{n:"Treasure Sense",price:450,d:"Golden Gremlins (triple per diem) show up twice as often."},
 netsaver:{n:"Net Saver",price:300,d:"A failed capture has a 50% chance to give your net back."},
 clinicpass:{n:"Clinic Pass",price:400,d:"Healing a wound for good pays double XP and per diem."},
 passboost:{n:"Pass Booster",price:500,d:"+25% Sprint Pass progress from every XP you earn."},
 coffeemaker:{n:"Coffee Maker",price:300,d:"A free Coffee every day on your first visit."},
 rested:{n:"Rested XP",price:450,d:"Your first 20 answers each day earn +50% XP on strikes."},
 bigbounty:{n:"Big Game Hunter",price:550,d:"Elite boss wins pay double rewards."},
 luckystreak:{n:"Lucky Streak",price:400,d:"Hot streak XP bonuses start at 3 in a row instead of 5."}})

/* Mk II and Mk III tiers: each needs the tier below it and makes the same mechanic stronger */
const MODTIER={secondwind:["2 misses forgiven per battle","3 misses forgiven per battle"],medkit:["heals 4 HP per right answer","heals 6 HP per right answer"],
 overcharge:["Overdrive after 3 in a row","Overdrive after 3, and it hits 4x instead of 3x"],quickdraw:["8 second window","10 second window"],
 comeback:["kicks in below 40% HP","kicks in below 50% HP"],combo:["combo XP climbs to 15","combo XP climbs to 20"],
 scholar:["4x recall XP, $8 per Mirror win","5x recall XP, $12 per Mirror win"],clover:["15% drop chance","20% drop chance"],
 freeze:["2 saves a day","3 saves a day"],raider:["3x raid pay, $25 perfect passages","4x raid pay, $35 perfect passages"],
 hunter:["4x range per diem, +15% capture","5x range per diem, +20% capture"],dice:["doubles at 75%+","doubles at 70%+"]}

/* Mk IV and V for the originals, Mk II and III for the newer mechanics */
[["secondwind","4 misses forgiven per battle","5 misses forgiven per battle"],["medkit","heals 8 HP per right answer","heals 10 HP per right answer"],["overcharge","Overdrive after 3, and it hits 5x","Overdrive after just 2, and it hits 5x"],
 ["quickdraw","12 second window","14 second window"],["comeback","kicks in below 60% HP","kicks in below 70% HP"],["combo","combo XP climbs to 25","combo XP climbs to 30"],["scholar","6x recall XP, $16 per Mirror win","7x recall XP, $20 per Mirror win"],
 ["clover","25% drop chance","30% drop chance"],["freeze","4 saves a day","5 saves a day"],["raider","5x raid pay, $45 perfect passages","6x raid pay, $55 perfect passages"],["hunter","6x range per diem, +25% capture","7x range per diem, +30% capture"],["dice","doubles at 65%+","doubles at 60%+"]]
 .forEach(([b,d4,d5])=>MODTIER[b].push(d4,d5))

Object.assign(MODTIER,{siphon:["crits heal 10 HP","crits heal 15 HP"],steady:["timing bar 80% slower","timing bar 120% slower"],autoaim:["quick strikes have a 30% crit chance","quick strikes always crit"],
 recon:["the first 2 questions get a wrong answer crossed out","the first 3 questions get one crossed out"],hype:["$30 per 10 answer combo","$45 per 10 answer combo"],bossbreaker:["+50% damage against bosses","+75% damage against bosses"],
 treasure:["Golden Gremlins 3x as often","Golden Gremlins 4x as often"],netsaver:["75% chance to recover the net","failed throws always give the net back"],clinicpass:["triple wound-heal rewards","quadruple wound-heal rewards"],
 passboost:["+50% Sprint Pass progress","+75% Sprint Pass progress"],coffeemaker:["2 free Coffees a day"],rested:["bonus on your first 40 answers a day","bonus on your first 60 answers a day"],
 bigbounty:["triple Elite rewards","quadruple Elite rewards"],luckystreak:["hot streak bonuses at 3, 7, and 15"]})

/* Learning mods: 20 new lines with Mk II to V, built around Power Drills, Quiz Night, and the East District modes */
[["drillpay","Drill Pay",300,lv=>"$"+3*lv+" per right answer in Power Drills"],["lockbonus","Lock Smith",350,lv=>"$"+10*lv+" every time a question locks in"],
 ["comboking","Combo King",400,lv=>"+"+lv+" XP per combo step in Power Drills"],["quizhost","Prime Time",350,lv=>"+"+25*lv+"% Quiz Night payout"],
 ["quizdd","Double Down",300,lv=>"Daily Double bets go $"+200*lv+" higher"],["nightowl","Night Owl",250,lv=>"$"+20*lv+" for every Lights Out"],
 ["earlybird","Early Bird",250,lv=>"+"+50*lv+"% Reveille XP"],["assessor","Assessor",300,lv=>"+"+3*lv+" XP per right answer in assessments and weak-spot drills"],
 ["briefer","Briefer",300,lv=>"+"+30*lv+"% Briefing Room XP"],["survivor","Second Breath",400,lv=>"Survival hearts come back every "+(8-Math.min(3,lv))+" right in a row"],
 ["extraheart","Kevlar Heart",600,lv=>"+"+Math.floor((lv+1)/2)+" Survival heart"+(lv>=3?"s":"")],["timebank","Timekeeper",300,lv=>"+"+2*lv+" seconds per Survival question"],
 ["survpay","Hazard Pay",350,lv=>"+"+30*lv+"% Survival payout"],["shockpay","Hard Lessons",300,lv=>"$"+25*lv+" when you fix a sure-and-wrong miss"],
 ["tutor","Good Student",200,lv=>"$"+10*lv+" every time someone on base teaches you"],["scoutluck","Scout Sense",300,lv=>"Scout misses keep your combo, and scouts pay +"+2*lv+" XP"],
 ["chestluck","Quartermaster",400,lv=>"+"+3*lv+"% jackpot chest chance after drills"],["reportin","Report In",250,lv=>"$"+10*lv+" on your first Power Drill each day"],
 ["momentum","Momentum",350,lv=>"$"+15*lv+" per drill-streak day after each drill (up to 5 days)"],["mxbonus","Mission Focus",400,lv=>"+$"+40*lv+" when you finish the daily lock-in mission"]]
 .forEach(([k,n,price,f])=>{const d1=f(1)
MODS[k]={n,price,d:d1[0].toUpperCase()+d1.slice(1)+"."}
MODTIER[k]=[2,3,4,5].map(lv=>f(lv))})

const ROMAN=["","","II","III","IV","V"],TIERX=[0,1,2,3.5,5.5,8]

Object.keys(MODTIER).forEach(b=>MODTIER[b].forEach((d,i)=>{const lv=i+2
MODS[b+lv]={n:MODS[b].n+" Mk "+ROMAN[lv],price:Math.round(MODS[b].price*TIERX[lv]),d:"Upgrade: "+d+".",base:b,lv,needs:lv===2?b:b+(lv-1)}
MODC[b+lv]=MODC[b]}))

Object.keys(MODS).forEach(k=>{if(!MODC[k])MODC[k]=pick(["#38bdf8","#4ade80","#facc15","#f472b6","#fb923c","#a78bfa","#f87171","#a5f3fc"])})

if(!st.mods)st.mods={own:[],off:[]}

const modActive=k=>st.mods.own.includes(k)&&!st.mods.off.includes(k)

const modLv=b=>{for(let l=5
l>=2
l--)if(modActive(b+l))return l
return modActive(b)?1:0}

const modOn=k=>modLv(k)>0

const odMax=()=>{const l=modLv("overcharge")
return l>=5?2:l>=2?3:l?4:5}


/* ================= HAPPY HOUR: two surprise 20 minute windows a day of 2x XP and per diem ================= */
function hhWindows(d){let h=97
for(const c of (d||today()))h=(h*131+c.charCodeAt(0))>>>0
return[8*60+h%300,15*60+(Math.floor(h/512))%360]}
function happy(){const n=new Date(),m=n.getHours()*60+n.getMinutes(),w=hhWindows()
const s=w.find(x=>m>=x&&m<x+20)
return s!=null?{on:true,left:s+20-m}:{on:false,next:w.find(x=>x>m)}}
const hhMult=()=>happy().on?2:1

const fmtMin=m=>new Date(2000,0,1,0,m).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})

let hhWas=happy().on

setInterval(()=>{const on=happy().on
if(on&&!hhWas){toast("HAPPY HOUR! 2x XP and per diem for the next 20 minutes.")
sfx.rank()}hhWas=on
try{updHud()}catch(e){}},30000)


/* ================= CHECK-INS: three visits a day, at least 2 hours apart, pay a bonus ================= */
function checkIn(){const t=today(),now=Date.now()
if(!st.chk||st.chk.d!==t){st.chk={d:t,n:0,last:0,paid:false}
if(modOn("coffeemaker")){st.items.coffee+=modLv("coffeemaker")
setTimeout(()=>toast("Coffee Maker: a fresh Coffee is in your rucksack."),2200)}}
  if(now-st.chk.last>=2*3600e3){st.chk.n++
st.chk.last=now
save()
if(st.chk.n>1&&st.chk.n<3)setTimeout(()=>toast("Check-in "+st.chk.n+" of 3 today. One more visit after "+fmtMin(new Date(now+2*3600e3).getHours()*60+new Date(now+2*3600e3).getMinutes())+" pays $100 and a Master net."),1500)}
  if(st.chk.n>=3&&!st.chk.paid){st.chk.paid=true
st.cash+=100
st.items.mnet++
save()
setTimeout(()=>{toast("Third check-in today: +$100 and a Master net!")
sfx.rank()
confetti()},1500)}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){setTimeout(()=>{try{mxNudge()}catch(e){}},800)
checkIn()
lifeTick()
updHud()}})


/* ================= SUPPLY DROPS and SO CLOSE nudges after battles ================= */
function supplyDrop(){const r=Math.random()

  if(r<.35){const n=40+Math.floor(Math.random()*81)
st.cash+=n
return"$"+n+" in per diem"}
  if(r<.55){st.items.intel+=2
st.items.wingman++
return"2 Intel reports and a Wingman call"}
  if(r<.7){st.items.mnet++
return"a Master net"}
  if(r<.85){return"a care package: "+openCare().t}
  st.coupon=true
return"a Mod coupon: 40% off your next Mod at the BX"}
function soClose(){const out=[]

  dailyList().forEach(m=>{if(!st.day.claimed.includes(m.k)&&m.cur<m.goal&&m.goal-m.cur<=Math.max(3,Math.ceil(m.goal*.3)))out.push((m.goal-m.cur)+" more for the daily order “"+m.t+"” (+$"+m.cash+")")})

  if(st.dutyDay!==today()&&st.day.ans<DUTY_N)out.push((DUTY_N-st.day.ans)+" more answers to report for duty (streak day "+(st.streak.n||1)+")")

  try{bounties().forEach(bt=>{if(!st.bnt.done.includes(bt.id)&&bt.cur<bt.goal&&bt.goal-bt.cur<=Math.max(2,Math.ceil(bt.goal*.3)))out.push((bt.goal-bt.cur)+" more for the bounty “"+bt.t+"”")})}catch(e){}
  const pt=passTier()
if(pt<PASS.length){const left=(pt+1)*PASS_STEP-(st.pass.xp||0)
if(left<=100)out.push(left+" XP to Sprint Pass tier "+(pt+1)+": "+PASS[pt].t)}
  const hh=happy()
if(hh.on)out.unshift("Happy Hour: 2x XP and per diem for "+hh.left+" more minutes")

  return out.slice(0,3)}

/* ================= THE SPIRE: a roguelite climb (Slay the Spire map, Balatro-style Doctrines, Hades-style meta progression) =================
   Every answer still feeds readiness and the Clinic. Questions mix chapters (interleaving)
 elites and the boss target your weakest chapters. */
if(!st.spire)st.spire={runs:0,best:0,wins:0,comm:0,perks:{}}

const DOCS={
 chain:{n:"Chain of Command",d:"+3 damage for every right answer in a row this fight."},interleave:{n:"Interleaver",d:"+60% damage when a question comes from a different chapter than the last one."},
 weakpoint:{n:"Weak Point Doctrine",d:"Questions from your 3 weakest chapters deal double damage."},glass:{n:"Glass Cannon",d:"Deal double damage. Take 50% more."},
 first:{n:"First Strike",d:"Your first right answer each fight deals triple damage."},medic:{n:"Combat Medic",d:"Every right answer heals 3 HP."},
 ironclad:{n:"Ironclad",d:"Take 40% less damage."},qm:{n:"Quartermaster",d:"+2 gold per right answer."},
 speed:{n:"Speed Run",d:"A right answer within 5 seconds deals +80% damage."},overtime:{n:"Overtime",d:"Every 4th right answer in a fight is a critical (x3)."},
 ward:{n:"Mirror Ward",d:"Your first wrong answer each fight does no damage to you."},numbers:{n:"Numbers Game",d:"Questions with a number in the answer deal double damage."},
 veteran:{n:"Veteran",d:"+3 damage for every fight won this run."},hoarder:{n:"Hoarder",d:"+1 damage for every 15 gold you hold."},
 laststand:{n:"Last Stand",d:"Below 30% HP, deal double damage."},recon:{n:"Recon",d:"The first question of each fight has one wrong answer crossed out."},
 vamp:{n:"Vampiric",d:"Critical hits heal 8 HP."},discipline:{n:"Discipline",d:"Win a fight with zero misses: heal 15 HP and +10 gold."},
 tempo:{n:"Tempo",d:"+4% damage for every question answered this run, up to +100%."},blessing:{n:"Chaplain's Blessing",d:"+25 max HP right away, and heal to full."}}

const PERKS={hp:{n:"Field conditioning",d:"+10 max HP at the start of every run.",cost:[3,6,9]},gold:{n:"Advance pay",d:"+30 starting gold.",cost:[4,8]},
 startdoc:{n:"Doctrine in your pocket",d:"Start every run with a random Doctrine.",cost:[10]},choice:{n:"Wider options",d:"Choose from 4 Doctrines instead of 3.",cost:[12]},
 reroll:{n:"Second opinion",d:"One free Doctrine reroll per run.",cost:[8]},rest:{n:"Better racks",d:"Rest sites heal 60% instead of 40%.",cost:[6]}}

const SPF=9
let sp=null

const spHas=k=>sp&&sp.docs.includes(k)

const weak3=()=>ROUTE.filter(c=>c).sort((a,b)=>knowReady(a)-knowReady(b)).slice(0,3)

const spPool=()=>ITEMS.filter(i=>!i.off&&i.ch&&(i.kind==="m"||(i.wrong&&i.wrong.length))&&!/^(yes|no)\b/i.test(i.a))

function spPick(n,mode){const w3=weak3(),pool=spPool()
let src=pool

  if(mode==="elite")src=pool.filter(i=>w3.includes(i.ch)||st.w[i.id])
if(mode==="boss")src=pool.filter(i=>w3.includes(i.ch)||st.w[i.id]||(st.hist[i.id]||"").endsWith("0"))
if(src.length<n)src=pool

  return src.map(i=>({i,w:(1.2-itemScore(i.id))+Math.random()})).sort((a,b)=>b.w-a.w).slice(0,n*3).map(x=>x.i).sort(()=>Math.random()-.5).slice(0,n)}
function spChoices(f){if(f===SPF)return["boss"]
if(f===SPF-1)return["rest"]
if(f===5)return["treasure"]
if(f===1)return["fight","event"]
return shuffle(["fight","elite","event","shop","fight","rest"]).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3)}
const NODE={fight:["Fight","Mixed questions from every chapter. Gold."],elite:["Elite","Your weakest chapters and wounds. Gold plus a Doctrine."],event:["? Unknown","Could be anything."],
 shop:["Supply tent","Spend gold on Doctrines and healing."],rest:["Rest site","Heal, or train for more max HP."],treasure:["Treasure","A free Doctrine."],boss:["The Gremlin General","The final exam of the Spire."]}

function startSpire(){const P=st.spire.perks
const mh=60+10*(P.hp||0)
sp={f:1,hp:mh,maxhp:mh,gold:20+30*(P.gold||0),docs:[],qn:0,wins:0,elites:0,lastCh:null,rerolls:P.reroll?1:0,phase:"map",choices:spChoices(1),log:[]}

  if(P.startdoc){sp.docs.push(pick(Object.keys(DOCS).filter(k=>k!=="blessing")))}st.spire.runs++
save()
sfx.enc()
openScreen(renderSpire)}
function spOffer(n){return shuffle(Object.keys(DOCS).filter(k=>!sp.docs.includes(k))).slice(0,n||(3+(st.spire.perks.choice?1:0)))}
function spTaunt(){const s=st.spire,w=weak3()[0],dl=dayDiff(today(),TEST)

  if(s.wins>0)return `You've beaten me ${s.wins} time${s.wins>1?"s":""}. Doesn't matter. The real test is in ${dl>0?dl+" days":"hours"}, and ${chNm(w)} is still your weakest chapter.`

  if(s.runs>1)return `Run number ${s.runs}. Back again? Last time you fell on floor ${s.lastFloor||1}. ${chNm(w)} is your weak spot, and I know it.`

  return `So you're the one climbing my Spire. Nobody gets past the General without knowing their AFH 1. Your weakest chapter is ${chNm(w)}. I'll be asking about it.`}
function spEnter(type){sp.node=type

  if(type==="fight"||type==="elite"||type==="boss"){const f=sp.f,el=type==="elite",bo=type==="boss"
const foe=bo?{n:"The Gremlin General",seed:4711,col:"#B22234",boss:true}:el?Object.assign(newFoe(false),{boss:true}):newFoe(false)
if(el)foe.n="Elite "+foe.n

    const hp=bo?150:el?50+5*f:26+4*f
sp.fight={foe,hp,max:hp,atk:bo?16:el?10+f:6+f,qs:spPick(bo?18:el?10:8,type),qi:0,streak:0,rights:0,misses:0,firstDone:false,warded:false,type}
sp.phase="fight"
spNextQ()}
  else if(type==="event")spEvent()
else if(type==="shop"){sp.shop=spOffer(3)
sp.phase="shop"}else if(type==="rest")sp.phase="rest"
else if(type==="treasure"){sp.offer=spOffer()
sp.offerWhy="Treasure room"
sp.phase="offer"}
  renderSpire()}
function spNextQ(){const F=sp.fight
if(F.qi>=F.qs.length){F.qs=F.qs.concat(spPick(6,F.type))}const it=F.qs[F.qi]
F.q=makeQ(it,true,true)
F.removed=[]

  if(spHas("recon")&&F.qi===0&&F.q.opts.length>2){const w=F.q.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0)
F.removed=[pick(w)]}F.t0=Date.now()
F.ans=null}
function spAnswer(k){const F=sp.fight,q=F.q,it=q.it,ok=q.opts[k].ok,ms=Date.now()-F.t0
F.ans=k
sp.qn++
record(it.id,ok)

  if(ok){F.streak++
F.rights++
let dmg=10,mult=1,crit=false
if(spHas("chain"))dmg+=3*(F.streak-1)
if(spHas("veteran"))dmg+=3*sp.wins
if(spHas("hoarder"))dmg+=Math.floor(sp.gold/15)

    if(spHas("interleave")&&sp.lastCh!=null&&it.ch!==sp.lastCh)mult*=1.6
if(spHas("weakpoint")&&weak3().includes(it.ch))mult*=2
if(spHas("glass"))mult*=2
if(spHas("first")&&!F.firstDone)mult*=3

    if(spHas("speed")&&ms<5000)mult*=1.8
if(spHas("numbers")&&/\d/.test(it.a))mult*=2
if(spHas("laststand")&&sp.hp<sp.maxhp*.3)mult*=2
if(spHas("tempo"))mult*=1+Math.min(1,.04*sp.qn)

    if(spHas("overtime")&&F.rights%4===0){mult*=3
crit=true}F.firstDone=true
const d=Math.round(dmg*mult)
F.hp-=d
F.last=(crit?"CRITICAL! ":"")+d+" damage"

    if(spHas("medic"))sp.hp=Math.min(sp.maxhp,sp.hp+3)
if(crit&&spHas("vamp"))sp.hp=Math.min(sp.maxhp,sp.hp+8)
if(spHas("qm"))sp.gold+=2
gainXP(6)
sfx.ok(F.streak)
popText(crit?"CRIT "+d:String(d),crit?"var(--gold)":"var(--ink)")}
  else{F.streak=0
F.misses++
let d=F.atk
if(spHas("glass"))d=Math.round(d*1.5)
if(spHas("ironclad"))d=Math.round(d*.6)
if(spHas("ward")&&!F.warded){F.warded=true
d=0}sp.hp-=d
F.last=d?"You took "+d+" damage":"Mirror Ward blocked the hit"
sfx.no()
if(d)popText("-"+d+" HP","var(--bad)")}
  sp.lastCh=it.ch
save()
renderSpire()
const ar=$(".arena")
if(ar)ar.classList.add(ok?"hitstop":"miss")
if(ar&&ok)setTimeout(()=>ar.classList.remove("hitstop"),90)}
function spAfterAnswer(){const F=sp.fight

  if(sp.hp<=0)return spEnd(false)

  if(F.hp<=0){sp.wins++
const t=F.type
if(t==="elite")sp.elites++
if(t==="boss")return spEnd(true)

    let g=t==="elite"?30:15
if(F.misses===0&&spHas("discipline")){sp.hp=Math.min(sp.maxhp,sp.hp+15)
g+=10}sp.gold+=g
sp.lastGold=g
sfx.win()

    if(t==="elite"){sp.offer=spOffer()
sp.offerWhy="Elite defeated: +"+g+" gold"
sp.phase="offer"}else{sp.phase="won"}renderSpire()
return}
  F.qi++
spNextQ()
renderSpire()}
function spAdvance(){sp.f++
sp.choices=spChoices(sp.f)
sp.phase="map"
renderSpire()
window.scrollTo(0,0)}
function spTakeDoc(k){if(k==="blessing"){sp.maxhp+=25
sp.hp=sp.maxhp}if(sp.docs.length>=6){sp.pendingDoc=k
sp.phase="replace"
return renderSpire()}sp.docs.push(k)
tone(880,.08)
spAdvance()}
function spEvent(){const r=Math.random()

  if(r<.18){sp.gold+=25
sp.ev={t:"Supply cache",d:"You find an unguarded pallet. +25 gold."}}
  else if(r<.34){const h=Math.round(sp.maxhp*.3)
sp.hp=Math.min(sp.maxhp,sp.hp+h)
sp.ev={t:"Field medic",d:"Doc Hayes patches you up. +"+h+" HP."}}
  else if(r<.52){sp.ev={t:"Mystery Gremlin",d:"A gremlin offers a bet: answer one question. Right: +40 gold. Wrong: -20 gold.",bet:true}}
  else if(r<.68){sp.offer=spOffer(3)
sp.offerWhy="The Chaplain offers guidance"
sp.phase="offer"
return}
  else if(r<.84){sp.ev={t:"IG snap inspection",d:"Three rapid questions. Each right: +10 gold. Each wrong: -8 HP.",ig:3}}
  else{sp.ev={t:"Ambush!",d:"It was a trap. Gremlins everywhere.",ambush:true}}
  sp.phase="event"}
function spEnd(won){const s=st.spire,floors=won?SPF:sp.f-1
const comm=floors+sp.elites*2+(won?10:0)
s.comm+=comm
s.best=Math.max(s.best,floors)
s.lastFloor=sp.f
if(won)s.wins++

  const cash=floors*8+(won?120:0)
gainCash(cash)
if(won){confetti()
sfx.rank()}save()
sp.phase="end"
sp.result={won,floors,comm,cash}
renderSpire()}
function spBar(v,m,cls){return `<div class="fbar ${cls||""}"><i style="width:${Math.max(0,Math.min(100,v/m*100))}%"></i></div>`}
function renderSpire(){
  if(!sp){const s=st.spire,P=s.perks
view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">The Spire</h1>${backBtn("Exit")}</div>
    <div class="win small">A roguelite climb through ${SPF} floors. Choose your path: fights, elites, mystery rooms, supply tents, rest sites. Collect Doctrines, run-only powers that stack in wild ways. At the top waits the Gremlin General. Fall, and you keep your Commendations to buy permanent upgrades. Every answer counts toward your real readiness.</div>
    <div class="win" style="display:grid
grid-template-columns:repeat(4,1fr)
gap:6px
text-align:center"><div><div class="lbl">Runs</div><div class="pix">${s.runs}</div></div><div><div class="lbl">Best</div><div class="pix">F${s.best}</div></div><div><div class="lbl">Wins</div><div class="pix">${s.wins}</div></div><div><div class="lbl">Medals</div><div class="pix" style="color:var(--gold)">${s.comm}</div></div></div>
    <button class="btn gold wide" id="spgo">Begin the climb</button>
    <div class="win stack" style="gap:0"><div class="lbl">Quartermaster: permanent upgrades (Commendations)</div>${Object.keys(PERKS).map(k=>{const p=PERKS[k],lv=P[k]||0,max=p.cost.length,c=p.cost[lv]
return lrow(p.n+(max>1?" "+lv+"/"+max:""),p.d,lv>=max?`<span class="chip good">Max</span>`:`<button class="btn sm ${s.comm>=c?"gold":""}" data-perk="${k}" ${s.comm>=c?"":"disabled"}>${c} medals</button>`)}).join("")}</div>
    <div class="win stack" style="gap:0"><div class="lbl">Doctrines you can find</div>${Object.values(DOCS).map(d=>lrow(d.n,d.d,"")).join("")}</div></div>`

    wireBack()
$("#spgo").onclick=startSpire
view.querySelectorAll("[data-perk]").forEach(b=>b.onclick=()=>{const k=b.dataset.perk,lv=P[k]||0,c=PERKS[k].cost[lv]
if(s.comm<c)return
s.comm-=c
P[k]=lv+1
save()
sfx.cash()
renderSpire()})
return}
  const docsHTML=sp.docs.length?`<div class="row" style="gap:4px">${sp.docs.map(k=>`<span class="chip gold" title="${esc(DOCS[k].d)}">${esc(DOCS[k].n)}</span>`).join("")}</div>`:`<div class="small muted">No Doctrines yet.</div>`

  const hud=`<div class="win" style="display:grid
grid-template-columns:auto 1fr auto
gap:8px
align-items:center"><span class="lbl">HP</span>${spBar(sp.hp,sp.maxhp,sp.hp<sp.maxhp*.3?"low":"hpg")}<span class="small">${Math.max(0,sp.hp)}/${sp.maxhp} &middot
 <b style="color:var(--gold)">${sp.gold}g</b></span></div>`

  let body=""

  if(sp.phase==="map"){const fl=Array.from({length:SPF},(_,i)=>SPF-i)

    body=`<div class="win"><div class="spmap">${fl.map(n=>`<div class="spfl ${n===sp.f?"cur":n<sp.f?"done":""}"><span class="lbl">F${n}</span><span>${n===SPF?"BOSS":n===SPF-1?"Rest":n===5?"Treasure":n<sp.f?"cleared":n===sp.f?"you are here":"?"}</span></div>`).join("")}</div></div>
     <div class="lbl">Floor ${sp.f}: choose your path</div><div class="opts">${sp.choices.map(c=>`<button class="opt spnode" data-node="${c}"><span class="k">${NODE[c][0][0]}</span><span><b>${NODE[c][0]}</b><br><span class="small muted">${NODE[c][1]}</span></span></button>`).join("")}</div>`}
  if(sp.phase==="fight"){const F=sp.fight,q=F.q,done=F.ans!=null

    body=`<div class="bt stack"><div class="arena ${F.type==="boss"?"boss":F.type==="elite"?"tint-boss ar-bunker":"ar-"+(["flightline","fob","jungle","canyon","storm","hangar","moon","volcano"][sp.f%8])}"><div class="crest">FLOOR ${sp.f} &middot
 ${F.type.toUpperCase()}</div><div class="arena-floor"></div>
      ${F.type==="boss"&&F.qi===0&&!done?`<div class="taunt">“${esc(spTaunt())}”</div>`:""}
      <div class="foe-spot"><div class="fhud"><div class="lvd"><span>${sp.f}</span></div><div class="fbars">${spBar(F.hp,F.max)}</div></div><canvas id="spFoe" width="96" height="96"></canvas><div class="fname">${esc(F.foe.n)}</div></div>
      <div class="hero-spot"><canvas id="spHero" width="64" height="64"></canvas></div>${F.streak>1?`<div class="combo">x${F.streak} STREAK</div>`:""}</div>
      <div class="slab">${esc(q.q)}</div>
      <div class="opts orbs">${q.opts.map((o,k)=>{let c=""
if(done){if(o.ok)c="ok"
else if(k===F.ans)c="no"}else if(F.removed.includes(k))c="gone"
return `<button class="opt orbopt ${c}" data-sk="${k}" ${done?"disabled":""}><span class="orb" style="color:${(ORBSK[st.orbs]||ORBSK.elemental).c[k%4]}">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>
      ${done?`<div class="why ${q.opts[F.ans].ok?"ok":"no"}"><b>${esc(F.last)}.</b> ${explainHTML(q,F.ans)||((q.opts[F.ans].ok?"":"Answer: "+esc(q.opts.find(o=>o.ok).t)+". ")+esc(q.why||""))}</div><button class="btn gold wide" id="spn">${F.hp<=0?"Victory":sp.hp<=0?"You fell":"Next"}</button>`:""}</div>`}
  if(sp.phase==="won")body=`<div class="win stack" style="text-align:center"><h2 class="pix" style="font-size:12px
color:var(--good)">Fight won</h2><p class="muted" style="margin:0">+${sp.lastGold} gold.</p><button class="btn gold wide" id="spadv">Continue the climb</button></div>`

  if(sp.phase==="offer")body=`<div class="win stack"><h2 class="pix" style="font-size:12px
color:var(--gold)">${esc(sp.offerWhy)}</h2><div class="small muted">Pick one Doctrine. They last this run only and stack with each other.</div>
    <div class="opts">${sp.offer.map(k=>`<button class="opt" data-doc="${k}"><span class="k">+</span><span><b>${esc(DOCS[k].n)}</b><br><span class="small muted">${esc(DOCS[k].d)}</span></span></button>`).join("")}</div>
    <div class="row">${sp.rerolls>0?`<button class="btn sm" id="sprr">Reroll (${sp.rerolls})</button>`:""}<button class="btn sm" id="spskip">Skip</button></div></div>`

  if(sp.phase==="replace")body=`<div class="win stack"><h2 class="pix" style="font-size:12px">Doctrine slots full (6)</h2><div class="small muted">Tap one to swap out for ${esc(DOCS[sp.pendingDoc].n)}, or keep your set.</div><div class="opts">${sp.docs.map((k,i)=>`<button class="opt" data-rep="${i}"><span class="k">X</span><span><b>${esc(DOCS[k].n)}</b><br><span class="small muted">${esc(DOCS[k].d)}</span></span></button>`).join("")}</div><button class="btn wide" id="spkeep">Keep my set</button></div>`

  if(sp.phase==="shop")body=`<div class="win stack"><h2 class="pix" style="font-size:12px">Supply tent</h2>${sp.shop.map(k=>lrow(DOCS[k].n,DOCS[k].d,`<button class="btn sm ${sp.gold>=60?"gold":""}" data-sdoc="${k}" ${sp.gold>=60?"":"disabled"}>60g</button>`)).join("")}${lrow("Field dressing","Heal 25 HP.",`<button class="btn sm ${sp.gold>=30?"gold":""}" id="spheal" ${sp.gold>=30?"":"disabled"}>30g</button>`)}<button class="btn gold wide" id="spadv">Leave the tent</button></div>`

  if(sp.phase==="rest"){const pct=st.spire.perks.rest?.6:.4
body=`<div class="win stack"><h2 class="pix" style="font-size:12px">Rest site</h2><div class="small muted">Choose one.</div><button class="btn gold wide" id="sprest">Sleep: heal ${Math.round(pct*100)}% (${Math.round(sp.maxhp*pct)} HP)</button><button class="btn wide" id="sptrain">Train: +8 max HP</button></div>`}
  if(sp.phase==="event"){const E=sp.ev
body=`<div class="win stack"><h2 class="pix" style="font-size:12px
color:var(--gold)">${esc(E.t)}</h2><p style="margin:0">${esc(E.d)}</p>${E.bet?`<button class="btn gold wide" id="spbet">Take the bet</button><button class="btn wide" id="spadv">Walk away</button>`:E.ig?`<button class="btn gold wide" id="spig">Stand for inspection</button>`:E.ambush?`<button class="btn gold wide" id="spamb">Fight!</button>`:`<button class="btn gold wide" id="spadv">Continue</button>`}</div>`}
  if(sp.phase==="mini"){const M=sp.mini,q=M.q,done=M.ans!=null
body=`<div class="win stack"><div class="lbl">${esc(M.title)}</div><div class="slab">${esc(q.q)}</div><div class="opts">${q.opts.map((o,k)=>{let c=""
if(done){if(o.ok)c="ok"
else if(k===M.ans)c="no"}return `<button class="opt ${c}" data-mk="${k}" ${done?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>${done?`<div class="why ${q.opts[M.ans].ok?"ok":"no"}">${esc(M.msg)} </div>${explainHTML(q,M.ans)}<button class="btn gold wide" id="spmn">Next</button>`:""}</div>`}
  if(sp.phase==="end"){const R=sp.result
body=`<div class="win stack" style="text-align:center"><h1 class="pix" style="font-size:16px
color:${R.won?"var(--gold)":"var(--bad)"}">${R.won?"The General falls!":"You fell on floor "+sp.f}</h1>
    <p class="muted" style="margin:0">${R.won?"You conquered the Spire. The General will remember this.":"“See you next run,” the General smirks. Every fall still pays: you keep your Commendations."}</p>
    <table class="br" style="text-align:left"><tr><td>Floors cleared</td><td>${R.floors}/${SPF}</td></tr><tr><td>Elites beaten</td><td>${sp.elites}</td></tr><tr><td>Questions answered</td><td>${sp.qn}</td></tr><tr><td>Commendations</td><td>+${R.comm}</td></tr><tr><td>Per diem</td><td>+$${R.cash}</td></tr></table>
    <button class="btn gold wide" id="spagain">Climb again</button><button class="btn wide" id="spout">Back to the Spire</button></div>`}
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="spx">${sp.phase==="end"?"Exit":"Abandon"}</button><span class="lbl">The Spire &middot
 Run ${st.spire.runs}</span></div>${sp.phase!=="end"?hud+docsHTML:""}${body}</div>`

  const on=(s,f)=>{const e=$(s)
if(e)e.onclick=f}

  on("#spx",()=>{if(sp.phase==="end"){sp=null
return openScreen(renderSpire)}if(Date.now()-(sp.armed||0)>3000){sp.armed=Date.now()
toast("Tap Abandon again to end the run. You keep Commendations for floors cleared.")
return}spEnd(false)})

  view.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>spEnter(b.dataset.node))

  view.querySelectorAll("[data-sk]:not([disabled])").forEach(b=>{if(!sp.fight.removed.includes(+b.dataset.sk))b.onclick=()=>spAnswer(+b.dataset.sk)})

  view.querySelectorAll("[data-doc]").forEach(b=>b.onclick=()=>spTakeDoc(b.dataset.doc))

  view.querySelectorAll("[data-rep]").forEach(b=>b.onclick=()=>{sp.docs[+b.dataset.rep]=sp.pendingDoc
sp.pendingDoc=null
spAdvance()})

  view.querySelectorAll("[data-sdoc]").forEach(b=>b.onclick=()=>{if(sp.gold<60)return
sp.gold-=60
const k=b.dataset.sdoc
sp.shop=sp.shop.filter(x=>x!==k)
if(k==="blessing"){sp.maxhp+=25
sp.hp=sp.maxhp}if(sp.docs.length<6)sp.docs.push(k)
sfx.cash()
renderSpire()})

  on("#spheal",()=>{if(sp.gold<30)return
sp.gold-=30
sp.hp=Math.min(sp.maxhp,sp.hp+25)
sfx.cash()
renderSpire()})

  on("#spn",spAfterAnswer)
on("#spadv",spAdvance)
on("#spskip",spAdvance)
on("#spkeep",()=>{sp.pendingDoc=null
spAdvance()})

  on("#sprr",()=>{sp.rerolls--
sp.offer=spOffer()
renderSpire()})

  on("#sprest",()=>{sp.hp=Math.min(sp.maxhp,sp.hp+Math.round(sp.maxhp*(st.spire.perks.rest?.6:.4)))
sfx.win()
spAdvance()})
on("#sptrain",()=>{sp.maxhp+=8
sp.hp+=8
sfx.win()
spAdvance()})

  on("#spamb",()=>spEnter("fight"))

  const mini=(title,n,onAns)=>{const qs=spPick(n,"fight")
let i=0
const next=()=>{if(i>=qs.length){spAdvance()
return}sp.mini={title:title+(n>1?" ("+(i+1)+"/"+n+")":""),q:makeQ(qs[i],true,true),ans:null,onAns}
sp.phase="mini"
renderSpire()}
sp.miniNext=()=>{i++
next()}
next()}

  on("#spbet",()=>mini("Mystery Gremlin bet",1,ok=>{sp.gold=Math.max(0,sp.gold+(ok?40:-20))
return ok?"You win the bet. +40 gold.":"The gremlin cackles. -20 gold."}))

  on("#spig",()=>mini("IG snap inspection",3,ok=>{if(ok)sp.gold+=10
else sp.hp-=8
return ok?"Outstanding. +10 gold.":"Finding noted. -8 HP."}))

  view.querySelectorAll("[data-mk]:not([disabled])").forEach(b=>b.onclick=()=>{const M=sp.mini,k=+b.dataset.mk,ok=M.q.opts[k].ok
M.ans=k
record(M.q.it.id,ok)
sp.qn++
M.msg=M.onAns(ok)
ok?sfx.ok(1):sfx.no()
save()
renderSpire()})

  on("#spmn",()=>{if(sp.hp<=0)return spEnd(false)
sp.miniNext()})

  on("#spagain",()=>{sp=null
startSpire()})
on("#spout",()=>{sp=null
openScreen(renderSpire)})

  if(sp.phase==="fight"){const F=sp.fight
const fc=$("#spFoe")
if(fc)drawMonster(fc,F.foe.seed,F.foe.col,F.foe.boss)
const hc=$("#spHero")
if(hc){const g=hc.getContext("2d")
g.imageSmoothingEnabled=false
const o=cx
cx=g
try{drawPlayer(0,0,4,"right",0)}finally{cx=o}}}}

/* ================= INSPECTION DESK: Papers, Please for the PFE ================= */
if(!st.desk)st.desk={best:0,shifts:0}

const deskNames=["A1C Brooks","SrA Kim","SSgt Ortega","TSgt Lin","Amn Wallace","SrA Nguyen","MSgt Diaz","A1C Patel","SSgt Holt","SrA Moreno"]

function deskChapters(){let h=5
for(const c of today())h=(h*37+c.charCodeAt(0))>>>0
const R=rng(h)
return shuffle(ROUTE.filter(c=>c)).sort(()=>R()-.5).slice(0,4)}
function deskDoc(){const chs=deskChapters(),pool=spPool().filter(i=>chs.includes(i.ch)&&i.q.length<110&&i.a.length<90&&i.wrong&&i.wrong.length)
const lines=shuffle(pool).slice(0,3)

  const forged=Math.random()<.55?Math.floor(Math.random()*3):-1
return{from:pick(deskNames),lines:lines.map((it,i)=>({it,t:stmt(it.q,i===forged?pick(it.wrong):it.a),fake:i===forged})),forged,stamp:null,pickLine:false}}
let dk=null

function startDesk(){dk={docs:Array.from({length:8},deskDoc),i:0,cit:0,pay:0,right:0,t0:Date.now(),limit:150}
openScreen(renderDesk)
dk.tick=setInterval(()=>{if(!dk||dk.over){clearInterval(dk&&dk.tick)
return}const e=$("#dkclock")
const left=Math.max(0,dk.limit-Math.floor((Date.now()-dk.t0)/1000))
if(e)e.textContent=left+"s"
if(left<=0)deskEnd("Time's up. The line backs out the door.")},500)}
function deskEnd(why){if(!dk||dk.over)return
dk.over=true
clearInterval(dk.tick)
st.desk.shifts++
st.desk.best=Math.max(st.desk.best,dk.right)
gainCash(dk.pay)
save()
dk.why=why
renderDesk()}
function deskJudge(approve,line){const D=dk.docs[dk.i]
let ok,msg

  if(approve){ok=D.forged<0
if(ok){D.lines.forEach(l=>{})
msg="Correct. Every fact checks out."}else{const L=D.lines[D.forged]
record(L.it.id,false)
msg="Citation! Line "+(D.forged+1)+" was forged. The real answer: "+L.it.a+"."}}
  else{const L=D.lines[line]
ok=D.forged===line
if(ok){record(L.it.id,true)
msg="Forgery caught. The real answer: "+L.it.a+"."}else{record(L.it.id,false)
msg=D.forged<0?"Citation! That document was clean. "+L.t+" is correct.":"Citation! You flagged the wrong line. Line "+(D.forged+1)+" was the forgery: the real answer is "+D.lines[D.forged].it.a+"."}}
  D.stamp=approve?"APPROVED":"DENIED"
D.ok=ok
D.msg=msg
if(ok){dk.right++
dk.pay+=approve?8:12
gainXP(10)
sfx.ok(dk.right)}else{dk.cit++
sfx.no()}save()
renderDesk()}
function renderDesk(){
  if(!dk){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Inspection Desk</h1>${backBtn("Exit")}</div>
    <div class="win small">Glory to the Orderly Room. Memos cross your desk, each with three AFH 1 facts. Some are forged: one fact is subtly wrong, exactly like a PFE trap answer. <b>Approve</b> clean memos. <b>Deny</b> forgeries and point to the forged line. 8 memos, 150 seconds, and 3 citations gets you written up.</div>
    <div class="win small">Today's inbox: ${deskChapters().map(c=>"Ch "+c+" "+esc(chNm(c))).join(", ")}. The inbox changes every day.</div>
    <div class="win" style="display:grid
grid-template-columns:1fr 1fr
gap:6px
text-align:center"><div><div class="lbl">Shifts</div><div class="pix">${st.desk.shifts}</div></div><div><div class="lbl">Best shift</div><div class="pix">${st.desk.best}/8</div></div></div>
    <button class="btn gold wide" id="dkgo">Start your shift</button></div>`
wireBack()
$("#dkgo").onclick=startDesk
return}
  if(dk.over){view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Shift over</div><h1 class="pix" style="font-size:15px
color:${dk.cit>=3?"var(--bad)":"var(--gold)"}">${dk.cit>=3?"Written up":"Shift complete"}</h1><p class="muted" style="margin:0">${esc(dk.why)}</p><div class="score">${dk.right}/8</div><p class="muted" style="margin:0">Pay: +$${dk.pay} &middot
 Citations: ${dk.cit}</p><button class="btn gold wide" id="dka">Another shift</button><button class="btn wide" id="dkb">Back</button></div>`
$("#dka").onclick=startDesk
$("#dkb").onclick=()=>{dk=null
openScreen(renderDesk)}
return}
  const D=dk.docs[dk.i]

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><button class="btn sm" id="dkx">Clock out</button><span class="lbl">Memo ${dk.i+1}/8 &middot
 <span id="dkclock">${Math.max(0,dk.limit-Math.floor((Date.now()-dk.t0)/1000))}s</span> &middot
 Citations ${dk.cit}/3</span></div>
   <div class="memo"><div class="memohd"><span>MEMORANDUM FOR RECORD</span><span>FROM: ${esc(D.from)}</span></div>${D.lines.map((l,i)=>`<button class="memoline ${D.pickLine?"pickable":""} ${D.stamp&&l.fake?"fake":""}" data-ln="${i}" ${D.pickLine?"":"disabled"}><b>${i+1}.</b> ${esc(l.t)}</button>`).join("")}${D.stamp?`<div class="stampmark ${D.stamp==="APPROVED"?"ap":"dn"}">${D.stamp}</div>`:""}</div>
   ${D.stamp?`<div class="why ${D.ok?"ok":"no"}">${esc(D.msg)}</div><button class="btn gold wide" id="dkn">${dk.i<7?"Next memo":"End shift"}</button>`:D.pickLine?`<div class="lbl" style="color:var(--bad)
text-align:center">Tap the forged line</div><button class="btn wide" id="dkc">Cancel</button>`:`<div style="display:grid
grid-template-columns:1fr 1fr
gap:10px"><button class="btn wide stampbtn ap" id="dkap">Approve</button><button class="btn wide stampbtn dn" id="dkdn">Deny</button></div>`}</div>`

  $("#dkx").onclick=()=>deskEnd("You clocked out early.")

  const on=(s,f)=>{const e=$(s)
if(e)e.onclick=f}

  on("#dkap",()=>deskJudge(true))
on("#dkdn",()=>{D.pickLine=true
renderDesk()})
on("#dkc",()=>{D.pickLine=false
renderDesk()})

  view.querySelectorAll(".memoline.pickable").forEach(b=>b.onclick=()=>{D.pickLine=false
deskJudge(false,+b.dataset.ln)})

  on("#dkn",()=>{if(dk.cit>=3)return deskEnd("Three citations. The First Sergeant wants to see you.")
if(dk.i>=7)return deskEnd("You cleared the inbox.")
dk.i++
renderDesk()})}

/* ================= DAILY OP: one shared set of 5 questions a day, Wordle style ================= */
if(!st.dop)st.dop={d:"",res:[],streak:0,last:""}

function dopItems(){let h=13
for(const c of today())h=(h*131+c.charCodeAt(0))>>>0
const R=rng(h)
const pool=ITEMS.filter(i=>i.kind==="m"&&!i.off&&i.ch&&ROUTE.includes(i.ch))

  const out=[]
const used=new Set()
while(out.length<5){const it=pool[Math.floor(R()*pool.length)]
if(!used.has(it.id)&&!out.some(o=>o.ch===it.ch)){used.add(it.id)
out.push(it)}}return out}
const dopNum=()=>dayDiff("2026-10-01",today())+1

let dopRun=null

function renderDailyOp(){const D=st.dop,doneToday=D.d===today()

  if(doneToday&&!dopRun){const grid=D.res.map(r=>r?"🟩":"🟥").join("")
const share=`SSgt PFE Sprint Daily Op #${dopNum()} ${D.res.filter(Boolean).length}/5 ${grid}`

    view.innerHTML=`<div class="stack" style="text-align:center"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Daily Op #${dopNum()}</h1>${backBtn("Exit")}</div><div class="score" style="font-size:40px
letter-spacing:4px">${grid}</div><p class="muted" style="margin:0">${D.res.filter(Boolean).length}/5 today &middot
 Daily Op streak ${D.streak}. A new op drops at midnight.</p><button class="btn gold wide" id="dopsh">Copy my result</button></div>`

    wireBack()
$("#dopsh").onclick=async()=>{let ok=false
try{await navigator.clipboard.writeText(share)
ok=true}catch(e){}toast(ok?"Copied: "+share:share)}
return}
  if(!dopRun){dopRun={its:dopItems(),i:0,res:[],qs:null}
let h=29
for(const c of today())h=(h*17+c.charCodeAt(0))>>>0
const R=rng(h)
dopRun.qs=dopRun.its.map(it=>({it,opts:[{t:it.a,ok:true},...it.wrong.map(t=>({t,ok:false}))].sort(()=>R()-.5)}))}
  const q=dopRun.qs[dopRun.i],ans=dopRun.ans

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><span class="lbl">Daily Op #${dopNum()} &middot
 ${dopRun.i+1}/5</span><span class="lbl">${dopRun.res.map(r=>r?"🟩":"🟥").join("")}</span></div><div class="lbl">Ch ${q.it.ch} ${esc(chNm(q.it.ch))}</div><div class="slab">${esc(q.it.q)}</div>
   <div class="opts">${q.opts.map((o,k)=>{let c=""
if(ans!=null){if(o.ok)c="ok"
else if(k===ans)c="no"}return `<button class="opt ${c}" data-dk="${k}" ${ans!=null?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>
   ${ans!=null?`<div class="why ${q.opts[ans].ok?"ok":"no"}"><b>${q.opts[ans].ok?"Correct.":"Not quite."}</b>${explainHTML({it:q.it,opts:q.opts},ans)}</div><button class="btn gold wide" id="dopn">${dopRun.i<4?"Next":"See results"}</button>`:`<div class="small muted">One shot per day, same five questions all day. No hints, no do-overs.</div>`}</div>`

  view.querySelectorAll("[data-dk]:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.dk,ok=q.opts[k].ok
dopRun.ans=k
dopRun.res.push(ok)
record(q.it.id,ok)
ok?sfx.ok(dopRun.res.filter(Boolean).length):sfx.no()
renderDailyOp()})

  const n=$("#dopn")
if(n)n.onclick=()=>{dopRun.ans=null
if(dopRun.i<4){dopRun.i++
return renderDailyOp()}
    const s=dopRun.res.filter(Boolean).length
D.streak=D.last===addDays(today(),-1)?D.streak+1:1
D.last=today()
D.d=today()
D.res=dopRun.res
dopRun=null
gainCash(15*s+(s===5?25:0))
gainXP(20*s)
if(s===5){confetti()
sfx.rank()}save()
renderDailyOp()}}

/* ================= MOTOR POOL: rides that change how you move around base ================= */
if(!st.garage)st.garage={own:["walk"],on:"walk",tele:false}

const VEH={walk:{n:"On foot",price:0,dur:150,d:"Standard issue boots."},
 skate:{n:"Skateboard",price:180,dur:115,d:"Kickflip to the Clinic. About 25% faster than walking."},
 bike:{n:"Base bike",price:250,dur:100,d:"Beach cruiser with a basket. A third faster."},
 scooter:{n:"Electric scooter",price:400,dur:92,d:"Zippy and quiet."},
 segway:{n:"SF Segway",price:550,dur:88,d:"The Security Forces patrol special."},
 golf:{n:"Golf cart",price:650,dur:80,d:"The Chief's ride. Almost twice as fast."},
 tug:{n:"Flight line tug",price:800,dur:76,d:"Tows aircraft, tows you. Rolls through tall grass without stirring up gremlins.",glide:true},
 hover:{n:"Hoverboard",price:1200,dur:66,d:"Floats over tall grass: no gremlin ambushes while you ride.",glide:true},
 moto:{n:"Motorcycle",price:1500,dur:60,d:"PPE required. Very fast, and gremlins still find you in the grass."},
 jetpack:{n:"Jetpack",price:2500,dur:58,d:"Fly straight over trees and fences. Buildings are still solid.",fly:true,glide:true}}

const vehOn=()=>VEH[st.garage.on]||VEH.walk

const vehDur=()=>vehOn().dur*(evNow().id==="storm"&&st.garage.on==="walk"?1.3:1),vehFly=()=>!!vehOn().fly,vehGlide=()=>!!vehOn().glide,vehRide=()=>st.garage.on!=="walk"

const vehLift=t=>st.garage.on==="jetpack"?3+Math.sin(t/180):st.garage.on==="hover"?1.5+Math.sin(t/220)*.8:0

function drawVehicle(k,px,py,s,dir,t,layer){if(!k||k==="walk")return
const fl=dir==="left"
const r=(a,b,c,d,col)=>{cx.fillStyle=col
cx.fillRect(px+(fl?16-a-c:a)*s,py+b*s,c*s,d*s)}
const fz=Math.floor(t/90)%2

  if(layer==="under"){
   if(k==="skate"){r(2,15,12,1,"#B45309")
r(3,16,2,1,"#222")
r(11,16,2,1,"#222")}
   if(k==="bike"){r(0,12,4,4,"#222")
r(1,13,2,2,"#9AA3B5")
r(12,12,4,4,"#222")
r(13,13,2,2,"#9AA3B5")
r(3,12,10,1,"#B22234")
r(12,9,1,3,"#9AA3B5")
r(1,10,3,1,"#C9A227")}
   if(k==="scooter"){r(2,15,11,1,"#38BDF8")
r(2,16,2,1,"#222")
r(11,16,2,1,"#222")}
   if(k==="segway"){r(4,15,8,1,"#111")
r(1,13,3,3,"#222")
r(12,13,3,3,"#222")}
   if(k==="golf"||k==="tug"){r(1,15,3,2,"#111")
r(12,15,3,2,"#111")}
   if(k==="moto"){r(0,12,4,4,"#111")
r(12,12,4,4,"#111")
r(1,13,2,2,"#6B7280")
r(13,13,2,2,"#6B7280")}
   if(k==="hover"||k==="jetpack")r(4,16,8,1,"rgba(0,0,0,.28)")

   if(k==="jetpack"&&dir!=="down"){r(5,8,6,5,"#4B5563")
r(5,8,6,1,"#9CA3AF")}}
  else{
   if(k==="scooter"){r(12,7,1,8,"#9AA3B5")
r(11,7,3,1,"#111")}
   if(k==="segway"){r(7,9,2,6,"#6B7280")
r(4,8,8,1,"#111")}
   if(k==="golf"){r(0,0,16,1,"#2E7D32")
r(0,0,1,10,"#9AA3B5")
r(15,0,1,10,"#9AA3B5")
r(0,10,16,4,"#F2F2F2")
r(0,11,16,1,"#2E7D32")
r(13,9,2,1,"#FDE68A")}
   if(k==="tug"){r(0,10,16,4,"#E8C547")
r(0,11,16,1,"#1A1A1A")
r(14,6,1,4,"#555")
r(14,5,1,1,fz?"#999":"#666")}
   if(k==="moto"){r(3,11,10,3,"#B22234")
r(4,11,3,1,"#F2F2F2")
r(12,8,2,1,"#9AA3B5")
r(13,9,1,2,"#9AA3B5")}
   if(k==="hover"){r(2,16,12,1,"#7C3AED")
r(3,17,10,1,fz?"#C4B5FD":"#A78BFA")}
   if(k==="jetpack"){if(dir==="down"){r(4,9,1,3,"#4B5563")
r(11,9,1,3,"#4B5563")}r(5,16,2,2+fz,"#F97316")
r(9,16,2,2+(1-fz),"#F97316")
r(5,16,2,1,"#FDE68A")
r(9,16,2,1,"#FDE68A")}}}
function warpTo(b){const back=b.door==="bottom"?1:-1
P.x=b.dx
P.y=b.dy+back
P.fx=P.fy=0
PET.x=P.x
PET.y=P.y
st.pos={x:P.x,y:P.y,dir:b.door==="bottom"?"up":"down"}
P.dir=st.pos.dir
clearNav()
save()

  const f=document.createElement("div")
f.className="overlay"
f.style.background="#7FB2FF"
f.style.transition="opacity .5s"
document.body.appendChild(f)
setTimeout(()=>{f.style.opacity=0},60)
setTimeout(()=>f.remove(),600)

  [1200,900,600,300].forEach((fq,i)=>tone(fq,.08,"sine",.05,i*.06))
toWorld()
toast("Warped to "+b.n+".")}
function renderTeleport(){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Pocket Teleporter</h1>${backBtn("Cancel")}</div>
  <div class="win small">Pick a destination. You'll appear right outside the door.</div><div class="opts">${BUILD.slice().sort((a,b)=>a.n.localeCompare(b.n)).map(b=>`<button class="opt" data-warp="${b.id}"><span class="k" style="background:${b.roof}
color:#fff">${esc(b.n[0])}</span><span><b>${esc(b.n)}</b><br><span class="small muted">${esc(b.desc||"")}</span></span></button>`).join("")}</div></div>`

  wireBack()
view.querySelectorAll("[data-warp]").forEach(x=>x.onclick=()=>warpTo(BUILD.find(b=>b.id===x.dataset.warp)))}
function renderMotor(){const G=st.garage

  const card=(k)=>{const V=VEH[k],own=G.own.includes(k),on=G.on===k,[rn,rc]=k==="walk"?["Issued","#94a3b8"]:RARITY(evPrice(V.price))

    return prodCard({n:V.n,d:V.d+(k!=="walk"?" Step time "+V.dur+" ms (walking is 150).":""),prev:`<canvas class="pcv" data-veh="${k}" width="20" height="22"></canvas>`,tag:rn,rc,own,on,onTxt:"Riding",
     act:own?(on?lockChip("Riding"):`<button class="btn sm gold" data-ride="${k}">Ride</button>`):`<button class="btn sm ${st.cash>=evPrice(V.price)?"gold":""}" data-vbuy="${k}" ${st.cash>=evPrice(V.price)?"":"disabled"}>$${evPrice(V.price)}</button>`})}

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Motor Pool</h1><div class="row" style="gap:8px"><span class="cashpill">$${st.cash}</span>${backBtn("Exit")}</div></div>
   <div class="win small">SSgt Wrench signs out the keys. Faster rides get you to the next room sooner. The hoverboard, tug, and jetpack skip tall-grass ambushes, so switch to boots when you want to hunt gremlins.</div>
   <div class="sh">Rides</div><div class="shopgrid">${Object.keys(VEH).map(card).join("")}</div>
   <div class="sh">Gadgets</div><div class="shopgrid">${prodCard({n:"Pocket Teleporter",d:"Adds a Warp button to your HUD. Beam to any building's door instantly.",prev:SVGI('<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/><circle cx="12" cy="12" r="3"/>'),tag:"Legendary",rc:"#7FB2FF",own:G.tele,on:G.tele,onTxt:"Installed",act:G.tele?`<button class="btn sm gold" id="tpnow">Warp now</button>`:`<button class="btn sm ${st.cash>=1800?"gold":""}" id="tpbuy" ${st.cash>=1800?"":"disabled"}>$1800</button>`})}</div></div>`

  wireBack()

  view.querySelectorAll("[data-veh]").forEach(c=>{const k=c.dataset.veh,g=c.getContext("2d")
g.imageSmoothingEnabled=false
const o=cx
cx=g
try{drawVehicle(k,2,3,1,"right",0,"under")
drawPlayer(2,3-(k==="jetpack"?3:k==="hover"?1:0),1,"right",0)
drawVehicle(k,2,3-(k==="jetpack"?3:k==="hover"?1:0),1,"right",0,"over")}finally{cx=o}})

  view.querySelectorAll("[data-vbuy]").forEach(b=>b.onclick=()=>{const k=b.dataset.vbuy,V=VEH[k]
if(st.cash<evPrice(V.price))return
st.cash-=evPrice(V.price)
G.own.push(k)
G.on=k
save()
updHud()
sfx.cash()
toast("Keys signed out: "+V.n+".")
renderMotor()})

  view.querySelectorAll("[data-ride]").forEach(b=>b.onclick=()=>{G.on=b.dataset.ride
save()
tone(500,.06)
renderMotor()})

  const tb=$("#tpbuy")
if(tb)tb.onclick=()=>{if(st.cash<1800)return
st.cash-=1800
G.tele=true
save()
updHud()
sfx.rank()
toast("Pocket Teleporter installed. Tap Warp on your HUD.")
renderMotor()}

  const tn=$("#tpnow")
if(tn)tn.onclick=()=>openScreen(renderTeleport)}

/* ================= FRIENDS: everyone on base can become a friend (10 hearts) ================= */
if(!st.fr)st.fr={}

NPCS.push(
 {id:"lee",n:"A1C Jordan Lee",x:15,y:6,c:"#5E6B3A",lines:["Crew chief, F-16s. If it leaks, I know it by smell.","The jet never forgives a skipped step. Neither does the PFE."]},
 {id:"torres",n:"SrA Maya Torres",x:8,y:6,c:"#111418",lines:["Cyber defense. I found three phishing e-mails before breakfast.","Report system abnormalities to the organizational information assurance officer. Immediately."]},
 {id:"brooks",n:"SSgt Dante Brooks",x:34,y:6,c:"#1D3E8C",hat:true,lines:["Defender. Gate guard by day, gym rat by night.","Standards have to be uniformly known, consistently applied, and non-selectively enforced. Yes, even for my friends."]},
 {id:"shah",n:"TSgt Priya Shah",x:1,y:15,c:"#3E8E8C",lines:["Finance. I can smell an unfiled voucher from across the base.","Five business days after you get back. File the voucher. Please."]},
 {id:"rollins",n:"MSgt Hank Rollins",x:15,y:18,c:"#B22234",hat:true,lines:["Fire chief. Steady tone means disaster. Wavering tone means attack. Learn the difference.","Stay uphill and upwind, kid. Always."]},
 {id:"walsh",n:"Capt Erin Walsh",x:26,y:16,c:"#5E6B3A",lines:["Pilot. I'd fly the PFE if they let me.","Knock it off can be called by anyone. Rank doesn't matter when safety's on the line."]},
 {id:"mensah",n:"SrA Kofi Mensah",x:34,y:18,c:"#2B3A67",lines:["Fitness instructor. Want to talk waist-to-height ratios?","Four calories per gram of carbs and protein, nine for fat. That one shows up."]},
 {id:"cole",n:"A1C Sam Cole",x:19,y:22,c:"#14213D",hat:true,lines:["Honor Guard. My shoes are a mirror. Look.","The flag is never dipped to any person or thing. Not even a general."]},
 {id:"zhao",n:"SSgt Lin Zhao",x:16,y:30,c:"#E8C547",lines:["Weather flight. Forecast: 100% chance of studying.","Briefings should be accurate, brief, and clear. Like a good forecast."]},
 {id:"ortiz",n:"Mr. Ortiz",x:27,y:29,c:"#F2F2F2",lines:["Dining facility. Chef Ortiz. Twenty years feeding Airmen.","Eat real food before the test. Your brain runs on it."]},
 {id:"grant",n:"TSgt Nia Grant",x:33,y:26,c:"#3E8E8A",lines:["Aerospace medic. Lucky for you, I make house calls.","ACE: Ask, Care, Escort. Never leave a wingman alone."]},
 {id:"hale",n:"CMSgt (ret) Hale",x:24,y:6,c:"#5A3A22",hat:true,lines:["I volunteer at the heritage museum. Ask me about the Doolittle Raiders sometime.","Respect is the root of professionalism. Always was."]})

/* ch: quiz chapter, fav: favorite gift, look: the exclusive they give you at 6 hearts */
const FRIENDS={lee:{role:"Crew chief",ch:7,fav:"coffee",look:"coveralls"},torres:{role:"Cyber defense",ch:18,fav:"intel",look:"cyber"},brooks:{role:"Security Forces",ch:20,fav:"mre",look:"sfberet"},
 shah:{role:"Finance",ch:12,fav:"hook",look:"wheelg"},rollins:{role:"Fire chief",ch:17,fav:"coffee",look:"turnout"},walsh:{role:"Pilot",ch:5,fav:"wingman",look:"pilotlid"},
 mensah:{role:"Fitness instructor",ch:22,fav:"mre",look:"tracksuit"},cole:{role:"Honor Guard",ch:24,fav:"pass",look:"honor"},zhao:{role:"Weather flight",ch:15,fav:"hook",look:"slicker"},
 ortiz:{role:"Dining facility",ch:11,fav:"coffee",look:"chefhat"},grant:{role:"Aerospace medic",ch:19,fav:"intel",look:"scrubs"},hale:{role:"Museum docent",ch:1,fav:"coffee",look:"a2"},
 boone:{role:"MTI",ch:24,fav:"coffee",look:"boonie"},rivera:{role:"Supervisor",ch:9,fav:"intel",look:"sqcap"},okafor:{role:"First Sergeant",ch:20,fav:"mre",look:"wheel"},
 marsh:{role:"Orderly Room",ch:12,fav:"hook",look:"bibs"},hayes:{role:"Flight doc",ch:22,fav:"mre",look:"hazmat"},ruiz:{role:"Chaplain",ch:19,fav:"pass",look:"doolittle"},
 tate:{role:"Librarian",ch:15,fav:"hook",look:"goggles"},bell:{role:"Command Chief",ch:9,fav:"coffee",look:"chiefmess"},vega:{role:"Rival",ch:14,fav:"wingman",look:"redfs"},
 vet:{role:"Retiree",ch:1,fav:"coffee",look:"woodland"},kennel:{role:"Kennel master",ch:18,fav:"net",look:"kevlar"},cook:{role:"Fitness Center",ch:22,fav:"mre",look:"pthoodie"}}

const MILES=[[2,"$40"],[4,"3 Intel reports"],[6,"Their exclusive look"],[8,"A Master net and 2 care packages"],[10,"Best friend: +2% XP and per diem forever"]]

const frOf=id=>{if(!st.fr[id])st.fr[id]={h:0,m:[]}
return st.fr[id]}

function frGain(id,n){const f=frOf(id),h0=f.h
f.h=Math.min(10,f.h+n)
const N=NPCS.find(x=>x.id===id),F=FRIENDS[id]||{}

  MILES.forEach(([lv,txt])=>{if(f.h>=lv&&h0<lv&&!f.m.includes(lv)){f.m.push(lv)

    if(lv===2)st.cash+=40
if(lv===4)st.items.intel+=3
if(lv===6){if(F.look&&LOOKS[F.look]&&!st.look.own.includes(F.look))st.look.own.push(F.look)
else st.cash+=200}
    if(lv===8){st.items.mnet++
careN(2)}setTimeout(()=>{toast((N?N.n:"Friend")+" "+lv+" hearts: "+(lv===6&&F.look&&LOOKS[F.look]?LOOKS[F.look].n+" added to your Locker":txt)+"!")
sfx.rank()
if(lv>=6)confetti()},400)}})

  save()
return f.h-h0}
let frNow=null,frQuiz=null

function renderFriend(){const n=frNow,F=FRIENDS[n.id]||{role:"Airman",ch:pick(ROUTE.filter(c=>c)),fav:"coffee"},f=frOf(n.id),t=today()

  if(f.chat!==t){f.chat=t
frGain(n.id,1)
f.chatNew=true}
  const hearts=Array.from({length:10},(_,i)=>`<span style="color:${i<f.h?"#F87171":"var(--line)"}
font-size:18px">♥</span>`).join("")

  const gifts=["coffee","mre","intel","hook","wingman","pass","net","mnet"].filter(k=>st.items[k]>0)

  const Q=frQuiz

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${esc(n.n)}</h1><button class="btn sm" id="frx">Back to base</button></div>
   <div class="win" style="display:grid
grid-template-columns:auto 1fr
gap:12px
align-items:center"><canvas id="frcv" width="20" height="20" style="width:80px
height:80px
image-rendering:pixelated
background:var(--panel2)
border-radius:4px"></canvas>
    <div class="stack" style="gap:4px
min-width:0"><div class="lbl">${esc(F.role)} &middot
 Ch ${F.ch} ${esc(chNm(F.ch))}</div><div>${hearts}</div><div class="small muted">${f.h>=10?"Best friends.":f.h+"/10 hearts"}${f.chatNew?" &middot
 +1 for stopping by today":""}</div></div></div>
   ${Q?`<div class="win stack"><div class="lbl">${esc(n.n.split(" ").pop())} quizzes you</div><div class="slab">${esc(Q.q.q)}</div><div class="opts">${Q.q.opts.map((o,k)=>{let c=""
if(Q.ans!=null){if(o.ok)c="ok"
else if(k===Q.ans)c="no"}return `<button class="opt ${c}" data-fq="${k}" ${Q.ans!=null?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>${Q.ans!=null?`<div class="why ${Q.q.opts[Q.ans].ok?"ok":"no"}">${Q.q.opts[Q.ans].ok?"“Nailed it.” +2 hearts and $10.":"“Close, but no.”"}${explainHTML(Q.q,Q.ans)}</div><button class="btn gold wide" id="fqd">Done</button>`:""}</div>`
   :`<div class="win stack"><div class="small">“${esc(pick(n.lines))}”</div>
    <button class="btn gold wide" id="frq" ${f.quiz===t?"disabled":""}>${f.quiz===t?"Quizzed today. Come back tomorrow":"Ask them to quiz you (+2 hearts if right)"}</button>
    <button class="btn wide" id="frc" ${f.treat===t||st.cash<15?"disabled":""}>${f.treat===t?"Coffee run done today":"Buy them a coffee ($15, +1 heart)"}</button></div>
   ${frExtra(n)}
   <div class="win stack" style="gap:0"><div class="lbl">Give a gift ${f.gift===t?"(given today)":"(once a day
 favorite: "+esc(ITEMDEF[F.fav].n)+", +3 hearts)"}</div>${f.gift===t?"":gifts.length?`<div class="row" style="gap:6px
padding-top:6px">${gifts.map(k=>`<button class="btn sm ${k===F.fav?"gold":""}" data-gift="${k}">${esc(ITEMDEF[k].n)} x${st.items[k]}</button>`).join("")}</div>`:`<div class="small muted" style="padding-top:6px">Your rucksack is empty. The BX sells supplies.</div>`}</div>
   <div class="win stack" style="gap:0"><div class="lbl">Friendship rewards</div>${MILES.map(([lv,txt])=>lrow(lv+" hearts",lv===6&&F.look&&LOOKS[F.look]?"Exclusive: "+LOOKS[F.look].n:txt,f.m.includes(lv)?`<span class="chip good">Earned</span>`:`<span class="chip">${lv-f.h} to go</span>`)).join("")}</div>`}</div>`

  f.chatNew=false

  const c=$("#frcv").getContext("2d")
c.imageSmoothingEnabled=false
const o=cx
cx=c
try{drawPerson(2,2,1,n.c,"down",0,n.hat,"#A0703A")}finally{cx=o}
  $("#frx").onclick=()=>{frQuiz=null
toWorld()}

  const on=(s,fn)=>{const e=$(s)
if(e)e.onclick=fn}

  on("#frq",()=>{const pool=mcqOf(F.ch).concat(ITEMS.filter(i=>i.ch===F.ch&&i.kind==="c"&&i.wrong&&i.wrong.length))
frQuiz={q:makeQ(pick(pool),true,true),ans:null}
f.quiz=t
save()
renderFriend()})

  view.querySelectorAll("[data-fq]:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.fq,ok=frQuiz.q.opts[k].ok
frQuiz.ans=k
record(frQuiz.q.it.id,ok)
if(ok){frAct(n.id,2,"quiz")
gainCash(10)
sfx.ok(2)}else sfx.no()
renderFriend()})

  on("#fqd",()=>{frQuiz=null
renderFriend()})

  on("#frc",()=>{if(st.cash<15)return
st.cash-=15
f.treat=t
frAct(n.id,evNow().id==="storm"?2:1,"coffee")
updHud()
sfx.cash()
renderFriend()})

  view.querySelectorAll("[data-gift]").forEach(b=>b.onclick=()=>{const k=b.dataset.gift
if(!st.items[k])return
st.items[k]--
f.gift=t
const g=frAct(n.id,k===F.fav||k==="mnet"?3:1,"gift")
toast(n.n+(k===F.fav?" loves it!":" appreciates it.")+" +"+g+" heart"+(g===1?"":"s")+".")
sfx.cash()
renderFriend()})
frWire(n)}
function renderFriends(){const list=NPCS.map(n=>({n,f:frOf(n.id),F:FRIENDS[n.id]||{role:"Airman"}})).sort((a,b)=>b.f.h-a.f.h)
const best=list.filter(x=>x.f.h>=10).length

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Friends</h1><button class="btn sm" id="fsb">Back</button></div>
   <div class="win small">Talk to people around base every day. Bring gifts, buy coffee, and let them quiz you. Hearts unlock rewards and exclusive looks, and every best friend adds +2% XP and per diem for good. Best friends: <b style="color:var(--gold)">${best}/${NPCS.length}</b>.</div>${repHTML()}
   <div class="win stack" style="gap:0">${list.map(({n,f,F})=>`<div class="item"><div style="min-width:0"><b>${esc(n.n)}</b> <span class="small muted">${esc(F.role)}</span><div style="color:#F87171
letter-spacing:1px">${"♥".repeat(f.h)}<span style="color:var(--line)">${"♥".repeat(10-f.h)}</span></div><div class="small muted">${!npcHere(n)?"Deployed today":f.chat===today()?"Talked today":"Hasn't seen you today"}${favFor(n.id)&&!favFor(n.id).done?` &middot
 <span style="color:var(--sky)">has a favor for you</span>`:""}</div></div><button class="btn sm" data-find="${n.id}">Find</button></div>`).join("")}</div></div>`

  $("#fsb").onclick=()=>openScreen(renderMenu)
view.querySelectorAll("[data-find]").forEach(b=>b.onclick=()=>{const n=NPCS.find(x=>x.id===b.dataset.find)
setNav({npc:n.id},"Visit "+n.n)
toWorld()
toast("Follow the gold trail to "+n.n+".")})}

/* ================= LIVING BASE: social web, daily situations, favors, dilemmas, reputation ================= */
if(!st.rep)st.rep={int:50,lead:50,wing:50}
if(!st.dil)st.dil={}

/* Who gets along with whom. Ties run both ways. */
const TIES={bell:{a:["okafor","boone","hale"],r:["vega"]},okafor:{a:["bell","brooks","ruiz"],r:["marsh"]},boone:{a:["bell","mensah"],r:["tate"]},rivera:{a:["torres","zhao"],r:["vega"]},
 vega:{a:["walsh"],r:["rivera","bell","cole"]},marsh:{a:["shah"],r:["okafor"]},hayes:{a:["grant","mensah"],r:["cook"]},ruiz:{a:["okafor","grant"],r:[]},tate:{a:["hale","zhao"],r:["boone"]},
 vet:{a:["hale","rollins"],r:["torres"]},kennel:{a:["brooks"],r:["ortiz"]},cook:{a:["mensah"],r:["hayes"]},lee:{a:["walsh","rollins"],r:["brooks"]},torres:{a:["rivera","zhao"],r:["vet"]},
 brooks:{a:["okafor","kennel"],r:["lee"]},shah:{a:["marsh"],r:["walsh"]},rollins:{a:["lee","vet"],r:[]},walsh:{a:["lee","vega"],r:["shah"]},mensah:{a:["boone","hayes","cook"],r:["ortiz"]},
 cole:{a:["hale"],r:["vega"]},zhao:{a:["tate","torres"],r:[]},ortiz:{a:["hale"],r:["mensah","kennel"]},grant:{a:["hayes","ruiz"],r:[]},hale:{a:["bell","vet","tate","cole","ortiz"],r:[]}}

const tieOf=id=>{const a=new Set((TIES[id]||{}).a||[]),r=new Set((TIES[id]||{}).r||[])
Object.keys(TIES).forEach(k=>{if((TIES[k].a||[]).includes(id))a.add(k)
if((TIES[k].r||[]).includes(id))r.add(k)})
return{a:[...a],r:[...r]}}

const npcName=id=>{const n=NPCS.find(x=>x.id===id)
return n?n.n:id}

/* Daily situations: one per day, known a day ahead */
const EVENTS=[{id:"payday",n:"Payday Friday",d:"BX and Motor Pool prices are 20% off all day."},
 {id:"exercise",n:"Exercise, Exercise, Exercise",d:"Chapter 17 and 18 questions earn double XP. Alarm Red drills can pop up anywhere on base."},
 {id:"uei",n:"UEI inspection week",d:"IG snap inspections are 3x more common and pay double. Boss rewards +50%."},
 {id:"storm",n:"Winter storm",d:"Snow on base. Walking is slower (rides aren't). Coffee runs for friends count double."},
 {id:"family",n:"Family Day",d:"Every friendship action earns +1 extra heart."},
 {id:"deploy",n:"Deployment rotation",d:"Three people are deployed and off base today. Close friends mail you care packages."},
 {id:"release",n:"Promotion release day",d:"Promotion Board runs pay double per diem. Everyone is talking about stripes."}]

function evFor(d){let h=41
for(const c of d)h=(h*59+c.charCodeAt(0))>>>0
return EVENTS[h%EVENTS.length]}
function evNow(){return evFor(today())}
const evPrice=p=>evNow().id==="payday"?Math.round(p*.8):p

function deployedToday(){if(evNow().id!=="deploy")return[]
let h=7
for(const c of today())h=(h*31+c.charCodeAt(0))>>>0
const ids=NPCS.map(n=>n.id).filter(id=>!["boone","bell","hayes"].includes(id))
const out=[]
while(out.length<3){const id=ids[h%ids.length]
if(!out.includes(id))out.push(id)
h=(h*1103515245+12345)>>>0}return out}
function npcHere(n){try{return !deployedToday().includes(n.id)}catch(e){return true}}
/* Friendship actions: Family Day and Wingman reputation bonuses, then ripples through the social web */
function frAct(id,n,kind){if(n<=0)return 0
let g=n+(evNow().id==="family"?1:0)+(kind==="gift"&&st.rep.wing>=70?1:0)
const got=frGain(id,g)

  const T=tieOf(id),t=today(),notes=[]

  T.a.forEach(a=>{const f=frOf(a)
f.r=(f.r||0)+.5
if(f.r>=1){f.r-=1
frGain(a,1)
notes.push(npcName(a).split(" ").pop()+" +1")}})

  T.r.forEach(r=>{const f=frOf(r)
if(f.jeal===t)return
f.jeal=t
f.r=(f.r||0)-.5
if(f.r<=-1){f.r+=1
if(f.h>0){f.h--
notes.push(npcName(r).split(" ").pop()+" -1 (jealous)")}}else notes.push(npcName(r).split(" ").pop()+" noticed")})

  if(notes.length)setTimeout(()=>toast("Word gets around: "+notes.join(", ")+"."),900)
save()
return got}
function frHurt(id,n){const f=frOf(id)
const h0=f.h
f.h=Math.max(0,f.h-n)
save()
return h0-f.h}
const repAdd=o=>{Object.keys(o||{}).forEach(k=>{st.rep[k]=Math.max(0,Math.min(100,(st.rep[k]||50)+o[k]))})
save()}

/* Daily rhythm: neglect, letters from deployed friends */
function lifeTick(){const t=today()
if(st.lifeDay===t)return
st.lifeDay=t
const missed=[]
setTimeout(()=>toast("Today on base: "+evNow().n+". "+evNow().d),1200)

  NPCS.forEach(n=>{const f=st.fr[n.id]
if(!f||f.h<6||!f.chat)return
if(dayDiff(f.chat,t)>=3&&f.miss!==t){f.miss=t
f.h--
missed.push(n.n)}})

  if(missed.length)setTimeout(()=>toast("Haven't seen you in a while: "+missed.join(", ")+" (-1 heart). Stop by!"),2500)

  deployedToday().forEach(id=>{const f=st.fr[id]
if(f&&f.h>=4){st.items.coffee+=2
st.items.intel++
setTimeout(()=>toast("Mail call! A letter and care package from "+npcName(id)+" (deployed): 2 Coffee and an Intel report."),3500)}})
save()}
/* Favors: three people ask for something each day */
const FAVT=[{k:"coffee",t:n=>"Bring me 2 Coffees. Long shift.",ok:()=>st.items.coffee>=2,take:()=>{st.items.coffee-=2}},
 {k:"quiz",t:(n,F)=>"Get 8 Chapter "+F.ch+" questions right today. Prove you know my world.",ok:(n,F)=>((st.day.chOK||{})[F.ch]||0)>=8,prog:(n,F)=>Math.min(8,(st.day.chOK||{})[F.ch]||0)+"/8"},
 {k:"catch",t:()=>"Catch a gremlin on the range today. I want to see it.",ok:()=>(st.day.caught||0)>=1,prog:()=>Math.min(1,st.day.caught||0)+"/1"},
 {k:"heal",t:()=>"Heal 3 wounds at the Clinic today. Take care of yourself.",ok:()=>(st.day.heal||0)>=3,prog:()=>Math.min(3,st.day.heal||0)+"/3"},
 {k:"ride",t:()=>"Roll up on a ride. I want to see the new wheels.",ok:()=>st.garage.on!=="walk"},
 {k:"mre",t:()=>"Bring me an MRE. The dining facility closed early.",ok:()=>st.items.mre>=1,take:()=>{st.items.mre-=1}}]

function favorsToday(){const t=today()
if(!st.fav||st.fav.d!==t){let h=23
for(const c of t)h=(h*43+c.charCodeAt(0))>>>0
const ids=NPCS.map(n=>n.id).filter(id=>!deployedToday().includes(id))
const list=[]

  while(list.length<3){const id=ids[h%ids.length]
if(!list.some(x=>x.id===id))list.push({id,k:FAVT[(h>>>3)%FAVT.length].k,done:false})
h=(h*1103515245+12345)>>>0}st.fav={d:t,list}
save()}return st.fav.list}
const favFor=id=>favorsToday().find(x=>x.id===id)

/* Dilemmas: judgment calls a friend brings you at 4 hearts. Choice 0 in each is the most effective move. */
const DIL={
 vega:{t:"Vega leans in: “A buddy in another squadron already tested. He'll tell us what's on the PFE. You in?”",c:[["Refuse, and tell her plainly that's test compromise under Article 92.",-1,{int:15,lead:5},"Right call. Discussing test content with anyone is compromise, punishable under Article 92. Vega grumbles, but she drops it, and she respects you more for it later."],["Say nothing and walk away.",0,{int:-5},"Silence leaves her heading toward a career-ending mistake. Address it directly."],["Take the info, just this once.",1,{int:-25},"That is test compromise. In the game it costs Integrity and a $100 fine. In real life it can cost the stripe and more."]],fine:2},
 lee:{t:"Lee whispers: “I skipped a tech order step to make the launch window. The jet's fine. Probably.”",c:[["Tell Lee to stop the jet and report it so the step gets done right.",1,{int:10,lead:10},"Tech data compliance is non-negotiable. Fixing it now, through the chain, is the safe and honest move. Lee is grateful you didn't just look away."],["Help Lee keep it quiet.",2,{int:-20},"Covering a skipped step on a jet risks lives. Integrity First means owning it."],["Go straight to the commander without talking to Lee.",-2,{lead:-5,int:5},"It gets reported, but skipping the lowest level hurts trust. Best: have Lee stop and report it now, with you there."]]},
 torres:{t:"Torres found a coworker's CAC still in a computer at lunch, logged in.",c:[["Pull it, secure it, and return it with a friendly reminder.",1,{wing:10,int:5},"Good security habit and good wingman. An unattended, logged-in CAC is an open door."],["Leave it. Not our problem.",0,{int:-5},"Anyone could use that session. Everyone owns information security."],["Send a joke e-mail from their account.",-2,{int:-15},"Using someone else's credentials is misuse of a government system, not a prank."]]},
 brooks:{t:"Brooks saw a buddy about to drive on base after a few drinks.",c:[["Stop the buddy now, take the keys, and get them a safe ride.",1,{wing:15},"Wingman first. Impaired driving gets people killed, and stopping it is the job."],["Ignore it. He's a grown adult.",-1,{wing:-10,int:-5},"Looking away when someone's about to drive impaired is a failure to protect."],["Post about it in the squadron group chat.",-2,{lead:-10},"Public callouts embarrass people and don't stop the drive. Act privately and immediately."]]},
 mensah:{t:"Mensah's Airman failed the fitness assessment and is embarrassed.",c:[["Help them build a plan with the PT leader and check in weekly.",1,{lead:10,wing:5},"Developing people means support plus accountability. A plan turns a failure into progress."],["Call them out in front of the flight to motivate them.",-2,{lead:-10},"Public shaming destroys trust. Correct privately, praise publicly."],["Tell Mensah to let it go.",0,{lead:-5},"Ignoring it leaves the Airman without help before the retest."]]},
 cole:{t:"Cole, exhausted from back-to-back funeral details, says, “I don't see the point of anything anymore.”",c:[["Ask directly if Cole is thinking of suicide, stay together, and escort Cole to help.",2,{wing:20},"That's ACE: Ask, Care, Escort. Never leave a wingman alone when the warning signs are there."],["Tell Cole to get some sleep and it'll pass.",-1,{wing:-10},"Brushing off warning signs can be fatal. Ask directly and get help now."],["Mention it to the supervisor next week.",0,{wing:-5},"Too late. Warning signs need action today, in person."]]},
 grant:{t:"An Airman tells Grant they were sexually assaulted, and asks her to keep it private.",c:[["Explain restricted reporting and connect them with the SARC.",1,{wing:10,int:5},"Restricted reports let a victim get care through the SARC, a SAPR victim advocate, or healthcare without starting an investigation. Connecting them is the right support."],["Warn the whole flight about the suspect.",-2,{lead:-10},"That breaks confidentiality and can hurt the victim and any case."],["Promise total secrecy and do nothing.",0,{wing:-5},"Support means connecting them with help, within the rules for who can take a restricted report."]]},
 rivera:{t:"Rivera wants to push a favorite Airman's award package ahead of a stronger one.",c:[["Recommend judging both packages on documented performance.",0,{lead:10,int:10},"Fair recognition keeps trust. Rivera grudgingly agrees, and the stronger Airman wins."],["Go along with it.",1,{int:-10},"Favoritism erodes morale and credibility."],["Complain about it to everyone in the shop.",-1,{lead:-5},"Gossip is not leadership. Raise it directly with Rivera."]]},
 marsh:{t:"Marsh notices a $600 travel voucher error in her favor.",c:[["Report it to Finance and fix the voucher.",1,{int:15},"Integrity First. Overpayments get recouped anyway, and honesty is the hallmark of integrity."],["Keep quiet and keep the money.",0,{int:-20},"That's fraud, not luck."],["Split it with whoever noticed.",-1,{int:-25},"Now it's fraud with a co-conspirator."]]},
 okafor:{t:"Okafor asks how you'd handle two Airmen in a heated argument in the dorm.",c:[["Separate them, let both cool off, then mediate privately.",1,{lead:10},"Handle it at the lowest level that fits, privately, and focus on the behavior, not the people."],["Write both of them up immediately.",0,{lead:-5},"Paperwork first skips the step that usually solves it."],["Let them fight it out.",-1,{lead:-10,wing:-5},"Ignoring conflict lets it grow. Step in."]]}}

function renderDilemma(){const n=frNow,D=DIL[n.id],pick0=st.dil[n.id]

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:13px">${esc(n.n)}</h1><button class="btn sm" id="dlb">Back</button></div>
   <div class="win stack"><div class="lbl" style="color:var(--gold)">Something's on their mind</div><div style="font-size:17px
line-height:1.5">${esc(D.t)}</div></div>
   ${pick0==null?`<div class="lbl">What do you do?</div><div class="opts">${D.c.map((c,i)=>`<button class="opt" data-dl="${i}"><span class="k">${"ABC"[i]}</span><span>${esc(c[0])}</span></button>`).join("")}</div>`
   :`<div class="why ${pick0===0?"ok":"no"}"><b>${pick0===0?"Best move.":"Not the best move."}</b> ${esc(D.c[pick0][3])}${pick0!==0?`<div class="small" style="margin-top:6px">Most effective: ${esc(D.c[0][0])}</div>`:""}</div><button class="btn gold wide" id="dlok">Continue</button>`}</div>`

  $("#dlb").onclick=()=>openScreen(renderFriend)
const ok=$("#dlok")
if(ok)ok.onclick=()=>openScreen(renderFriend)

  view.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dl,c=D.c[i]
st.dil[n.id]=i
repAdd(c[2])
if(c[1]>0)frAct(n.id,c[1],"dilemma")
else if(c[1]<0)frHurt(n.id,-c[1])

    if(D.fine===i){st.cash=Math.max(0,st.cash-100)
toast("Article 92 fine: -$100.")}if(i===0){sfx.rank()
gainXP(40)}else sfx.no()
save()
renderDilemma()})}
/* Extra sections on a friend's page */
function frExtra(n){const T=tieOf(n.id),fv=favFor(n.id),FT=fv&&FAVT.find(x=>x.k===fv.k),F=FRIENDS[n.id]||{ch:1},f=frOf(n.id)

  const web=`<div class="small"><b style="color:var(--good)">Close with:</b> ${T.a.length?T.a.map(npcName).map(esc).join(", "):"nobody in particular"}<br><b style="color:var(--bad)">Clashes with:</b> ${T.r.length?T.r.map(npcName).map(esc).join(", "):"nobody"}</div><div class="small muted">Helping ${esc(n.n.split(" ").pop())} warms their friends to you. Their rivals may get jealous.</div>`

  const favor=fv?`<div class="win stack" style="border-color:var(--sky)!important"><div class="lbl" style="color:var(--sky)">Favor today</div><div>“${esc(FT.t(n,F))}”</div>${fv.done?`<span class="chip good">Done. Thanks!</span>`:`<div class="row" style="justify-content:space-between"><span class="small muted">${FT.prog?"Progress "+FT.prog(n,F):""}</span><button class="btn sm ${FT.ok(n,F)?"gold":""}" id="favin" ${FT.ok(n,F)?"":"disabled"}>Turn in: +2 hearts, $${st.rep.lead>=70?80:40}</button></div>`}</div>`:""

  const dil=DIL[n.id]?(st.dil[n.id]!=null?"":f.h>=4?`<button class="btn gold wide" id="dilgo">${esc(n.n.split(" ").pop())} has something on their mind</button>`:`<div class="small muted">At 4 hearts, ${esc(n.n.split(" ").pop())} will trust you with something serious.</div>`):""

  return favor+`<div class="win stack">${web}${dil}</div>`}
function frWire(n){const fv=favFor(n.id),FT=fv&&FAVT.find(x=>x.k===fv.k),F=FRIENDS[n.id]||{ch:1}

  const fi=$("#favin")
if(fi)fi.onclick=()=>{if(!FT.ok(n,F))return
if(FT.take)FT.take()
fv.done=true
const pay=st.rep.lead>=70?80:40
st.cash+=pay
repAdd({lead:3,wing:3})
frAct(n.id,2,"favor")
sfx.rank()
toast("Favor done for "+n.n+". +$"+pay+".")
save()
renderFriend()}

  const dg=$("#dilgo")
if(dg)dg.onclick=()=>openScreen(renderDilemma)}
const repBar=(k,label)=>`<div style="display:grid
grid-template-columns:90px 1fr 34px
gap:8px
align-items:center"><span class="small">${label}</span><div class="bar"><i style="width:${st.rep[k]}%
background:${k==="int"?"#38bdf8":k==="lead"?"var(--gold)":"var(--good)"}"></i></div><span class="small" style="text-align:right">${st.rep[k]}</span></div>`

const repHTML=()=>`<div class="win stack" style="gap:6px"><div class="lbl">Reputation</div>${repBar("int","Integrity")}${repBar("lead","Leadership")}${repBar("wing","Wingman")}<div class="small muted">Integrity 70+: IG inspections pay $50 more (under 30 costs a $25 fine). Leadership 70+: favors pay double. Wingman 70+: every gift earns +1 heart.</div></div>`

function alarmRed(){const its=shuffle(mcqOf(17)).slice(0,2)
if(its.length<2)return
held=null
P.moving=false
autoWalk=false
sfx.enc()

  dialog([{who:"Giant Voice",t:"ALARM RED! ALARM RED! Attack imminent. This is an exercise. Drop, don your mask, and answer fast."}],()=>startBattle({mode:"wild",title:"Alarm Red drill",items:its,requeue:false,atk:6,qtime:12,foe:{n:"Exercise Evaluator",seed:9177,col:"#DC2626",boss:false}}))}

/* ================= EXPLANATIONS: why the right answer is right, why your pick is wrong ================= */
/* Best-matching lesson key point, used when a question has no written explanation */
function keyPoint(it){const L0=LBY[it.lid]
if(!L0||!L0.pts)return""
const at=new Set(it.a.toLowerCase().match(/[a-z0-9]{3,}/g)||[])
let best="",bs=0
L0.pts.forEach(p=>{const s=new Set((p.toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>at.has(w))).size
if(s>bs){bs=s
best=p}})
return bs>=Math.max(2,Math.ceil(at.size*.4))?best:""}
function explainHTML(q,pick){if(!q||!q.it||q.it.kind==="r"||q.mirror||q.recall)return""
const E=(typeof EXPL!=="undefined"&&EXPL[q.it.id])||{w:{}}
const right=q.opts.find(o=>o.ok)
if(!right)return""

  const p=pick!=null&&pick>=0?q.opts[pick]:null
const yn=/^(yes|no)$/i.test(right.t)
let h=""

  if(p&&!p.ok)h+=`<div class="xw"><b>Why “${esc(p.t)}” is wrong:</b> ${esc(E.w[p.t]||(yn?"AFH 1 says the opposite.":"It doesn't match what AFH 1 says here."))}</div>`

  const why=(q.it.why&&!q.it.why.startsWith("Source: DAFI"))?q.it.why:(yn?q.it.a:keyPoint(q.it))

  h+=`<div class="xr"><b>Why “${esc(yn?q.it.a:right.t)}” is right:</b> ${esc(why||(E.s?"It matches AFH 1 word for word:":"That is the exact fact the PFE tests here."))}${q.it.off?` <span class="muted">${esc(q.it.why)}</span>`:""}${E.s?`<div class="xs">AFH 1, para ${esc(E.s.p)}: “${esc(E.s.s)}”</div>`:""}</div>`

  if(p&&!p.ok&&!yn)h+=memHTML(q.it,p.t)
else if(p&&!p.ok)h+=memHTML(q.it,null)

  return `<div class="expl">${h}</div>`}
/* ================= MEMORY AIDS: a way to remember each question you miss =================
   Acronyms and silly sentences for lists, picture pegs for numbers, pair cues for mix-ups, and your own hooks (self-made ones stick best). */
const myHooks=()=>st.myhook||(st.myhook={})

const MW_={A:["Angry","Airmen","Ambushed"],B:["Brave","Bears","Bit"],C:["Crazy","Cats","Chased"],D:["Dancing","Dogs","Dodged"],E:["Eager","Eagles","Escaped"],F:["Fresh","Falcons","Fought"],G:["Giant","Gremlins","Grabbed"],H:["Happy","Hippos","Hugged"],
 I:["Icy","Iguanas","Ignored"],J:["Jolly","Jets","Juggled"],K:["Kind","Kangaroos","Kicked"],L:["Loud","Lions","Licked"],M:["Mighty","Moose","Mocked"],N:["Noisy","Ninjas","Nibbled"],O:["Orange","Otters","Outran"],P:["Purple","Penguins","Punched"],
 Q:["Quick","Quails","Questioned"],R:["Red","Robots","Robbed"],S:["Sleepy","Sergeants","Saluted"],T:["Tiny","Tigers","Tickled"],U:["Ugly","Unicorns","Upset"],V:["Vicious","Vultures","Visited"],W:["Wild","Walruses","Woke"],X:["Xtra","X-rays","X-rayed"],Y:["Young","Yaks","Yelled at"],Z:["Zany","Zebras","Zapped"]}

/* Clause shapes: 2 = noun verb, 3 = adj noun verb, 4 = adj noun verb noun. Longer lists split into two clauses. */
const CLAUSE={2:[1,2],3:[0,1,2],4:[0,1,2,1]}

function sillySent(L){const sz=L.length<=4?[L.length]:[Math.ceil(L.length/2),Math.floor(L.length/2)]
let i=0

  return sz.map(n=>CLAUSE[n].map(r=>{const c=L[i++],w=MW_[c]
return w?w[r]:c}).join(" ")).join(", then ")}
const PEG=["a hero","a bun","a shoe","a tree","a door","a beehive","a pile of sticks","heaven's gate","a fence gate","a vine","a hen"]

const qKey=q=>q.replace(/\s*\(\d+\.\d+\.?\)\s*/g," ").replace(/[?:.]+\s*$/,"").replace(/^(what|which|who|when|where|how|per afh 1,?)\s+(is|are|was|does|do|must|can|many|often|long|much)?\s*(the\s+)?/i,"").trim()

/* 0-10 get one picture
 bigger numbers get one picture per digit */
function pegFor(n){const v=parseFloat(n)
if(Number.isInteger(v)&&v>=0&&v<=10)return PEG[v]
const ds=String(n).replace(/,/g,"").split("").map(d=>d==="."?"a dot":PEG[+d]||d)
return ds.slice(0,-1).join(", ")+" and "+ds[ds.length-1]}
function chunk3(a){const w=a.split(" "),n=Math.ceil(w.length/3)
return[0,1,2].map(i=>w.slice(i*n,(i+1)*n).join(" ")).filter(Boolean)}
function memAid(it,pickT){const out=[]
const a=it.a,key=qKey(it.q)

  if(myHooks()[it.id])out.push({k:"Your hook",t:myHooks()[it.id]})

  /* Mix-up: the pick belongs to a different question */
  const E=(typeof EXPL!=="undefined"&&EXPL[it.id])||{w:{}}
const note=pickT&&E.w[pickT]
const sib=note&&note.startsWith("That's the answer to a different question")

  if(sib){const other=note.split("“")[1]||""
out.push({k:"Don't mix them up",t:"Pair them: “"+qKey(other.replace(/”$/,""))+"” → "+pickT+". “"+key+"” → "+a+". Say both pairs out loud once."})}
  /* Lists: acronym plus a silly sentence */
  const parts=a.replace(/\(.*?\)/g,"").replace(/,? and (?=[A-Za-z])/g,", ").split(/,|
| then /).map(s=>s.trim()).filter(Boolean)

  if(parts.length>=3&&parts.length<=7&&parts.every(p=>p.split(" ").length<=5)){const L=parts.map(p=>(p.match(/[A-Za-z]/)||["?"])[0].toUpperCase())

    out.push({k:"Acronym",t:L.join("-")+": “"+sillySent(L)+".” "+(/order|sequence|step|stage|level|continuum|phase/i.test(it.q)?"The order matters, and the sentence keeps it.":"Each first letter is one item.")})}
  else{/* Numbers: picture pegs, skipping numbers the question already gives you (like "AFH 1") */
    const qn=new Set(it.q.replace(/(?<=\d),(?=\d{3})/g,"").match(/\d+(?:\.\d+)?/g)||[])

    const ns=[...new Set((a.replace(/(?<=\d),(?=\d{3})/g,"").match(/\d+(?:\.\d+)?/g)||[]))].filter(n=>!qn.has(n)).slice(0,2)

    if(ns.length){out.push({k:"Number peg",t:ns.map(n=>n+" = "+pegFor(n)).join("
 ")+". Picture "+(ns.length===1?"that":"those")+" crashing into “"+key+".” The weirder the scene, the better it sticks."})}
    else{/* Single term: first-letter link or a vivid scene */
      const kw=(key.match(/[A-Za-z]{4,}/g)||[]).filter(w=>!/^(that|with|from|your|this|have|they|their|about|after|before|under|which|what|when|where|does)$/i.test(w))
const af=(a.match(/[A-Za-z]/)||[""])[0].toLowerCase()
const m=kw.find(w=>w[0].toLowerCase()===af)

      if(m&&a.split(" ").length<=6)out.push({k:"Letter link",t:"“"+m+"” and “"+a+"” both start with "+af.toUpperCase()+". Say “"+m+" → "+a+"” three times."})

      else if(a.split(" ").length<=8)out.push({k:"Picture it",t:"A billboard over the base gate asks “"+key+"?” Someone spray-paints “"+a.toUpperCase()+"” across it in giant letters. Replay that scene once before bed."})

      else out.push({k:"Chunk it",t:"Say it in three breaths: "+chunk3(a).join(" / ")+". Then say it once without looking."})}}
  /* Contrast with the trap you picked */
  if(pickT&&!sib&&!/^(yes|no)\b/i.test(a)&&pickT.length<=70&&a.length<=90)out.push({k:"Swap it",t:"Cross out “"+pickT+"” in your head and write “"+a+"” over it."})

  const L0=LBY[it.lid]
if(L0&&L0.mn&&!out.some(o=>o.k==="Your hook"))out.push({k:"Lesson hook",t:L0.mn})

  return out}
function memHTML(it,pickT){const aids=memAid(it,pickT)
if(!aids.length)return""
const mine=myHooks()[it.id]

  return `<div class="mem"><div class="lbl" style="color:var(--gold)">Remember it</div>${aids.map(x=>`<div class="memx"><b>${esc(x.k)}:</b> ${esc(x.t)}</div>`).join("")}
   </div>`}
/* Inline editor for your own hook
 delegated so it works on every screen */
document.addEventListener("click",e=>{const b=e.target.closest("[data-hookedit]")
if(!b)return
const id=b.dataset.hookedit,box=b.parentElement

  box.innerHTML=`<form class="stack" style="gap:6px"><textarea rows="2" maxlength="200" placeholder="Your own way to remember it: a rhyme, a joke, a picture" style="font:inherit
font-size:15px
padding:8px
border-radius:4px
border:2px solid var(--line)
background:#0A0F1E
color:var(--ink)
width:100%">${esc(myHooks()[id]||"")}</textarea><button class="btn sm gold">Save hook</button></form>`

  const f=box.querySelector("form"),ta=box.querySelector("textarea")
ta.focus()

  f.onsubmit=ev=>{ev.preventDefault()
const v=ta.value.trim()
if(!v)return
const first=!myHooks()[id]
myHooks()[id]=v
if(first)gainXP(15+10*ml("hookpay"))
save()
sfx.cash()
box.innerHTML=`<div class="memx" style="color:var(--good)"><b>Saved.</b> It will show first next time.${first?" +15 XP.":""}</div>`}})

/* Every trap on a question, with why it's wrong */
function trapsHTML(it){const E=(typeof EXPL!=="undefined"&&EXPL[it.id])
if(!E||!Object.keys(E.w).length)return""
return `<details class="traps"><summary>See the ${Object.keys(E.w).length} trap answers</summary>${Object.entries(E.w).map(([w,n])=>`<div class="xw"><b>“${esc(w)}”:</b> ${esc(n)}</div>`).join("")}</details>`}
function renderJournal(){const ids=Object.keys(st.w).filter(id=>IBY[id]).sort((a,b)=>(st.w[b].n||0)-(st.w[a].n||0))

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">Mistake Journal</h1><button class="btn sm" id="mjb">Clinic</button></div>
   <div class="win small">Every question you've missed and haven't healed yet, most-missed first. Read why the right answer is right, then open the traps to see why each wrong option is wrong. Then go treat them.</div>
   ${ids.length?ids.slice(0,60).map(id=>{const it=IBY[id],w=st.w[id]
return `<div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between"><span class="lbl">Ch ${it.ch} ${esc(chNm(it.ch)||"")}</span><span class="chip" style="color:var(--bad)
border-color:var(--bad)">Missed ${w.n||1}x</span></div><div style="font-weight:600">${esc(it.q)}</div>${explainHTML({it,opts:[{t:it.a,ok:true}]},null)}${memHTML(it,null)}${trapsHTML(it)}</div>`}).join(""):`<div class="win small muted">No wounds. Clean record.</div>`}</div>`

  $("#mjb").onclick=()=>openScreen(renderClinic)}

/* ================= LEARNING ENGINE: lock in all 843 before test day =================
   Built on retrieval research: spaced retrieval beats one sitting, successive relearning (right again on a later day),
   hypercorrection (sure-but-wrong misses get fixed best), pretesting (guess before you've studied it), covert recall
   (answer in your head before you see choices), and sleep between a review and its retest. */
const MXGOAL=2

const mxOf=id=>(st.mx||{})[id]

const mxLocked=id=>{const m=mxOf(id)
return!!(m&&m.lk)}

const mxCount=()=>ITEMS.reduce((n,it)=>n+(mxLocked(it.id)?1:0),0)

/* Questions you'd already gotten right before this update count as one earlier day */
function mxInit(){if(st.mxInit)return
st.mx=st.mx||{}
for(const id in st.seen){if(IBY[id]&&st.seen[id].r>0&&!st.w[id]&&!st.mx[id])st.mx[id]={d:["prior"],l:1,lk:0}}st.mxInit=1}
function mxDayGet(){mxInit()
if(!st.mxDay||st.mxDay.d!==today()){const dl=Math.max(1,dayDiff(today(),TEST))
let lk=0,nw=0
for(const it of ITEMS){if(mxLocked(it.id))lk++
else if(!st.seen[it.id])nw++}
  st.mxDay={d:today(),lk:0,nw:0,goal:Math.ceil((ITEMS.length-lk)/dl),goalNew:Math.ceil(nw/Math.max(1,dl-1)),paid:0}}return st.mxDay}
function mxLog(id,ok){if(!IBY[id])return
const D=mxDayGet()
const t=today()
const m=st.mx[id]||{d:[],l:0,lk:0}

  if(!st.seen[id])D.nw++

  if(ok){if(!m.d.includes(t))m.d.push(t)
m.d=m.d.slice(-4)
if(st.hc&&st.hc[id]&&st.hc[id]!==t)delete st.hc[id]}
  else{m.d=m.d.filter(x=>x!==t).slice(-1)
st.mxMiss=st.mxMiss&&st.mxMiss.d===t?st.mxMiss:{d:t,ids:[]}
if(!st.mxMiss.ids.includes(id))st.mxMiss.ids.push(id)}
  const was=m.lk
m.lk=ok&&m.d.length>=MXGOAL?1:0
m.l=ok?1:0
st.mx[id]=m

  if(m.lk&&!was){D.lk++
const n=mxCount()
if(ml("lockbonus"))gainCash(10*ml("lockbonus"))

    if(D.lk===D.goal&&!D.paid){D.paid=1
gainCash(75+40*ml("mxbonus"))
setTimeout(()=>{toast("Today's lock-in mission complete! +$75")
confetti()
sfx.rank()},700)}
    else if(n%25===0){gainCash(100)
setTimeout(()=>{toast("Lock-in chest: "+n+" questions locked in. +$100")
confetti()},700)}
    else setTimeout(()=>toast("Locked in for test day: "+n+"/"+ITEMS.length),150)}}
function mxPlan(){const D=mxDayGet()
const dl=Math.max(1,dayDiff(today(),TEST))
let lk=0,sh=0,nw=0
for(const it of ITEMS){if(mxLocked(it.id))lk++
else if(st.seen[it.id])sh++
else nw++}return{dl,tot:ITEMS.length,lk,sh,nw,D}}
/* Spread new questions across chapters so they interleave instead of clumping */
function interleaveCh(arr){const g={}
for(const it of shuffle(arr))(g[it.ch]=g[it.ch]||[]).push(it)
const ks=shuffle(Object.keys(g)),out=[]
let more=true
while(more){more=false
for(const k of ks){const x=g[k].shift()
if(x){out.push(x)
more=true}}}return out}
/* High-yield first: each question's share of the test is its chapter weight divided by the chapter's question count. Weighted shuffle keeps chapters mixed. */
let ICNT=null
function hiYield(arr){if(!ICNT){ICNT={}
for(const it of ITEMS)ICNT[it.ch]=(ICNT[it.ch]||0)+1}return arr.map(it=>[it,Math.pow(Math.random(),ICNT[it.ch]/((CHW[it.ch]||1)*10))]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function drillItems(kind){mxInit()
const t=today(),used=new Set(),out=[]

  const add=(arr,n)=>{for(const it of arr){if(out.length>=n)break
if(it&&!used.has(it.id)){used.add(it.id)
out.push(it)}}}

  if(kind==="lo"){add((st.mxMiss&&st.mxMiss.d===t?st.mxMiss.ids:[]).map(id=>IBY[id]),12)
return shuffle(out)}
  if(kind==="rv"){add((st.lo&&st.lo.ids||[]).map(id=>IBY[id]),12)
return shuffle(out)}
  if(kind==="wu"){add(shuffle(ITEMS.filter(it=>mxLocked(it.id))),10)
add(shuffle(ITEMS.filter(it=>st.seen[it.id]&&st.seen[it.id].r>0&&!st.w[it.id])),10)
return out}
  const ready=hiYield(ITEMS.filter(it=>{const m=mxOf(it.id)
return st.seen[it.id]&&!(m&&m.lk)&&!(m&&m.d.includes(t))}))

  const nwN=ITEMS.filter(it=>!st.seen[it.id]).length,heavy=nwN>ITEMS.length*.25
add(shuffle(Object.keys(st.hc||{}).map(id=>IBY[id])),3)
add(shuffle(dueWounds().map(id=>IBY[id])),heavy?5:6)
add(ready,heavy?7:10)

  add(hiYield(ITEMS.filter(it=>!st.seen[it.id])),15)
add(ready,15)
add(shuffle(ITEMS.filter(it=>!mxLocked(it.id))),15)
add(shuffle(ITEMS),15)

  return shuffle(out)}
let drl=null
const DRT={pd:"Power Drill",lo:"Lights Out",rv:"Reveille",wu:"Test-morning warm-up",as:"Assessment",wk:"Weak-spot drill",ch:"Chapter drill",tq:"Quick check"}

function startDrill(kind,its0){const its=its0||drillItems(kind)
if(!its.length){toast(kind==="lo"?"No misses today. Sleep easy.":"Nothing to review.")
return}
  drl={kind,q:its.map(it=>({it,qq:makeQ(it,true,true),fresh:!st.seen[it.id],retry:0})),i:0,ph:"think",conf:"t",ans:null,ok:0,n:0,lk0:mxCount(),shock:0,fixed:0,uniq:its.length}
openScreen(renderDrill)}
function renderDrill(){if(!drl)return toWorld()
const e=drl.q[drl.i]
if(!e)return drillEnd()
const q=e.qq,it=e.it,m=mxOf(it.id),t=today()

  const head=`<div class="row" style="justify-content:space-between"><span class="lbl">${DRT[drl.kind]} &middot
 ${drl.i+1}/${drl.q.length}${drl.combo>=2?` <span class="dcombo" style="color:var(--gold)">x${drl.combo} combo</span>`:""}</span>${backBtn("Quit")}</div><div class="bar gold"><i style="width:${drl.i/drl.q.length*100}%"></i></div>`

  const chip=(c,x)=>`<span class="chip" style="border-color:${c}
color:${c}">${x}</span>`

  const tag=e.retry?chip("var(--bad)","Retry: nail it this time"):e.fresh?chip("var(--sky)","Scout: first look, guess boldly"):st.hc&&st.hc[it.id]?chip("var(--bad)","You were sure and wrong on this"):m&&!m.lk&&m.d.filter(x=>x!==t).length>=MXGOAL-1?chip("var(--good)","Right now = locked in"):m&&m.lk?chip("var(--good)","Locked. Keep it that way"):""

  const top=`<div class="row" style="gap:6px
flex-wrap:wrap"><span class="lbl">Ch ${it.ch} ${esc(chNm(it.ch))}</span>${tag}</div><div class="slab">${esc(q.q)}</div>`

  if(drl.ph==="think"){
    view.innerHTML=`<div class="stack">${head}${top}<div class="win small" style="text-align:center">Choices are hidden. <b>Say the answer in your head first.</b> Pulling it from memory is what makes it stick. Then call your confidence.</div>
     <div class="row" style="gap:6px">${[["s","Sure"],["t","Think so"],["g","No idea"]].map(([k,n])=>`<button class="btn sm ${drl.conf===k?"gold":""}" data-cf="${k}" style="flex:1">${n}</button>`).join("")}</div>
     <button class="btn gold wide" id="drRev" disabled>Show choices</button></div>`
wireBack()

    view.querySelectorAll("[data-cf]").forEach(b=>b.onclick=()=>{drl.conf=b.dataset.cf
view.querySelectorAll("[data-cf]").forEach(x=>x.classList.toggle("gold",x===b))})

    const i0=drl.i,rv=$("#drRev")
setTimeout(()=>{if(drl&&drl.i===i0&&drl.ph==="think"&&rv.isConnected)rv.disabled=false},e.retry?700:1400)

    rv.onclick=()=>{drl.ph="q"
renderDrill()}
return}
  const ans=drl.ans

  view.innerHTML=`<div class="stack">${head}${top}<div class="opts">${q.opts.map((o,k)=>{let c=""
if(ans!=null){if(o.ok)c="ok"
else if(k===ans)c="no"}return `<button class="opt ${c}" data-pk="${k}" ${ans!=null?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>
   ${ans!=null?`<div class="why ${q.opts[ans].ok?"ok":"no"} ${drl.shockNow?"shock":""}"><b>${esc(drl.msg)}</b>${explainHTML(q,ans)}</div><button class="btn gold wide" id="drN">Next</button>`:""}</div>`
wireBack()

  view.querySelectorAll("[data-pk]:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.pk,ok=q.opts[k].ok,wasL=mxLocked(it.id),hc0=!!(st.hc&&st.hc[it.id])

    drl.ans=k
drl.n++
drl.shockNow=false
record(it.id,ok)

    if(ok){drl.ok++
drl.combo=(drl.combo||0)+1
drl.best=Math.max(drl.best||0,drl.combo)
sfx.ok(Math.min(drl.combo,12))
gainXP((e.retry?4:8)+(2+ml("comboking"))*Math.min(drl.combo-1,10)+(e.fresh?2*ml("scoutluck"):0))
if(ml("drillpay"))gainCash(3*ml("drillpay"))
if(["as","wk","ch"].includes(drl.kind)&&ml("assessor"))gainXP(3*ml("assessor"))
if(hc0&&!(st.hc&&st.hc[it.id])){drl.fixed++
if(ml("shockpay"))gainCash(25*ml("shockpay"))}
      if(drl.conf==="g")drl.q.splice(Math.min(drl.q.length,drl.i+5),0,{it,qq:makeQ(it,true,true),fresh:false,retry:1})

      drl.msg=mxLocked(it.id)&&!wasL?"Locked in! Right on two different days.":drl.conf==="g"?"Right, but you guessed. It comes back in 5 to prove it.":e.retry?"Fixed. That retry is what makes it stick.":"Correct."}
    else{sfx.no()
if(!(e.fresh&&ml("scoutluck")))drl.combo=0
drl.q.splice(Math.min(drl.q.length,drl.i+3),0,{it,qq:makeQ(it,true,true),fresh:false,retry:1})

      if(drl.conf==="s"){st.hc=st.hc||{}
st.hc[it.id]=today()
drl.shock++
drl.shockNow=true
if(navigator.vibrate)try{navigator.vibrate([60,40,60])}catch(x){}
        drl.msg="SHOCK: sure and wrong! Your brain fixes these misses best, so read why. It comes back in 3 questions and again tomorrow."}
      else drl.msg=e.fresh?"Scout miss, and that's fine. Guessing first makes the real answer stick. It comes back in 3 questions.":"Not quite. It comes back in 3 questions. Get it right then."}
    save()
renderDrill()
if(ok)burstAt(view.querySelector(`[data-pk="${k}"]`),drl.combo)})

  const n=$("#drN")
if(n)n.onclick=()=>{drl.ans=null
drl.ph="think"
drl.conf="t"
drl.i++
renderDrill()
window.scrollTo(0,0)}}
function drillEnd(){const P=drl
drl=null
const gained=mxCount()-P.lk0,pct=Math.round(P.ok/Math.max(1,P.n)*100)

  /* Variable reward chest: usually small, sometimes a jackpot */
  const r=Math.random(),chest=r<.07+.03*ml("chestluck")?200:r<.25?70:25,cash=chest+5*Math.max(0,gained)
gainCash(cash)
gainXP(P.kind==="rv"?Math.round(10*P.ok*(1+.5*ml("earlybird"))):0)
if(P.kind==="lo"&&ml("nightowl"))gainCash(20*ml("nightowl"))

  st.drills=st.drills||{n:0,d:"",streak:0}
if(st.drills.d!==today()&&ml("reportin"))gainCash(10*ml("reportin"))
if(st.drills.d!==today()){st.drills.streak=st.drills.d===addDays(today(),-1)?st.drills.streak+1:1
st.drills.d=today()}st.drills.n++
if(ml("momentum"))gainCash(15*ml("momentum")*Math.min(5,st.drills.streak))

  if(P.kind==="lo")st.lo={d:today(),ids:P.q.map(e=>e.it.id).filter((v,i,a)=>a.indexOf(v)===i),done:0}

  if(P.kind==="rv"&&st.lo)st.lo.done=1

  save()
if(chest>=200){confetti()
sfx.rank()}const PL=mxPlan()

  view.innerHTML=`<div class="stack" style="text-align:center"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${DRT[P.kind]} done</h1>${backBtn("Exit")}</div>
   <div class="win stack"><div class="score" style="font-size:34px
color:var(--good)">+${Math.max(0,gained)}</div><div class="lbl">locked in for test day</div><div class="bar" style="height:12px"><i style="width:${PL.lk/PL.tot*100}%
background:var(--good)"></i></div><div class="small muted">${PL.lk}/${PL.tot} locked &middot
 ${PL.nw} never seen &middot
 ${PL.dl} day(s) left</div></div>
   <div class="win stack"><div class="item"><span>Accuracy (retries included)</span><b>${pct}%</b></div><div class="item"><span>Sure-and-wrong shocks</span><b>${P.shock}</b></div><div class="item"><span>Old shocks fixed</span><b>${P.fixed}</b></div><div class="item"><span>Best combo</span><b>x${P.best||0}</b></div><div class="item"><span>Drill streak</span><b>${st.drills.streak} day(s)</b></div></div>
   <div class="win" style="border-color:var(--gold)"><div class="pix" style="font-size:12px
color:var(--gold)">${chest>=200?"JACKPOT CHEST":chest>=70?"Gold chest":"Supply chest"}</div><div class="score" style="font-size:26px">+$${cash}</div>${P.kind==="rv"?`<div class="small">Reveille bonus: +${10*P.ok} XP</div>`:""}</div>
   ${P.kind==="lo"?`<div class="win small">Now put the phone down and sleep. Sleep locks in what you just reviewed. Tomorrow, <b>Reveille</b> retests these ${st.lo.ids.length} for double XP.</div>`:""}
   <button class="btn gold wide" id="drAgain">Another Power Drill</button><button class="btn wide" id="drKm">Open the Knowledge Map</button><button class="btn wide" id="drOrd">Back to orders</button></div>`

  wireBack()
$("#drAgain").onclick=()=>startDrill("pd")
$("#drOrd").onclick=()=>openScreen(renderOrders)
$("#drKm").onclick=()=>{kOpen=null
openScreen(renderKnow)}}
function mxCard(){const P=mxPlan(),D=P.D,hr=new Date().getHours()
const misses=st.mxMiss&&st.mxMiss.d===today()?st.mxMiss.ids.length:0

  const loDone=st.lo&&st.lo.d===today(),loOK=hr>=19&&misses&&!loDone,rvOK=st.lo&&st.lo.d===addDays(today(),-1)&&!st.lo.done

  const lkLeft=Math.max(0,D.goal-D.lk),nwLeft=Math.max(0,D.goalNew-D.nw)

  if(dayDiff(today(),TEST)===0)return testDayCard()

  return `<div class="win stack" style="border-color:var(--gold)"><div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px">Lock-in plan</h2><span class="chip gold">${P.lk}/${P.tot} locked</span></div>
   <div class="bar" style="height:14px
display:flex"><i style="width:${P.lk/P.tot*100}%
background:var(--good)"></i><i style="width:${P.sh/P.tot*100}%
background:var(--gold)
opacity:.55"></i></div>
   <div class="small muted">Green: locked in (right on 2 different days). Gold: seen, not locked yet. Empty: ${P.nw} never seen.</div>
   <div class="item"><div><b>Today's mission ${lkLeft||nwLeft?"":"&#10003
"}</b><div class="small muted">${lkLeft||nwLeft?`Lock in ${lkLeft} more${nwLeft?` and meet ${nwLeft} new`:""} today to have all ${P.tot} locked by the ${TEST.slice(8)}th. Finish it for +$75.`:"Done for today. Extra drills still bank tomorrow's locks."}</div></div><span class="chip">${D.lk}/${D.goal}</span></div>
   <div class="bar"><i style="width:${Math.min(100,D.lk/Math.max(1,D.goal)*100)}%
background:var(--good)"></i></div>
   <button class="btn gold wide" id="pdGo">Power Drill: 15 questions, about 6 min</button><button class="btn wide" id="qnGo">Quiz Night: game-show board${st.quizN&&st.quizN.best?" (record $"+st.quizN.best+")":""}</button><button class="btn wide" id="kmGo">Knowledge Map: what you know vs. don't</button>
   ${rvOK?`<button class="btn wide" id="rvGo" style="border-color:var(--sky)">Reveille: retest last night's ${st.lo.ids.length} (bonus XP)</button>`:""}
   ${loOK?`<button class="btn wide" id="loGo">Lights Out: today's ${misses} misses, then sleep</button>`:`<div class="small muted">${loDone?"Lights Out done. Reveille retests them tomorrow.":"Lights Out opens at 1900: review today's misses right before bed. Reveille retests them in the morning, after sleep has locked them in."}</div>`}</div>`}
function wireMx(){const g=(s,k)=>{const b=$(s)
if(b)b.onclick=()=>startDrill(k)}
g("#pdGo","pd")
g("#rvGo","rv")
g("#loGo","lo")
g("#wuGo","wu")
const qb=$("#qnGo")
if(qb)qb.onclick=startQuizNight
const kb=$("#kmGo")
if(kb)kb.onclick=()=>{kOpen=null
openScreen(renderKnow)}}
/* Test day: no new material. A short warm-up on questions you own, then go. */
function testDayCard(){return `<div class="win stack" style="border-color:var(--good)"><h2 class="pix" style="font-size:12px
color:var(--good)">Test day</h2>
  <div class="small">No new material today. A quick warm-up on questions you already own gets your head in the game and your confidence up.</div>
  <button class="btn gold wide" id="wuGo">Warm-up: 10 questions you own</button>
  <div class="small"><b>Checklist</b><br>&#9744
 Eat something and bring water<br>&#9744
 Get there early with your ID<br>&#9744
 Read the whole question and every option before you pick<br>&#9744
 Watch for the traps you've trained on: one wrong item slipped into a list, a number that's close, the answer to a different question<br>&#9744
 Answer every question. A blank can't score<br>&#9744
 Questions 61 to 80 are judgment scenarios. Use the same thinking as the SJT drills</div></div>`}
/* The nudge: every time you open the game, the next best move is one tap away */
function mxNudge(){if(mode==="battle"||(typeof drl!=="undefined"&&drl)||document.querySelector(".nudge"))return
const now=Date.now()
if(st.nudgeAt&&now-st.nudgeAt<3*3600e3)return

  const P=mxPlan(),D=P.D,dl=dayDiff(today(),TEST),hr=new Date().getHours()
if(dl<0)return

  const rv=st.lo&&st.lo.d===addDays(today(),-1)&&!st.lo.done,misses=st.mxMiss&&st.mxMiss.d===today()?st.mxMiss.ids.length:0,lo=hr>=19&&misses&&!(st.lo&&st.lo.d===today())

  const left=Math.max(0,D.goal-D.lk)
let title,body,btn,kind

  if(dl===0){title="Test day."
body="You trained for this. Do a 10-question warm-up on questions you own, then go get your 90."
btn="Warm up"
kind="wu"}
  else if(rv){title="Reveille!"
body=`Retest the ${st.lo.ids.length} you reviewed before bed while sleep still has them fresh. Bonus XP.`
btn="Start Reveille"
kind="rv"}
  else if(lo&&!left){title="Lights Out"
body=`Mission done. Review the ${misses} you missed today right before bed and let sleep lock them in.`
btn="Start Lights Out"
kind="lo"}
  else if(left){title=`${dl} day${dl===1?"":"s"} to the PFE`
body=`${P.lk}/${P.tot} locked in. The mission for today: lock in ${left} more${D.lk?` (${D.lk} done)`:""}. One Power Drill is 6 minutes.`
btn="Power Drill now"
kind="pd"}
  else return

  st.nudgeAt=now
save()
const d=document.createElement("div")
d.className="nudge"

  d.innerHTML=`<div class="win stack" style="max-width:360px
margin:auto
border-color:var(--gold)"><div class="pix" style="font-size:13px
color:var(--gold)">${esc(title)}</div><div class="small">${esc(body)}</div>
   <div class="bar" style="height:10px"><i style="width:${P.lk/P.tot*100}%
background:var(--good)"></i></div><button class="btn gold wide" data-ng="go">${esc(btn)}</button><button class="btn sm" data-ng="no">Later</button></div>`

  document.body.appendChild(d)
d.querySelector("[data-ng=go]").onclick=()=>{d.remove()
startDrill(kind)}
d.querySelector("[data-ng=no]").onclick=()=>d.remove()}

/* ================= QUIZ NIGHT: a game-show board hosted by CMSgt (ret) Hale =================
   Five chapters by four rows. Tile value tracks your history: $100 for facts you've locked in, $200 for ones you've seen,
   $300 for new ones, $400 for the ones you keep missing. Right adds the value, wrong subtracts it.
   One hidden Daily Double, then a Final Round wager on your weakest chapter. You answer in your head before buzzing in. */
let qnRun=null

const QNOK=c=>ITEMS.filter(it=>it.ch===c&&!/^(yes|no)\b/i.test(it.a)).length>=6

const QNSHORT={1:"Profession",5:"Org & Command",7:"Enlisted Force",8:"Evals & Awards",9:"Promotions",11:"Personnel",12:"Finance",13:"Developing Orgs",14:"Developing Others",15:"Developing Self",17:"Emergency Mgmt",18:"Security",19:"Conduct",20:"Enforcing Standards",22:"Fitness",24:"Customs & Courtesies"}

function qnPickCh(){return ALLCH.filter(QNOK).map(c=>[c,Math.pow(Math.random(),1/(CHW[c]||1))]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0])}
function qnTier(it){if(st.w[it.id])return 3
if(!st.seen[it.id])return 2
if(mxLocked(it.id))return 0
return 1}
function startQuizNight(){const used=new Set()

  const cols=qnPickCh().map(c=>{const pool=shuffle(ITEMS.filter(it=>it.ch===c&&!/^(yes|no)\b/i.test(it.a)))

    const row=[0,1,2,3].map(v=>{const it=pool.find(x=>!used.has(x.id)&&qnTier(x)===v)||pool.find(x=>!used.has(x.id)&&Math.abs(qnTier(x)-v)<=1)||pool.find(x=>!used.has(x.id))
if(it)used.add(it.id)
return it})

    return{c,row}}).filter(col=>col.row.every(Boolean)).slice(0,5).sort((a,b)=>a.c-b.c)

  qnRun={cols,done:{},score:0,dd:[Math.floor(Math.random()*cols.length),1+Math.floor(Math.random()*3)],cur:null,ph:"board",right:0,n:0}
openScreen(renderQuizNight)}
function renderQuizNight(){const Q=qnRun
if(!Q)return toWorld()

  const top=`<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Quiz Night</h1>${backBtn("Quit")}</div>
   <div class="row" style="justify-content:space-between"><span class="lbl">Host: CMSgt (ret) Hale</span><span class="pix" style="font-size:16px
color:${Q.score<0?"var(--bad)":"var(--gold)"}">$${Q.score}</span></div>`

  const left=Q.cols.reduce((a,col,ci)=>a+col.row.filter((_,ri)=>!Q.done[ci+":"+ri]).length,0)

  if(Q.ph==="board"){if(!left){Q.ph="fwager"
return renderQuizNight()}
    view.innerHTML=`<div class="stack">${top}<div class="small muted">Pick a tile. The big money is on questions you keep missing or haven't seen. A wrong answer costs the tile. One tile hides a Daily Double.</div>
     <div class="qnb" style="grid-template-columns:repeat(${Q.cols.length},1fr)">${Q.cols.map(col=>`<div class="qnh">${esc(QNSHORT[col.c]||chNm(col.c))}</div>`).join("")}${[0,1,2,3].map(ri=>Q.cols.map((col,ci)=>{const d=Q.done[ci+":"+ri]
return `<button class="qnt" data-qc="${ci}" data-qr="${ri}" ${d?"disabled":""}>${d?"":"$"+(ri+1)*100}</button>`}).join("")).join("")}</div></div>`
wireBack()

    view.querySelectorAll("[data-qc]:not([disabled])").forEach(b=>b.onclick=()=>{const ci=+b.dataset.qc,ri=+b.dataset.qr,dd=Q.dd[0]===ci&&Q.dd[1]===ri,it=Q.cols[ci].row[ri]

      Q.cur={it,q:makeQ(it,true,true),val:(ri+1)*100,dd,buzz:false,ans:null}
Q.done[ci+":"+ri]=1
if(dd){Q.ph="wager"
sfx.rank()}else{Q.ph="clue"
sfx.cash()}renderQuizNight()})
return}
  if(Q.ph==="wager"||Q.ph==="fwager"){const fin=Q.ph==="fwager"

    if(fin&&!(Q.cur&&Q.cur.fin)){const wk=ALLCH.filter(QNOK).map(c=>[c,knowReady(c)]).sort((a,b)=>a[1]-b[1])[0][0]
const usedIds=new Set(Q.cols.flatMap(c=>c.row.map(i=>i.id)))

      const pool=ITEMS.filter(it=>it.ch===wk&&!usedIds.has(it.id)&&!/^(yes|no)\b/i.test(it.a))
const it=pool.find(i=>st.w[i.id])||pool.find(i=>!st.seen[i.id])||pick(pool)

      Q.cur={fin:1,it,q:makeQ(it,true,true),val:0,buzz:false,ans:null}}
    const mx=fin?Math.max(Q.score,200):Math.max(Q.score,400)+200*ml("quizdd"),w0=Math.round(mx/2/50)*50

    view.innerHTML=`<div class="stack" style="text-align:center">${top}<div class="win stack"><div class="qndd">${fin?"FINAL ROUND":"DAILY DOUBLE"}</div>
     <div class="small">Category: <b>${esc(chNm(Q.cur.it.ch))}</b>${fin?", your weakest chapter":""}. How much do you bet you know it?</div>
     <input type="range" id="qnw" min="0" max="${mx}" step="50" value="${w0}" style="width:100%
accent-color:var(--gold)"><div class="pix" id="qnwv" style="font-size:20px
color:var(--gold)">$${w0}</div>
     <button class="btn gold wide" id="qnwb">Lock in the bet</button></div></div>`
wireBack()

    $("#qnw").oninput=e=>{$("#qnwv").textContent="$"+e.target.value}
$("#qnwb").onclick=()=>{Q.cur.val=+$("#qnw").value
Q.ph="clue"
renderQuizNight()}
return}
  if(Q.ph==="clue"){const C=Q.cur,q=C.q

    view.innerHTML=`<div class="stack">${top}<div class="lbl">${esc(chNm(C.it.ch))} &middot
 ${C.fin?"Final Round ":C.dd?"Daily Double ":""}$${C.val}</div><div class="slab">${esc(q.q)}</div>
     ${!C.buzz?`<div class="small muted" style="text-align:center">Answer it in your head first, then buzz in.</div><button class="btn gold wide" id="qnbz" disabled>Buzz in</button>`
      :`<div class="opts">${q.opts.map((o,k)=>{let c=""
if(C.ans!=null){if(o.ok)c="ok"
else if(k===C.ans)c="no"}return `<button class="opt ${c}" data-qk="${k}" ${C.ans!=null?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>`}
     ${C.ans!=null?`<div class="why ${q.opts[C.ans].ok?"ok":"no"}"><b>${q.opts[C.ans].ok?"Right! +$"+C.val:"Wrong. -$"+C.val}</b>${explainHTML(q,C.ans)}</div><button class="btn gold wide" id="qnn">${C.fin?"See final score":"Back to the board"}</button>`:""}</div>`
wireBack()

    const bz=$("#qnbz")
if(bz){setTimeout(()=>{if(bz.isConnected)bz.disabled=false},1200)
bz.onclick=()=>{C.buzz=true
renderQuizNight()}}
    view.querySelectorAll("[data-qk]:not([disabled])").forEach(b=>b.onclick=()=>{const k=+b.dataset.qk,ok=q.opts[k].ok
C.ans=k
Q.n++
record(C.it.id,ok)

      if(ok){Q.right++
Q.score+=C.val
sfx.ok(Math.min(12,Q.right))}else{Q.score-=C.val
sfx.no()}save()
renderQuizNight()
if(ok)burstAt(view.querySelector(`[data-qk="${k}"]`),Math.round(C.val/50))})

    const nx=$("#qnn")
if(nx)nx.onclick=()=>{if(C.fin)Q.ph="end"
else{Q.ph="board"
Q.cur=null}renderQuizNight()
window.scrollTo(0,0)}
return}
  /* End: pay out once, then the scoreboard */
  st.quizN=st.quizN||{best:0,n:0}
const pay=Math.max(0,Math.round(Q.score/10*(1+.25*ml("quizhost"))))

  if(!Q.paid){Q.paid=1
st.quizN.n++
Q.rec=Q.score>st.quizN.best&&Q.score>0
if(Q.rec)st.quizN.best=Q.score
gainCash(pay)
gainXP(6*Q.right)
save()
if(Q.rec){confetti()
sfx.rank()}}
  const line=Q.score>=3000?"Outstanding. That's a board-ready performance.":Q.score>0?"Solid night. The ones you missed are already queued for review.":"Rough night. Every miss just went into your review queue, so it still counts."

  view.innerHTML=`<div class="stack" style="text-align:center">${top}<div class="win stack"><div class="lbl">Final score</div><div class="score" style="color:${Q.score<0?"var(--bad)":"var(--gold)"}">$${Q.score}</div>
   <div class="small">${Q.right}/${Q.n} right &middot
 ${Q.rec?"<b style='color:var(--good)'>New record!</b>":"Record $"+st.quizN.best}</div><div class="small muted">Payout: $${pay} per diem and ${6*Q.right} XP.</div></div>
   <div class="small muted">&ldquo
${esc(line)}&rdquo
 CMSgt (ret) Hale</div><button class="btn gold wide" id="qnag">Play again</button><button class="btn wide" id="qnor">Back to orders</button></div>`
wireBack()

  $("#qnag").onclick=startQuizNight
$("#qnor").onclick=()=>{qnRun=null
openScreen(renderOrders)}}

/* ================= EAST DISTRICT, BX x2, NEW RETENTION MODES =================
   Everything here builds on the learning engine: the Briefing Room (teach it back),
   Last Airman Standing (sudden death), and the Chapel (Lights Out and Reveille any time). */
const ml=b=>{try{return modLv(b)}catch(e){return 0}}

const hslHex=(h,s,l)=>{s/=100
l/=100
const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))
return "#"+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("")}


/* ---------- BX doubled again: every section grows by about 100 ---------- */
const PAL2=[["Solar","#F59E0B","#B45309","#FEF3C7","#78350F"],["Glacier","#7DD3FC","#0369A1","#F0F9FF","#0C4A6E"],["Orchid","#C084FC","#7E22CE","#FAE8FF","#581C87"],["Moss","#65A30D","#3F6212","#ECFCCB","#1A2E05"],
 ["Rust","#B91C1C","#7F1D1D","#FECACA","#450A0A"],["Slate","#64748B","#334155","#E2E8F0","#0F172A"],["Coral","#FB7185","#BE123C","#FFE4E6","#881337"],["Teal","#14B8A6","#0F766E","#CCFBF1","#134E4A"],
 ["Mustard","#EAB308","#854D0E","#FEF9C3","#422006"],["Indigo","#6366F1","#3730A3","#E0E7FF","#1E1B4B"],["Desert","#D4A373","#A47148","#FAEDCD","#5E3A1E"],["Night Ops","#1E293B","#0B1120","#22D3EE","#020617"],
 ["Blossom","#F9A8D4","#DB2777","#FDF2F8","#831843"],["Olive","#84804A","#57532E","#ECEBD0","#2F2D18"],["Lava","#EA580C","#9A3412","#FDE68A","#431407"],["Sky","#38BDF8","#0284C7","#E0F2FE","#075985"],
 ["Plum","#9D174D","#500724","#FBCFE8","#2A0414"],["Steel","#94A3B8","#475569","#F8FAFC","#1E293B"],["Lime","#A3E635","#4D7C0F","#F7FEE7","#1A2E05"],["Obsidian","#18181B","#09090B","#A855F7","#000000"]]

try{let i3=0
PAL2.forEach(([pn,s,p,d,e],pi)=>[["stripe","service stripes",180],["sash","ceremonial sash",300],["badge","badge blouse",220],["cape","command cape",520],["dots","digital pattern",200]].forEach(([pat,gn,base])=>{
  const k="u3"+pi+pat,ex=i3%9===2?"crate":i3%11===6?"bm":null
LOOKS[k]={n:pn+" "+gn,t:"uni",price:ex?0:base+pi*18,d:exTag(pn,ex,"The "+pn.toLowerCase()+" "+gn+"."),crate:ex==="crate"||undefined,bm:ex==="bm"||undefined}
UNI[k]={s,p,d,e}
UNIDRAW[k]=(r,u)=>UPAT[pat](r,u)
i3++}))}catch(e){}
try{let j3=0
PAL2.forEach(([pn,c,,c2],pi)=>[["boonie","boonie hat",90],["cowboy","rodeo hat",260],["headset","comms headset",180],["goggles","flight goggles",150],["bandana","bandana",60]].forEach(([sh,hn,base])=>{
  const k="h3"+pi+sh,ex=j3%9===3?"crate":j3%11===5?"bm":null
LOOKS[k]={n:pn+" "+hn,t:"hat",price:ex?0:base+pi*14,d:exTag(pn,ex,"A "+pn.toLowerCase()+" "+hn+"."),crate:ex==="crate"||undefined,bm:ex==="bm"||undefined}
HATC[k]=c
HATDRAW[k]=(r,cc)=>HSHAPE[sh](r,cc,c2)
j3++}))}catch(e){}
try{const TPN={dog:"Hound",cat:"Cat",fox:"Fox",dragon:"Dragon",bot:"Bot",owl:"Owl",bunny:"Bunny",slime:"Slime",ghost:"Spirit",penguin:"Penguin"}

  PAL2.forEach(([pn,a,b2,c],pi)=>(pi<10?["dog","cat","fox","dragon","bot"]:["owl","bunny","slime","ghost","penguin"]).forEach((tpl,ti)=>{const i=pi*5+ti,leg=i%17===8,f0=FXR[(i+5)%FXR.length],fxo={}
Object.keys(f0).forEach(x=>fxo[x]=+(leg?f0[x]*2:f0[x]*1.15).toFixed(3))

    PETS["p3"+i]={n:(leg?"Legendary ":"")+pn+" "+TPN[tpl],price:leg?1300+i*10:300+(i%10)*60,d:fxText(fxo)+".",fx:fxo,tpl,c:[a,b2,c]}}))}catch(e){}
try{Object.keys(GEAR).filter(k=>/^g[wac]\d+$/.test(k)).forEach(k=>{const G=GEAR[k]
[["t","Tuned",1.25,1.7],["p","Prestige",1.6,2.8]].forEach(([s,pre,m,pm])=>{const fx={}
Object.keys(G.fx).forEach(x=>fx[x]=+(G.fx[x]*m).toFixed(3))
GEAR[k+s]={n:pre+" "+G.n,slot:G.slot,price:Math.round(G.price*pm),d:fxText(fx)+".",fx}})})}catch(e){}
try{const uP={coffee:20,mre:60,intel:40,hook:25,wingman:35,pass:60,net:30,mnet:300},ks=Object.keys(uP)

  ks.forEach(k=>[100,200].forEach(n=>{BXSUP["z"+k+n]={n:ITEMDEF[k].n+" pallet ("+n+")",d:n+" "+ITEMDEF[k].n+". Pallet pricing.",price:Math.round(uP[k]*n*(n===200?.5:.56)),f:addI(k,n)}}))

  [[50,"xp"],[100,"xp"],[1000,"xp"],[2000,"xp"],[50,"cash"],[100,"cash"],[1000,"cash"],[2000,"cash"]].forEach(([n,t])=>{BXSUP["z"+t+n]={n:(t==="xp"?"Double XP orders":"Per diem voucher")+" ("+n+")",d:"Next "+n+" right answers earn 2x "+(t==="xp"?"XP":"per diem")+".",price:Math.round(n*(n>=1000?4:4.8)),f:()=>{st.boost[t]+=n}}})

  for(let a=0
a<ks.length
a++)for(let b=a+1
b<ks.length
b++)[[3,"field"],[8,"depot"]].forEach(([q,sz])=>{const k1=ks[a],k2=ks[b]
if(k1==="mnet"&&q===8||k2==="mnet"&&q===8)q=2

    BXSUP["zk"+k1+k2+sz]={n:ITEMDEF[k1].n+" & "+ITEMDEF[k2].n+" "+sz+" kit",d:q+" "+ITEMDEF[k1].n+" and "+q+" "+ITEMDEF[k2].n+".",price:Math.round((uP[k1]+uP[k2])*q*.8),f:()=>{addI(k1,q)()
addI(k2,q)()}}})

  [250,750,2500,5000].forEach(n=>{BXSUP["ztome"+n]={n:"Study tome ("+n+" XP)",d:"+"+n+" XP right now.",price:Math.round(n*.7),f:()=>gainXP(n)}})

  [[10,"bait"],[100,"bait"],[3,"revive"],[25,"revive"]].forEach(([n,t])=>{BXSUP["z"+t+n]={n:(t==="bait"?"Gremlin bait":"Guardian angels")+" ("+n+")",d:t==="bait"?"+25% catch chance on your next "+n+" throws.":n+" knockout saves.",price:Math.round(n*(t==="bait"?17:140)),f:()=>{st.boost[t]+=n}}})

  [10,50].forEach(n=>{BXSUP["zcare"+n]={n:"Care package stack ("+n+")",d:"Open "+n+" care packages now.",price:Math.round(n*(n===50?60:68)),f:()=>careN(n)}})

  [10,60].forEach(n=>{BXSUP["ztreat"+n]={n:"Pet treats ("+n+")",d:n+" treats for your active pet.",price:n*16,f:()=>{if(st.pets.on)st.pets.xp[st.pets.on]=(st.pets.xp[st.pets.on]||0)+n
else st.cash+=n*16}}})

  [150,2500,5000].forEach(n=>{BXSUP["zpass"+n]={n:"Sprint Pass voucher ("+n+")",d:"+"+n+" Sprint Pass XP.",price:Math.round(n*.92),f:()=>{st.pass.xp=(st.pass.xp||0)+n}}})

  [["Bronze",15,[0,0,5,10,15,20,30,60]],["Platinum",500,[0,100,200,350,500,800,1200,3000]],["Diamond",1200,[0,300,600,900,1200,2000,3500,8000]]].forEach(([nm,price,pool])=>{BXSUP["zscr"+nm]={n:nm+" scratch card",d:"Scratch for $0 to $"+pool[pool.length-1].toLocaleString()+".",price,f:()=>{const w=pick(pool)
st.cash+=w
setTimeout(()=>toast(w?nm+" scratch: $"+w+"!":nm+" scratch: no luck."),300)}}})

  BXSUP.zlottomega={n:"Mega lottery ticket",d:"A 2% shot at $10,000.",price:200,f:()=>{const win=Math.random()<.02
if(win)st.cash+=10000
setTimeout(()=>toast(win?"MEGA JACKPOT! +$10,000!":"Mega lottery: not this time."),300)}}

  BXSUP.zlotto10={n:"Lottery 10-pack",d:"Ten 3% shots at $2,000.",price:450,f:()=>{let w=0
for(let i=0
i<10
i++)if(Math.random()<.03)w+=2000
st.cash+=w
setTimeout(()=>toast(w?"Lottery pack: +$"+w+"!":"Lottery pack: no winners."),300)}}
Object.keys(BXSUP).filter(k=>k[0]==="z").forEach(k=>{BOOSTS[k]=BXSUP[k]})}catch(e){}
try{const ON=["Aurora","Blaze","Tidal","Venom","Frostbite","Sunset","Deep Sea","Toxic","Royal Guard","Desert Storm","Cherry","Thunder","Mint","Volcano","Galaxy","Pumpkin","Arctic Fox","Jungle","Neon Pink","Gunmetal","Gold Rush","Ruby","Sapphire","Emerald","Amethyst","Topaz","Pearl","Onyx","Copper Wire","Laser Tag"]

  ON.forEach((n,i)=>{const h=(i*37)%360
ORBSK["oz"+i]={n,price:120+(i%8)*25,c:[hslHex(h,85,58),hslHex((h+90)%360,85,58),hslHex((h+180)%360,85,58),hslHex((h+270)%360,85,58)]}})}catch(e){}
try{const MN=[["Autumn base","Leaves turn and the base glows orange.",28],["Spring bloom","Fresh green and cherry trees.",110],["Monsoon","Deep wet greens.",140],["Savanna","Golden grass, flat-top trees.",48],["Tundra","Pale moss and frost.",190],["Redwood","Giant trees, deep shade.",125],["Lavender fields","Purple rows to the horizon.",270],["Coral reef","Turquoise and coral.",172],["Mars colony","Red dust, rust roads.",14],["Moon base","Grey regolith, cold light.",220],["Bamboo grove","Bright bamboo green.",95],["Ash wastes","Burnt ground after the storm.",30],["Mint garden","Cool mint lawns.",150],["Sunflower","Yellow fields and blue sky.",55],["Bayou","Murky green swamp.",80],["Glacier","Ice blue everything.",200],["Rose garden","Pink paths, red blooms.",340],["Highland","Heather and stone.",300],["Oasis","Palms and sand.",42],["Twilight","Violet dusk all day.",255],["Emerald city","Rich green and gold.",130],["Cyber grid","Black ground, cyan lines.",185],["Harvest","Wheat gold and barn red.",38],["Evergreen","Pine forest base.",120],["Salt flats","Bleached white plains.",45],["Volcanic","Black rock, lava glow.",12],["Kelp forest","Underwater greens.",160],["Peach","Soft peach lawns.",22],["Storm front","Dark greens, grey sky.",205],["Gold standard","Everything gilded.",48]]

  MN.forEach(([n,d,h],i)=>{const dk=/Twilight|Cyber|Volcanic|Storm|Moon/.test(n)?.25:0
MAPTH["mz"+i]={n,price:260+(i%6)*40,d,g:hslHex(h,42,36),g2:hslHex(h,45,42),g3:hslHex(h,40,30),tall:hslHex(h,48,28),blade:hslHex(h,55,50),road:hslHex(h,10,22),line:hslHex((h+180)%360,70,70),path:hslHex(h,22,62),path2:hslHex(h,22,54),t1:hslHex((h+20)%360,50,30),t2:hslHex((h+20)%360,55,40),trunk:hslHex(h,30,20),dark:dk||undefined}})}catch(e){}
try{const UN=["Cobalt","Crimson Ops","Forest","Abyss","Ember","Violet","Arctic","Mocha","Rose Gold","Steel Blue","Olive Drab","Neon Lime","Midnight Teal","Sunset","Grape","Charcoal","Ocean","Sakura","Amber","Navy Blues","Jade","Plum","Glacier","Bronze","Lagoon","Magenta","Sand","Ink","Cherry","Mint Ops","Storm","Copper","Aurora","Burgundy","Seafoam","Ash","Saffron","Indigo Night","Pine","Orchid"]

  UN.forEach((n,i)=>{const h=(i*29+200)%360
UITH["uz"+i]={n,price:150+(i%7)*30,v:{bg:hslHex(h,45,6),panel:hslHex(h,40,12),panel2:hslHex(h,38,17),line:hslHex(h,35,30),gold:hslHex((h+40)%360,90,60)}}})}catch(e){}

/* ---------- East District people ---------- */
NPCS.push(
 {id:"kowalski",n:"TSgt Ana Kowalski",x:41,y:7,c:"#B45309",hat:true,lines:["Drill Hall NCOIC. Fifteen questions, choices hidden until you've called it. That's how it sticks.","A miss comes back three questions later. Get it right then, and again tomorrow, and it's yours."]},
 {id:"adeyemi",n:"MSgt Femi Adeyemi",x:53,y:7,c:"#4C1D95",lines:["I run the cameras at Quiz Night. Hale hosts. I just keep score.","The $400 tiles are the questions you keep missing. That's where the money is."]},
 {id:"romero",n:"SrA Lucia Romero",x:52,y:12,c:"#0F766E",lines:["Assessment Center. I'll show you exactly what you know and what you don't.","Red on the Knowledge Map means drill it. Green means it's yours."]},
 {id:"kim",n:"SSgt Noah Kim",x:49,y:15,c:"#6D28D9",lines:["Chapel assistant. Come by before bed and review what you missed today.","Sleep locks it in. Reveille in the morning proves it."]})

try{Object.assign(FRIENDS,{kowalski:{role:"Drill Hall",ch:7,fav:"coffee",look:"h31cowboy"},adeyemi:{role:"Quiz Night crew",ch:15,fav:"intel",look:"u39cape"},romero:{role:"Assessment Center",ch:11,fav:"hook",look:"h37headset"},kim:{role:"Chapel assistant",ch:14,fav:"pass",look:"u315sash"}})}catch(e){}
Object.assign(NLOOK,{kowalski:{k:"#F3D3B5",h:"#8A3B1E",s:"bun"},adeyemi:{k:"#3B2219",h:"#141414",s:"fade"},romero:{k:"#C68642",h:"#141414",s:"braid"},kim:{k:"#F1C27D",h:"#141414",s:"short"}})


/* ---------- Paths are never blocked ----------
   Bump someone once and you face them (A to talk). Bump again and they step aside. Auto-walk asks them right away,
   and route-finding ignores people, so a route only depends on walls, trees, and buildings. */
const blockedT=(x,y)=>{if(x<0||y<0||x>=MW||y>=MH)return true
const t=MAP[y][x]
return t!=="D"&&solid(t)}

function npcYield(n,force){const now=performance.now()

  if(!force&&!(P.bump&&P.bump.id===n.id&&now-P.bump.t<4000)){P.bump={id:n.id,t:now}
if(!st.bumpTip){st.bumpTip=1
save()
toast("Press the same way again and they'll step aside. Press A to talk.")}return false}
  P.bump=null
const busy=(x,y)=>NPCS.some(o=>o!==n&&o.x===x&&o.y===y&&npcHere(o))

  const opts=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>[n.x+dx,n.y+dy]).filter(([x,y])=>x>0&&y>0&&x<MW-1&&y<MH-1&&!(x===P.x&&y===P.y)&&!solid(MAP[y][x])&&MAP[y][x]!=="D"&&!busy(x,y))
    .sort((a,b)=>("-=".includes(MAP[a[1]][a[0]])?1:0)-("-=".includes(MAP[b[1]][b[0]])?1:0))

  const[tx,ty]=opts[0]||[P.x,P.y]
n.fx=n.x
n.fy=n.y
n.mt=now
n.x=tx
n.y=ty
n.nt=now+5000
n.dir=tx>n.fx?"right":tx<n.fx?"left":ty>n.fy?"down":"up"
return true}

/* ---------- Gremlin swap: switch partners any time, even mid-battle ---------- */
function openSwap(){const ids=Object.keys(st.dex).map(Number).filter(i=>SPECIES[i]&&st.dex[i])
if(!ids.length){toast("Catch a gremlin on the range first.")
return}
  const d=document.createElement("div")
d.className="nudge"

  d.innerHTML=`<div class="win stack" style="max-width:380px
width:100%
margin:auto
max-height:82vh
overflow:auto"><div class="row" style="justify-content:space-between"><b>Choose your partner</b><button class="btn sm" data-sw="x">Close</button></div>
   <div class="small muted">Your partner adds its attack to every hit and brings its skill. In battle, skill uses are shared across swaps.</div>
   ${ids.map(i=>`<button class="opt ${st.partner===i?"ok":""}" data-sw="${i}" style="text-align:left"><canvas data-swc="${i}" width="64" height="64" style="width:40px
height:40px
image-rendering:pixelated
flex:none"></canvas><span><b>${esc(SPECIES[i].n)}</b> &middot
 Lv ${dexLv(i)}${st.partner===i?" &middot
 <span style='color:var(--good)'>Active</span>":""}<br><span class="small muted">${esc(SKILL[i]?SKILL[i].n+": "+SKILL[i].d:"")}</span></span></button>`).join("")}</div>`

  document.body.appendChild(d)
d.querySelectorAll("[data-swc]").forEach(c=>{const i=+c.dataset.swc
try{drawMonster(c,spSeed(i),SPECIES[i].col,SPECIES[i].r==="L"||SPECIES[i].r==="E")}catch(e){}})

  d.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>{const v=b.dataset.sw
if(v!=="x"&&+v!==st.partner){st.partner=+v
save()
sfx.cash()
toast(SPECIES[st.partner].n+", you're up!")}d.remove()
if(mode==="battle"&&battle)renderBattle()
else if(mode==="screen"&&screen)screen()})}

/* Words too common to count as a key point match */
const GSTOP=new Set("the and for with from that this into over under your their they them than then when what which while must will shall have been were being about after before other each every only also more most some such does should could would there these those".split(" "))

/* ---------- BRIEFING ROOM: teach it back (the Feynman technique) ---------- */
let brf=null

function briefPick(){const ls=L.filter(l=>l.ch&&l.pts&&l.pts.length>=3)
const sc=l=>{const ids=ITEMS.filter(i=>i.lid===l.id).map(i=>i.id)
if(!ids.length)return 1
return ids.filter(mxLocked).length/ids.length-(ids.some(id=>st.w[id])?.3:0)}

  return ls.map(l=>[l,sc(l)+Math.random()*.3]).sort((a,b)=>a[1]-b[1])[0][0]}
function renderBriefRoom(){if(!brf)brf={l:briefPick(),ph:"write",txt:"",chk:{}}
const B=brf,l=B.l,pts=l.pts.slice(0,8)

  const head=`<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Briefing Room</h1>${backBtn("Exit")}</div><div class="slab"><div class="lbl">Ch ${l.ch} &middot
 ${esc(chNm(l.ch))}</div>${esc(l.t)}</div>`

  if(B.ph==="write"){view.innerHTML=`<div class="stack">${head}<div class="win small">Brief this to a brand-new Airman in your own words. Say it out loud, for about 60 seconds. Don't look anything up: the spots where you stall are exactly what you need to review.</div>
     <div class="win" style="text-align:center"><div class="score" id="brclk">60</div><button class="btn wide" id="brst">Start the 60-second clock</button></div>
     <button class="btn gold wide" id="brgo">Reveal the key points</button><button class="btn wide" id="brnew">Different topic</button></div>`
wireBack()

    $("#brgo").onclick=()=>{clearInterval(B.tm)
B.ph="check"
renderBriefRoom()}
{const bs=$("#brst")
bs.onclick=()=>{clearInterval(B.tm)
let s=60
bs.disabled=true
B.tm=setInterval(()=>{s--
const c=$("#brclk")
if(!c){clearInterval(B.tm)
return}c.textContent=s>0?s:"Time"
if(s<=0){clearInterval(B.tm)
sfx.rank()}},1000)}}
      
    $("#brnew").onclick=()=>{brf=null
renderBriefRoom()}
return}
  if(B.ph==="check"){view.innerHTML=`<div class="stack">${head}<div class="win small">Tap every point your briefing covered. Be honest: anything you leave unchecked gets queued for review.</div>
     <div class="opts">${pts.map((p,i)=>`<button class="opt ${B.chk[i]?"ok":""}" data-bp="${i}" style="text-align:left"><span class="k">${B.chk[i]?"✓":i+1}</span><span>${esc(p)}</span></button>`).join("")}</div>
     <button class="btn gold wide" id="brsc">Score my briefing</button></div>`
wireBack()

    view.querySelectorAll("[data-bp]").forEach(b=>b.onclick=()=>{const i=+b.dataset.bp
B.chk[i]=B.chk[i]?0:1
renderBriefRoom()})

    $("#brsc").onclick=()=>{B.ph="done"
const n=pts.filter((_,i)=>B.chk[i]).length
B.n=n
B.xp=Math.round(8*n*(1+.3*ml("briefer")))
gainXP(B.xp)

      /* Missed points: queue the lesson's questions that match them */
      const miss=pts.filter((_,i)=>!B.chk[i]),q=[]
ITEMS.filter(it=>it.lid===l.id).forEach(it=>{const at=new Set(it.a.toLowerCase().match(/[a-z0-9]{4,}/g)||[])
if(miss.some(p=>(p.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).some(w=>at.has(w)&&!GSTOP.has(w))))q.push(it.id)})

      B.q=q.slice(0,5)
B.q.forEach(id=>wound(id))
if(n===pts.length){confetti()
sfx.rank()}else sfx.cash()
save()
renderBriefRoom()}
return}
  view.innerHTML=`<div class="stack" style="text-align:center">${head}<div class="win stack"><div class="score">${B.n}/${pts.length}</div><div class="small">key points covered &middot
 +${B.xp} XP</div>
    <div class="small muted">${B.n===pts.length?"Full brief. You could teach this one.":B.q.length?B.q.length+" question"+(B.q.length>1?"s":"")+" from the points you missed just went into your review queue.":"Review the points you missed above before your next drill."}</div></div>
    <button class="btn gold wide" id="bra">Brief another topic</button><button class="btn wide" id="brx">Back to base</button></div>`
wireBack()
$("#bra").onclick=()=>{brf=null
renderBriefRoom()}
$("#brx").onclick=()=>{brf=null
toWorld()}}

/* ---------- LAST AIRMAN STANDING: sudden death survival ---------- */
let sv=null

const svTime=()=>15+2*ml("timebank")

function startSurv(){const hearts=3+Math.floor((ml("extraheart")+1)/2)
sv={hearts,max:hearts,n:0,ok:0,run:0,q:null,ans:null,pool:hiYield(ITEMS.filter(it=>!/^(yes|no)\b/i.test(it.a))),pi:0}
svNext()
openScreen(renderSurv)}
function svNext(){const S=sv
S.q=makeQ(S.pool[S.pi++%S.pool.length],true,true)
S.ans=null}
function svJudge(ok){const S=sv
clearTimeout(S.tm)
S.n++
record(S.q.it.id,ok)

  if(ok){S.ok++
S.run++
sfx.ok(Math.min(12,S.run))
const every=8-Math.min(3,ml("survivor"))
if(S.run%every===0&&S.hearts<S.max){S.hearts++
setTimeout(()=>toast("Heart restored! "+every+" in a row."),200)}}
  else{S.hearts--
S.run=0
sfx.no()
const a=$(".arena,.slab")
if(a){a.classList.remove("shock")
void a.offsetWidth}}
  save()
renderSurv()
if(ok)burstAt(view.querySelector(".opt.ok"),Math.min(12,S.run))}
function renderSurv(){const S=sv
if(!S)return toWorld()
clearTimeout(S.tm)
const q=S.q,it=q.it,best=(st.surv&&st.surv.best)||0

  const hearts=Array.from({length:S.max},(_,i)=>`<span style="color:${i<S.hearts?"#ff3864":"rgba(255,255,255,.15)"}
font-size:22px
text-shadow:${i<S.hearts?"0 0 10px rgba(255,56,100,.6)":"none"}">♥</span>`).join(" ")

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><span class="lbl">Last Airman Standing</span>${backBtn("Quit")}</div>
   <div class="row" style="justify-content:space-between
align-items:center"><div>${hearts}</div><div class="pix" style="font-size:16px
color:var(--gold)">${S.ok}<span class="small muted"> best ${best}</span></div></div>
   ${S.ans==null?`<div class="bar"><i id="svt" style="width:100%
background:var(--gold)
transition:width ${svTime()}s linear"></i></div>`:""}
   <div class="lbl">Ch ${it.ch} ${esc(chNm(it.ch))}${S.run>=3?` &middot
 <span class="dcombo" style="color:var(--gold)">${S.run} in a row</span>`:""}</div><div class="slab ${S.ans!=null&&!(S.ans>=0&&q.opts[S.ans].ok)?"shock":""}">${esc(q.q)}</div>
   <div class="opts">${q.opts.map((o,k)=>{let c=""
if(S.ans!=null){if(o.ok)c="ok"
else if(k===S.ans)c="no"}return `<button class="opt ${c}" data-sk="${k}" ${S.ans!=null?"disabled":""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`}).join("")}</div>
   ${S.ans!=null?`<div class="why ${S.ans>=0&&q.opts[S.ans].ok?"ok":"no"}"><b>${S.ans<0?"Time's up. -1 heart.":q.opts[S.ans].ok?"Still standing.":"Hit. -1 heart."}</b>${S.ans>=0&&q.opts[S.ans].ok?"":explainHTML(q,S.ans)}</div><button class="btn gold wide" id="svn">${S.hearts<=0?"See how you did":"Next"}</button>`:""}</div>`
wireBack()

  if(S.ans==null){requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=$("#svt")
if(b)b.style.width="0%"}))
S.tm=setTimeout(()=>{if(sv===S&&S.ans==null&&screen===renderSurv&&mode==="screen"){S.ans=-1
svJudge(false)}},svTime()*1000)}
  view.querySelectorAll("[data-sk]:not([disabled])").forEach(b=>b.onclick=()=>{if(S.ans!=null)return
S.ans=+b.dataset.sk
svJudge(q.opts[S.ans].ok)})

  const n=$("#svn")
if(n)n.onclick=()=>{if(S.hearts<=0)return survEnd()
svNext()
renderSurv()
window.scrollTo(0,0)}}
function survEnd(){const S=sv
sv=null
st.surv=st.surv||{best:0,n:0}
st.surv.n++
const rec=S.ok>st.surv.best
if(rec)st.surv.best=S.ok
const pay=Math.round(4*S.ok*(1+.3*ml("survpay")))
gainCash(pay)
gainXP(5*S.ok)
save()
if(rec&&S.ok){confetti()
sfx.rank()}
  view.innerHTML=`<div class="stack" style="text-align:center"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Last Airman Standing</h1>${backBtn("Exit")}</div>
   <div class="win stack"><div class="lbl">You survived</div><div class="score">${S.ok}</div><div class="small">${rec&&S.ok?"<b style='color:var(--good)'>New record!</b>":"Record "+st.surv.best} &middot
 +$${pay} &middot
 +${5*S.ok} XP</div><div class="small muted">Every question that hit you is queued for review.</div></div>
   <button class="btn gold wide" id="sva">Go again</button><button class="btn wide" id="svx">Back to base</button></div>`
wireBack()
$("#sva").onclick=startSurv
$("#svx").onclick=toWorld}
function renderSurvIntro(){const best=(st.surv&&st.surv.best)||0,h=3+Math.floor((ml("extraheart")+1)/2)

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Survival Bunker</h1>${backBtn("Exit")}</div>
   <div class="win stack"><h2 class="pix" style="font-size:13px">Last Airman Standing</h2><div class="small">${h} hearts. ${svTime()} seconds per question. Questions from every chapter, high-yield first. A miss or a timeout costs a heart. Every ${8-Math.min(3,ml("survivor"))} right in a row wins one back. How long can you last?</div><div class="small muted">Record: ${best} &middot
 Pays $${4} per question survived</div></div>
   <button class="btn gold wide" id="svgo">Start</button></div>`
wireBack()
$("#svgo").onclick=startSurv}

/* ---------- CHAPEL: close out the day, open the next one ---------- */
function renderChapel(){const misses=st.mxMiss&&st.mxMiss.d===today()?st.mxMiss.ids.length:0,loDone=st.lo&&st.lo.d===today(),rvOK=st.lo&&st.lo.d===addDays(today(),-1)&&!st.lo.done

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Chapel</h1>${backBtn("Exit")}</div>
   <div class="win small">A quiet place to close out the day. Review today's misses right before you sleep, then retest them after you wake up. Sleep is when the brain files what you studied.</div>
   ${rvOK?`<button class="btn gold wide" id="chrv">Reveille: retest last night's ${st.lo.ids.length}</button>`:""}
   ${loDone?`<div class="win small">Lights Out is done for today. Reveille opens tomorrow morning.</div>`:misses?`<button class="btn ${rvOK?"":"gold "}wide" id="chlo">Lights Out: review today's ${misses} misses, then sleep</button><div class="small muted" style="text-align:center">Works best right before bed.</div>`:`<div class="win small">No misses logged today yet. Run a Power Drill first, then come back tonight.</div>`}
   <div class="win small"><b>Tonight's teach-back:</b> pick one chapter you missed questions in and explain it out loud for 60 seconds, as if you're briefing an Airman. Wherever you stall is tomorrow's review. The Briefing Room next door will score you.</div></div>`
wireBack()

  const a=$("#chrv")
if(a)a.onclick=()=>startDrill("rv")
const b=$("#chlo")
if(b)b.onclick=()=>startDrill("lo")}

/* Typing exercises are gone: the PFE is multiple choice, so the game is too. */
st.recall=false

/* AFH 1 audit (22 Oct 2026): every fix checked against AFH 1 (15 Feb 2025) and the 2026 SSgt WAPS catalog (AFPT 00035: chapters 1, 5, 7, 8, 9, 11, 12, 14, 15, 17, 18, 19, 20, 22, 24).
   Wrong answers corrected, yes/no cards rebuilt as 4-option questions, and giveaway options rewritten as near-misses. */
const FIX2={"c:0:2":{"q":"Per the 2026 SSgt WAPS catalog, which AFH 1 chapters does the PFE test?","a":"15 chapters: 1, 5, 7, 8, 9, 11, 12, 14, 15, 17, 18, 19, 20, 22, 24","w":["All 24 chapters of AFH 1, including 13 and 21","15 chapters: 1 through 15, in order","20 chapters: everything except 2, 3, 4, and 6"]},"c:0:3":{"q":"How is the 2026 SSgt PFE structured?","a":"80 items: 60 knowledge, then 20 SJT starting at item 61","w":["100 items: 60 knowledge, then 40 SJT starting at item 61","80 items: 70 knowledge, then 10 SJT starting at item 71","80 items: 40 knowledge and 40 SJT, mixed together"]},"c:0:6":{"q":"Which of these is actually covered in AFH 1?","a":"FOIA's 20-workday limit to release or deny records","w":["The Anti-Deficiency Act and the bona fide need rule","The UPMR and the SF 700 and SF 702 forms","Special Leave Accrual and its carryover limits"]},"c:0:7":{"q":"What does AFH 1 say about who accepts risk?","a":"Decide at the appropriate level, and know when to elevate","w":["Supervisors accept low risk, commanders accept high risk","The wing safety office accepts risk for every activity","The MAJCOM sets each unit's risk acceptance authority"]},"m:1A:1":{"a":"Internalize the attitudes, commitments, and military values of the profession","w":["Earn the 7 skill level and complete NCO Academy in residence","Graduate ALS, which formally confers professional status on NCOs","Reach four years of service and sign a second-term reenlistment"]},"c:1A:3":{"w":["Officer, enlisted, and civilian Airmen in the Regular Air Force only","Officer and enlisted Airmen across RegAF, Guard, Reserve, and Auxiliary","Officer, enlisted, and civilian Airmen across RegAF, Guard, and Reserve"]},"c:1A:4":{"a":"At different times, as they internalize military values","w":["When they earn the 7 skill level and finish upgrade training","When they graduate ALS and take on supervision","When they finish BMT and technical training"]},"c:1A:5":{"w":["To follow lawful orders and leave judgment to leaders","To reach the highest rank they can attain","To master their technical specialty first"]},"m:1C:0":{"a":"Trust, follow, and execute the decision, offering alternatives through the chain of command","w":["Execute the decision only after your concerns have been resolved","Take your concerns straight to the commander before acting","Follow the decision, but tell your team you disagree with it"]},"m:1D:1":{"w":["Any amount, as long as every contribution is voluntary","Up to $20 each, since PCS moves are special occasions","Nothing, since the flight chief is still your superior"]},"c:1D:12":{"q":"Personal values like happiness or stability, per AFH 1:","a":"Must not take precedence over the USAF's ethical values","w":["Take precedence when the decision only affects you","Carry equal weight with the USAF's ethical values","Take precedence off duty, when you aren't in uniform"]},"c:1D:13":{"w":["Core values, the Airman's Creed, the UCMJ, and the Joint Ethics Regulation alone","Core values, oaths, the Airman's Creed, and the UCMJ, but not DoD guidance","The UCMJ, the Joint Ethics Regulation, and AFI 1-1, but not the core values"]},"c:1D:14":{"w":["A willingness to give up personal goals for the unit's success","A willingness to accept hardship when the mission requires it","A willingness to put your unit's needs ahead of your family's"]},"c:5A:1":{"a":"The President can send communications through the CJCS","w":["The CJCS can command combatant commanders directly","The service chiefs can direct combatant commanders","The SecDef can delegate command authority to the CJCS"]},"c:5A:2":{"a":"Provide military forces to deter war and protect our security","w":["Organize, train, and equip forces for the combatant commanders","Enforce federal law and protect the homeland from all threats","Provide forces to defend the nation and its allies abroad"]},"c:5A:5":{"q":"Which is true of the Vice Chairman of the Joint Chiefs (VCJCS)?","a":"Can't be from the same service as the Chairman","w":["Must be from the same service as the Chairman","Serves a single four-year term","Commands the combatant commanders when the Chairman is away"]},"c:5C:1":{"a":"Broad, continuing mission with forces from two or more departments","w":["Broad, continuing mission with forces from two or more allied nations","Limited, short-term mission with forces from two or more departments","Broad, continuing mission with forces from a single military department"]},"c:5C:5":{"a":"The SecDef, or under special procedures approved by the President","w":["The combatant commander, with the CJCS's concurrence","The CJCS, or the service chief who provided the forces","The service secretary, with the SecDef's approval"]},"c:5D:8":{"q":"Does AFJROTC create a military service obligation?","a":"None, and it isn't a recruiting or accession tool","w":["A two-year Reserve obligation after graduation","An obligation only for scholarship cadets","None, but it is the main Air Force recruiting tool"]},"c:5E:0":{"a":"A HAF functional manager","w":["The Chief of Staff of the Air Force","A MAJCOM commander","A numbered air force commander"]},"c:5E:1":{"a":"The Chief of Staff of the Air Force","w":["A HAF functional manager","A MAJCOM commander","The Secretary of the Air Force"]},"c:7A:1":{"w":["Strategic vision and operational competence","Operational competence and enterprise leadership","Tactical expertise and strategic vision"]},"m:7C:1":{"w":["The CSAF and SecAF, on enlisted matters within the Air Force","The CSAF, SecAF, and Congress, on enlisted matters","The SecAF and SecDef, on enlisted quality of life"]},"c:7C:3":{"w":["The CSAF and the SecAF","The CSAF, SecAF, and the President","The CJCS, SecDef, and MAJCOM commanders"]},"c:7C:5":{"w":["Squadron superintendents and career assistance advisors","First sergeants and the base honor guard","Group superintendents and flight chiefs"]},"c:7E:1":{"a":"SSgt with a 5 skill level, the AF course, and able to evaluate","w":["SrA with a 5 skill level, the AF course, and able to evaluate","TSgt with a 7 skill level, the AF course, and able to evaluate","SSgt with a 7 skill level and the commander's appointment"]},"m:7F:0":{"a":"Chief Leadership Course","w":["Airman Leadership School","NCO Academy","Senior NCO Academy"]},"m:7F:1":{"w":["RegAF Senior Airmen who can't attend in residence","Deployed Airmen who can't attend in residence","SSgt selects in any component, including RegAF"]},"c:7H:0":{"a":"Textbooks, equipment, exams, fees","w":["Tuition at accredited schools","Online and distance courses","Graduate-level courses"]},"m:8A:0":{"w":["Wait and cover it at the midterm session, 180 days in","Skip it, since you missed the 30-day window","Do it by e-mail within 90 days so it's documented"]},"m:8B:1":{"w":["Displayed conduct unbecoming of an NCO on 15 Jun 25","Showed an error in judgment that led to an off-duty incident","Had 1 alcohol-related incident during the rating period"]},"c:8B:1":{"w":["Agreement with the ratings, but not the comments","Concurrence with the final rating","A request for a supplemental review"]},"c:8B:6":{"q":"What is the current enlisted evaluation tool?","a":"The Enlisted Performance Brief in myEval","w":["The AF Form 724-A ACA addendum","The AF Form 931 ACA worksheet","The DAF Form 77 Letter of Evaluation"]},"c:8B:7":{"w":["An optional comment on the conviction, at the rater's discretion","A referral, but only if the member was confined","Comments on the conviction, which don't make it a referral"]},"m:8D:2":{"a":"Extraordinary heroism in action against an armed enemy
 the nation's highest unit award","w":["Extraordinary heroism by a USAF unit, an award the SecAF approved in 2004","Exceptionally meritorious service, limited to 10 percent of eligible units","Meritorious achievement in a combat theater over a sustained period"]},"m:8D:5":{"w":["Someone in the member's chain of command","An officer or SNCO assigned to the same unit","The member's unit commander or first sergeant"]},"c:8D:8":{"q":"How is the Air Force Good Conduct Medal awarded?","a":"Automatically, unless the commander denies it","w":["On the supervisor's recommendation every three years","Automatically, unless the member has a UIF","Through a decoration package the commander approves"]},"m:9A:0":{"w":["SrA to SSgt, six months early","A1C to SrA, three months early","Amn to A1C, six months early"]},"c:9B:5":{"q":"Which makes an Airman ineligible for promotion?","a":"A control roster action","w":["A Letter of Counseling","A referral ACA","A pending PCS assignment"]},"c:9C:0":{"q":"Group study for promotion testing is:","a":"Strictly prohibited, under Article 92","w":["Allowed if no notes are shared","Allowed with the supervisor's approval","Discouraged, but not punishable under Article 92"]},"c:9C:3":{"w":["Single Unit Retrieval Format","Enlisted Performance Brief","Promotion Eligibility Roster"]},"c:9C:5":{"a":"You, as an individual responsibility","w":["Your supervisor, as part of feedback","The unit WAPS monitor","Your first sergeant"]},"m:9E:1":{"w":["SSgt and TSgt","TSgt, MSgt, SMSgt","SMSgt and CMSgt"]},"m:11A:0":{"w":["A married member whose spouse is a civilian","A member with an elderly parent nearby","A member assigned to a deployable unit"]},"c:11A:5":{"q":"TAP pre-separation counseling must be done:","a":"NLT 365 days before separation","w":["NLT 180 days before separation","NLT 90 days before separation","NLT 24 months before separation"]},"m:11B:1":{"a":"Is charged
 back-to-back leaves around weekends aren't approved","w":["Is free, since no leave is taken on nonduty days","Is charged only if the member leaves the local area","Is charged at a half day for each weekend day"]},"c:11B:2":{"q":"Convalescent leave is:","a":"Non-chargeable, recommended by a medical provider","w":["Chargeable, approved by the unit commander","Chargeable, up to 14 days per year","Non-chargeable, approved by the supervisor"]},"c:11B:4":{"q":"Emergency leave (for an immediate family emergency) is:","a":"Chargeable, like ordinary leave","w":["Non-chargeable for up to 14 days","Non-chargeable for up to 30 days","Charged at half the normal rate"]},"c:11B:7":{"q":"Weekends that fall inside a leave period are:","a":"Charged as leave","w":["Not charged","Charged only if you leave the area","Charged at half a day each"]},"c:11B:8":{"a":"A medical or behavioral health provider","w":["The member's supervisor or rater","The unit commander or first sergeant","The installation chaplain or counselor"]},"c:11D:0":{"q":"How are DAF civilian employees graded?","a":"By position, not by rank","w":["By rank equal to military grades","By time in service","By their supervisor's grade"]},"c:12A:1":{"q":"BAH and BAS are:","a":"Not subject to federal or state tax","w":["Subject to federal tax, but not state","Subject to state tax, but not federal","Fully taxable like base pay"]},"c:12A:4":{"q":"The Basic Needs Allowance is:","a":"A taxable monthly allowance","w":["A tax-free monthly allowance","A taxable one-time payment","A tax-free annual payment"]},"c:12A:7":{"q":"Which can't you start an allotment for?","a":"Buying or leasing personal property","w":["Savings or investment deposits","Life insurance premium payments","Support for a dependent family member"]},"c:12C:1":{"a":"Military, in-service civilians, contracts","w":["Officers, enlisted, civilians","Military, contractors, volunteers","RegAF, Guard, Reserve"]},"m:12D:3":{"a":"Lost equipment with an initial acquisition cost of $5,000 or more","w":["Lost equipment with an initial acquisition cost of $2,500 or more","Lost equipment, but only when negligence is suspected","Lost equipment with an initial acquisition cost of $10,000 or more"]},"c:12D:1":{"a":"The Financial Management Board","w":["The Financial Working Group","The unit resource advisor","The wing comptroller"]},"c:14A:4":{"w":["Replace the member who's competing for attention","Give that member a bigger leadership role","Hold a team vote on every decision"]},"c:14B:0":{"a":"The art and science of accomplishing the mission by motivating, influencing, and directing Airmen","w":["The art and science of controlling resources and directing Airmen to meet a deadline","The art and science of directing Airmen through orders, regulations, and inspections","The art and science of managing people, money, and materiel to accomplish the mission"]},"c:14C:3":{"a":"The immediate supervisor","w":["The first sergeant","The unit commander","A SNCO in the unit"]},"c:14C:6":{"a":"Like athletic coaches: set goals, make plans, oversee, and motivate","w":["Like drill instructors: correct every error on the spot as it happens","Like counselors: listen and let Airmen set their own direction","Like commanders: issue clear orders and then inspect the results"]},"c:14D:8":{"a":"Find the critical path","w":["Set the example","Know your job","Develop teamwork"]},"c:15A:0":{"a":"Reliability, honesty, and owning behavior of self and team","w":["Following orders exactly as given, without exception","Reporting your own and others' mistakes promptly","Holding subordinates responsible for their results"]},"c:15C:2":{"a":"Analyze purpose and audience","w":["Conduct research on the topic","Get organized with an outline","Draft and edit the message"]},"m:15F:0":{"a":"Start the subject line with \"Controlled unclassified information\" and put the Privacy Act statement at the top","w":["Add the Privacy Act statement to the bottom of the e-mail and mark the subject FOUO","Mark the subject line FOUO and encrypt the message with your CAC","Put the personal information in a password-protected attachment"]},"m:15F:1":{"w":["Reply to everyone to keep them informed","Use capital letters to show urgency","Write long messages to cover everything"]},"m:15F:2":{"w":["It's done after duty hours on your own time","It's sent to fewer than 10 people","It's for official business or emergencies"]},"c:15F:4":{"q":"Auto-forwarding .mil e-mail to a commercial account is:","a":"Not allowed, even with approval","w":["Allowed if the account is password protected","Allowed with supervisor approval","Allowed while you're on leave"]},"c:17A:4":{"q":"Who manages incident operations at the incident site?","a":"The Incident Commander","w":["The Crisis Action Team","The Emergency Operations Center director","The installation commander"]},"c:17B:3":{"q":"Individual protective equipment protects the wearer against:","a":"CB warfare agents, toxins, and radiological particulates","w":["CB warfare agents, toxins, and toxic industrial chemicals","CB warfare agents and radiological particulates, but not toxins","Nerve and blister agents, but not biological agents"]},"m:17C:1":{"w":["Overgarment
 carry footwear covers, mask, and gloves","Overgarment, footwear covers, and mask
 carry gloves","Mask
 carry the overgarment, covers, and gloves"]},"m:17C:5":{"w":["Post-attack reconnaissance teams","Mission-essential personnel","Medical and security forces"]},"c:17C:1":{"w":["Disaster or incident imminent or in progress","Attack is over
 CBRN or UXO may be present","No attack is expected
 normal operations"]},"c:17C:8":{"w":["Overgarment and footwear covers (carry mask and gloves)","Mask (carry overgarment, covers, and gloves)","Overgarment, covers, and mask (carry gloves)"]},"m:17E:4":{"a":"No further action is required, but sharing is recommended","w":["A hazard report must still be filed within 24 hours","The safety office must inspect it within 10 duty days","The supervisor must document it within 5 duty days"]},"c:17E:0":{"a":"$2,500,000, destroyed aircraft, fatality, or permanent total disability","w":["$2,000,000, destroyed aircraft, fatality, or permanent total disability","$2,500,000, destroyed aircraft, fatality, or permanent partial disability","$600,000, destroyed aircraft, fatality, or permanent total disability"]},"c:17E:9":{"a":"Motor vehicles, sports and recreation, other activities","w":["Workplace hazards, flight line safety, other activities","Weapons handling, range safety, and hunting","Motorcycles, alcohol, and home fire safety"]},"m:17F:2":{"w":["Accept risk only after every hazard is removed","Make risk decisions at the highest level available","Apply RM during planning, then let execution run"]},"c:17F:4":{"q":"Who can override a Knock-it-off or Timeout call?","a":"Nobody
 command authority can't override it","w":["The commander or the person in charge","The senior ranking person present","The safety officer, after a review"]},"c:17F:7":{"a":"How much risk they can accept, and when to elevate","w":["How to eliminate risk before an activity starts","Which risks only commanders are allowed to accept","How to document risk during deliberate planning"]},"c:17F:8":{"q":"When can a high-risk activity go ahead?","a":"When there's a well-founded basis that benefits outweigh costs","w":["Only when the risk can be reduced to low","When the commander signs a waiver, regardless of cost","When the activity is part of a deliberate plan"]},"c:18A:3":{"a":"Nuclear weapons and presidential aircraft","w":["Arms, ammunition, and fuel storage","Finance vaults and commissaries","Base runways and fuel depots"]},"m:18C:5":{"w":["Confirm only the details that are already public","Refer them to your supervisor for an official comment","Correct the details that are inaccurate"]},"c:18C:0":{"a":"Exceptionally grave damage","w":["Grave damage","Serious damage","Exceptionally serious damage"]},"c:18C:3":{"q":"Controlled unclassified information (CUI) is:","a":"Not a classification level","w":["The level below Confidential","The level between Confidential and Secret","A classification level for PII only"]},"c:18C:9":{"a":"Classified data on an unclassified or lower-level system","w":["Unclassified data on a classified or higher-level system","Personal data sent outside of the unit's network","Classified data sent to an uncleared person by e-mail"]},"m:18D:0":{"a":"Immediately notify your information system security officer","w":["Run a full scan, and report it only if it can't be removed","Unplug from the network and tell the help desk at shift end","Tell your supervisor, who decides whether it's reported"]},"c:18D:1":{"a":"The subject's written consent","w":["The commander's written approval","A completed FOIA request","The supervisor's verbal approval"]},"c:18D:3":{"a":"Your information system security officer, immediately","w":["The help desk, at the end of the duty day","Your supervisor, who decides whether to report it","The unit security manager, within 24 hours"]},"m:18E:0":{"w":["Security forces","Your first sergeant","Public Affairs"]},"c:18E:6":{"a":"Don't open it, isolate it, wash hands, report it, list who was there","w":["Open it carefully away from others, then report it","Carry it outside, then evacuate the building","Bag it, take it to security forces, then report"]},"m:19A:5":{"w":["Verbal counseling from the supervisor","Removal from the deployed location","No action, since General Orders are guidance"]},"c:19A:0":{"a":"At all times, including weekends and leave","w":["During duty hours and while in uniform","On base or in uniform, but not on leave","At all times, except while on leave"]},"c:19A:3":{"a":"Compliance expected, but not mandatory","w":["Mandatory, punishable under Article 92","Mandatory, but not punishable","Optional, and compliance isn't expected"]},"c:19B:1":{"w":["Incidental harm can't be excessive for the military advantage","Use only the force needed to accomplish the mission","Treat captured and wounded personnel humanely"]},"c:19B:2":{"a":"Incidental harm can't be excessive for the military advantage","w":["Separate military objectives from civilians and protected objects","Use only the force needed to accomplish the military mission","Match the level of force the enemy is using against you"]},"c:19B:3":{"q":"An enemy airman parachuting from a disabled aircraft offers no resistance. They:","a":"May not be attacked","w":["May be attacked until they land","May be attacked if over enemy territory","May be captured but not fired on"]},"c:19B:4":{"a":"Your commander, or the next higher command if they're involved","w":["The nearest JAG, or the IG if the commander is involved","The International Committee of the Red Cross","Your first sergeant, who forwards it to legal"]},"c:19B:5":{"a":"Permanent medical and religious personnel","w":["Civilian contractors supporting the force","Support personnel who aren't armed","Retired military members recalled to duty"]},"c:19C:0":{"q":"The Code of Conduct is:","a":"A moral code, not a punitive law","w":["A punitive article of the UCMJ","A legal code enforced by the Geneva Conventions","A moral code that replaces the UCMJ in captivity"]},"m:20B:0":{"w":["Commander-directed testing","Self-identification","Medical treatment testing"],"a":"Inspection testing"},"c:20B:0":{"q":"Who can restrict you from contacting the IG or Congress?","a":"Nobody
 that right is protected by law","w":["Your commander, during deployments","Your supervisor, until the chain is tried","The first sergeant, for minor issues"]},"c:20B:1":{"a":"FWA, gross mismanagement, abuse of authority, and violations","w":["Crimes punishable under the UCMJ that you witness","Matters inside your own chain of command","Problems that affect you personally"]},"c:20B:3":{"q":"Commander-directed drug test results:","a":"Can't be used for UCMJ action or discharge characterization","w":["Can be used for UCMJ action, but not discharge","Can be used for discharge, but not UCMJ action","Can be used like any inspection result"]},"c:20B:4":{"q":"Voluntary self-identification of a substance problem:","a":"Can't be used against the member under the UCMJ","w":["Can be used for UCMJ action after 30 days","Can be used only for discharge characterization","Can be used if the member relapses"]},"c:20B:5":{"q":"Hemp-derived products like CBD and delta-8:","a":"Are prohibited for military members","w":["Are allowed if legal in your state","Are allowed off duty if under 0.3% THC","Are allowed with a medical prescription"]},"m:20C:3":{"w":["Within the same chain of command and unit","Within the same squadron or group","Between members of the same service"]},"c:20C:4":{"w":["The first sergeant and the commander","The SARC and the chaplain","Security forces and the SARC"]},"c:20C:6":{"q":"Which report conversion does AFH 1 allow?","a":"Restricted to unrestricted, at any time","w":["Unrestricted to restricted, within 30 days","Either direction, once, within 10 days","Neither, once the SARC files the report"]},"m:20D:3":{"w":["Freedom of Information Act of 1966","Uniform Code of Military Justice","Joint Ethics Regulation"]},"m:20D:6":{"w":["Squadron commanders and their designated deputies","The member's rater and additional rater, in writing","First sergeants and the inspector general"]},"c:20D:0":{"a":"LOC, LOA, LOR","w":["LOA, LOC, LOR","LOR, LOA, LOC","LOC, LOR, LOA"]},"c:20D:5":{"q":"Filing an LOR in a UIF is:","a":"Mandatory for officers
 the commander's option for enlisted","w":["Mandatory for enlisted
 the commander's option for officers","Mandatory for both officers and enlisted members","The commander's option for both officers and enlisted"]},"c:20D:7":{"a":"Honorable, general (under honorable conditions), under other than honorable conditions","w":["Honorable, general (under honorable conditions), dishonorable","Honorable, general (under honorable conditions), bad conduct","Honorable, entry level separation, under other than honorable conditions"]},"m:22A:1":{"q":"Which stretching guidance does AFH 1 give?","a":"Hold 10 to 30 seconds, no bouncing","w":["Hold 5 to 10 seconds, bouncing is fine","Hold 30 to 60 seconds, no bouncing","Hold 10 to 30 seconds, with light bouncing"]},"c:22A:2":{"a":"12-month informal self-directed BCIP","w":["6-month mandatory BCP and a UIF","12-month formal commander-directed BCIP","Immediate fitness failure and retest"]},"c:22A:7":{"w":["A Letter of Counseling after the first result","Removal from promotion eligibility","A referral EPB after two results"]},"c:22C:5":{"q":"Which drinks does AFH 1 say are not meant to hydrate?","a":"Energy drinks","w":["Sports drinks","Plain water","Low-fat milk"]},"c:22C:6":{"q":"Before supplements are sold, the FDA:","a":"Does not test them","w":["Tests them for safety","Tests them for safety and effectiveness","Tests the ones that contain stimulants"]},"c:22D:4":{"q":"CBD products, even where state law allows them, are:","a":"Prohibited for military members","w":["Allowed off duty","Allowed if under 0.3% THC","Allowed with a prescription"]},"c:22E:4":{"q":"If a wingman shares thoughts of suicide, you:","a":"Don't promise to keep it secret","w":["Promise secrecy to keep their trust","Keep it secret unless they make a plan","Tell only their closest friend"]},"c:22E:5":{"a":"Safety and fitness-for-duty issues","w":["Their full treatment notes","Diagnoses and prescribed medications","Nothing without the member's consent"]},"m:24A:1":{"q":"Indoors, in uniform, without headgear, the national anthem plays. You:"},"m:24B:1":{"w":["All day","From noon until sunset","From sunrise until retreat"]},"c:24B:2":{"w":["Half staff all day","Full staff, then half staff after noon","Half staff until retreat"]},"c:24B:4":{"q":"A folded (cased) flag passes by. You:","a":"Don't need to salute","w":["Salute until it passes","Salute only if outdoors","Stand at parade rest"]},"c:24C:4":{"a":"Outdoors, during reveille and retreat","w":["Outdoors, whenever you pass an officer","Indoors, when formally reporting","At no time
 PT gear is exempt"]},"c:24C:5":{"q":"Which Medal of Honor recipients rate a salute?","a":"All of them","w":["Officers only","Those senior to you","Those in uniform"]},"c:24C:6":{"w":["Every member of the formation","The right flank member","The guidon bearer"]},"c:24C:7":{"a":"General or flag officers, equivalent officials, or commander designees","w":["Colonels and above, SES civilians, or commander designees","General officers, any CMSgt, or commander designees","General or flag officers, plus any foreign officer"]},"c:24E:4":{"q":"In which position of rest can you talk moderately?","a":"Rest","w":["At ease","Parade rest","Attention"]},"c:13A:3":{"q":"Per AFH 1 research on goals, which improves performance most?","a":"Difficult, challenging goals","w":["Easy goals that build confidence","Moderately difficult goals","Goals with no set deadline"]},"m:13B:0":{"a":"Mechanistic","w":["Organic","Matrix","Diverse"]},"m:13B:1":{"w":["Report to the project team leader alone","Report to their functional supervisor alone","Rotate between supervisors each quarter"]},"m:13C:2":{"a":"Coercion (forcing acceptance)","w":["Negotiation and agreement","Facilitation and support","Participation and involvement"]},"c:13C:0":{"a":"Distrust, uncertainty, self-interest, different perceptions, over-determination","w":["Distrust, uncertainty, self-interest, fear of failure, over-determination","Distrust, uncertainty, apathy, different perceptions, over-determination","Distrust, confusion, self-interest, different perceptions, resistance"]}}

Object.entries(FIX2).forEach(([id,o])=>{const it=IBY[id]
if(!it)return
if(o.q)it.q=o.q
if(o.a)it.a=o.a
if(o.w)it.wrong=o.w})

/* ================= KNOWLEDGE MAP: what you know, what's shaky, what you keep missing =================
   Know: locked in, or right at least twice and twice as often as wrong. Shaky: seen but not proven.
   Missing: last try wrong, or waiting in the Clinic. Untested: not seen yet, so nothing to judge. */
function kState(id){const s=st.seen[id]
if(!s)return"new"
const m=(st.mx||{})[id]
if(st.w[id]||(m&&m.l===0))return"miss"
if(mxLocked(id)||(s.r>=2&&s.r>=2*s.w&&(!m||m.l)))return"know"
return"shaky"}
const KCOL={know:"var(--good)",shaky:"var(--gold)",miss:"var(--bad)",new:"rgba(255,255,255,.14)"}

function kCounts(its){const c={know:0,shaky:0,miss:0,new:0}
its.forEach(it=>c[kState(it.id)]++)
return c}
function kBar(c,h){const t=c.know+c.shaky+c.miss+c.new||1
return `<div class="kbar" style="height:${h||10}px">${["know","shaky","miss","new"].map(k=>`<i style="width:${c[k]/t*100}%
background:${KCOL[k]}"></i>`).join("")}</div>`}
const repeatMisses=()=>ITEMS.filter(it=>st.seen[it.id]&&st.seen[it.id].w>0&&kState(it.id)==="miss").sort((a,b)=>st.seen[b.id].w-st.seen[a.id].w||(CHW[b.ch]||1)-(CHW[a.ch]||1))

function weakItems(){const out=repeatMisses().slice(0,15)
for(const it of hiYield(ITEMS.filter(x=>kState(x.id)==="shaky"))){if(out.length>=15)break
if(!out.includes(it))out.push(it)}return shuffle(out)}
function assessItems(){const out=[]
ALLCH.forEach(c=>{const its=ITEMS.filter(it=>it.ch===c)
if(!its.length)return

  const pri=shuffle(its.filter(it=>kState(it.id)==="new")).concat(shuffle(its.filter(it=>kState(it.id)==="shaky")),shuffle(its)),got=[]
for(const it of pri){if(got.length>=2)break
if(!got.includes(it))got.push(it)}out.push(...got)})
return shuffle(out)}
function chDrillItems(c){const its=ITEMS.filter(it=>it.ch===c),o=k=>shuffle(its.filter(it=>kState(it.id)===k)),out=[]
for(const it of o("miss").concat(o("shaky"),o("new"),o("know"))){if(out.length>=15)break
out.push(it)}return shuffle(out)}
let kOpen=null

function kDetail(x){const miss=x.its.filter(it=>kState(it.id)==="miss").slice(0,6)

  return `<div class="win stack" style="margin:2px 0 8px">${miss.length?`<div class="lbl" style="color:var(--bad)">Missing in this chapter</div>${miss.map(it=>`<div class="small"><b>${esc(it.q)}</b><br><span style="color:var(--good)">${esc(it.a)}</span></div>`).join("")}`:`<div class="small muted">Nothing missing here right now.</div>`}
   <div class="small muted">Know ${x.k.know} &middot
 Shaky ${x.k.shaky} &middot
 Missing ${x.k.miss} &middot
 Untested ${x.k.new}</div><button class="btn gold wide" data-kd="${x.c}">Drill Chapter ${x.c} (15 questions)</button></div>`}
function renderKnow(){const all=kCounts(ITEMS),tot=ITEMS.length

  const chs=ALLCH.filter(c=>ITEMS.some(it=>it.ch===c)).map(c=>{const its=ITEMS.filter(it=>it.ch===c),k=kCounts(its)
return{c,its,k,score:(k.know+.5*k.shaky)/its.length}}).sort((a,b)=>a.score-b.score)

  const raidOnly=ALLCH.filter(c=>!ITEMS.some(it=>it.ch===c)),rm=repeatMisses().slice(0,8)

  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Knowledge Map</h1>${backBtn("Exit")}</div>
   <div class="win stack"><div class="row" style="justify-content:space-between"><span class="lbl">All ${tot} questions</span><span class="pix" style="font-size:14px
color:var(--good)">${Math.round(all.know/tot*100)}% known</span></div>${kBar(all,14)}
    <div class="kleg"><span><i style="background:${KCOL.know}"></i>Know ${all.know}</span><span><i style="background:${KCOL.shaky}"></i>Shaky ${all.shaky}</span><span><i style="background:${KCOL.miss}"></i>Missing ${all.miss}</span><span><i style="background:${KCOL.new}"></i>Untested ${all.new}</span></div>
    <div class="small muted">Know: locked in, or right at least twice and twice as often as wrong. Shaky: seen, not proven. Missing: your last try was wrong, or it's waiting in the Clinic. Untested: not seen yet, so there's nothing to judge.</div>
    <button class="btn gold wide" id="kAs">Take the assessment (2 per chapter, ${chs.length*2} questions)</button>
    ${all.miss+all.shaky?`<button class="btn wide" id="kWk">Drill my weak spots (15)</button>`:""}</div>
   ${rm.length?`<div class="win stack"><h2 class="pix" style="font-size:12px">You keep getting these wrong</h2>${rm.map(it=>`<div class="item" style="display:block"><div class="small muted">Ch ${it.ch} &middot
 missed ${st.seen[it.id].w}x</div><div style="font-weight:600">${esc(it.q)}</div><div style="color:var(--good)">${esc(it.a)}</div></div>`).join("")}<div class="small muted">People around base flag themselves with a green bubble when they can walk you through one of these.</div></div>`:""}
   <div class="win stack"><h2 class="pix" style="font-size:12px">By chapter, weakest first</h2>${chs.map(x=>`<button class="kch" data-kc="${x.c}"><div class="row" style="justify-content:space-between
gap:8px"><span style="text-align:left"><b>Ch ${x.c}</b> ${esc(chNm(x.c))}</span><span class="small" style="color:${x.score>=.8?"var(--good)":x.score>=.5?"var(--gold)":"var(--bad)"}">${Math.round(x.score*100)}%</span></div>${kBar(x.k,8)}</button>${kOpen===x.c?kDetail(x):""}`).join("")}
    ${raidOnly.length?`<div class="small muted">Trained through AFH 1 Raids instead: ${raidOnly.map(c=>"Ch "+c+" "+Math.round(raidReady(c)*100)+"%").join(", ")}.</div>`:""}</div></div>`

  wireBack()
$("#kAs").onclick=()=>startDrill("as",assessItems())
const wk=$("#kWk")
if(wk)wk.onclick=()=>startDrill("wk",weakItems())

  view.querySelectorAll("[data-kc]").forEach(b=>b.onclick=()=>{kOpen=kOpen===+b.dataset.kc?null:+b.dataset.kc
renderKnow()})

  view.querySelectorAll("[data-kd]").forEach(b=>b.onclick=()=>startDrill("ch",chDrillItems(+b.dataset.kd)))}

/* ================= NPCs TEACH YOUR REPEAT MISSES =================
   A green bubble means someone can walk you through a question you keep missing: the answer, the AFH 1 reason,
   and a way to remember it. Then they check you on it right away. Each person teaches once a day. */
let TEACHC={t:-1e9,m:{}}

function teachMap(){const now=performance.now()
if(now-TEACHC.t<3000)return TEACHC.m
const td=today(),taught=st.taught||{},rm=repeatMisses().filter(it=>taught[it.id]!==td),m={},used=new Set()

  const here=NPCS.filter(n=>FRIENDS[n.id]&&st.talked[n.id]&&!(st.tutor&&st.tutor[n.id]===td)&&npcHere(n))

  here.forEach(n=>{const it=rm.find(x=>x.ch===FRIENDS[n.id].ch&&!used.has(x.id))
if(it){m[n.id]=it
used.add(it.id)}})

  let extra=0
here.forEach(n=>{if(m[n.id]||extra>=4)return
const it=rm.find(x=>!used.has(x.id))
if(it){m[n.id]=it
used.add(it.id)
extra++}})

  TEACHC={t:now,m}
return m}
function teachLines(n,it){const who=n.n,E=(typeof EXPL!=="undefined"&&EXPL[it.id])||{},mw=(st.seen[it.id]||{}).w||1

  const src=E.s?"AFH 1, para "+E.s.p+": “"+E.s.s+"”":(it.why&&!/^Source:/.test(it.why)?it.why:keyPoint(it))

  const aids=memAid(it,null),aid=(aids.find(x=>x.k!=="Lesson hook")||aids[0]||{}).t

  return [{who,t:"Hold up. You've missed this one "+(mw>1?mw+" times":"before")+". Let me walk you through it."},{who,t:"The question: "+it.q},{who,t:"The answer: "+it.a+"."},
    ...(src?[{who,t:"Why: "+src}]:[]),...(aid?[{who,t:"How to remember it: "+aid}]:[]),{who,t:"Now prove it. Quick check, right now."}]}
function npcTeach(n){const it=teachMap()[n.id]
if(!it)return false
const td=today()
st.tutor=st.tutor||{}
st.tutor[n.id]=td
st.taught=st.taught||{}
st.taught[it.id]=td
TEACHC.t=-1e9

  if(!st.w[it.id])wound(it.id)
if(ml("tutor"))gainCash(10*ml("tutor"))
save()
n.dir={up:"down",down:"up",left:"right",right:"left"}[P.dir]||"down"

  dialog(teachLines(n,it),()=>startDrill("tq",[it]))
return true}
function drawTeachMark(n,x,y,s,t){if(!teachMap()[n.id])return
const bx=x+14*s,by=y+(-2+Math.sin(t/250)*1.2)*s
cx.save()
cx.fillStyle="#22c55e"
cx.shadowColor="rgba(34,197,94,.8)"
cx.shadowBlur=6*s
cx.beginPath()
cx.arc(bx,by,4.4*s,0,7)
cx.fill()
cx.shadowBlur=0

  cx.fillStyle="#fff"
cx.font=`700 ${Math.round(6.5*s)}px "Chakra Petch",sans-serif`
cx.textAlign="center"
cx.textBaseline="middle"
cx.fillText("i",bx,by+.4*s)
cx.restore()}

/* ================= BOOT ================= */
function boot(){setTimeout(()=>{try{mxNudge()}catch(e){}},1800)
checkIn()
lifeTick()
navRefresh()
sizeCanvas()
updHud()
updLoc()
requestAnimationFrame(render)

  if(!st.intro){st.intro=true
save()
setTimeout(()=>dialog([{who:"MTI Sgt Boone",t:(()=>{const dl=dayDiff(today(),TEST)
return "Welcome to Sprint AFB, trainee. "+(dl>1?"You've got "+dl+" days until your SSgt test.":dl===1?"Your SSgt test is tomorrow.":"Your SSgt test is today.")})()},{who:"MTI Sgt Boone",t:"Every building is a chapter of AFH 1. Train in the rooms, then beat the boss to earn its ribbon."},{who:"MTI Sgt Boone",t:"Use the arrow pad to walk. Press A to talk, read signs, and use coffee machines. Walk into a door to go inside."},{who:"MTI Sgt Boone",t:"Check Orders for today's targets. Now move! BMT Hall is down and to your left."}]),400)}}
addEventListener("resize",()=>{if(mode==="world")sizeCanvas()})

window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot()

