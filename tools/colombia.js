/* Re-skin the game's US-military flavor as Colombian civilian culture.
   Lesson content about the player's real job (Fuerza Aérea, la base, despliegue...) lives in script0/1 and is left alone.
   EXACT: a whole string literal equal to the key is replaced.  PHRASE: substring replace inside string literals (in order).
   REPS: raw source edits (outfit/hat arrays, so colors and patterns change with the name).  GLOSS: English lines for new Spanish names. */
const GLOSS = {};
const EXACT = {};
const add = (rows) => rows.forEach(([a, b, g]) => { EXACT[a] = b; if (g) GLOSS[b] = g; });

/* ---------- buildings, features, tabs ---------- */
add([
  ['Inspection Desk', 'La Aduana', 'Customs'], ['Motor Pool', 'El Taller', 'The garage'], ['Briefing Room', 'La Tertulia', 'The discussion circle'],
  ['El Búnker', 'La Cueva', 'The cave'], ['Uniforms', 'Outfits'], ['Covers', 'Hats'],
  ['Lights Out', 'Buenas Noches', 'Good night'], ['Start Lights Out', 'Empezar Buenas Noches', 'Start Good Night'], ['Start Reveille', 'Empezar Madrugada', 'Start Early Morning'],
]);
/* ---------- outfits and hats (LOOKS objects; array ones are in REPS) ---------- */
add([
  ['OCPs', 'Camisa caqui', 'Khaki shirt'], ['The everyday uniform.', 'A plain khaki work shirt.'],
  ['PT gear', 'Ropa de trotar', 'Running clothes'], ['Service dress blues', 'Vestido de paño', 'Wool suit'],
  ['Flight suit', 'Ruana paisa', 'Paisa wool poncho'], ['Zoomie chic.', 'Wool poncho for cold Medellín mornings.'],
  ['Mess dress', 'Guayabera', 'Linen shirt'], ["For the dining out you'll actually enjoy.", 'Cool linen for weddings on the coast.'],
  ['Patrol cap', 'Gorra', 'Cap'], ['Standard cover.', 'Your everyday cap.'], ['No cover', 'Sin gorra', 'No cap'],
  ['Unit ball cap', 'Gorra del barrio', 'Neighborhood cap'], ['Squadron pride.', 'Barrio pride.'],
  ['Beret', 'Boina', 'Beret'], ['Earned, not issued. In the game, bought.', 'Old-school paisa grandpa style.'],
  ['Ghillie suit', 'Disfraz de Marimonda', 'Marimonda Carnival costume'], ["Care package exclusive. You can't see me.", 'Care package exclusive. A Barranquilla Carnival classic.'],
  ['Care package exclusive. Mandatory fun, approved.', 'Care package exclusive. Approved for the Christmas novena.'],
  ['Gold flight suit', 'Traje dorado de salsero', 'Gold salsa outfit'], ["Care package exclusive. Chief's Group energy.", 'Care package exclusive. Carnival queen energy.'],
  ['Gold beret', 'Boina dorada', 'Gold beret'], ['Gold beret + $500', 'Boina dorada + $500'],
  ['Night ops suit', 'Chaqueta de motorizado', 'Moto rider jacket'], ['Tactical helmet', 'Casco de moto negro', 'Black moto helmet'],
  ['ABUs', 'Camiseta de la Selección', 'National team jersey'], ['The old tiger-stripe digitals. Retro and proud.', 'The yellow jersey. ¡Vamos Colombia!'],
  ['Desert DCUs', 'Camisa de lino', 'Linen shirt'], ['Three-color desert. Deployment chic.', 'Breezy linen for the coast.'],
  ['Maintainer coveralls', 'Overol de mecánico', "Mechanic's coveralls"], ['Hydraulic fluid not included.', 'Motor oil not included.'],
  ['Medic scrubs', 'Ropa de enfermería', 'Nurse scrubs'],
  ['Cold weather parka', 'Chaqueta rompevientos', 'Windbreaker'], ['Thule-approved, fur-lined hood.', 'For Bogotá drizzle.'],
  ['Security Forces kit', 'Uniforme de vigilante', 'Security guard uniform'], ['Defenders of the base. Vest included.', 'Every Colombian building has one. Vest included.'],
  ['Firefighter turnouts', 'Traje de bombero', 'Firefighter suit'], ['Reflective stripes. First in, last out.', 'Volunteer bomberos. First in, last out.'],
  ['A-2 leather jacket', 'Chaqueta de cuero', 'Leather jacket'], ['Heritage bomber jacket, Tuskegee Airmen style.', 'Classic leather. Very Bogotá.'],
  ['Honor Guard ceremonial', 'Traje de cumbia', 'Cumbia outfit'], ['Silver aiguillette, white gloves, zero wrinkles.', 'White linen and a red pañoleta. Carnival-ready.'],
  ['Space Force service dress', 'Camiseta del Junior', 'Junior jersey'], ['Diagonal closure. Built for orbit.', "Barranquilla's red and white stripes."],
  ['Care package exclusive. One small step for an Airman.', 'Care package exclusive. One small step for a costeño.'],
  ['Ghost camo', 'Sudadera gris', 'Gray tracksuit'],
  ['Service cap', 'Gorra de capitán', "Captain's cap"], ['The wheel cap. Board-ready.', 'Captain of a Magdalena riverboat.'],
  ['Flight cap', 'Gorro de heladero', "Ice cream vendor's cap"], ["The classic wedge. Fold it, don't crush it.", 'The paper cap of the paleta vendor.'],
  ['Boonie hat', 'Sombrero de pescador', "Fisherman's hat"], ["Sun's out on the range.", "Sun's out on the beach."],
  ['Watch cap', 'Gorro de lana', 'Wool hat'], ['Black fleece for cold mornings.', 'Black wool for cold Bogotá mornings.'],
  ['Aircrew headset', 'Audífonos de picó', 'Sound-system headphones'], ['Comms check, one two.', 'Champeta sound check, one two.'],
  ['Fire helmet', 'Casco de bombero', 'Firefighter helmet'], ['Goes with the turnouts.', 'Goes with the bombero suit.'],
  ['Care package exclusive. Holiday party mandatory fun.', 'Care package exclusive. Feliz Navidad, parce.'],
]);
/* ---------- gear ---------- */
add([
  ['Tech Order Binder', 'Carpeta de apuntes', 'Notes binder'], ['Briefing Laser Pointer', 'Laser Pointer'],
  ['Flak Vest', 'Chaleco acolchado', 'Padded vest'], ['MOPP 4 Ensemble', 'Traje de aguacero', 'Downpour rain suit'],
  ['Tactical Exosuit Mk.IV', 'Exoesqueleto Mk.IV', 'Exoskeleton Mk.IV'], ['Knock It Off Whistle', 'Pito de árbitro', "Referee's whistle"],
  ['Tactical Clipboard', 'Tabla de apuntes', 'Clipboard'], ['APECS Rain Jacket', 'Chaqueta impermeable', 'Rain jacket'],
  ['Plate Carrier', 'Chaleco de seguridad', 'Safety vest'], ['Lucky Dog Tags', 'Escapulario de la suerte', 'Lucky scapular'],
  ['Morale Patch', 'Parche del barrio', 'Barrio patch'], ['Ceremonial Saber', 'Machete de gala', 'Dress machete'],
  ['+45% damage and a wider critical zone. Present... arms.', '+45% damage and a wider critical zone. Sharp as a costeño joke.'],
  ['Ballistic Shield', 'Escudo', 'Shield'], ['CMSAF Coin', 'Moneda de El Dorado', 'El Dorado coin'],
  ['+20% XP and +20% pesos. Handed to you in a handshake.', '+20% XP and +20% pesos. Straight from the legend of El Dorado.'],
  ['Land Mobile Radio', 'Radio de taxista', "Taxi driver's radio"], ['+25% damage, +2s boss timers. Calls in fire.', '+25% damage, +2s boss timers. Calls in backup.'],
  ['Marshalling Wands', 'Bastones de tránsito', 'Traffic batons'], ['Crash Recovery Bar', 'Pata de cabra', 'Crowbar'],
  ['Expandable Baton', 'Bolillo de vigilante', "Guard's baton"], ['Ballistic Eyewear', 'Gafas de seguridad', 'Safety glasses'],
  ['PCU Fleece', 'Chaqueta polar', 'Fleece jacket'], ['LPU Life Vest', 'Chaleco salvavidas', 'Life vest'],
  ['Ghillie Wrap', 'Ruana de lana', 'Wool poncho'], ['IOTV', 'Chaleco de motorizado', "Moto rider's vest"],
  ['EOD Suit Armor', 'Armadura acolchada', 'Padded armor'], ['Lensatic Compass', 'Brújula', 'Compass'],
  ["Airman's Creed Card", 'Estampita de la Virgen', 'Holy card of the Virgin'], ['Guidon Pin', 'Pin tricolor', 'Flag pin'],
  ["Grandpa's Dog Tags", 'Escapulario del abuelo', "Grandpa's scapular"], ['Bronze Star Replica', 'Poporo Quimbaya', 'Quimbaya gold poporo'],
  ["Chief's Star", 'Estrella de oro', 'Gold star'], ['+18% damage. Staples bullets to the page.', '+18% damage. Staples every page shut.'],
]);
/* ---------- pets ---------- */
add([
  ['MWD Rex', 'Rex, perro rescatista', 'Rex, rescue dog'], ['Military Working Dog. Takes the first hit in every fight.', 'Civil Defense rescue dog. Takes the first hit in every fight.'],
  ['*sits at attention* Woof. (Translation: the first hit is mine, Sarge.)', '*sits up straight* Woof. (Translation: the first hit is mine, parce.)'],
  ['*tail wag* Rex is fully mission capable.', '*tail wag* Rex is ready to roll.'],
  ['Sgt Whiskers', 'Don Bigotes', 'Mr. Whiskers'], ['The dorm cat. Finds $2 every time you answer right.', 'The barrio cat. Finds $2 every time you answer right.'],
  ['*purrs* Sgt Whiskers runs this barrio.', '*purrs* Don Bigotes runs this barrio.'],
  ['Mrrp. *drops a crumpled dollar at your boots*', 'Mrrp. *drops a crumpled mil-peso bill at your chanclas*'],
  ['Flight Line Goose', 'Ganso del parque', 'Park goose'], ['Academy Falcon', 'Halcón de la Sabana', 'Savanna falcon'],
  ['Liberty the Eagle', 'El Cóndor', 'The condor'], ['Bald eagle mascot. +10% XP and +10% pesos.', "Andean condor, Colombia's national bird. +10% XP and +10% pesos."],
  ['*SCREECH* (Liberty approves of your study streak.)', '*SCREECH* (El Cóndor approves of your study streak.)'],
  ['*spreads wings* Liberty is mission ready.', '*spreads wings* El Cóndor is ready to fly.'],
  ['*side eye* Liberty saw you skip the Clinic.', '*side eye* El Cóndor saw you skip the Clinic.'],
  ['EOD Robot', 'Robot rescatista', 'Rescue robot'], ["*whirr* EOD bot extends a claw. It's a fist bump.", "*whirr* Rescue bot extends a claw. It's a fist bump."],
  ['Phoenix Raven', 'Guacamaya', 'Macaw'], ['Security escort bird. +20% capture chance and wider crits.', 'Loud, colorful macaw. +20% capture chance and wider crits.'],
  ['*caw* The Raven keeps watch on the flight line.', '*squawk* The guacamaya keeps watch over the barrio.'],
  ['MWD Maverick', 'Maverick the Malinois'], ['Sarge the Bulldog', 'Don Gordo the Bulldog'], ['Unit mascot. 2 less damage per hit.', 'Barrio mascot. 2 less damage per hit.'],
  ['Thule Husky', 'Husky'], ['Admiral Corgi', 'Doña Corgi', 'Mrs. Corgi'], ['Hangar Cat Shadow', 'Sombra, gata de bodega', 'Shadow, warehouse cat'],
  ['Ops Desk Tabby', 'Gata de la oficina', 'Office cat'], ['Calico Chief', 'Doña Calico', 'Mrs. Calico'], ['+15% pesos. Runs the dorm.', '+15% pesos. Runs the house.'],
  ['Ops Parrot', 'Loro chismoso', 'Gossipy parrot'], ['Repeats every briefing. +10% XP.', 'Repeats every bit of chisme. +10% XP.'],
  ['Recon Quadcopter', 'Dron de fotos', 'Photo drone'], ['Mini Reaper', 'Mini dron', 'Mini drone'],
  ['Ghost of Inspections Past', 'Fantasma de la Aduana', 'Ghost of Customs'], ['Haunts the IG. Wider crits.', 'Haunts customs. Wider crits.'],
  ['Antarctic detachment volunteer.', 'Escaped from the Cali zoo.'], ["Thule's finest. 3 less damage, +8% XP.", 'Lost on the way to the páramo. 3 less damage, +8% XP.'],
]);
/* ---------- supplies, mods, Spire ---------- */
add([
  ['Intel 3-pack', 'Pista 3-pack'], ['Intel stack', 'Pista stack'], ['Xolo squad', 'Xolo 8-pack'],
  ['Guardian angel patch', 'Medalla del ángel de la guarda', 'Guardian angel medal'], ['Guardian angel squadron', 'Guardian angel choir'],
  ['Field hospital', 'Puesto de salud', 'Health post'],
  ['Field Medic Kit', 'Botiquín', 'First-aid kit'], ['Recon Drone', 'Dron vigía', 'Lookout drone'], ['Quartermaster', 'Miscelánea', 'Corner variety store'],
  ['Mission Focus', 'Goal Focus'], ['Briefer', 'Tertuliano', 'Conversationalist'], ['Kevlar Heart', 'Corazón berraco', 'Fearless heart'], ['Report In', 'Check In'],
  ['Chain of Command', 'Chain Reaction'], ['Combat Medic', 'Street Medic'], ['Veteran', 'Old Hand'], ['Recon', 'Lookout'],
  ["Chaplain's Blessing", 'Bendición del padre', "The priest's blessing"], ['Field conditioning', 'Beach conditioning'], ['Better racks', 'Better hammocks'],
  ['Supply tent', 'Tiendita', 'Corner shop'], ['The Gremlin General', 'El Gran Duende', 'The Great Gremlin'],

]);
/* ---------- arenas, themes, vehicles, medals ---------- */
add([
  ['Flight line at dusk', 'Atardecer en Bocagrande', 'Sunset in Bocagrande'], ['Runway lights and a burnt-orange sky.', 'Beach towers under a burnt-orange sky.'],
  ['Desert FOB', 'Desierto de la Tatacoa', 'Tatacoa Desert'], ['Sand, heat shimmer, and HESCO walls.', 'Red sand, heat shimmer, and cactus.'],
  ['Arctic Thule', 'Nevado del Ruiz', 'Ruiz snow peak'], ['Ice field under the northern lights.', 'Ice field under the Andean stars.'],
  ['Orbital ops', 'Órbita', 'Orbit'], ['Carrier deck', 'Muelle de Cartagena', 'Cartagena pier'], ['Catapults and ocean spray.', 'Lanchas and ocean spray.'],
  ['Jungle airstrip', 'Selva del Amazonas', 'Amazon jungle'], ['Lightning over the flight line.', 'Lightning over Catatumbo.'],
  ['Beach PT', 'Playa al amanecer', 'Beach at sunrise'], ['Underground bunker', 'Túnel del metro', 'Metro tunnel'],
  ['Lunar base', 'Estación lunar', 'Moon station'], ['Red canyon', 'Cañón del Chicamocha', 'Chicamocha Canyon'], ['Desert mesas at noon.', 'Canyon walls at noon.'],
  ['Desert deployment', 'La Guajira', 'La Guajira desert'], ['The base after dark.', 'The barrio after dark.'],
  ['OCP tan', 'Café con leche', 'Coffee with milk'], ['Service blues', 'Azul Caribe', 'Caribbean blue'], ['Stealth gray', 'Gris Bogotá', 'Bogotá gray'],
  ['Camo', 'Selva', 'Jungle'], ['Forest ops', 'Bosque', 'Forest'], ['Desert storm', 'Tatacoa'], ["Chief's gold", 'Oro de Mompox', 'Mompox gold'], ['Stealth', 'Sombra', 'Shadow'],
  ['Standard issue boots.', 'Your own two feet.'], ['Base bike', 'Bici playera', 'Beach bike'],
  ['SF Segway', 'Segway de vigilante', "Security guard's Segway"], ['The Security Forces patrol special.', 'The mall security guard special.'],
  ['Flight line tug', 'Mototaxi', 'Motorcycle taxi'],
  ['Air and Space Achievement Medal', 'Medalla del Café', 'Coffee Medal'], ['Good Conduct Medal', 'Medalla Buena Gente', 'Good Person Medal'],
  ['Air and Space Commendation Medal', 'Medalla de la Orquídea', 'Orchid Medal'], ['Distinguished Flying Cross', 'Cruz del Cóndor', 'Condor Cross'],
  ['Bronze Star Medal', 'Medalla del Sombrero Vueltiao', 'Vueltiao Hat Medal'], ["Airman's Medal", 'Medalla del Carnaval', 'Carnival Medal'],
  ['Meritorious Service Medal', 'Medalla Botero', 'Botero Medal'], ['Silver Star', 'Estrella de Mompox', 'Mompox Star'],
  ['Deployed today', 'Out of town today'],
]);

/* Substring edits inside strings, applied in order (longest first where they overlap). */
const PHRASE = [
  ['Weak Point Doctrine', 'Weak Point Agüero'], ['Doctrines', 'Agüeros'], ['Doctrine', 'Agüero'],
  ['Commendations', 'Estampitas'], ['the Gremlin General', 'El Gran Duende'], ['The Gremlin General', 'El Gran Duende'],
  ['the General smirks', 'El Gran Duende smirks'], ['past the General', 'past El Gran Duende'], ['The General falls!', '¡Cayó El Gran Duende!'], ['The General will remember', 'El Gran Duende will remember'],
  ['Reveille', 'Madrugada'], ['Lights Out', 'Buenas Noches'], ['opens at 1900', 'opens at 7 p.m.'],
  ['Briefing Room', 'La Tertulia'], ['Score my briefing', 'Score my explanation'], ['Brief another topic', 'Explain another topic'],
  ['your briefing covered', 'your explanation covered'], ['Full brief.', 'Full explanation.'],
  ['Inspection Desk', 'La Aduana'], ['Motor Pool', 'El Taller'], ['Survival Bunker', 'La Cueva'], ['El Búnker', 'La Cueva'],
  ['Black Market', 'San Andresito'], ['Locker: uniform, gear, pets', 'Locker: outfits, gear, pets'],
  ['Double XP orders', 'Double XP voucher'], ['Daily orders', 'Daily mandados'], ["Today's orders", "Today's mandados"], ['Back to orders', 'Back to mandados'],
  ['daily orders', 'daily mandados'], ['daily order “', 'daily mandado “'], ['Check Orders', 'Check Mandados'],
  ['Report for duty', 'Check in'], ['Reported for duty', 'Checked in'], ['to report for duty', 'to check in'],
  ["Today's mission", "Today's goal"], ['lock-in mission', 'lock-in goal'], ['The mission for today', 'The goal for today'], ['Mission done', 'Goal done'],
  ['fully mission capable', 'ready to roll'],
  ['1 Intel', '1 Pista'], ['2 Intel', '2 Pistas'], ['3 Intel', '3 Pistas'], ['4 Intel', '4 Pistas'], ['5 Intel', '5 Pistas'], ['1 Hook', '1 Truco'], ['4 Hooks', '4 Trucos'],
  ['You hit the chow hall after', 'You grab a corrientazo after'], ['no wingman', 'no Xolo'], ['Challenge coin earned', 'Souvenir coin earned'],
  ['Tows aircraft, tows you.', 'Three wheels, zero fear.'], ['hoverboard, tug, and jetpack', 'hoverboard, mototaxi, and jetpack'],
  ['Autumn base', 'Autumn barrio'], ['Cherry blossom base', 'Guayacán bloom'], ['Pink blossoms over the base.', 'Pink guayacán blossoms over the barrio.'],
  ['Pine forest base.', 'Pine forest barrio.'], ['Moon base', 'Moon barrio'], ['Cyberpunk base after hours.', 'Cyberpunk barrio after hours.'],
  ['The base at sunset.', 'The barrio at sunset.'], ['Leaves turn and the base glows orange.', 'Leaves turn and the barrio glows orange.'],
  ['Stand for inspection', 'Show your papers'], ['over the base gate', 'over the barrio gate'], ['Base map themes', 'Map themes'],
];

/* Outfit and hat arrays: whole entries, so colors and patterns match the new clothes. */
const NU = (k, n, p, d, c, pat, g) => { if (g) GLOSS[n] = g; return [k, n, p, d, ...c, pat]; };
const UNI_NEW = [
  NU('woodland', 'Camiseta verdolaga', 140, "Green and white, like Medellín's verdolagas.", ['#0B7A3B', '#2C4F7C', '#FFFFFF', '#0B7A3B'], 'stripe', 'Green-and-white jersey'),
  NU('tiger', 'Camiseta roja y azul', 220, "Red and blue, like Medellín's other team.", ['#C8102E', '#2C4F7C', '#1D3E8C', '#FFFFFF'], 'stripe', 'Red-and-blue jersey'),
  NU('multicam', 'Camiseta azul embajadora', 260, 'Bogotá blue. Wear it in the capital.', ['#1D4F9C', '#2C4F7C', '#FFFFFF', '#1D4F9C'], 'stripe', 'Bogotá blue jersey'),
  NU('desertfs', 'Camisa de lino caqui', 240, 'Tan linen for hot afternoons on the coast.', ['#C2A878', '#B09868', '#8C7652', '#E8DCC0'], 'badge', 'Khaki linen shirt'),
  NU('redfs', 'Camisa roja de salsero', 450, 'Cali nights. The dance floor is yours.', ['#9E1B1B', '#111111', '#FFC93C', '#5A0E0E'], 'zip', 'Red salsa shirt'),
  NU('tbird', 'Camiseta tricolor', 800, 'Yellow, blue, and red. ¡Vamos Colombia!', ['#FCD116', '#1D3E8C', '#003893', '#C8102E'], 'sash', 'Tricolor jersey'),
  NU('gsuit', 'Traje de ciclista', 380, 'Climb like the escarabajos, Colombia’s cycling legends.', ['#2E8B57', '#1A1A1A', '#FCD116', '#C8102E'], 'stripe', 'Cycling kit'),
  NU('pj', 'Chaleco de guía turístico', 520, 'Walking tours of the Walled City.', ['#6E6A50', '#2C4F7C', '#E8C547', '#C8102E'], 'vest', "Tour guide's vest"),
  NU('cct', 'Chaleco reflectivo', 520, 'Required on the moto. Seen from a mile away.', ['#2B3A55', '#2C4F7C', '#D7FF3A', '#F97316'], 'vest', 'Reflective vest'),
  NU('tacp', 'Chaleco de periodista', 480, "Press vest for the radio host's street reports.", ['#6E6A50', '#2C4F7C', '#1F1F1F', '#C9A227'], 'badge', "Reporter's vest"),
  NU('eodsuit', 'Traje de apicultor', 600, 'Coffee farms need bees. Bees need respect.', ['#F2EAD3', '#E2D8BE', '#2B2B2B', '#C9A227'], 'armor', "Beekeeper's suit"),
  NU('hazmat', 'Traje de fumigador', 300, 'Yellow, sealed, and sweaty. Mosquito season.', ['#E8D44A', '#D4C03A', '#2B2B2B', '#9AA3B5'], 'zip', 'Fumigator suit'),
  NU('chef', 'Chef whites', 180, "La Cafetería's finest.", ['#F2F2F2', '#2B2B2B', '#B22234', '#C0C4CC'], 'badge'),
  NU('pthoodie', 'Buzo gris', 110, 'Colombians call a hoodie a buzo. Gray for early runs.', ['#6B7280', '#2B3A67', '#E8C547', '#4B5563'], 'stripe', 'Gray hoodie'),
  NU('tracksuit', 'Sudadera retro', 160, 'Colombians call a tracksuit a sudadera. Two stripes, all swagger.', ['#1D3E8C', '#1D3E8C', '#FFFFFF', '#14213D'], 'stripe', 'Retro tracksuit'),
  NU('redtail', 'Camisa vallenata', 650, 'Accordion-ready, straight from Valledupar.', ['#F2EAD3', '#2C4F7C', '#C8102E', '#FCD116'], 'badge', 'Vallenato shirt'),
  NU('doolittle', 'Chaqueta de arriero', 600, 'Paisa muleteer style. Carriel not included.', ['#5A3A22', '#4A4A52', '#C9A227', '#3A2214'], 'zip', "Muleteer's jacket"),
  NU('cyber', 'Buzo de programador', 260, 'Fix the network. Tinto in hand.', ['#111418', '#1B1F24', '#00FF88', '#0B3D2A'], 'zip', "Programmer's hoodie"),
  NU('slicker', 'Impermeable', 150, 'For when the aguacero surprises you.', ['#E8C547', '#2B3A67', '#1E1E14', '#B89A2E'], 'zip', 'Raincoat'),
  NU('bibs', 'Overol de pescador', 200, 'Dawn on the boats in Taganga.', ['#3A4A5A', '#2B3A48', '#E8C547', '#1F2933'], 'stripe', "Fisherman's overalls"),
  NU('chiefmess', 'Liquiliqui', 900, 'The white suit García Márquez wore to accept the Nobel.', ['#F4F1E8', '#F4F1E8', '#C9A227', '#FFFFFF'], 'suit', 'Traditional white suit'),
  NU('tux', 'Tuxedo', 'bm', 'Black Market exclusive. For weddings and quinceañeras.', ['#111111', '#111111', '#FFFFFF', '#B22234'], 'suit'),
  NU('hawaii', 'Camisa playera', 'bm', 'Black Market exclusive. Beach mode in Santa Marta.', ['#2E8B57', '#C9B58A', '#FFC93C', '#F472B6'], 'dots', 'Beach shirt'),
  NU('pirate', 'Pirate coat', 'crate', 'Care package exclusive. Arr, Cartagena 1586.', ['#5A1F1F', '#2B2B2B', '#C9A227', '#FFFFFF'], 'sash'),
];
const NH = (k, n, p, sh, c, c2, d, g) => { if (g) GLOSS[n] = g; return [k, n, p, sh, c, c2, d]; };
const HAT_NEW = [
  NH('sqcap', 'Gorra tricolor', 90, 'ballcap', '#FCD116', '#C8102E', 'Yellow, blue, and red.', 'Tricolor cap'),
  NH('pjberet', 'Boina vinotinto', 300, 'beret', '#6B1F2B', '#C9A227', "Maroon, like a paisa grandpa's.", 'Maroon beret'),
  NH('tacpberet', 'Boina negra', 300, 'beret', '#1A1A1A', '#B22234', 'Bohemian Bogotá black.', 'Black beret'),
  NH('sfberet', 'Boina azul', 280, 'beret', '#1D3E8C', '#C0C4CC', 'Calm Caribbean blue.', 'Blue beret'),
  NH('cctberet', 'Boina roja', 300, 'beret', '#C8102E', '#C9A227', 'Red like a Carnival drum.', 'Red beret'),
  NH('srberet', 'Boina gris', 320, 'beret', '#6B7280', '#C9A227', 'Rainy-day Bogotá gray.', 'Gray beret'),
  NH('wheelw', 'Gorra blanca de capitán', 220, 'wheel', '#F2F2F2', '#111111', 'Captain of a Cartagena lancha.', "White captain's cap"),
  NH('wheelg', 'Gorra de capitán con trenza', 450, 'wheel', '#1A2C4E', '#C9A227', 'Gold braid. The boat is yours.', "Braided captain's cap"),
  NH('kevlar', 'Casco de moto', 200, 'helmet', '#1A1A1A', '#C8102E', 'Required on the moto. Old reliable.', 'Moto helmet'),
  NH('desertlid', 'Casco de obra', 200, 'helmet', '#F2C200', '#8C7652', 'Construction-site yellow.', 'Hard hat'),
  NH('pilotlid', 'Casco de ciclista', 500, 'pilot', '#E8EEF7', '#2C7AD6', 'Visor down for the Alto de Letras climb.', 'Cycling helmet'),
  NH('goldlid', 'Casco dorado de ciclista', 900, 'pilot', '#C9A227', '#FFC93C', 'Yellow-jersey energy.', 'Gold cycling helmet'),
  NH('redbeanie', 'Gorro rojo de lana', 70, 'beanie', '#B22234', '#FFFFFF', 'Pom pom included.', 'Red wool hat'),
  NH('bluebeanie', 'Gorro azul de lana', 70, 'beanie', '#1D3E8C', '#FFC93C', 'Cold Bogotá mornings.', 'Blue wool hat'),
  NH('tanboonie', 'Sombrero vueltiao', 120, 'boonie', '#F2E6C9', '#1A1A1A', 'The costeño classic, woven in Tuchín.', 'Woven coastal hat'),
  NH('woodboonie', 'Sombrero aguadeño', 130, 'boonie', '#F2EAD3', '#1A1A1A', 'The paisa classic from Aguadas.', 'Paisa straw hat'),
  NH('cowboy', 'Sombrero llanero', 250, 'cowboy', '#8B5A2B', '#3A2214', 'Straight from the Llanos. ¡Ajá!', 'Plains cowboy hat'),
  NH('goggles', 'Gafas de buceo', 180, 'goggles', '#1D3E8C', '#7FB2FF', 'Snorkeling at the Rosario Islands.', 'Snorkel mask'),
  NH('mohawk', 'Red mohawk', 250, 'mohawk', '#B22234', '#7E1414', 'Out of the ordinary. In the game, allowed.'),
  NH('party', 'Party hat', 'crate', 'party', '#F472B6', '#FFC93C', 'Care package exclusive. Quinceañera mode.'),
  NH('pcrown', 'Platinum crown', 'bm', 'crown2', '#E2E8F0', '#38BDF8', 'Black Market exclusive. Above the Carnival queen.'),
  NH('nvg', 'Gafas de rumba', 'bm', 'goggles', '#2E3238', '#00FF88', 'Black Market exclusive. Own the night.', 'Party glasses'),
  NH('ushanka', 'Fur ushanka', 'bm', 'beanie', '#6B4A2B', '#C9B58A', 'Black Market exclusive. For the páramo.'),
];

/* Colors and simple drawings for the LOOKS-object outfits. Runs after UNI/UNIDRAW/CIVDRAW exist. */
const RUNTIME = `Object.assign(UNI,{ocp:{s:"#C2A878",p:"#2C4F7C",d:"#8C7652"},flight:{s:"#6B5844",p:"#2C4F7C",d:"#E6DECB"},mess:{s:"#F4F1E8",p:"#C2A878",d:"#D8D2C0"},
ghillie:{s:"#C8102E",p:"#1D3E8C",d:"#FCD116",e:"#2E8B57"},gold:{s:"#C9A227",p:"#111111",d:"#FFF2B0"},nightops:{s:"#1B1F24",p:"#111418",d:"#D7FF3A"},
abu:{s:"#FCD116",p:"#1D3E8C",d:"#C8102E"},dcu:{s:"#E8DCC0",p:"#C2A878",d:"#B8A47A"},parka:{s:"#2E6FB0",p:"#2C4F7C",d:"#E6DECB"},sf:{s:"#2B3A55",p:"#1E2A4A",d:"#D7FF3A"},
honor:{s:"#FFFFFF",p:"#FFFFFF",d:"#C8102E"},ussf:{s:"#E30613",p:"#1D3E8C",d:"#FFFFFF"},ghost:{s:"#9AA3B5",p:"#7A8294",d:"#C9D3E6"}});
UNIDRAW.ocp=CIVDRAW;UNIDRAW.dcu=CIVDRAW;UNIDRAW.ghost=CIVDRAW;UNIDRAW.gold=UPAT.zip;
UNIDRAW.flight=(r,u)=>{r(3,9,10,4,u.s);r(3,10,10,1,u.d);r(3,12,10,1,u.d)};
UNIDRAW.mess=(r,u,sk)=>{CIVDRAW(r,u,sk);r(6,9,1,4,u.d);r(9,9,1,4,u.d)};
UNIDRAW.ghillie=(r,u)=>UPAT.dots(r,u);UNIDRAW.nightops=(r,u)=>{r(4,11,8,1,u.d)};
UNIDRAW.abu=(r,u,sk)=>{CIVDRAW(r,u,sk);r(7,9,2,1,u.d)};UNIDRAW.parka=(r,u)=>{r(7,9,1,4,u.d);r(4,8,8,1,u.d)};
UNIDRAW.honor=(r,u)=>{r(5,9,6,1,u.d);r(4,12,8,1,u.d)};UNIDRAW.ussf=(r,u,sk)=>{CIVDRAW(r,u,sk);r(6,9,1,4,u.d);r(9,9,1,4,u.d)};
`;

module.exports = { EXACT, PHRASE, GLOSS, UNI_NEW, HAT_NEW, RUNTIME, GLOSS_EXTRA: { Mandados: 'Errands', Madrugada: 'Early morning', 'Buenas Noches': 'Good night', 'San Andresito': 'Discount market', 'Agüeros': 'Superstitions', 'Agüero': 'Superstition', 'Estampitas': 'Holy cards', 'Tiendita': 'Corner shop' } };

/* Second pass: generated loot names, kits, arenas, themes. */
Object.assign(module.exports.EXACT, {
  'Deployment kit': 'Travel kit', 'Hangar kit': 'Workshop kit', 'PT kit': 'Running kit', 'Recon kit': 'Explorer kit',
  'Red Flag range': 'Valle de Cocora', 'Nevada desert, aggressor country.': 'Wax palms and green hills.', 'Sunken hangar': 'Galeón hundido',
  'Gator-AID Tactical Drone': 'Gator-AID Drone', 'Tactical Care Package (10-pack)': 'Mega Care Package (10-pack)',
  'Crimson Ops': 'Carmesí', 'Mint Ops': 'Menta', 'Night Ops': 'Noche', 'Royal Guard': 'Real',
  'Crypto Key Loader': 'USB Key', 'Signal Flare Gun': 'Confetti Cannon', 'MJ-1 Lift Arm': 'Car Jack', 'Training Rifle': 'Cauchera',
  'Laser Designator': 'Laser Pointer XL', 'Pulse Rifle': 'Pulse Blaster', 'Ear Pros': 'Earplugs', 'Chem Suit Liner': 'Fumigator Liner',
  'Helmet Liner': 'Wool Liner', 'Load Bearing Vest': 'Cargo Vest', 'Flight Line Coveralls': 'Mechanic Coveralls', 'Ballistic Vest III': 'Padded Vest III',
  'Riot Gear': 'Goalkeeper Gear', 'Bomb Blanket': 'Wool Blanket', 'Kevlar Weave': 'Tejido wayuu', 'Unit Patch': 'Barrio Patch', 'Morale Coin': 'Lucky Peso',
  'Mission Patch': 'Carnival Patch', 'Flight Wings Pin': 'Condor Wings Pin', "Chief's Mug": 'Pocillo del jefe', "Commander's Pen": "The Principal's Pen",
  'Airman of the Year Plaque': 'Neighbor of the Year Plaque', 'Order of the Sword': 'Machete of Honor', 'Medal of Honor Flag': 'Colombian Flag', 'Stealth Drone': 'Shadow Drone',
  'Air Force life': 'Air Force life',
});
module.exports.PHRASE.push(['(mission brief)', '(the trick)'], ['(intel ', '(pista '], ['camo fatigues', 'jersey'], ['tactical kit', 'vest'], ['dress uniform', 'suit'],
  ['flight helmet', 'cycling helmet'], ['watch cap', 'wool hat'], ['Field promotion XP', 'Bonus XP'], ['exclusive uniform.', 'exclusive outfit.'], ['exclusive cover.', 'exclusive hat.']);
module.exports.RAW = [['[["camo","camo fatigues",160]', '[["stripe","camo fatigues",160]'], ['["helmet","helmet",220]', '["helmet","moto helmet",220]']];
Object.assign(module.exports.GLOSS, { 'Valle de Cocora': 'Cocora Valley', 'Galeón hundido': 'Sunken galleon', 'Carmesí': 'Crimson', 'Menta': 'Mint', 'Noche': 'Night', 'Real': 'Royal', 'Cauchera': 'Slingshot', 'Tejido wayuu': 'Wayuu weave', 'Pocillo del jefe': "The boss's mug" });
