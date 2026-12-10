# Costeño advisor review (s122)

Reviewer stance: someone from Cartagena who coaches Spanish. Scope: `tools/e108.json`, `tools/e108_rt.js` (MEM112, FIND112, Libreta, 🎙), `tools/fx118_rt.js` (El Director), `tools/fx114.js`, `tools/fx115.js`, `tools/fx116_rt.js`, plus the proposed rank, pillar and boss names. No project file was edited.

Voicing status comes from `tools/fx108.js`. Every `say`, `re.say` and `after.say` in e108.json must be in VMAP, and the build fails otherwise. MEM112 and FIND112 lines are recorded too (M112*, M113*, F112* in `tools/lines108.json`). Director barks, Emily's Director dialogs, postcards, UI labels and `why` notes are text only.

## Overall verdict

**Good, and mostly costeño.** The vendors sound like people from Cartagena: «calientica», «picantico», «dulcecitos», «¡A la orden, mi amor!», «mi vida», «seño», «mi llave», «pa' las islas», «¿cierto?», «¿Y qué les provoca?», «¿Cuánto es lo menos?», «cerquita». Rina's «mijo» and her tú are right for a Cartagena mom talking to her daughter's boyfriend. Usted is used correctly by the vendor, the artesana, the tourist police officer and the waiter. I found no Paisa or Bogotá slips in the dialogue («pues», «parce», «chimba» never appear). The Paisa/Bogotá slips are in the **proposed names** («Parcero», «Parche»).

What needs fixing:

1. One explanation is wrong in a way that matters (the «estoy caliente» note).
2. A few grammar glitches in the Recuerdo template.
3. The lancha price is 2015-era.
4. A small logic slip: two arepas become lunch «para todos».
5. Three word choices carry a meaning the game doesn't intend: «chance» (a Colombian lottery), «Flujo» (bodily discharge) and «Parcero» (Medellín slang).

## Issues

| # | File | Line (quoted) | Problem | Suggested fix | Type |
|---|---|---|---|---|---|
| 1 | e108.json · casa | why: «Caliente» is for things, like hot food. For a person who feels hot, say «tengo calor». | This doesn't explain why Emily covers her face. For a person, «estoy caliente» means "I'm horny", and in Colombia it can also mean "I'm angry". «Caliente» isn't only for things either: «el día está caliente» is fine. | «Estoy caliente» about yourself sounds like "I'm turned on" (or "I'm mad"). For the heat, say «tengo calor». | text-only |
| 2 | fx118_rt.js · renderRecall | «¿Te acuerdas de ${E(c.E.title)}? ${E(b.who)} te dijo…» | This renders «¿Te acuerdas de **El** kiosco de arepas? **Vendedor de la playa** te dijo…». The *de + el* contraction is missing and the speaker has no article. Titles like «Limonada en Santo Domingo» also read oddly after «te acuerdas de». | Add a `lugar` field («del kiosco», «de Bazurto», «de Las Bóvedas», «de la plaza Santo Domingo», «de la lancha», «de la casa de Rina») and an article on who («El vendedor de la playa», «La señora Rina»). Or contract with `.replace(/^de El /,"del ")`. | text-only |
| 3 | e108.json · lancha | «Sale a las nueve del Muelle de la Bodeguita. Son ochenta mil, ida y vuelta.» | 80,000 is far too low for 2025. Tours from La Bodeguita with lunch run about 150,000–275,000, plus a port tax of about 20,000–31,500 in cash. | «…Son ciento cincuenta mil con almuerzo, y aparte el impuesto del muelle.» Update `cost` to 300000 and the glossary («ciento cincuenta mil»). Check the wallet (400,000 start) still covers the mochila. | voiced: needs re-recording |
| 4 | e108.json · kiosco/casa | goal «Almuerzo para dos» … «Traje arepas de huevo para todos.» | Arepa de huevo is breakfast or a snack (fritos), not lunch. He also bought **two**, for him and Emily, then says they're "for everyone". | Goal: «Algo pa' picar» / "Grab a snack for you and Emily". Buy «cuatro» or «seis» in the casa line, or change the line to «Traje unas arepitas de huevo.» | voiced (casa line); goal is text-only |
| 5 | fx118_rt.js · renderDir | «Elige recuerdos con más o menos 70% de chance de que los sepas» | In Colombia «el chance» is the daily lottery. That's a gambling echo in a game that avoids chance mechanics. | «…con más o menos 70% de probabilidad de que los sepas» | text-only |
| 6 | Rank model · pillar | «Flujo» | In everyday Spanish «flujo» says vaginal or nasal discharge first. Learners will hear giggles. | «Soltura» (ease of speech) or «Labia» (gift of gab, playful and costeño-friendly) | text-only |
| 7 | Rank model | «Parcero» | Paisa (Medellín) slang. On the coast it reads as a tourist imitating Medellín. | «Mi llave» (or «Llave»), which the game already teaches | text-only |
| 8 | Rank model · panel name | «Fluidez Parche» | «Parche» is Bogotá/Paisa youth slang for your crew or hangout. The noun-noun order is also English. | «Fluidez costeña» or «Fluidez de la terraza». On the coast your crew is «el combo» or «la gallada». | text-only |
| 9 | e108.json · bovedas | «Estas bóvedas eran depósitos y hoy son tiendas de artesanías. ¿Busca algo?» | No vendor opens with a history lesson. History belongs in narration. | «¡A la orden, mi amor! ¿Qué está buscando?» (move the history into `nar`) | voiced: needs re-recording |
| 10 | e108.json · kiosco | «Ahí tiene dos mil de vuelta.» / «Ocho mil, ocho. Ahí tiene dos mil de vuelta.» / «Tenga, tres mil de vuelta.» | «De vuelta» is understood, but Colombians say «las vueltas» or, on the coast, «la devuelta». | «Ahí tiene su devuelta: dos mil. ¡Buen provecho!» Fold this into the next re-record batch; it isn't urgent. | voiced: needs re-recording (low) |
| 11 | e108.json · bazurto | «¡Ay, no, mi amor, eso es mucho! Tres mil cada uno. Guarde eso.» | The real Bazurto reaction to a 100,000 bill for mangos is "I don't have change". That's also a very useful phrase to learn. | «¡Ay, no, mi amor, no tengo devuelta pa' eso! ¿No tiene sencillo?» | voiced: needs re-recording |
| 12 | e108.json · bazurto | «¿Cuánto es lo menos si le llevo cinco?» | Correct, but slightly stiff. | «¿En cuánto me los deja si le llevo cinco?» (the vendor's «se los dejo en doce mil» then echoes it) | voiced: needs re-recording (low) |
| 13 | e108.json · bazurto | «Tres mil cada uno, mi vida.» | 3,000 per mango is the gringo price. Locals pay about 1,000–2,000, or «cinco por cinco mil». That's fine as a story beat, but say so. | Add to nar: "That's the tourist price; Rina pays less." | text-only |
| 14 | e108.json · bovedas | «Es tejida a mano, mi amor.» | Inconsistent with the earlier «está tejida a mano». «Está» is the standard form for a finished result. | «Está tejida a mano, mi amor.» | voiced (optional; «es hecha/tejida a mano» is heard in speech) |
| 15 | e108.json · bovedas | «Bienvenido a la Ciudad Amurallada. ¿Le puedo ayudar en algo?» | Correct. A Colombian officer would more likely say «colaborar», a very Colombian service verb worth hearing. | «…¿En qué le puedo colaborar?» | voiced (optional) |
| 16 | e108.json · bovedas | «Siga derecho tres cuadras y luego a la izquierda.» / «cerquita» | Las Bóvedas (northeast, San Diego) to Plaza Santo Domingo is roughly 10–12 minutes through several turns. It's fine for a game, but not three blocks. | Leave it, or change nar to "It's a short walk." | text-only |
| 17 | e108.json · bendicion | «Oh Cristo Dios, bendice la comida y la bebida de tus siervos, porque Tú eres santo. Amén.» | This is the player's own Orthodox blessing, so keep it. «Oh Cristo Dios» is a calque of "O Christ God". The usual Spanish form is «Cristo Dios nuestro, …». Note too that Rina's family will most likely be Catholic and answer «Amén» happily either way. | «Cristo Dios nuestro, bendice la comida y la bebida de tus siervos, porque Tú eres santo. Amén.» | voiced (optional, the player's choice) |
| 18 | e108.json · bendicion | goal «Un regalo de la casa» / "A reward: your first blessing…" | «Un regalo de la casa» means "on the house" (free drink), which is restaurant language, not a family honour. | «Un honor en la mesa» / «Te toca bendecir la mesa» | text-only |
| 19 | e108_rt.js · MEM112 bazurto | «¡Ay, volvió mi amor!» (en: "Oh, my love is back!") | Word order makes it sound like her actual sweetheart came back. The English makes it worse. | «¡Ay, mi amor, volvió! ¿Y a la señora le gustaron los mangos?» en: "Oh, honey, you're back! Did the lady like the mangos?" | voiced: needs re-recording (or text fix to the en only) |
| 20 | e108_rt.js · MEM112 bovedas | «¡Usted otra vez!» | Sounds slightly annoyed. | «¡Ay, usted por aquí otra vez!» | voiced (low) |
| 21 | fx116_rt.js · CARDS | «Las palenqueras venden fruta con vestidos de colores.» | Ambiguous: the fruit seems to wear the dresses. | «Las palenqueras, con sus vestidos de colores, venden fruta que llevan en la cabeza.» | text-only |
| 22 | fx116_rt.js · CARDS | «La ciudad aparece en «El amor en los tiempos del cólera».» | The novel's city is never named; it is modelled on Cartagena. | «Cartagena inspiró la ciudad de «El amor en los tiempos del cólera».» en: "Cartagena inspired the city in…" | text-only |
| 23 | fx116_rt.js · CARDS | «La champeta nació en Cartagena y Palenque, con guitarras y ritmos de África.» | Correct but incomplete. The picós (giant painted sound systems) are the heart of it. | «…con guitarras africanas y los picós de los barrios.» | text-only |
| 24 | fx118_rt.js · panel | «punto dulce» | A calque of "sweet spot". | «el punto justo» | text-only |
| 25 | fx118_rt.js · RULES relax | «Tranquilo, vamos suave. Respira y escucha.» | Fine. The coastal/Colombian classic is even better. | «Tranquilo, que no hay afán. Respira y escucha.» | text-only |
| 26 | fx118_rt.js · POOL | «Poquito a poquito se llega lejos.» | The saying is «Poco a poco se va lejos». The diminutive version works but loses the saying. | «Poco a poco se va lejos.» | text-only |
| 27 | e108.json · words | «mochila»: "bag" | Too generic for a cultural object. | "woven shoulder bag" | text-only |
| 28 | e108.json · kiosco nar | "lifts a hot {arepa} off the {fuego}" | Arepas de huevo come out of a caldero of hot oil, not off a fire. | "lifts a hot {arepa} out of the oil" (gloss «aceite») or keep «fuego» but say "the fryer over the {fuego}" | text-only |
| 29 | fx118_rt.js · RULES/POOL/dance | «¡Qué nota!» (×2) | National Colombian; fine, but used twice. | Swap one for «¡Qué bacano!» or «¡Eso es así!» | text-only |
| 30 | fx115.js · Oído costeño | tip for «lo'»: "The s becomes a breath or disappears." | Correct. For completeness, the most common case is mid-word aspiration. | Add a pair «ehtá / está» (or «mihmo / mismo») when recordings exist. Keep «pelaos», which is also the costeño word for kids. | text-only (new pairs need clips) |

Checked and fine as written: «¡Arepa de huevo calientica! ¿Cuántas le doy?», «¿Le pongo ají?», «Ají, picantico, mire», «No, mi llave, ocho mil», «¡Ay, mijo, bienvenido! Siéntate, estás en tu casa», «¡Ajá! ¿Y tú no tienes calor con esa camisa?», «¿Y qué trajiste ahí, mijo?», «Ay, qué detalle», «¿A cómo están los mangos, seño?», «se los dejo en doce mil», «¿dónde queda…?», «¿mesa para cuántos?», «¿Y qué les provoca?», «¡Islas, islas! ¿Pa' las Islas del Rosario, mi llave?», «dos puestos», «tiquetes», «pescado frito, arroz con coco y patacón», all FIND112 lines, «¡Atajó!», «¡Wepajé!», «¡Eche, qué paso!», «¡Qué nave!» (a nice car, funny for a skateboard), «Me dijeron que ya pasaste por allá», «Si no entiendes, di: «¿Me repite, por favor?»», the stopping card («Buen lugar para parar», «Guardar y parar»), «comodín», «racha». The ¿ ¡ marks and accents are clean everywhere I checked.

English sub-lines match well. The exceptions are items 18, 19 and 22 above. Two lines drop «mijo» in the English («Los errores aquí no cuestan nada, mijo.»), which is acceptable.

## Rank, pillar and boss naming

### Ranks

| Proposed | Verdict | Recommendation |
|---|---|---|
| Turista | Natural, a little teasing, good | Keep |
| Recién llegado | Natural | Keep |
| Mochilero | Natural (backpacker) | Keep |
| **Parcero** | Paisa. On the coast it marks you as someone who learned in Medellín. | **Mi llave** (already taught at the kiosco and lancha, so the rank reinforces a word) |
| De la casa | Lovely; it's what Rina's family would say | Keep |
| Costeño adoptivo | Very natural; Colombians really say it | Keep |
| **Mamador de gallo** | Not an insult in Colombia. «Mamar gallo» means to tease or banter, and the coast is proud of it. Two risks: it also means someone who never takes anything seriously or who stalls, and outside Colombia «mamar gallo» can be read as vulgar. As a rank meaning "you can banter back" it is fun, and Rina would laugh. | Keep it with a tooltip ("you can take and give the teasing"). A safer alternative is **Mamagallista**, the noun García Márquez used, slightly more literary. |
| **Hijo de la tierra** | Correct but poetic, with an indigenous or rural ring. Not specifically Cartagena. | **Hijo de La Heroica** (Cartagena's nickname) or **Cartagenero de corazón** |

Recommended ladder: **Turista → Recién llegado → Mochilero → Mi llave → De la casa → Costeño adoptivo → Mamador de gallo → Hijo de La Heroica.**

Avoid «Corroncho». It's reclaimed by some costeños but still a cachaco insult. Also avoid «Compa», which is more Mexican or Venezuelan than costeño.

### Fluidez pillars

- **Oído**: perfect.
- **Reflejo**: fine.
- **Flujo**: rename (see issue 6). Use **Soltura** or **Labia**.
- **Ritmo**: perfect for the coast.
- **Calle**: excellent; «tener calle» is a real Colombian compliment.
- Panel name: **Fluidez costeña** instead of «Fluidez Parche».

### Bosses

| Proposed | Verdict |
|---|---|
| El tinto del aeropuerto | Good. «Tinto» = black coffee is a great first word. |
| Bazurto sin subtítulos | Excellent; exactly how it feels |
| El almuerzo de Rina | Good, and warm. Keep the framing loving: she is a test of listening, not an enemy. |
| La mesa del domingo | Good. More costeño: **El sancocho del domingo** |
| Dominó con Tío Jairo | Dominó is perfectly costeño. Tío Jairo isn't in the established family (Rina, Baye, Fredo, Tari, Tía Tachi). Either introduce him or use **Dominó en la terraza con Baye**. |
| El brindis | Fine. Could be **El brindis con ron** (Ron Tres Esquinas / Ron Medellín at family parties). |
| La llamada de la abuela | Great final boss: phone audio is the hardest listening. Could be **La videollamada de la abuela**. |

Optional addition: **La terraza de noche**. Evening chat in rocking chairs on the terrace is the most cartagenero conversation there is.

## What's already great

- Vendor speech is real Cartagena: diminutives («calientica», «picantico», «dulcecitos», «cerquita»), «mi amor» and «mi vida» from market women, «seño», «a la orden», «¿cierto?», «pa'».
- The register is handled with care: usted from strangers and the police, tú and «mijo» from Rina, and the player uses usted with vendors.
- The recasts are how costeños actually correct a foreigner: «¿Tres? Ustedes son dos, ¿cierto?», laughing and moving on, with no lecture.
- Cultural details are accurate: arepa de huevo in Manga, Wayuu mochila at Las Bóvedas, Botero's Gertrudis in Santo Domingo, limonada de coco, the island lunch of pescado frito, arroz con coco and patacón, La Bodeguita pier, flor de cayena, the 1,000-peso coin, palenqueras, champeta, «¡Wepajé!».
- The minimal pairs are smart: playa/plaza, derecho/derecha, limones/limonada, tres/dos/cinco. The Oído costeño pairs (pa', vamo', lo', pelaos, cansao) target the coast's real features.
- No Paisa or Bogotá filler in the dialogue.

Sources: [Civitatis – Islas del Rosario](https://www.civitatis.com/es/cartagena-de-indias/excursion-islas-rosario/), [Nomades – 5 islas Rosario/Barú](https://www.nomades.com/cartagena/5-islas-rosario-baru-id1737), [El Tiempo – mamar gallo](https://www.eltiempo.com/colombia/otras-ciudades/que-significa-la-expresion-mamar-gallo-y-de-donde-viene-508172), [SpanishDict – mamar gallo](https://www.spanishdict.com/translate/mamar%20gallo)
