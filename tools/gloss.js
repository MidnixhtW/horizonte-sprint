/* English translations shown in small text under Spanish titles and non-test dialogue.
   TITLES: names of places, chapters, bosses, items, ranks, quests, events (matched exactly or inside short labels).
   LINES: spoken lines and messages (matched as the whole text). Test questions and answer options are never glossed. */
const TITLES = {
  // buildings and places
  'La Escuelita': 'The little school', 'Casa de la Cultura': 'Culture house', 'El Colegio': 'The high school', 'La Alcaldía': 'City hall',
  'La Universidad': 'The university', 'La Plaza': 'The town square', 'La Cafetería': 'The café', 'El Estudio': 'The studio', 'La Iglesia': 'The church',
  'La Notaría': 'The notary office', 'La Tienda': 'The shop', 'La Sobremesa': 'After-dinner talk', 'El Examen': 'The exam', 'Bodega 13': 'Warehouse 13',
  'El Búnker': 'The bunker', 'La Capilla': 'The chapel', 'El potrero': 'The pasture', 'EL POTRERO': 'The pasture', 'La Ruleta': 'The prize wheel',
  'Tiburón de la Bodega': 'Warehouse shark', 'Listo para Medellín': 'Ready for Medellín', 'Medellín day': '', 'El Simulacro': 'The drill',
  // chapters
  'Primeros pasos': 'First steps', 'Ser, estar y hay': 'To be, and there is', 'Género y gustar': 'Gender and liking', 'El pretérito': 'The preterite',
  'El imperfecto': 'The imperfect', 'El presente': 'The present', 'La Base': 'The base', 'Colombiano': 'Colombian Spanish',
  'Pretérito vs. imperfecto': 'Preterite vs. imperfect', 'Futuro y condicional': 'Future and conditional', 'El subjuntivo': 'The subjunctive',
  'Pronombres y por/para': 'Pronouns and por/para', 'La familia de Emily': 'Emily\'s family', 'La música': 'Music', 'La fe': 'Faith', 'Hablar como tú': 'Talk like you',
  'Básico': 'Basic', 'Pretérito': 'Preterite', 'Música': 'Music', 'Como tú': 'Like you',
  // bosses and foes
  'El Eco': 'The Echo', 'La Duda': 'Doubt', 'Falso Amigo': 'False Friend', 'Insomnio': 'Insomnia', 'Sombra': 'Shadow', 'Contraseña Olvidada': 'Forgotten Password',
  'El Servidor Caído': 'The Downed Server', 'El Acento Gringo': 'The Gringo Accent', 'Neblina': 'Fog', 'Fantasma del Olvido': 'Ghost of Forgetting',
  'El Trancón': 'The Traffic Jam', 'Malentendido': 'Misunderstanding', 'Bug de Red': 'Network Bug', 'Los Nervios': 'The Nerves', 'El Desvelo': 'Sleeplessness',
  'El Silencio': 'The Silence', 'El Olvido': 'Forgetting', 'Murciélago Mañana': 'Tomorrow Bat', 'Trancón': 'Traffic jam', 'Hidra del Subjuntivo': 'Subjunctive Hydra',
  '¡Duende Dorado!': 'Golden Gremlin!',
  // skills and items
  'Ecolocación': 'Echolocation', 'Tilde Mágica': 'Magic Accent Mark', 'Toque de Midas': 'Midas Touch', 'Tinto': 'Black coffee', 'Arepa': 'Corn cake',
  'Pista': 'Hint', 'Truco': 'Memory trick', 'Llamar a Xolo': 'Call Xolo', 'Moneda de la Abuela': 'Grandma\'s coin', 'Tinto 5-pack': 'Black coffee, 5-pack',
  'Tinto case': 'Black coffee, case', 'Arepa 3-pack': 'Corn cakes, 3-pack', 'Arepa case': 'Corn cakes, case', 'Truco 5-pack': 'Memory tricks, 5-pack',
  'Pesos voucher': 'Pesos = Colombian money', 'Pesos booster': 'Pesos = Colombian money', 'Cariño': 'Affection',
  // ranks
  'Turista': 'Tourist', 'Principiante': 'Beginner', 'Aprendiz': 'Apprentice', 'Conversador': 'Conversationalist', 'Parcero': 'Buddy', 'Intermedio': 'Intermediate',
  'Bacano': 'Cool', 'Avanzado': 'Advanced', 'Berraco': 'Tough one', 'Casi nativo': 'Almost native', 'Paisa honorario': 'Honorary paisa', 'Bilingüe': 'Bilingual',
  // quests
  'Día de potrero': 'Field day', 'Medallas': 'Medals', 'Detrás del mostrador': 'Behind the counter', 'Sano y salvo': 'Safe and sound', 'Buen criterio': 'Good judgment',
  'En orden': 'In order', 'Media colección': 'Half the collection', 'Lista para el examen': 'Ready for the exam', 'Colección completa': 'Full collection',
  'Mascota': 'Pet', 'Cazador de duendes': 'Gremlin hunter', 'Atrápalos a todos': 'Catch them all', 'Bien equipado': 'Fully geared',
  // events
  'Semana del subjuntivo': 'Subjunctive week', 'Visita de la suegra': 'Mother-in-law visit', 'Día de la familia': 'Family day', 'Día de resultados': 'Results day',
  '¡Día de viaje!': 'Travel day!', 'La suegra\'s pop quiz': 'Mother-in-law\'s pop quiz', 'La palabra:': 'The word:',
  // people with titles
  'Abuela Carmen': 'Grandma Carmen', 'Tía Gloria': 'Aunt Gloria', 'Tío Jairo': 'Uncle Jairo', 'Primo Camilo': 'Cousin Camilo', 'Sargento Ríos': 'Sergeant Ríos',
  'Teniente Ortega': 'Lieutenant Ortega', 'Capitana Mejía': 'Captain Mejía', 'Diácono Esteban': 'Deacon Esteban', 'Enfermera Paola': 'Nurse Paola',
  'Hermana Clara': 'Sister Clara', 'Padre Juan': 'Father Juan', 'Profe Lucía': 'Teacher Lucía', 'Profe Diego': 'Teacher Diego', 'Dra. Valencia': 'Dr. Valencia',
  'Doctora Ramos': 'Dr. Ramos', 'Señora Inés': 'Mrs. Inés', 'Doña Rosa': 'Mrs. Rosa', 'Doña Marta': 'Mrs. Marta', 'Don Hernán': 'Mr. Hernán'
};
delete TITLES['Medellín day'];

const LINES = {
  // boss taunts
  '¿Ser o estar? You\'ll never know.': 'To be (ser) or to be (estar)? You\'ll never know.',
  'El problema, la problema, who cares?': 'The problem (el or la?), who cares?',
  'Ayer... ayer... what happened ayer?': 'Yesterday... yesterday... what happened yesterday?',
  'Hablo, hablas, habla... you\'ll mix them up.': 'I speak, you speak, he speaks... you\'ll mix them up.',
  'ERROR 404. PALABRA NO ENCONTRADA.': 'ERROR 404. WORD NOT FOUND.',
  'Mañana, mañana. You\'ll learn it mañana.': 'Tomorrow, tomorrow. You\'ll learn it tomorrow.',
  'Espero que fail... I mean, falles.': 'I hope you fail.',
  '¿Y si se te olvida todo enfrente de su papá?': 'What if you forget everything in front of her dad?',
  'Son las dos de la mañana. Nadie te va a escuchar.': 'It\'s two in the morning. Nobody is going to listen to you.',
  'Todo lo que aprendiste se va a borrar con el tiempo.': 'Everything you learned will fade with time.',
  // Xolo and Emily
  '¡Quiubo, parce! Soy Xolo, tu ajolote de confianza. El Olvido se está comiendo las palabras.': 'What\'s up, buddy! I\'m Xolo, your trusty axolotl. Forgetting is eating up the words.',
  '¡Hola, mi amor! Walk with the arrows. Hit A to talk, read signs, and open doors.': 'Hi, my love! Walk with the arrows. Hit A to talk, read signs, and open doors.',
  'Check Orders for today\'s targets. ¡De una! La Escuelita is down and to your left.': 'Check Orders for today\'s targets. Let\'s go! The little school is down and to your left.',
  'We fly to Medellín tomorrow!': '', 'Today we fly to Medellín!': '',
  // NPCs
  '¿Qué más, parce? The potrero is full of gremlins today.': 'What\'s up, buddy? The pasture is full of gremlins today.',
  'Fight in the tall grass. Five wins and I\'ll hook you up. ¡De una!': 'Fight in the tall grass. Five wins and I\'ll hook you up. For sure!',
  'Bring me a row of medals and we\'ll talk. Con usted, eh. Respect first.': 'Bring me a row of medals and we\'ll talk. Formal "you" with me, eh. Respect first.',
  '¡A la orden, mijo! The line at La Cafetería is out the door again. Grab the counter and help me.': 'At your service, son! The line at the café is out the door again. Grab the counter and help me.',
  'El Examen checks everything, mijo: every chapter and the Sobremesa.': 'The exam checks everything, son: every chapter and the after-dinner talk.',
  'In Medellín we say parce, in Bogotá they say sumercé. Learn both and everyone will love you.': 'parce = buddy (Medellín). sumercé = a warm "you" (Bogotá).',
  'At the base we say: Déjeme revisar. Usted with officers, always.': 'At the base we say: Let me check. Formal "you" with officers, always.',
  '¡Ay, mijo! You look thin. ¿Ya comió?': 'Oh, son! You look thin. Have you eaten yet?',
  'I\'m Emily\'s little brother. You play FIFA? ¡Qué chimba!': 'I\'m Emily\'s little brother. You play FIFA? Awesome!',
  '¿Ya conoció a los papás de Emily? ¡Qué emoción!': 'Have you met Emily\'s parents yet? How exciting!',
  'Taxista, thirty years in Medellín. ¿Para dónde va?': 'Taxi driver, thirty years in Medellín. Where are you headed?',
  'Pilot, Fuerza Aérea Colombiana. We trained with your guys once.': 'Pilot, Colombian Air Force. We trained with your guys once.',
  'I serve at the Liturgy on Sundays. Que Dios lo bendiga.': 'I serve at the Liturgy on Sundays. God bless you.',
  'Señor, ten piedad. Three words that carry everything.': 'Lord, have mercy. Three words that carry everything.',
  'Radio host, la emisora del barrio. Hoy: 100% de probabilidad de estudiar.': 'Radio host, the neighborhood station. Today: 100% chance of studying.',
  'Me duele la cabeza: my head hurts. Learn that one before you need it.': '',
  'Catch a gremlin in the potrero today. I want to see it.': 'Catch a gremlin in the pasture today. I want to see it.',
  'Three citations. Profe Lucía wants to see you.': 'Three citations. Teacher Lucía wants to see you.',
  // messages and toasts
  '¡Simulacro de subjuntivo! Surprise drill, right here. Answer fast.': 'Subjunctive drill! Surprise drill, right here. Answer fast.',
  '¡Xolo la tiene!': 'Xolo\'s got it!', 'Pop quiz: ¡Excelente!': 'Pop quiz: Excellent!', '¿Eso es todo?': 'Is that all?', '¡No! Back to the books.': 'No! Back to the books.',
  'Perfecto. La suegra is impressed.': 'Perfect. The mother-in-law is impressed.',
  'La suegra noticed. Your misses went to the Clinic.': 'The mother-in-law noticed. Your misses went to the Clinic.',
  '¡Un Duende Dorado! Triple pesos if you beat it.': 'A Golden Gremlin! Triple pesos if you beat it.',
  '¡Mijo! Surprise quiz from your future suegra. Three questions, right here on the street. Ace all three for $50.': 'Son! Surprise quiz from your future mother-in-law. Three questions, right here on the street. Ace all three for $50.',
  'Greca: a fresh Tinto is in your mochila.': 'Coffee urn: a fresh black coffee is in your backpack.',
  'Bilingüe. Now go use it in Medellín.': 'Bilingual. Now go use it in Medellín.',
  'Parcero level. Emily\'s family will notice. Push for 90 on El Examen.': 'Buddy level. Emily\'s family will notice. Push for 90 on the exam.',
  '80 items, mijo. 60 questions from all 15 chapters, then 10 Sobremesa scenarios with a best and a worst pick each. No feedback until the end. Take your time.': '80 items, son. 60 questions from all 15 chapters, then 10 after-dinner scenarios with a best and a worst pick each. No feedback until the end. Take your time.'
};
for (const k of Object.keys(LINES)) if (!LINES[k]) delete LINES[k];
module.exports = { TITLES, LINES };
