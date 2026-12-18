/* =========================================================
   Landing «Test de nivel de inglés» · Open English España
   VERSIÓN «CONTENIDO ORIGINAL» · PROTOTIPO FUNCIONAL. No envía datos a ningún servidor:
   submitLead() simula el envío y deja el payload en la consola.

   Mismo contenido y comportamiento que https://www.openenglish.es/lp/nivel-de-ingles/ (ES, /en/ y /pt/),
   con el diseño de la landing nueva. Nada se agregó ni se quitó:
   - Test igual (config «oe-campaign-quiz-cards», versión 0ab1f8e8): 2 formas (A/B), 4 preguntas de arranque
     y 4 según los aciertos, mismo barajado, mismo puntaje y niveles.
   - Formulario igual (config «oe-quiz-cards-lead», variante quiz-cards-details), en 3 pasos como la actual:
     nombre y apellido → correo → celular. Mismas validaciones, consentimiento, países y cuerpo del lead.
   - Pantallas igual que la actual: «Calculando tu puntaje…» → resultado (con «Continuar →», llamar y la
     cuenta regresiva a la próxima clase) → «Tu reporte está listo» (reporte, guía y bonos, llamada, próxima
     clase y atribución).
   - Barra de clases en vivo cada 30 minutos, vencimiento del bono 3 a las 23:59, país y fecha de hoy,
     número de teléfono según el país, avisos de actividad, barra «Hola de nuevo», aviso de salida y aviso de
     cookies, como la actual.
   Textos en js/i18n.js (es/en/pt). PDF del reporte en js/report-pdf.js.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- Configuración ---------------- */
  // Teléfono de la campaña y números por país, como la actual: primero la lista de la campaña; si el país no
  // está, el de la cabecera del sitio para ese país; si tampoco, el genérico («xx»).
  var CALL = {"number": "+34-919-617-101"};
  var HDR_PHONES = [["ar", "0810-810-6736"], ["bo", "800-110-401"], ["br", "4003-1474"], ["cl", "(2) 2760-9060"], ["co", "(300) 912 1099"], ["cr", "4000-1939"], ["ec", "(02) 221-4000"], ["sv", "2120-1000"], ["es", "91-915-1132"], ["us", "(855) 244-4040"], ["gt", "(2) 269-9455"], ["hn", "2544-0567"], ["mx", "+525544405400"], ["ni", "7513-2145"], ["xx", "+1-855-244-4040"], ["pa", "838-7006"], ["py", "+59521-728-9372"], ["pe", "01-706-4900"], ["pr", "(787) 710-9577"], ["do", "(849) 936-1427"], ["tr", "0 216 212 0016"], ["uy", "+1-855-244-4040"], ["ve", "+58-212-650-2020"]];
  // Claves propias de esta versión: si se abre junto a la landing nueva en el mismo navegador, no se mezclan.
  var STORE = 'oe_nivel_sp_orig_test_v1';            // progreso del test (sessionStorage, sin email ni móvil)
  var CONSENT = 'oe_nivel_sp_orig_cookie_v1';        // aviso de cookies aceptado (localStorage)
  var ATTRIB = 'oe_nivel_sp_orig_attrib_v1';         // UTM y click IDs de la visita (sessionStorage)
  var LANG_KEY = 'oe_nivel_sp_orig_lang_v1';         // idioma elegido (localStorage)
  var GEO_KEY = 'oe_nivel_sp_orig_geo_v1';           // país detectado (sessionStorage)
  var TEST_VERSION = 'proto-sp-orig-1';    // versión del test que se guarda en cada intento y va en el lead

  var SKILLS = ['grammar', 'vocabulary', 'reading'];
  var META = [{ id: 'trabajo', icon: 'briefcase' }, { id: 'viajar', icon: 'plane' }, { id: 'estudiar', icon: 'cap' }, { id: 'para-mi', icon: 'chat' }];
  var NIVEL = ['casi-no', 'me-bloqueo', 'me-defiendo', 'hablo-bien'];

  // Tipo de pregunta (el texto de cada tipo está en i18n.js → kind.*). Las preguntas en sí van en inglés.
  var K_FILL = 'fill', K_READ = 'read', K_PICK = 'pick', K_MARK = 'mark';
  var ITEMS = {
    'a-s1-1': { skill: 'grammar', w: 1, answer: 2, kind: K_FILL, q: 'She ___ from Mexico.', opts: ['am', 'be', 'is', 'are'] },
    'a-s1-2': { skill: 'vocabulary', w: 2, answer: 1, kind: K_FILL, q: "I'm hungry. Let's get something to ___.", opts: ['sleep', 'eat', 'wear', 'read'] },
    'a-s1-3': { skill: 'reading', w: 3, answer: 0, kind: K_READ, msg: "Hi, this is Laura from the dental clinic. I'm calling to move your appointment from Tuesday to Thursday, at the same time. Please call us back to confirm.", q: 'Why is Laura calling?', opts: ['To change the day of the appointment', 'To cancel the appointment', 'To change the time of the appointment', 'To ask for a payment'] },
    'a-s1-4': { skill: 'grammar', w: 4, answer: 3, kind: K_FILL, q: 'If I had known about the traffic, I ___ earlier.', opts: ['would leave', 'had left', 'will leave', 'would have left'] },
    'a-lo-1': { skill: 'vocabulary', w: 1, answer: 1, kind: K_FILL, q: 'There are seven ___ in a week.', opts: ['years', 'days', 'months', 'hours'] },
    'a-lo-2': { skill: 'grammar', w: 1, answer: 0, kind: K_PICK, q: 'Choose the correct sentence.', opts: ['She works every day.', 'She work every day.', 'She working every day.', 'She is work every day.'] },
    'a-lo-3': { skill: 'reading', w: 2, answer: 3, kind: K_READ, msg: 'The store opens at nine in the morning and closes at six in the evening. On Sundays, it is closed.', q: 'When is the store closed?', opts: ['At nine in the morning', 'At six in the evening', 'On Saturdays', 'On Sundays'] },
    'a-lo-4': { skill: 'grammar', w: 2, answer: 2, kind: K_FILL, q: 'Yesterday I ___ a meeting with my manager.', opts: ['has', 'having', 'had', 'have'] },
    'a-mi-1': { skill: 'vocabulary', w: 2, answer: 0, kind: K_MARK, q: 'Can you <mark>turn off</mark> the lights, please?', opts: ['switch them off', 'switch them on', 'change them', 'fix them'] },
    'a-mi-2': { skill: 'grammar', w: 3, answer: 3, kind: K_FILL, q: "I've lived here ___ 2019.", opts: ['for', 'from', 'during', 'since'] },
    'a-mi-3': { skill: 'reading', w: 3, answer: 2, kind: K_READ, msg: "Hi Sarah. I'm calling about tomorrow's meeting. We planned to meet at nine, but my flight arrives late tonight. Could we move the meeting to eleven instead?", q: 'What does the speaker want?', opts: ['To book a flight', 'To meet tonight', 'To meet later', 'To cancel the meeting'] },
    'a-mi-4': { skill: 'vocabulary', w: 4, answer: 1, kind: K_MARK, q: 'We need to <mark>come up with</mark> a new plan.', opts: ['explain', 'think of', 'cancel', 'follow'] },
    'a-hi-1': { skill: 'vocabulary', w: 3, answer: 3, kind: K_MARK, q: "I'm <mark>looking forward to</mark> my vacation.", opts: ['worried about', 'planning to cancel', 'tired of', 'excited about'] },
    'a-hi-2': { skill: 'grammar', w: 4, answer: 2, kind: K_FILL, q: 'The report ___ by the time the meeting starts.', opts: ['has finished', 'is finishing', 'will have been finished', 'will finish'] },
    'a-hi-3': { skill: 'reading', w: 4, answer: 1, kind: K_READ, msg: "I've been working from home for almost three years. At first, I loved the flexibility, but lately I've realized that I miss talking to my colleagues. That's why I've decided to start going to the office twice a week.", q: 'Why is she going back to the office?', opts: ['She has a new job', 'She misses her colleagues', 'Her company requires it', 'Working from home is expensive'] },
    'a-hi-4': { skill: 'grammar', w: 5, answer: 0, kind: K_FILL, q: 'Hardly ___ the office when it started to rain.', opts: ['had I left', 'I had left', 'did I leave', 'I left'] },
    'b-s1-1': { skill: 'grammar', w: 1, answer: 3, kind: K_FILL, q: 'They ___ my friends.', opts: ['is', 'am', 'be', 'are'] },
    'b-s1-2': { skill: 'vocabulary', w: 2, answer: 2, kind: K_FILL, q: "It's cold outside. Wear your ___.", opts: ['sandals', 'swimsuit', 'jacket', 'sunglasses'] },
    'b-s1-3': { skill: 'reading', w: 3, answer: 1, kind: K_READ, msg: "Good morning, everyone. Today's training will start at ten instead of nine, because the trainer's train is delayed. Coffee will be served in room B while you wait.", q: 'Why does the training start later?', opts: ['It was cancelled', 'The trainer is delayed', 'The room is busy', 'There is no coffee'] },
    'b-s1-4': { skill: 'grammar', w: 4, answer: 0, kind: K_FILL, q: 'If she had studied harder, she ___ the exam.', opts: ['would have passed', 'would pass', 'had passed', 'will pass'] },
    'b-lo-1': { skill: 'vocabulary', w: 1, answer: 2, kind: K_FILL, q: 'There are twelve ___ in a year.', opts: ['weeks', 'hours', 'months', 'days'] },
    'b-lo-2': { skill: 'grammar', w: 1, answer: 1, kind: K_PICK, q: 'Choose the correct sentence.', opts: ['He is have two brothers.', 'He has two brothers.', 'He have two brothers.', 'He having two brothers.'] },
    'b-lo-3': { skill: 'reading', w: 2, answer: 0, kind: K_READ, msg: 'The bus to the airport leaves every thirty minutes. The first bus is at six in the morning, and the trip takes forty minutes.', q: 'How long is the trip?', opts: ['Forty minutes', 'Thirty minutes', 'Six minutes', 'One hour'] },
    'b-lo-4': { skill: 'grammar', w: 2, answer: 3, kind: K_FILL, q: 'Last weekend we ___ to the beach.', opts: ['go', 'goes', 'going', 'went'] },
    'b-mi-1': { skill: 'vocabulary', w: 2, answer: 1, kind: K_MARK, q: 'Please <mark>fill in</mark> this form.', opts: ['send', 'complete', 'sign', 'read'] },
    'b-mi-2': { skill: 'grammar', w: 3, answer: 0, kind: K_FILL, q: "I haven't seen him ___ three weeks.", opts: ['for', 'since', 'from', 'during'] },
    'b-mi-3': { skill: 'reading', w: 3, answer: 3, kind: K_READ, msg: "Hi Tom, it's Ana. I can't make it to lunch today because my daughter is sick. Can we have lunch on Friday instead?", q: 'What does Ana want?', opts: ['To cancel lunch for good', 'To bring her daughter to lunch', 'To have lunch earlier today', 'To have lunch another day'] },
    'b-mi-4': { skill: 'vocabulary', w: 4, answer: 2, kind: K_MARK, q: 'We had to <mark>put off</mark> the launch until May.', opts: ['celebrate', 'announce', 'delay', 'cancel'] },
    'b-hi-1': { skill: 'vocabulary', w: 3, answer: 0, kind: K_MARK, q: "She's <mark>in charge of</mark> the sales team.", opts: ['responsible for', 'afraid of', 'tired of', 'new to'] },
    'b-hi-2': { skill: 'grammar', w: 4, answer: 3, kind: K_FILL, q: 'By next year, I ___ here for ten years.', opts: ['will work', 'have worked', 'am working', 'will have worked'] },
    'b-hi-3': { skill: 'reading', w: 4, answer: 2, kind: K_READ, msg: 'When I moved to Toronto, I thought my English was good enough. But in meetings everyone spoke so fast that I hardly said a word. After six months of daily practice, I finally feel comfortable sharing my ideas.', q: 'What changed after six months?', opts: ['His meetings became shorter', 'He stopped going to meetings', 'He feels comfortable speaking in meetings', 'He moved to another city'] },
    'b-hi-4': { skill: 'grammar', w: 5, answer: 1, kind: K_FILL, q: 'Not only ___ late, but he also forgot the documents.', opts: ['arrived he', 'did he arrive', 'he arrived', 'he did arrive'] }
  };
  var FORMS = {
    a: { stage1: ['a-s1-1', 'a-s1-2', 'a-s1-3', 'a-s1-4'], low: ['a-lo-1', 'a-lo-2', 'a-lo-3', 'a-lo-4'], mid: ['a-mi-1', 'a-mi-2', 'a-mi-3', 'a-mi-4'], high: ['a-hi-1', 'a-hi-2', 'a-hi-3', 'a-hi-4'] },
    b: { stage1: ['b-s1-1', 'b-s1-2', 'b-s1-3', 'b-s1-4'], low: ['b-lo-1', 'b-lo-2', 'b-lo-3', 'b-lo-4'], mid: ['b-mi-1', 'b-mi-2', 'b-mi-3', 'b-mi-4'], high: ['b-hi-1', 'b-hi-2', 'b-hi-3', 'b-hi-4'] }
  };
  var ROUTING = { low: 1, high: 4 };
  var MAX_RAW = 26, RAPID_MS = 1500, RAPID_LIMIT = 3, TOTAL = 10;

  // TODO: falta un nivel «avanzado»; hoy quien saca 100 ve «intermedio» (igual que la landing actual).
  var LEVELS = [{ id: 'en-ceros', min: 0 }, { id: 'basico', min: 25 }, { id: 'intermedio', min: 55 }];
  var PDF = 'https://www.openenglish.es/lp/_assets/a-160fd12622e4/optimized/';
  var GUIDE_PDF = {
    'en-ceros': PDF + 'nivel-de-ingles-guia-nivel-en-ceros-f58d03b0d4ec0b50.pdf',
    basico: PDF + 'nivel-de-ingles-guia-nivel-basico-ed3124ed3671d924.pdf',
    intermedio: PDF + 'nivel-de-ingles-guia-nivel-intermedio-e657f38b7ea41f14.pdf'
  };
  var BONUS = [
    { icon: 'briefcase', href: PDF + 'nivel-de-ingles-bonus-entrevistas-de-trabajo-e70647336ef42499.pdf' },
    { icon: 'chat', href: PDF + 'nivel-de-ingles-bonus-ingles-entre-amigos-c0b94177c39f6ec8.pdf' },
    { icon: 'plane', href: PDF + 'nivel-de-ingles-bonus-frases-para-viajar-b43e113614d28ca2.pdf' }
  ];
  // «¿Dónde escuchaste de Open English?»: mismos valores e índices que la landing actual.
  // El valor es igual en todos los idiomas (es lo que llega a analítica); el texto del botón sale de i18n.js → attr.
  var ATTR = ['Redes sociales - Meta (Instagram o Facebook)', 'Publicidad TV, radio o streaming', 'Recomendación de amigo, familiar o colega',
    'Búsqueda en Google', 'Ya fue estudiante', 'Redes sociales - Tik Tok', 'Redes sociales - Youtube', 'Convenio empresarial', 'ChatGPT u otra IA',
    'Influenciador o creador de contenido', 'WhatsApp', 'Referido de estudiante', 'Evento o feria', 'Otro medio', 'No recuerda'];
  var ATTR_PINNED = [13, 14];              // «Otro» y «No recuerdo» siempre al final; el resto se baraja
  // ===== Formulario de datos (copiado de la landing actual de España, config «oe-quiz-cards-lead»: igual a la de
  // EE. UU. salvo el origen del lead, el país por defecto y los enlaces legales de openenglish.es) =====
  var LEAD_CFG = {
    slug: 'nivel-de-ingles', variant: 'quiz-cards-details', organization: 'Open English', source: 'OE.com ES Legacy',
    consentVersion: '2026-10-14', usaCountries: ['us', 'pr'], adultAgeRangeId: 6, defaultCountry: 'es',
    privacyUrl: 'https://www.openenglish.es/politica-de-privacidad/', termsUrl: 'https://www.openenglish.es/terminos-y-condiciones/'
  };
  var NAME_RE = new RegExp("^[A-Za-zÀ-ſЀ-ӿ\\s]+$");
  var EMAIL_RE = new RegExp("^(?:[a-zA-Z0-9!¡#$%&'*+/=?¿^_`{|}~-]+(?:\\.[a-zA-Z0-9!¡#$%&'*+/=?¿^_`{|}~-]+)*|\"(?:[\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x21\\x23-\\x5b\\x5d-\\x7f]|\\\\[\\x01-\\x09\\x0b\\x0c\\x0e-\\x7f])*\")@(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?|\\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-zA-Z0-9-]*[a-zA-Z0-9]:(?:[\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x21-\\x5a\\x53-\\x7f]|\\\\[\\x01-\\x09\\x0b\\x0c\\x0e-\\x7f])+)\\])$");
  // Países del selector, en el mismo orden (los más usados primero): [iso, código, nombre es, nombre en, nombre pt]
  var COUNTRIES = [
    ["ar", "54", "Argentina", "Argentina", "Argentina"],
    ["bo", "591", "Bolivia", "Bolivia", "Bolívia"],
    ["br", "55", "Brasil", "Brazil", "Brasil"],
    ["cl", "56", "Chile", "Chile", "Chile"],
    ["co", "57", "Colombia", "Colombia", "Colômbia"],
    ["cr", "506", "Costa Rica", "Costa Rica", "Costa Rica"],
    ["ec", "593", "Ecuador", "Ecuador", "Equador"],
    ["sv", "503", "El Salvador", "El Salvador", "El Salvador"],
    ["es", "34", "España", "Spain", "Espanha"],
    ["us", "1", "Estados Unidos de América", "United States", "Estados Unidos"],
    ["gt", "502", "Guatemala", "Guatemala", "Guatemala"],
    ["hn", "504", "Honduras", "Honduras", "Honduras"],
    ["mx", "52", "México", "Mexico", "México"],
    ["ni", "505", "Nicaragua", "Nicaragua", "Nicarágua"],
    ["pa", "507", "Panama", "Panama", "Panamá"],
    ["py", "595", "Paraguay", "Paraguay", "Paraguai"],
    ["pe", "51", "Perú", "Peru", "Peru"],
    ["pr", "1", "Puerto Rico", "Puerto Rico", "Porto Rico"],
    ["do", "1", "República Dominicana", "Dominican Republic", "República Dominicana"],
    ["tr", "90", "Türkiye", "Türkiye", "Turquia"],
    ["uy", "598", "Uruguay", "Uruguay", "Uruguai"],
    ["ve", "58", "Venezuela", "Venezuela", "Venezuela"],
    ["af", "93", "Afganistán", "Afghanistan", "Afeganistão"],
    ["al", "355", "Albania", "Albania", "Albânia"],
    ["de", "49", "Alemania", "Germany", "Alemanha"],
    ["ad", "376", "Andorra", "Andorra", "Andorra"],
    ["ao", "244", "Angola", "Angola", "Angola"],
    ["ag", "1", "Antigua y Barbuda", "Antigua & Barbuda", "Antígua e Barbuda"],
    ["sa", "966", "Arabia Saudí", "Saudi Arabia", "Arábia Saudita"],
    ["dz", "213", "Argelia", "Algeria", "Argélia"],
    ["am", "374", "Armenia", "Armenia", "Armênia"],
    ["aw", "297", "Aruba", "Aruba", "Aruba"],
    ["au", "61", "Australia", "Australia", "Austrália"],
    ["at", "43", "Austria", "Austria", "Áustria"],
    ["az", "994", "Azerbaiyán", "Azerbaijan", "Azerbaijão"],
    ["bs", "1", "Bahamas", "Bahamas", "Bahamas"],
    ["bh", "973", "Bahréin", "Bahrain", "Barein"],
    ["bd", "880", "Bangladesh", "Bangladesh", "Bangladesh"],
    ["bb", "1", "Barbados", "Barbados", "Barbados"],
    ["be", "32", "Bélgica", "Belgium", "Bélgica"],
    ["bz", "501", "Belice", "Belize", "Belize"],
    ["bj", "229", "Benín", "Benin", "Benin"],
    ["bm", "1", "Bermudas", "Bermuda", "Bermudas"],
    ["by", "375", "Bielorrusia", "Belarus", "Bielorrússia"],
    ["ba", "387", "Bosnia y Herzegovina", "Bosnia & Herzegovina", "Bósnia e Herzegovina"],
    ["bw", "267", "Botsuana", "Botswana", "Botsuana"],
    ["bn", "673", "Brunei Darussalam", "Brunei", "Brunei"],
    ["bg", "359", "Bulgaria", "Bulgaria", "Bulgária"],
    ["bf", "226", "Burkina Faso", "Burkina Faso", "Burquina Faso"],
    ["bi", "257", "Burundi", "Burundi", "Burundi"],
    ["bt", "975", "Bután", "Bhutan", "Butão"],
    ["cv", "238", "Cabo Verde", "Cape Verde", "Cabo Verde"],
    ["kh", "855", "Camboya", "Cambodia", "Camboja"],
    ["cm", "237", "Camerún", "Cameroon", "Camarões"],
    ["ca", "1", "Canadá", "Canada", "Canadá"],
    ["td", "235", "Chad", "Chad", "Chade"],
    ["cn", "86", "China", "China", "China"],
    ["cy", "357", "Chipre", "Cyprus", "Chipre"],
    ["va", "379", "Ciudad del Vaticano", "Vatican City", "Cidade do Vaticano"],
    ["km", "269", "Comoras", "Comoros", "Comores"],
    ["kr", "82", "Corea, República de", "South Korea", "Coreia do Sul"],
    ["ci", "225", "Costa de Marfil", "Côte d’Ivoire", "Costa do Marfim"],
    ["hr", "385", "Croacia", "Croatia", "Croácia"],
    ["cw", "599", "Curaçao", "Curaçao", "Curaçao"],
    ["dk", "45", "Dinamarca", "Denmark", "Dinamarca"],
    ["dm", "1", "Dominica", "Dominica", "Dominica"],
    ["eg", "20", "Egipto", "Egypt", "Egito"],
    ["ae", "971", "Emiratos Árabes Unidos", "United Arab Emirates", "Emirados Árabes Unidos"],
    ["er", "291", "Eritrea", "Eritrea", "Eritreia"],
    ["sk", "421", "Eslovaquia", "Slovakia", "Eslováquia"],
    ["si", "386", "Eslovenia", "Slovenia", "Eslovênia"],
    ["ee", "372", "Estonia", "Estonia", "Estônia"],
    ["et", "251", "Etiopía", "Ethiopia", "Etiópia"],
    ["ph", "63", "Filipinas", "Philippines", "Filipinas"],
    ["fi", "358", "Finlandia", "Finland", "Finlândia"],
    ["fj", "679", "Fiyi", "Fiji", "Fiji"],
    ["fr", "33", "Francia", "France", "França"],
    ["ga", "241", "Gabón", "Gabon", "Gabão"],
    ["gm", "220", "Gambia", "Gambia", "Gâmbia"],
    ["ge", "995", "Georgia", "Georgia", "Geórgia"],
    ["gh", "233", "Ghana", "Ghana", "Gana"],
    ["gd", "1", "Granada", "Grenada", "Granada"],
    ["gr", "30", "Grecia", "Greece", "Grécia"],
    ["gn", "224", "Guinea", "Guinea", "Guiné"],
    ["gq", "240", "Guinea Ecuatorial", "Equatorial Guinea", "Guiné Equatorial"],
    ["gw", "245", "Guinea-Bissau", "Guinea-Bissau", "Guiné-Bissau"],
    ["gy", "592", "Guyana", "Guyana", "Guiana"],
    ["ht", "509", "Haití", "Haiti", "Haiti"],
    ["hu", "36", "Hungría", "Hungary", "Hungria"],
    ["in", "91", "India", "India", "Índia"],
    ["id", "62", "Indonesia", "Indonesia", "Indonésia"],
    ["iq", "964", "Iraq", "Iraq", "Iraque"],
    ["ie", "353", "Irlanda", "Ireland", "Irlanda"],
    ["is", "354", "Islandia", "Iceland", "Islândia"],
    ["mh", "692", "Islas Marshall", "Marshall Islands", "Ilhas Marshall"],
    ["sb", "677", "Islas Salomón", "Solomon Islands", "Ilhas Salomão"],
    ["il", "972", "Israel", "Israel", "Israel"],
    ["it", "39", "Italia", "Italy", "Itália"],
    ["jm", "1", "Jamaica", "Jamaica", "Jamaica"],
    ["jp", "81", "Japón", "Japan", "Japão"],
    ["jo", "962", "Jordania", "Jordan", "Jordânia"],
    ["kz", "7", "Kazajistán", "Kazakhstan", "Cazaquistão"],
    ["ke", "254", "Kenia", "Kenya", "Quênia"],
    ["kg", "996", "Kirguistán", "Kyrgyzstan", "Quirguistão"],
    ["ki", "686", "Kiribati", "Kiribati", "Quiribati"],
    ["kw", "965", "Kuwait", "Kuwait", "Kuwait"],
    ["ls", "266", "Lesoto", "Lesotho", "Lesoto"],
    ["lv", "371", "Letonia", "Latvia", "Letônia"],
    ["lb", "961", "Líbano", "Lebanon", "Líbano"],
    ["lr", "231", "Liberia", "Liberia", "Libéria"],
    ["ly", "218", "Libia", "Libya", "Líbia"],
    ["li", "423", "Liechtenstein", "Liechtenstein", "Liechtenstein"],
    ["lt", "370", "Lituania", "Lithuania", "Lituânia"],
    ["lu", "352", "Luxemburgo", "Luxembourg", "Luxemburgo"],
    ["mk", "389", "Macedonia, República de", "North Macedonia", "Macedônia do Norte"],
    ["mg", "261", "Madagascar", "Madagascar", "Madagascar"],
    ["my", "60", "Malasia", "Malaysia", "Malásia"],
    ["mw", "265", "Malaui", "Malawi", "Malaui"],
    ["mv", "960", "Maldivas", "Maldives", "Maldivas"],
    ["ml", "223", "Malí", "Mali", "Mali"],
    ["mt", "356", "Malta", "Malta", "Malta"],
    ["ma", "212", "Marruecos", "Morocco", "Marrocos"],
    ["mu", "230", "Mauricio", "Mauritius", "Maurício"],
    ["mr", "222", "Mauritania", "Mauritania", "Mauritânia"],
    ["fm", "691", "Micronesia, Estados Federados de", "Micronesia", "Micronésia"],
    ["md", "373", "Moldavia", "Moldova", "Moldávia"],
    ["mc", "377", "Mónaco", "Monaco", "Mônaco"],
    ["mn", "976", "Mongolia", "Mongolia", "Mongólia"],
    ["me", "382", "Montenegro", "Montenegro", "Montenegro"],
    ["mz", "258", "Mozambique", "Mozambique", "Moçambique"],
    ["mm", "95", "Myanmar", "Myanmar (Burma)", "Mianmar (Birmânia)"],
    ["na", "264", "Namibia", "Namibia", "Namíbia"],
    ["nr", "674", "Nauru", "Nauru", "Nauru"],
    ["np", "977", "Nepal", "Nepal", "Nepal"],
    ["ne", "227", "Níger", "Niger", "Níger"],
    ["ng", "234", "Nigeria", "Nigeria", "Nigéria"],
    ["no", "47", "Noruega", "Norway", "Noruega"],
    ["nz", "64", "Nueva Zelanda", "New Zealand", "Nova Zelândia"],
    ["om", "968", "Omán", "Oman", "Omã"],
    ["nl", "31", "Países Bajos", "Netherlands", "Países Baixos"],
    ["pk", "92", "Pakistán", "Pakistan", "Paquistão"],
    ["pw", "680", "Palaos", "Palau", "Palau"],
    ["pg", "675", "Papúa Nueva Guinea", "Papua New Guinea", "Papua-Nova Guiné"],
    ["pl", "48", "Polonia", "Poland", "Polônia"],
    ["pt", "351", "Portugal", "Portugal", "Portugal"],
    ["ru", "7", "Pоссия", "Russia", "Rússia"],
    ["qa", "974", "Qatar", "Qatar", "Catar"],
    ["gb", "44", "Reino Unido", "United Kingdom", "Reino Unido"],
    ["cf", "236", "República Centroafricana", "Central African Republic", "República Centro-Africana"],
    ["cz", "420", "República Checa", "Czechia", "Tchéquia"],
    ["cd", "243", "República Democrática Popular Del Congo", "Congo - Kinshasa", "Congo - Kinshasa"],
    ["la", "856", "República Democrática Popular Lao", "Laos", "Laos"],
    ["rw", "250", "Ruanda", "Rwanda", "Ruanda"],
    ["ro", "40", "Rumania", "Romania", "Romênia"],
    ["ws", "685", "Samoa", "Samoa", "Samoa"],
    ["kn", "1", "San Cristóbal y Nieves", "St. Kitts & Nevis", "São Cristóvão e Névis"],
    ["sm", "378", "San Marino", "San Marino", "San Marino"],
    ["vc", "1", "San Vicente y las Granadinas", "St. Vincent & Grenadines", "São Vicente e Granadinas"],
    ["lc", "1", "Santa Lucía", "St. Lucia", "Santa Lúcia"],
    ["st", "239", "Santo Tomé y Príncipe", "São Tomé & Príncipe", "São Tomé e Príncipe"],
    ["sn", "221", "Senegal", "Senegal", "Senegal"],
    ["rs", "381", "Serbia", "Serbia", "Sérvia"],
    ["sc", "248", "Seychelles", "Seychelles", "Seicheles"],
    ["sl", "232", "Sierra Leona", "Sierra Leone", "Serra Leoa"],
    ["sg", "65", "Singapur", "Singapore", "Singapura"],
    ["so", "252", "Somalia", "Somalia", "Somália"],
    ["lk", "94", "Sri Lanka", "Sri Lanka", "Sri Lanka"],
    ["sz", "268", "Suazilandia", "Eswatini", "Essuatíni"],
    ["za", "27", "Sudáfrica", "South Africa", "África do Sul"],
    ["se", "46", "Suecia", "Sweden", "Suécia"],
    ["ch", "41", "Suiza", "Switzerland", "Suíça"],
    ["sr", "597", "Surinam", "Suriname", "Suriname"],
    ["th", "66", "Tailandia", "Thailand", "Tailândia"],
    ["tz", "255", "Tanzania, Rep Unida de", "Tanzania", "Tanzânia"],
    ["tj", "992", "Tayikistán", "Tajikistan", "Tadjiquistão"],
    ["tl", "670", "Timor Oriental", "Timor-Leste", "Timor-Leste"],
    ["tg", "228", "Togo", "Togo", "Togo"],
    ["to", "676", "Tonga", "Tonga", "Tonga"],
    ["tt", "1", "Trinidad y Tobago", "Trinidad & Tobago", "Trinidad e Tobago"],
    ["tn", "216", "Túnez", "Tunisia", "Tunísia"],
    ["tm", "993", "Turkmenistán", "Turkmenistan", "Turcomenistão"],
    ["tv", "688", "Tuvalu", "Tuvalu", "Tuvalu"],
    ["ug", "256", "Uganda", "Uganda", "Uganda"],
    ["uz", "998", "Uzbekistán", "Uzbekistan", "Uzbequistão"],
    ["vu", "678", "Vanuatu", "Vanuatu", "Vanuatu"],
    ["vn", "84", "Vietnam", "Vietnam", "Vietnã"],
    ["ye", "967", "Yemen", "Yemen", "Iêmen"],
    ["dj", "253", "Yibuti", "Djibouti", "Djibuti"],
    ["zm", "260", "Zambia", "Zambia", "Zâmbia"],
    ["zw", "263", "Zimbabue", "Zimbabwe", "Zimbábue"]
  ];
  // Celular por país: re = número nacional válido, ex = ejemplo (placeholder), grp = grupos al escribir,
  // fix = normalización (nanp: quita el 1 inicial; mx/ar: prefijos móviles), pre = prefijo que se agrega al enviar
  var RULES = {"_default":{"re":"^\\d{6,12}$","ex":"","grp":[3,3,4]},"es":{"re":"^[6-9]\\d{8}$","ex":"612 345 678","grp":[3,3,3]},"pt":{"re":"^[239]\\d{8}$","ex":"912 345 678","grp":[3,3,3]},"gt":{"re":"^[2-7]\\d{7}$","ex":"5123 4567","grp":[4,4]},"sv":{"re":"^[236-9]\\d{7}$","ex":"7012 3456","grp":[4,4]},"hn":{"re":"^[23789]\\d{7}$","ex":"9123 4567","grp":[4,4]},"ni":{"re":"^[25-8]\\d{7}$","ex":"8123 4567","grp":[4,4]},"cr":{"re":"^[2456789]\\d{7}$","ex":"8312 3456","grp":[4,4]},"pa":{"re":"^([267]\\d{7}|[2-57-9]\\d{6})$","ex":"6123 4567","grp":[4,4]},"pe":{"re":"^(9\\d{8}|[14-8]\\d{7})$","ex":"912 345 678","grp":[3,3,3]},"mx":{"re":"^[2-9]\\d{9}$","ex":"55 1234 5678","grp":[2,4,4],"fix":"mx"},"ar":{"re":"^[1-3]\\d{9}$","ex":"11 2345 6789","grp":[2,4,4],"pre":"9","fix":"ar","hint":"Código de área + número, sin 0 ni 15"},"br":{"re":"^[1-9][1-9](9\\d{8}|[2-7]\\d{7})$","ex":"11 91234 5678","grp":[2,5,4]},"cl":{"re":"^[2-9]\\d{8}$","ex":"9 1234 5678","grp":[1,4,4]},"co":{"re":"^[36]\\d{9}$","ex":"312 345 6789","grp":[3,3,4]},"ve":{"re":"^(4(12|14|15|16|24|26)\\d{7}|2\\d{9})$","ex":"412 123 4567","grp":[3,3,4]},"bo":{"re":"^[1-467]\\d{7}$","ex":"7123 4567","grp":[4,4]},"ec":{"re":"^(9\\d{8}|[2-7]\\d{7})$","ex":"99 123 4567","grp":[2,3,4]},"py":{"re":"^(9\\d{8}|[2-8]\\d{7,8})$","ex":"981 123 456","grp":[3,3,3]},"uy":{"re":"^[2-59]\\d{7}$","ex":"91 234 567","grp":[2,3,3]},"tr":{"re":"^[235]\\d{9}$","ex":"501 234 5678","grp":[3,3,4]},"us":{"re":"^[2-9]\\d{2}[2-9]\\d{6}$","ex":"201 555 0123","grp":[3,3,4],"fix":"nanp"},"pr":{"re":"^(787|939)[2-9]\\d{6}$","ex":"787 234 5678","grp":[3,3,4],"fix":"nanp"},"do":{"re":"^(809|829|849)[2-9]\\d{6}$","ex":"809 234 5678","grp":[3,3,4],"fix":"nanp"}};

  /* ---------------- Utilidades ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(name, size) { return '<svg class="ic s' + (size || 20) + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function arrowBtn(label, attrs) { return '<button class="btn full" ' + (attrs || '') + '><span class="lbl">' + label + '</span><span class="arr">' + icon('arrow', 20) + '</span></button>'; }
  function read(store, key) { try { return JSON.parse(store.getItem(key)); } catch (e) { return null; } }
  function write(store, key, val) { try { store.setItem(key, JSON.stringify(val)); } catch (e) { /* modo privado */ } }
  var toastTimer;
  function toast(msg) { var el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2500); }
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Eventos para GTM. Sin datos personales; GTM aplica el consentimiento.
  function track(name, data) {
    window.dataLayer = window.dataLayer || [];
    var ev = { event: 'nivel_test_' + name, lang: LANG };
    for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) ev[k] = data[k];
    window.dataLayer.push(ev);
  }
  function push(ev) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(ev); }

  /* ---------------- Idioma ---------------- */
  // La actual tiene una página por idioma (/en/, /pt/); aquí cambia en la misma página, sin perder el avance.
  // ?lang=en en la URL fuerza el idioma; si no, se usa la última elección.
  var I18N = window.OE_I18N, LANGS = ['es', 'en', 'pt'], HTML_LANG = {'es': 'es-ES', 'en': 'en', 'pt': 'pt-BR'};
  var LANG = (function () {
    var q = /[?&]lang=(es|en|pt)\b/.exec(location.search), saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* modo privado */ }
    return q ? q[1] : LANGS.indexOf(saved) > -1 ? saved : 'es';
  })();
  function t(key) {
    var v = I18N.ui[LANG][key];
    if (v == null) v = I18N.ui.es[key];
    if (v == null) return key;
    if (typeof v !== 'string') return v;
    var args = arguments;
    return v.replace(/\{(\d)\}/g, function (m, i) { var a = args[+i + 1]; return a == null ? '' : a; });
  }

  // Textos fijos del HTML: se traducen nodo por nodo con i18n.js → page. Lo que está dentro de [data-dyn] lo escribe app.js.
  var origText = new WeakMap(), origAttr = new WeakMap(), TATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  function norm(s) { return String(s).replace(/[\s ]+/g, ' ').trim(); }
  function translatePage() {
    var dict = I18N.page[LANG] || null, nodes = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (nd) {
        var p = nd.parentNode;
        if (!p || p.closest('script,style,svg,[data-dyn]')) return NodeFilter.FILTER_REJECT;
        return norm(nd.nodeValue) || origText.has(nd) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (nd) {
      if (!origText.has(nd)) origText.set(nd, nd.nodeValue);
      var orig = origText.get(nd), tr = dict && dict[norm(orig)];
      if (!tr) { nd.nodeValue = orig; return; }
      var ws = /^(\s*)[\s\S]*?(\s*)$/.exec(orig);
      nd.nodeValue = (/^[?!.,:;)]/.test(tr) ? '' : ws[1]) + tr + ws[2];
    });
    $$('[' + TATTRS.join('],[') + ']').forEach(function (el) {
      if (el.closest('[data-dyn]')) return;
      var o = origAttr.get(el);
      if (!o) { o = {}; TATTRS.forEach(function (a) { if (el.hasAttribute(a)) o[a] = el.getAttribute(a); }); origAttr.set(el, o); }
      Object.keys(o).forEach(function (a) { el.setAttribute(a, (dict && dict[norm(o[a])]) || o[a]); });
    });
    var m = I18N.meta[LANG];
    document.documentElement.lang = HTML_LANG[LANG];
    document.title = m.title;
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', m.desc);
  }
  function setLang(l, byUser) {
    if (LANGS.indexOf(l) < 0) return;
    if (byUser && l !== LANG) keepTyped();
    LANG = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* modo privado */ }
    $('#toast').classList.remove('show');            // un aviso en el idioma anterior no debe quedar a la vista
    $('#ptoast').classList.remove('on');
    translatePage();
    $$('[data-lang]').forEach(function (b) { var on = b.getAttribute('data-lang') === l; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
    paintToday(); paintCountry(); paintCall(); paintCookie(); paintBackbar(); tick();
    if (!quiz.hidden) render();
    if (byUser) track('language', { lang: l });
  }
  // Si cambia el idioma con un formulario a medio llenar, no se pierde lo escrito
  function keepTyped() {
    var f = $('#f-lead'); if (!f) return;
    LEAD = LEAD || {};
    ['firstName', 'lastName', 'emailAddress', 'phone'].forEach(function (n) { if (f[n]) LEAD[n] = f[n].value; });
    if (f.cc) LEAD.cc = f.cc.value;
    if (f.marketing) LEAD.marketing = f.marketing.checked;
  }

  /* ---------------- Atribución (UTM y click IDs) ---------------- */
  (function captureAttribution() {
    var p = new URLSearchParams(location.search), keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_placement', 'adgroup', 'k_clickid', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'];
    var found = {};
    keys.forEach(function (k) { if (p.get(k)) found[k] = p.get(k); });
    if (Object.keys(found).length || !read(sessionStorage, ATTRIB)) {
      found.country = (p.get('country') || LEAD_CFG.defaultCountry).toLowerCase();
      found.landing = location.origin + location.pathname;
      found.referrer = document.referrer || '';
      write(sessionStorage, ATTRIB, found);
    }
  })();

  /* ---------------- Estado del test ---------------- */
  // Forma del test como la actual: ?forma=a|b manda; si no, la menos usada en los intentos de este navegador
  // (empate → orden alfabético, así el primer intento siempre es la «a»). La actual usa la clave
  // «oe.campaign.test.nivel-de-ingles»; aquí lleva «.orig» para no mezclarse con la landing nueva en el mismo dominio.
  var TEST_KEY = 'oe.campaign.test.' + LEAD_CFG.slug + '.orig';
  function attempts() { var h = read(localStorage, TEST_KEY); return h && h.attempts ? h : { attempts: [] }; }
  function pickForm() {
    var m = /[?&]forma=([a-z])/.exec(location.search), keys = Object.keys(FORMS).sort(), n = {};
    if (m && FORMS[m[1]]) return m[1];
    attempts().attempts.forEach(function (a) { n[a.form] = (n[a.form] || 0) + 1; });
    return keys.sort(function (a, b) { return (n[a] || 0) - (n[b] || 0) || (a < b ? -1 : 1); })[0];
  }
  function saveAttempt(r) {
    var h = attempts(), at = new Date().toISOString();
    h.attempts.push({ form: r.form, points: r.points, level: r.level, valid: r.valid, at: at, version: TEST_VERSION });
    if (!h.baseline) h.baseline = { form: r.form, points: r.points, valid: r.valid, at: at };
    write(localStorage, TEST_KEY, h);
  }
  // Orden de las opciones como la actual: barajado con semilla fija por intento (FNV-1a + xorshift, mismo algoritmo)
  function seeded(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x1000193); }
    return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e4) / 1e4; };
  }
  function optOrder(id) {
    var n = ITEMS[id].opts.length, o = [], r = seeded((S.seed || SID) + ':' + S.form + ':' + id), j, k, tmp;
    for (j = 0; j < n; j++) o.push(j);
    for (j = n - 1; j > 0; j--) { k = Math.floor(r() * (j + 1)); tmp = o[j]; o[j] = o[k]; o[k] = tmp; }
    return o;
  }
  function uid() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'flow-' + Date.now() + '-' + Math.random().toString(36).slice(2); }
  function fresh() { return { form: pickForm(), seed: uid(), cur: 'meta', meta: null, nivel: null, ans: {}, firstName: '', done: false, result: null }; }
  var S = read(sessionStorage, STORE) || fresh();
  var LEAD = null;                                     // nombre, apellido, correo y celular solo en memoria
  var LEAD_STEPS = ['nombre', 'email', 'telefono'];    // 3 pasos, como la actual
  var END_STEPS = ['scoring', 'result', 'done'];
  // País del celular por defecto: ?country= (como la actual) o el del mercado
  var DEFAULT_CC = (function () { var c = (new URLSearchParams(location.search).get('country') || '').toLowerCase(); return country(c) ? c : LEAD_CFG.defaultCountry; })();
  // Id de sesión del formulario (va en userData.quizSid, como en la actual)
  var SID = (function () { var s = read(sessionStorage, 'oe_nivel_sp_orig_sid_v1'); if (!s) { s = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); write(sessionStorage, 'oe_nivel_sp_orig_sid_v1', s); } return s; })();
  function save() { write(sessionStorage, STORE, S); }

  function stage1() { return FORMS[S.form].stage1; }
  function stage1Done() { return stage1().every(function (id) { return S.ans[id]; }); }
  function band() {
    if (!stage1Done()) return null;
    var c = stage1().filter(function (id) { return S.ans[id].ok; }).length;
    return c <= ROUTING.low ? 'low' : c >= ROUTING.high ? 'high' : 'mid';
  }
  function testIds() { var b = band(); return b ? stage1().concat(FORMS[S.form][b]) : stage1().slice(); }
  function sequence() { return ['meta', 'nivel'].concat(testIds(), LEAD_STEPS, END_STEPS); }
  function answeredCount() { return (S.meta ? 1 : 0) + (S.nivel ? 1 : 0) + testIds().filter(function (id) { return S.ans[id]; }).length; }

  function score() {
    var raw = 0, per = {}, rapid = 0;
    testIds().forEach(function (id) {
      var it = ITEMS[id], a = S.ans[id];
      per[it.skill] = per[it.skill] || { ok: 0, n: 0 };
      per[it.skill].n++;
      if (a && a.ok) { raw += it.w; per[it.skill].ok++; }
      if (a && a.ms < RAPID_MS) rapid++;
    });
    var points = Math.round(100 * raw / MAX_RAW), level = LEVELS[0];
    LEVELS.forEach(function (l) { if (points >= l.min) level = l; });
    var gap = null, lo = 2, hi = -1;
    SKILLS.forEach(function (s) { var p = per[s]; if (p && p.n) { var r = p.ok / p.n; if (r < lo) { lo = r; gap = s; } if (r > hi) hi = r; } });
    if (!(lo < hi)) gap = null;
    return { points: points, raw: raw, level: level.id, gap: gap, per: per, rapid: rapid, valid: rapid < RAPID_LIMIT, band: band(), form: S.form };
  }

  /* ---------------- Ventana del test ---------------- */
  var quiz = $('#quiz'), body = $('#quiz-body'), backBtn = $('#quiz-back'), lastFocus = null, busy = false, shownAt = 0, scoreTimers = [];

  function openQuiz(opener, at) {
    if (at) S.cur = at;
    else if (S.done && S.cur === 'scoring') S.cur = 'result';
    else if (S.done && END_STEPS.indexOf(S.cur) < 0) S.cur = 'result';          // con resultado, se abre en el resultado
    if (LEAD_STEPS.indexOf(S.cur) > 0 && !(LEAD && LEAD.firstName)) S.cur = 'nombre';   // tras recargar se piden de nuevo los datos
    if (!S.started) { S.started = true; track('start', { form: S.form }); }
    save();
    closeExit(false);                                  // si el aviso de salida estaba abierto, se cierra
    lastFocus = opener || document.activeElement;
    quiz.hidden = false;
    document.body.classList.add('locked');
    $('#ptoast').classList.remove('on');
    render();
    updateSticky();
  }
  function closeQuiz() {
    clearScoring();
    quiz.hidden = true;
    document.body.classList.remove('locked');
    updateSticky();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function go(id, dir) { S.cur = id; save(); render(dir); }
  function next() { var seq = sequence(), i = seq.indexOf(S.cur); go(seq[Math.min(i + 1, seq.length - 1)], 'fwd'); }
  // «Atrás» como la actual: no vuelve desde el resultado ni desde las pantallas finales, ni a la autoevaluación
  // una vez respondida alguna pregunta del test, ni desde el primer paso de datos; entre pasos de datos, uno atrás.
  function canBack(c) {
    if (c === 'meta' || c === 'nombre' || END_STEPS.indexOf(c) > -1) return false;
    if (ITEMS[c] && Object.keys(S.ans).length) return false;
    return true;
  }
  function prev() { var seq = sequence(), i = seq.indexOf(S.cur); if (i > 0 && canBack(S.cur)) go(seq[i - 1], 'back'); }

  function setStepper() {
    var segs = $$('#quiz-stepper .seg'), c = S.cur, end = END_STEPS.indexOf(c) > -1, test = end ? 100 : Math.max(6, Math.round(answeredCount() / TOTAL * 100));
    var li = LEAD_STEPS.indexOf(c), data = li > -1 ? Math.round((li + 1) / LEAD_STEPS.length * 100) : end ? 100 : 0;
    var res = c === 'scoring' ? 34 : c === 'result' ? 67 : c === 'done' ? 100 : 0;
    [test, data, res].forEach(function (w, i) { segs[i].querySelector('i').style.width = w + '%'; });
    segs.forEach(function (s) { s.classList.remove('on'); });
    segs[li > -1 ? 1 : end ? 2 : 0].classList.add('on');
  }

  function render(dir) {
    var c = S.cur, html, cls = '';
    clearScoring();
    if (c === 'meta' || c === 'nivel') html = viewSelf(c);
    else if (ITEMS[c]) html = viewItem(c);
    else if (LEAD_STEPS.indexOf(c) > -1) html = viewLead(c);
    else if (c === 'scoring') { html = viewScoring(); cls = ' scoring'; }
    else if (c === 'done') { html = viewDone(); cls = ' result'; }
    else { html = viewResult(); cls = ' result'; }
    body.innerHTML = '<div class="qstep' + (dir === 'back' ? ' back' : '') + cls + '">' + html + '</div>';
    body.scrollTop = 0;
    backBtn.classList.toggle('ghost', !canBack(c));
    setStepper();
    bindStep();
    tick();
    shownAt = performance.now();
    busy = false;
    var h = $('h2', body);
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    if (c === 'result') animateResult();
    if (c === 'scoring') runScoring();
    if (LEAD_STEPS.indexOf(c) > -1) lf('leadform_step_view', { lf_direction: dir === 'back' ? 'back' : dir ? 'next' : 'init' });
  }

  /* ----- Vistas ----- */
  function viewSelf(c) {
    var isMeta = c === 'meta', chosen = isMeta ? S.meta : S.nivel;
    var list = isMeta ? META : NIVEL.map(function (id) { return { id: id }; });
    return '<h2 id="qh">' + t(isMeta ? 'self.metaQ' : 'self.nivelQ') + '</h2>' +
      '<div class="ans" role="group" aria-labelledby="qh">' + list.map(function (o) {
        var sel = chosen === o.id;
        return '<button type="button" class="an' + (sel ? ' sel' : '') + '" aria-pressed="' + sel + '" data-self="' + o.id + '">' +
          (o.icon ? '<span class="lead-ic">' + icon(o.icon, 20) + '</span>' : '') +
          '<span class="txt">' + esc(t((isMeta ? 'meta.' : 'nivel.') + o.id)) + '</span><span class="rd">' + icon('check', 14) + '</span></button>';
      }).join('') + '</div>';
  }

  function viewItem(id) {
    var it = ITEMS[id], n = testIds().indexOf(id) + 1, a = S.ans[id];
    return '<span class="qeyebrow">' + t('item.eyebrow', n) + '</span>' +
      '<span class="kind">' + t('kind.' + it.kind) + '</span>' +
      (it.msg ? '<blockquote class="msg" lang="en">' + esc(it.msg) + '</blockquote>' : '') +
      '<h2 id="qh" lang="en">' + it.q + '</h2>' +                       // q es contenido fijo (puede llevar <mark>)
      '<div class="ans" role="group" aria-labelledby="qh">' + optOrder(id).map(function (i) {
        var sel = a && a.choice === i;
        return '<button type="button" class="an' + (sel ? ' sel' : '') + '" aria-pressed="' + sel + '" data-ans="' + i + '" lang="en">' +
          '<span class="txt">' + esc(it.opts[i]) + '</span><span class="rd">' + icon('check', 14) + '</span></button>';
      }).join('') + '</div>';
  }

  // ----- Formulario de datos: 3 pasos como la actual (nombre y apellido → correo → celular) -----
  function legalLinks() {
    return ['<a href="' + LEAD_CFG.privacyUrl + '" target="_blank" rel="noopener">' + t('privacy') + '</a>',
      '<a href="' + LEAD_CFG.termsUrl + '" target="_blank" rel="noopener">' + t('terms') + '</a>'];
  }
  function leadCc() { return (LEAD && LEAD.cc) || DEFAULT_CC; }
  // Consentimiento de la actual en el primer y el último paso (en el del correo no va)
  function consentHtml(step) {
    var l = legalLinks(), btn = step === 'telefono' ? t('btn.seeResult') : t('btn.continue');
    return '<p class="legal" id="lead-consent">' + t('consent.' + consentVariant(leadCc()), btn, l[0], l[1]) + '</p>';
  }
  function viewLead(step) {
    var L = LEAD || {}, h, inner, last = step === 'telefono';
    if (step === 'nombre') {
      h = t('lf.nameH');
      inner = '<div class="frow">' +
        field('firstName', t('f.firstName'), 'text', L.firstName || S.firstName, 'autocomplete="given-name" autocapitalize="words" maxlength="40" enterkeyhint="next"') +
        field('lastName', t('f.lastName'), 'text', L.lastName, 'autocomplete="family-name" autocapitalize="words" maxlength="80" enterkeyhint="next"') +
        '</div>';
    } else if (step === 'email') {
      h = t('lf.emailH');
      inner = field('emailAddress', t('f.email'), 'email', L.emailAddress, 'inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="80" enterkeyhint="next"');
    } else {
      var cc = leadCc(), col = LANG === 'en' ? 3 : LANG === 'pt' ? 4 : 2;
      h = t('lf.phoneH');
      inner = '<div class="field"><label for="phone">' + t('f.phone') + '</label>' +
        '<div class="telrow"><select class="inp cc" name="cc" id="cc" aria-label="' + esc(t('f.cc')) + '">' +
        COUNTRIES.map(function (c) { return '<option value="' + c[0] + '" aria-label="' + esc(c[col] + ' +' + c[1]) + '"' + (c[0] === cc ? ' selected' : '') + '>' + flag(c[0]) + ' +' + c[1] + '</option>'; }).join('') +
        '</select><input class="inp" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" enterkeyhint="send" placeholder="' + esc(rule(cc).ex || '') + '" value="' + esc(L.phone ? phoneFormat(cc, L.phone) : '') + '" aria-describedby="phone-help phone-err"></div>' +
        '<span class="help" id="phone-help">' + t('f.phoneHelp') + '</span><p class="err" id="phone-err" aria-live="polite"></p></div>' +
        '<label class="chk"><input type="checkbox" name="marketing" id="marketing"' + (L.marketing ? ' checked' : '') + '><span>' + t('f.marketing') + '</span></label>';
    }
    return '<h2>' + h + '</h2>' + (last ? '<span class="kind" style="margin-top:-8px">' + t('lf.phoneSub') + '</span>' : '') +
      '<form class="qform" id="f-lead" data-step="' + step + '" novalidate>' + inner +
      arrowBtn(last ? t('btn.seeResult') : t('btn.continue'), 'type="submit"') +
      (step === 'email' ? '' : consentHtml(step)) + '</form>';
  }
  function field(name, label, type, value, attrs, extra) {
    return '<div class="field"><label for="' + name + '">' + label + '</label>' +
      '<input class="inp" id="' + name + '" name="' + name + '" type="' + type + '" value="' + esc(value || '') + '" ' + (attrs || '') + ' aria-describedby="' + name + '-err">' +
      '<p class="err" id="' + name + '-err" aria-live="polite"></p>' + (extra || '') + '</div>';
  }

  // «Calculando tu puntaje…»: las tres áreas aparecen una a una y a los 2,5 s pasa al resultado (como la actual)
  function viewScoring() {
    return '<div class="sspin" aria-hidden="true"></div><div class="sbox" role="status" aria-live="polite">' +
      '<h2>' + t('score.h') + '</h2><div class="schecks">' + SKILLS.map(function (s) {
        return '<div class="sck"><span class="ok">' + icon('check', 14) + '</span>' + esc(t('skill.' + s)) + '</div>';
      }).join('') + '</div></div>';
  }
  function clearScoring() { scoreTimers.forEach(clearTimeout); scoreTimers = []; }
  function runScoring() {
    if (calm.matches) { scoreTimers.push(setTimeout(function () { if (S.cur === 'scoring' && !quiz.hidden) go('result', 'fwd'); }, 0)); return; }
    $$('.sck', body).forEach(function (el, i) { scoreTimers.push(setTimeout(function () { el.classList.add('on'); }, 350 + i * 500)); });
    scoreTimers.push(setTimeout(function () { if (S.cur === 'scoring' && !quiz.hidden) go('result', 'fwd'); }, 2500));
  }

  // Resultado como la actual: nivel, área de mejora (solo si hay una), resultados por área, plan de 90 días,
  // reporte en PDF y nota; abajo «Continuar →», llamar y la cuenta regresiva a la próxima clase.
  function viewResult() {
    var r = S.result || score();
    var areas = SKILLS.filter(function (s) { return r.per[s]; }).map(function (s) {
      var p = r.per[s], pct = Math.round(p.ok / p.n * 100);
      return '<div class="area"><span>' + t('skill.' + s) + '</span><div class="track"><i' + (s === r.gap ? ' class="low"' : '') + ' data-w="' + pct + '" style="width:0"></i></div><em>' + t('areaVal', p.ok, p.n) + '</em></div>';
    }).join('');
    var bars = LEVELS.map(function (l, i) {
      var on = l.id === r.level;
      return '<div class="lvbar' + (on ? ' on' : '') + '" style="--h:' + [0.28, 0.64, 1][i] + '"><span class="you">' + t('you') + '</span><i></i><b>' + t('bar.' + l.id) + '</b></div>';
    }).join('');
    var weeks = t('plan.' + r.level).map(function (w, i) {
      return '<li><i aria-hidden="true">' + (i + 1) + '</i><div><b>' + t('week', i + 1) + '</b><span>' + esc(w) + '</span></div></li>';
    }).join('');
    return '<h2>' + (S.firstName ? t('res.named', esc(S.firstName)) : t('res.anon')) + '</h2>' +
      '<div class="report">' +
      '<div class="rtop"><div class="ringwrap"><svg viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="56" class="ring-bg"/><circle cx="66" cy="66" r="56" class="ring-fg" id="ring-fg" style="stroke-dasharray:0 352;opacity:0"/></svg>' +
      '<div class="score"><b>' + r.points + '</b><span>' + t('of100') + '</span></div></div>' +
      '<div class="lvl"><b>' + t('lv.' + r.level) + '</b><p>' + t('lvd.' + r.level) + '</p></div></div>' +
      (r.gap ? '<div class="callout">' + icon('target', 20) + '<p><b>' + t('gap.' + r.gap) + '</b> ' + t('gapd.' + r.gap) + '</p></div>' : '') +
      '<div class="areas"><span class="areas-t">' + t('areas') + '</span>' + areas + '</div>' +
      '<div class="rplan"><span class="areas-t">' + t('plan.t') + (S.meta ? ' · ' + t('plan.goal', esc(t('meta.' + S.meta))) : '') + '</span>' +
      '<div class="startpt"><b class="sp-t">' + t('plan.start') + '</b><div class="lvbars" aria-hidden="true">' + bars + '</div></div>' +
      '<b class="sp-t">' + t('plan.weeks') + '</b>' +
      '<ol class="weeks">' + weeks + '</ol></div>' +
      '</div>' +
      pdfBtn() +
      '<p class="validity">' + t('pdf.note') + '</p>' +
      '<div class="rfoot">' + arrowBtnPlain(t('res.continue'), 'type="button" data-to-done') +
      '<a class="btn-ghost" href="tel:' + PHONE.replace(/[^+\d]/g, '') + '" data-call="result" aria-label="' + esc(t('call.btn', PHONE)) + '">' + icon('phone', 20) +
      '<span>' + t('call.word') + ' <span>' + esc(PHONE) + '</span></span></a>' +
      '<p class="next-class">' + t('next.in') + ' <span class="cd-pill"><span class="cd" data-cd>30:00</span></span></p></div>';
  }
  function arrowBtnPlain(label, attrs) { return '<button class="btn full" ' + (attrs || '') + '><span class="lbl">' + esc(label) + '</span></button>'; }
  function pdfBtn() { return '<button type="button" class="btn full blue" data-report><span class="lbl">' + t('btn.pdf') + '</span><span class="arr">' + icon('download', 20) + '</span></button>'; }

  // «Tu reporte está listo», como la actual: saludo con nivel y área de mejora, descargas (guía y bonos solo
  // en español), «un asesor te está llamando», próxima clase en vivo y la pregunta de atribución.
  function viewDone() {
    var r = S.result || score(), guides = LANG === 'es';
    var level = t('lv.' + r.level) + ' · ' + r.points + ' ' + String(t('of100')).toLowerCase();
    return '<h2 class="done-h"><span class="okc" aria-hidden="true">' + icon('check', 18) + '</span><span>' + t('done.h') + '</span></h2>' +
      '<div class="rep"><span class="who">' + t('dls') + '</span>' +
      '<p class="wamsg"><b>' + t('done.hi', esc(S.firstName || '')) + '</b><br>' + t('done.level') + ' <b>' + esc(level) + '</b>' +
      (r.gap ? '<br>' + esc(t('done.gap', String(t('skill.' + r.gap)).toLowerCase())) : '') + '</p>' +
      '<div class="dls">' + pdfBtn() +
      (guides ? dl(t('dl.guide'), 'book', GUIDE_PDF[r.level], 'guide-' + r.level) +
        BONUS.map(function (b, i) { return dl(t('bonus.' + (i + 1)), b.icon, b.href, 'bonus-' + (i + 1)); }).join('') : '') +
      '</div></div>' +
      '<div class="callme calling"><span class="ci cring">' + icon('phone', 20) + '</span><div><b>' + t('call.t') + '</b><span>' + t('call.d') + '</span></div></div>' +
      '<div class="tonight"><span>' + t('tonight') + ' <b data-next-class></b></span><span class="cd-pill"><span class="cd" data-cd>30:00</span></span></div>' +
      viewAsk();
  }
  function dl(label, ic, href, id) {
    return '<a class="dl" href="' + href + '" target="_blank" rel="noopener" data-dl="' + id + '"><span class="di">' + icon(ic, 18) + '</span><b>' + label + '</b><span class="dn">' + icon('download', 20) + '</span></a>';
  }

  // Pregunta final opcional: «¿Dónde escuchaste de Open English?» (como en la actual)
  function viewAsk() {
    if (!S.attrOrder) {
      var free = ATTR.map(function (v, i) { return i; }).filter(function (i) { return ATTR_PINNED.indexOf(i) < 0; });
      for (var j = free.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), tmp = free[j]; free[j] = free[k]; free[k] = tmp; }
      S.attrOrder = free.concat(ATTR_PINNED); save();
    }
    var labels = t('attr');
    return '<div class="askq" role="group" aria-labelledby="askq-t"><b id="askq-t">' + t('ask.q') + '</b><div class="achips">' +
      S.attrOrder.map(function (i) { return '<button type="button" class="achip" data-attr="' + i + '" aria-pressed="' + (S.attribution === i) + '">' + esc(labels[i]) + '</button>'; }).join('') +
      '</div><p class="thanks" aria-live="polite">' + (S.attribution != null ? thanksHtml() : '') + '</p></div>';
  }
  function thanksHtml() { return icon('check', 16) + '<span>' + esc(t('ask.thanks')) + '</span>'; }
  function chooseAttr(b, pos) {
    var i = +b.getAttribute('data-attr');
    S.attribution = i; save();
    $$('[data-attr]', body).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    $('.askq .thanks', body).innerHTML = thanksHtml();
    push({ event: 'oe_quiz_cards_attribution', oe_quiz_cards_attribution: i, oe_quiz_cards_attribution_label: b.textContent,
      oe_quiz_cards_attribution_value: ATTR[i], oe_quiz_cards_attribution_position: pos, lang: LANG });
  }

  function animateResult() {
    var r = S.result || score(), C = 2 * Math.PI * 56;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var ring = $('#ring-fg'); if (ring && r.points > 0) { ring.style.opacity = '1'; ring.style.strokeDasharray = (r.points / 100 * C).toFixed(1) + ' ' + C.toFixed(1); }
        $$('.track i[data-w]', body).forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
      });
    });
  }

  /* ----- Reporte en PDF (se arma en el navegador, ver report-pdf.js) ----- */
  function reportData() {
    var r = S.result || score(), date;
    try { date = new Intl.DateTimeFormat(t('locale'), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch (e) { date = new Date().toLocaleDateString(); }
    return {
      title: t('pdf.title'), date: t('pdf.date', date), name: S.firstName || '',
      points: r.points, of: t('of100'), level: t('lv.' + r.level), sentence: t('lvd.' + r.level),
      areasTitle: t('areas'),
      areas: SKILLS.filter(function (s) { return r.per[s]; }).map(function (s) { var p = r.per[s]; return { label: t('skill.' + s), value: t('areaVal', p.ok, p.n), pct: p.n ? p.ok / p.n : 0, low: s === r.gap }; }),
      gapTitle: r.gap ? t('gap.' + r.gap) : '', gapText: r.gap ? t('gapd.' + r.gap) : '',
      planTitle: t('plan.t') + (S.meta ? ' · ' + t('plan.goal', t('meta.' + S.meta)) : ''), weeksTitle: t('plan.weeks'),
      weeks: t('plan.' + r.level).map(function (w, i) { return { label: t('week', i + 1), text: w }; }),
      note: t('pdf.note')
    };
  }
  function downloadReport() {
    try {
      window.OEReportPDF.download(reportData(), 'reporte-open-english.pdf');   // mismo nombre de archivo que la actual
      track('download', { file: 'report' });
    } catch (e) {
      if (window.console) console.error('[Reporte PDF]', e);
      track('download_error', { file: 'report' });
      toast(t('pdf.err'));
    }
  }

  /* ----- Interacción de cada paso ----- */
  function bindStep() {
    $$('[data-self]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return; busy = true;
        if (S.cur === 'meta') S.meta = b.getAttribute('data-self'); else S.nivel = b.getAttribute('data-self');
        mark(b); track('answer', { step: S.cur, value: b.getAttribute('data-self') });
        setTimeout(next, 280);
      });
    });
    $$('[data-ans]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy) return; busy = true;
        var id = S.cur, choice = +b.getAttribute('data-ans'), before = band();
        S.ans[id] = { choice: choice, ok: choice === ITEMS[id].answer, ms: Math.round(performance.now() - shownAt) };
        if (stage1().indexOf(id) > -1 && band() !== before) prune();
        mark(b); track('answer', { step: 'q' + (testIds().indexOf(id) + 1) });
        setTimeout(next, 280);
      });
    });
    var fl = $('#f-lead', body);
    if (fl) bindLead(fl);
    $$('[data-report]', body).forEach(function (b) { b.addEventListener('click', downloadReport); });
    var td = $('[data-to-done]', body);
    if (td) td.addEventListener('click', function () { push({ event: 'oe_quiz_cards_done', oe_quiz_cards_level: S.result ? S.result.level : null, lang: LANG }); go('done', 'fwd'); });
    $$('[data-dl]', body).forEach(function (a) { a.addEventListener('click', function () { track('download', { file: a.getAttribute('data-dl') }); }); });
    $$('[data-call]', body).forEach(function (a) { a.addEventListener('click', function () { push({ event: 'oe_quiz_cards_call', oe_call_location: a.getAttribute('data-call'), lang: LANG }); }); });
    $$('[data-attr]', body).forEach(function (b, pos) { b.addEventListener('click', function () { chooseAttr(b, pos); }); });
  }
  function mark(btn) { $$('.an', body).forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); btn.classList.add('sel'); btn.setAttribute('aria-pressed', 'true'); }
  // Si cambia el bloque (por corregir una del arranque), se borran las respuestas del bloque viejo
  function prune() { var keep = testIds(); Object.keys(S.ans).forEach(function (k) { if (keep.indexOf(k) < 0) delete S.ans[k]; }); }

  function setErr(input, msg) {
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    var e = document.getElementById(input.id + '-err'); if (e) e.textContent = msg || '';
  }

  // ----- Celular: mismas funciones que la landing actual -----
  function country(iso) { for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i][0] === iso) return COUNTRIES[i]; return null; }
  function rule(iso) { return RULES[iso] || RULES._default; }
  function flag(iso) { return iso.toUpperCase().replace(/./g, function (ch) { return String.fromCodePoint(127397 + ch.charCodeAt(0)); }); }
  // Número nacional limpio: quita el código del país si lo escribieron, ceros iniciales, el 1 de EE. UU., el 15 de Argentina…
  function phoneNational(iso, v) {
    var c = country(iso), code = c ? c[1] : '', r = rule(iso), raw = String(v || ''), d = raw.replace(/\D/g, ''), re = new RegExp(r.re);
    if (code && !RULES[iso] && /^\s*(\+|00)/.test(raw)) { var h = d.replace(/^00/, ''); if (h.indexOf(code) === 0) d = h.slice(code.length); }
    if (code && d.indexOf(code) === 0 && !re.test(d)) { var i = d.slice(code.length).replace(/^0+/, ''); if (re.test(i) || r.fix === 'ar' || r.fix === 'mx') d = i; }
    d = d.replace(/^0+/, '');
    if (r.fix === 'nanp' && d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    if (r.fix === 'mx') { if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1); if (d.length === 12 && /^4[45]/.test(d)) d = d.slice(2); }
    if (r.fix === 'ar') {
      if (d.length === 11 && d.charAt(0) === '9') d = d.slice(1);
      if (d.length === 12) for (var j = 2; j <= 4; j++) if (d.substr(j, 2) === '15') { d = d.slice(0, j) + d.slice(j + 2); break; }
    }
    return d;
  }
  function phoneValid(iso, v) { return new RegExp(rule(iso).re).test(phoneNational(iso, v)); }
  // Agrupa los dígitos mientras escriben: 201 555 0123
  function phoneFormat(iso, v) {
    var s = String(v || ''), d = s.replace(/\D/g, '').slice(0, 15), g = rule(iso).grp || [3, 3, 4], out = [], i = 0, k = 0;
    while (i < d.length) { var n = g[Math.min(k, g.length - 1)]; out.push(d.substr(i, n)); i += n; k++; }
    return (/^\s*\+/.test(s) ? '+' : '') + out.join(' ');
  }
  // Cantidad de dígitos para el mensaje de error («Escribe un celular de 10 dígitos.»)
  function phoneDigits(iso) {
    var r = rule(iso), ex = String(r.ex || '').replace(/\D/g, ''); if (ex) return String(ex.length);
    var m = String(r.re).match(/\{(\d+)(?:,(\d+))?\}\$$/); return m ? (m[2] ? m[1] + '–' + m[2] : m[1]) : '';
  }
  // Como lo recibe el servicio de leads: con +1 el número nacional; el resto, 011 + código (+ prefijo) + número
  function phoneForLead(iso, nat) { var c = country(iso), code = c ? c[1] : ''; return code && code !== '1' && iso !== 'pa' && nat ? '011' + code + (rule(iso).pre || '') + nat : nat; }
  function consentVariant(iso) { return LEAD_CFG.usaCountries.indexOf(iso) > -1 ? 'usa' : 'latam'; }

  // Eventos del formulario: mismos nombres y campos que la actual, para que GTM los lea igual
  var LF_FIELD = { firstName: ['firstname', 1], lastName: ['lastname', 2], emailAddress: ['email', 3], phone: ['telefone', 7] };
  function lf(name, extra) {
    var ev = { event: name, lf_variant: LEAD_CFG.variant, lf_engine: 'quiz-cards', lf_step: LEAD_STEPS.indexOf(S.cur) + 1, lf_step_name: S.cur, lang: LANG };
    for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) ev[k] = extra[k];
    push(ev);
  }
  // '' si el campo está bien; si no, el tipo de error (required, pattern, maxlength, phonemask), como la actual
  function fieldError(f, n) {
    var v = (f[n].value || '').trim();
    if (n === 'firstName' || n === 'lastName') return !v ? 'required' : v.length < 2 ? 'pattern' : v.length > (n === 'firstName' ? 40 : 80) ? 'maxlength' : NAME_RE.test(v) ? '' : 'pattern';
    if (n === 'emailAddress') return !v ? 'required' : v.length > 80 ? 'maxlength' : EMAIL_RE.test(v) ? '' : 'pattern';
    if (n === 'phone') return !v ? 'required' : phoneValid(f.cc.value, v) ? '' : 'phonemask';
    return '';
  }
  function errText(f, n) { return n === 'phone' ? t('err.phone', phoneDigits(f.cc.value)) : t('err.' + n); }

  function bindLead(f) {
    var step = f.getAttribute('data-step'), names = step === 'nombre' ? ['firstName', 'lastName'] : step === 'email' ? ['emailAddress'] : ['phone'];
    names.forEach(function (n) {
      var inp = f[n];
      inp.addEventListener('input', function () {
        if (n === 'phone') { var v = phoneFormat(f.cc.value, inp.value); if (v !== inp.value) inp.value = v; }
        if (inp.getAttribute('aria-invalid') === 'true' && !fieldError(f, n)) setErr(inp, '');
      });
      inp.addEventListener('blur', function () { if (inp.value.trim() && fieldError(f, n)) setErr(inp, errText(f, n)); });
    });
    if (f.cc) f.cc.addEventListener('change', function () {
      var cc = f.cc.value; LEAD = LEAD || {}; LEAD.cc = cc;
      f.phone.placeholder = rule(cc).ex || '';
      if (f.phone.value) f.phone.value = phoneFormat(cc, f.phone.value);
      if (f.phone.getAttribute('aria-invalid') === 'true') setErr(f.phone, fieldError(f, 'phone') ? errText(f, 'phone') : '');
      var c = $('#lead-consent', f); if (c) c.outerHTML = consentHtml('telefono');
      lf('leadform_country_change', { lf_country: cc });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (step === 'telefono') lf('leadform_submit_click');
      var bad = [];
      names.forEach(function (n) {
        var err = fieldError(f, n);
        setErr(f[n], err ? errText(f, n) : '');
        if (err) { bad.push(n); push({ event: 'oe_lead_validation_error', field_name: LF_FIELD[n][0], field_step: LF_FIELD[n][1], error_type: err }); }
      });
      if (bad.length) { lf('leadform_step_error', { lf_error_fields: bad.join(',') }); f[bad[0]].focus(); return; }
      LEAD = LEAD || {};
      names.forEach(function (n) { LEAD[n] = f[n].value.trim(); });
      if (step === 'nombre') { S.firstName = LEAD.firstName; save(); }
      if (step !== 'telefono') { lf('leadform_step_complete'); next(); return; }
      LEAD.cc = f.cc.value; LEAD.marketing = f.marketing.checked;
      var btn = $('button[type=submit]', f);
      btn.disabled = true; $('.lbl', btn).textContent = t('sending'); $('.arr', btn).innerHTML = '<span class="spin" aria-hidden="true"></span>';
      var r = score();
      submitLead(buildPayload(r)).then(function () {
        lf('leadform_submit_success', { lf_lead_op: 'create', lf_country: LEAD.cc, lf_organization: LEAD_CFG.organization });
        push({ event: 'oe_quiz_cards_lead', oe_campaign: LEAD_CFG.slug, oe_quiz_cards_marketing: !!LEAD.marketing, oe_quiz_cards_email: true, lf_country: LEAD.cc });
        S.result = r; S.done = true; saveAttempt(r); save();
        track('complete', { level: r.level, points: r.points, gap: r.gap || 'none', band: r.band, form: r.form, valid: r.valid });
        next();                                          // → «Calculando tu puntaje…»
      }).catch(function () {
        btn.disabled = false; $('.lbl', btn).textContent = t('btn.seeResult'); $('.arr', btn).innerHTML = icon('arrow', 20);
        lf('leadform_submit_error');
        setErr(f.phone, t('err.send'));
      });
    });
  }

  // Mismo cuerpo que la actual envía a https://oe-lead-service-ext.openenglish.com/leads (en «lead»)
  function buildPayload(r) {
    var tr = read(sessionStorage, ATTRIB) || {}, cc = LEAD.cc, nat = phoneNational(cc, LEAD.phone);
    var na = function (v) { return v ? String(v) : null; };
    var userData = {
      isForMe: 'self', formLocation: LEAD_CFG.variant, quizId: LEAD_CFG.slug, quizSid: SID,
      consentVariant: consentVariant(cc), consentVersion: LEAD_CFG.consentVersion, whatsappTips: LEAD.marketing ? 'yes' : 'no',
      quizAnswers: { meta: S.meta, nivel: S.nivel }
    };
    if (tr.utm_placement) userData.utm_placement = tr.utm_placement;
    userData.quizLevel = r.level;
    if (r.gap) userData.quizGap = r.gap;
    userData.quizScoreSource = 'test';
    return {
      lead: {
        acceptWeekendCalls: false, adGroup: na(tr.adgroup), ageRange: { ageRangeId: LEAD_CFG.adultAgeRangeId }, b2bParentAccount: null, channel: null, cityId: null, company: null,
        countryIsoCode: cc, emailAddress: LEAD.emailAddress, experimentCurrentIndex: null, firstName: LEAD.firstName, gclId: na(tr.gclid), kenshooTrackingId: na(tr.k_clickid),
        purchaserId: null, landingPagesCurrentIndex: location.host + location.pathname, lastName: LEAD.lastName, media: null, organization: LEAD_CFG.organization,
        phone: phoneForLead(cc, nat), phoneType: null, source: LEAD_CFG.source, stateId: null, uaUserId: null,
        utmCampaign: na(tr.utm_campaign), utmContent: na(tr.utm_content), utmMedium: na(tr.utm_medium), utmSource: na(tr.utm_source), utmTerm: na(tr.utm_term),
        userData: JSON.stringify(userData)
      },
      // Extra del prototipo (la actual no lo manda): detalle del test e idioma
      test: {
        language: LANG, version: TEST_VERSION, form: r.form, band: r.band, points: r.points, raw: r.raw, rapid: r.rapid, valid: r.valid,
        responses: testIds().map(function (id) { var x = S.ans[id]; return { id: id, answer: x.choice, ok: x.ok, ms: x.ms }; })
      }
    };
  }

  // ===== INTEGRACIÓN PENDIENTE =====
  // Para conectarlo: POST de payload.lead (JSON) a https://oe-lead-service-ext.openenglish.com/leads, como la
  // actual; responde el leadId. Debe devolver una Promise que falle si el envío falla.
  function submitLead(payload) {
    console.info('[Prototipo] Lead que se enviaría (no se envió nada):', payload);
    return new Promise(function (resolve) { setTimeout(resolve, 700); });
  }

  /* ---------------- Cuentas regresivas (como la actual, cada segundo) ---------------- */
  // Próxima clase = la siguiente media hora en punto (:30 o :00); el bono 3 vence hoy a las 23:59:59.
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms) { var s = Math.max(0, Math.floor(ms / 1e3)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); }
  function tick() {
    var now = new Date(), nx = new Date(now), mid = new Date(now), cd, at;
    nx.setSeconds(0, 0); nx.setMinutes(now.getMinutes() < 30 ? 30 : 60);
    mid.setHours(23, 59, 59, 999);
    cd = fmt(nx - now);
    try { at = new Intl.DateTimeFormat(t('locale'), { hour: 'numeric', minute: '2-digit' }).format(nx); } catch (e) { at = pad(nx.getHours()) + ':' + pad(nx.getMinutes()); }
    $$('[data-cd]').forEach(function (el) { el.textContent = cd; });
    $$('[data-next-class]').forEach(function (el) { el.textContent = at; });
    $$('[data-midnight]').forEach(function (el) { el.textContent = fmt(mid - now); });
  }
  function paintToday() {
    try { var d = new Intl.DateTimeFormat(t('locale'), { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()); $$('[data-today]').forEach(function (el) { el.textContent = d; }); } catch (e) { /* sin Intl */ }
    $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* ---------------- País del visitante y teléfono (como la actual) ---------------- */
  // ?country= → cookie «oedc» → geoplugin (4 s máx.). Cambia el nombre del país en la portada y el teléfono.
  var GEO = null, PHONE = CALL.number, COUNTRY_TXT = ($('[data-country]') || {}).textContent || '';
  function paintCountry() {
    var iso = (GEO || LEAD_CFG.defaultCountry).toUpperCase(), name = null;
    try {
      name = new Intl.DisplayNames([t('locale')], { type: 'region', fallback: 'none' }).of(iso);
      if (!name || name.toUpperCase() === iso || /^(EU|EZ|UN|QO|XX|ZZ)$/.test(iso) || /unknown|desconocid|desconhecid/i.test(name)) name = null;
    } catch (e) { name = null; }
    // Sin Intl.DisplayNames: el país del mercado, traducido con i18n.js → page
    if (!name && !GEO) name = (I18N.page[LANG] && I18N.page[LANG][COUNTRY_TXT]) || COUNTRY_TXT;
    if (name) $$('[data-country]').forEach(function (x) { x.textContent = name; });
  }
  function phoneForCountry(iso) {
    if (!CALL.countries) return CALL.number;          // sin lista de la campaña (como la actual de España), el número no cambia
    if (CALL.countries[iso]) return CALL.countries[iso];
    for (var i = 0, xx = null; i < HDR_PHONES.length; i++) { if (HDR_PHONES[i][0] === iso) return HDR_PHONES[i][1]; if (HDR_PHONES[i][0] === 'xx') xx = HDR_PHONES[i][1]; }
    return xx;
  }
  function paintCall() {
    var a = $('#hdr-call');
    a.setAttribute('href', 'tel:' + PHONE.replace(/[^+\d]/g, ''));
    $('[data-call-num]', a).textContent = PHONE;
    a.setAttribute('aria-label', t('call.btn', PHONE));
  }
  function setGeo(iso) {
    iso = String(iso || '').toLowerCase();
    if (!/^[a-z]{2}$/.test(iso)) return;
    GEO = iso; write(sessionStorage, GEO_KEY, iso);
    PHONE = phoneForCountry(iso) || CALL.number;
    paintCountry(); paintCall();
    if (!quiz.hidden && S.cur === 'result') render();
  }
  (function geoInit() {
    var q = (new URLSearchParams(location.search).get('country') || '').toLowerCase(), c = /(?:^|;\s*)oedc=([^;]+)/.exec(document.cookie), saved = read(sessionStorage, GEO_KEY);
    if (/^[a-z]{2}$/.test(q)) return setGeo(q);
    if (c && /^[a-z]{2}$/i.test(decodeURIComponent(c[1]))) return setGeo(decodeURIComponent(c[1]));
    if (saved) return setGeo(saved);
    if (!window.fetch || !window.AbortController) return;
    var ctl = new AbortController(), tmo = setTimeout(function () { ctl.abort(); }, 4000);
    fetch('https://ssl.geoplugin.net/json.gp?k=1f00df80dd2d5128', { signal: ctl.signal, credentials: 'omit' })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(tmo); if (d && d.geoplugin_countryCode) setGeo(d.geoplugin_countryCode); })
      .catch(function () { clearTimeout(tmo); });
  })();

  /* ---------------- Barra «Hola de nuevo» ---------------- */
  // Como la actual: al volver con un resultado guardado en esta sesión; «Continuar» abre el resultado.
  var backbar = $('#backbar');
  function paintBackbar() {
    $('#backbar-txt').textContent = S.firstName ? t('bb.named', S.firstName) : t('bb.anon');
    $('#backbar-btn').textContent = t('bb.btn');
  }
  if (S.done && S.result) backbar.hidden = false;
  $('#backbar-btn').addEventListener('click', function () { backbar.hidden = true; openQuiz(this, 'result'); });

  /* ---------------- Barra fija (móvil) ---------------- */
  // Como la actual: aparece cuando no se ve ningún botón del quiz de la página (y no tapa el test ni el aviso de cookies).
  var sticky = $('#sticky'), ctas = $$('[data-open-quiz]').filter(function (b) { return !b.closest('#sticky,#exit'); }), ctaVis = ctas.map(function () { return true; });
  function updateSticky() {
    var show = ctaVis.indexOf(true) < 0 && quiz.hidden && cookie.hidden;
    sticky.classList.toggle('show', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    $('button', sticky).tabIndex = show ? 0 : -1;
    document.body.classList.toggle('st-on', show);
  }
  if ('IntersectionObserver' in window) {
    var stIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ctaVis[ctas.indexOf(e.target)] = e.isIntersecting; });
      updateSticky();
    }, { rootMargin: '0px 0px -' + Math.max(sticky.offsetHeight, 64) + 'px 0px', threshold: 0 });
    ctas.forEach(function (b) { stIO.observe(b); });
  }

  /* ---------------- Aviso de cookies ---------------- */
  // Como la actual: un texto y un solo botón. TODO: si el equipo usa la CMP oficial, reemplazar este aviso.
  var cookie = $('#cookie');
  function paintCookie() {
    $('#cookie-txt').innerHTML = t('ck.html');                  // texto fijo de i18n.js (con el enlace a la política)
    $('#cookie-ok').textContent = t('ck.ok');
    cookie.setAttribute('aria-label', t('ck.aria'));
  }
  $('#cookie-ok').addEventListener('click', function () {
    var c = { accepted: true, ts: new Date().toISOString(), v: 1 };
    write(localStorage, CONSENT, c);
    cookie.hidden = true; updateSticky();
    window.dispatchEvent(new CustomEvent('oe:consent', { detail: c }));
  });

  /* ---------------- Avisos de actividad (como la actual) ---------------- */
  // Mismos nombres, ciudades y acciones que la actual (i18n.js → toast.people). El primero a los 6 s y luego
  // cada 18 s, 4,5 s a la vista; solo con el quiz cerrado y sin el aviso de cookies ni el de salida. No se repiten
  // en la sesión. OJO: son avisos de ejemplo de la actual (marcados «legal-review» en su código).
  (function activity() {
    var box = $('#ptoast'), KEY = 'oe.campaign.quiz-cards.toasts.' + LEAD_CFG.slug, seen = read(sessionStorage, KEY), n = 0, iv, queue = [];
    if (Object.prototype.toString.call(seen) !== '[object Array]') seen = [];
    t('toast.people').forEach(function (p, i) { if (seen.indexOf(i) < 0) queue.push(i); });
    for (var j = queue.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), tmp = queue[j]; queue[j] = queue[k]; queue[k] = tmp; }
    function show() {
      if (!queue.length) { clearInterval(iv); return; }
      if (!quiz.hidden || !cookie.hidden || !exitBox.hidden) return;
      var i = queue.shift(), p = t('toast.people')[i];
      $('#pt-title').textContent = p.name + ' ' + t('toast.from') + ' ' + p.city;
      $('#pt-sub').textContent = p.action + ' · ' + t('toast.ago').replace('{n}', String(1 + n % 4));
      n++; seen.push(i); write(sessionStorage, KEY, seen);
      box.classList.add('on');
      setTimeout(function () { box.classList.remove('on'); }, 4500);
    }
    setTimeout(show, 6000); iv = setInterval(show, 18000);
  })();

  /* ---------------- Aviso de salida ---------------- */
  // Una sola vez por sesión, cuando el mouse sale por arriba de la ventana (escritorio) o al subir rápido la
  // página (pantallas táctiles). No sale con el test abierto, con resultado o con el aviso de cookies a la vista.
  var exitBox = $('#exit'), EXIT_KEY = 'oe_nivel_sp_orig_exit_v1', exitFrom = null, ups = [];
  function maybeExit(reason) {
    if (!exitBox.hidden || !quiz.hidden || S.done || !cookie.hidden) return;
    try { if (sessionStorage.getItem(EXIT_KEY)) return; sessionStorage.setItem(EXIT_KEY, '1'); } catch (e) { return; }
    exitFrom = document.activeElement;
    $('#ptoast').classList.remove('on');
    exitBox.hidden = false;
    $('[data-exit-cta]', exitBox).focus({ preventScroll: true });
    push({ event: 'oe_quiz_cards_exit', oe_quiz_cards_exit: reason, lang: LANG });
  }
  function closeExit(restore) {
    if (exitBox.hidden) return;
    exitBox.hidden = true;
    if (restore !== false && exitFrom && exitFrom.focus) exitFrom.focus({ preventScroll: true });
  }
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY < 8) maybeExit('exit-intent'); });
  // Mismo umbral que la actual (subir 700 px en menos de 300 ms), medido en esa ventana de tiempo y solo en táctiles
  var touchOnly = window.matchMedia('(hover: none), (pointer: coarse)');
  window.addEventListener('scroll', function () {
    if (!touchOnly.matches) return;
    var y = window.scrollY || window.pageYOffset || 0, now = Date.now(), top = y;
    ups.push([y, now]);
    while (ups.length && now - ups[0][1] > 300) ups.shift();
    ups.forEach(function (p) { if (p[0] > top) top = p[0]; });
    if (top - y > 700 && y > 600) maybeExit('scroll-up');
  }, { passive: true });
  exitBox.addEventListener('click', function (e) { if (e.target === exitBox || e.target.closest('[data-exit-close]')) closeExit(); });

  /* ---------------- Eventos generales ---------------- */
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-quiz]');
    if (o && o.closest('#exit')) { closeExit(false); openQuiz(exitFrom); }
    else if (o) openQuiz(o);
    var l = e.target.closest('[data-lang]');
    if (l) setLang(l.getAttribute('data-lang'), true);
  });
  $('#quiz-close').addEventListener('click', closeQuiz);
  backBtn.addEventListener('click', prev);
  quiz.addEventListener('click', function (e) { if (e.target === quiz) closeQuiz(); });
  document.addEventListener('keydown', function (e) {
    if (!exitBox.hidden) {                                   // aviso de salida: Esc lo cierra y el foco no sale de él
      if (e.key === 'Escape') { closeExit(); return; }
      if (e.key === 'Tab') {
        var xb = $$('button', exitBox);
        if (e.shiftKey && document.activeElement === xb[0]) { e.preventDefault(); xb[xb.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === xb[xb.length - 1]) { e.preventDefault(); xb[0].focus(); }
      }
      return;
    }
    if (quiz.hidden) return;
    if (e.key === 'Escape') { closeQuiz(); return; }
    if (e.key === 'Tab') {                                   // foco atrapado dentro del test
      var f = $$('button:not([disabled]), a[href], input, select, [tabindex="0"]', quiz).filter(function (x) { return x.offsetParent !== null && !x.classList.contains('ghost'); });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------- Inicio ---------------- */
  if (!read(localStorage, CONSENT)) cookie.hidden = false;
  setLang(LANG, false);            // traduce si hace falta y pinta fecha, país, teléfono, cookies y barra «Hola de nuevo»
  updateSticky();
  setInterval(tick, 1000);
})();
