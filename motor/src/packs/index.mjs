/**
 * Packs de contenido y esquema por sector.
 * Isomórfico: cero dependencias de Node.
 */

export const SECTORES_INFO = {
  talleres: {
    id: 'talleres',
    nombre: 'Talleres y Automoción',
    schemaType: 'AutoRepair',
    textoBotonWhatsapp: 'Pedir cita por WhatsApp',
    textoBotonTelefono: 'Llamar al taller',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería pedir cita o consultar una reparación.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Mecánica, revisiones y averías. Te decimos lo que cuesta antes de tocar el coche. Valoración de <strong>${nota} estrellas</strong> en ${resenas} reseñas de Google.`
        : `Mecánica, revisiones y averías. Te decimos lo que cuesta antes de tocar el coche.`,
    contactoCabecera: 'Dinos qué coche tienes y qué notas. Te respondemos desde el propio taller.',
    contactoEtiquetaPublico: 'Opiniones de clientes',
    pasos: [
      { titulo: '01. Nos cuentas qué le pasa', desc: 'Llámanos o escríbenos por WhatsApp con el modelo y el problema para darte hora.' },
      { titulo: '02. Revisión y presupuesto', desc: 'Miramos el vehículo en el elevador y te llamamos con el importe antes de reparar.' },
      { titulo: '03. Entrega explicada', desc: 'Cuando vienes a recogerlo te enseñamos qué se ha cambiado y cómo ha quedado.' },
    ],
    tarifas: [
      { titulo: 'Revisión básica', precio: 'Desde 89 €', periodo: 'turismo estándar', desc: 'Cambio de aceite y revisión de seguridad.', features: ['Aceite y filtro', 'Revisión de niveles, frenos y neumáticos', 'Aviso si vemos algún desgaste'], destacado: false },
      { titulo: 'Revisión completa', precio: 'Desde 169 €', periodo: 'la más habitual', desc: 'Mantenimiento por kilómetros o antes de viaje.', features: ['Filtros y fluidos principales', 'Lectura de fallos con máquina', 'Repaso pre-ITV incluido'], destacado: true },
      { titulo: 'Averías y presupuestos', precio: 'Sin coste', periodo: 'consulta previa', desc: 'Distribución, embrague, culata o flotas.', features: ['Revisión inicial en taller', 'Presupuesto por escrito', 'Piezas con garantía'], destacado: false },
    ],
    fotos: {
      mecanica: [
        { hero: 'mecanica.jpg', secundaria: 'recepcion.jpg' },
        { hero: 'mecanica-diagnosis.jpg', secundaria: 'mecanica-detalle.jpg' },
        { hero: 'mecanica-alineacion.jpg', secundaria: 'recepcion.jpg' },
        { hero: 'mecanica.jpg', secundaria: 'mecanica-detalle.jpg' },
      ],
      'chapa-pintura': [
        { hero: 'chapa-pintura.jpg', secundaria: 'recepcion.jpg' },
        { hero: 'chapa-pintura.jpg', secundaria: 'mecanica-detalle.jpg' },
      ],
      motos: [
        { hero: 'motos.jpg', secundaria: 'mecanica-detalle.jpg' },
        { hero: 'motos.jpg', secundaria: 'recepcion.jpg' },
      ],
      camiones: [{ hero: 'camiones.jpg', secundaria: 'mecanica-detalle.jpg' }],
    },
    contenido: {
      mecanica: {
        servicios: [
          { titulo: 'Revisiones y cambios de aceite', desc: 'Aceite, filtros, pastillas de freno y puesta a punto según marca y kilometraje.' },
          { titulo: 'Diagnosis electrónica', desc: 'Lectura de centralita para dar con el fallo real antes de cambiar piezas al azar.' },
          { titulo: 'Pre-ITV, frenos y neumáticos', desc: 'Revisamos frenos, luces, neumáticos y gases antes de que vayas a la ITV.' },
          { titulo: 'Embrague, distribución y motor', desc: 'Cambio de kits de distribución, embragues y reparaciones mecánicas con garantía.' },
        ],
        sobreTitulo: 'Te contamos lo que tiene el coche en claro',
        sobreTexto: 'Si sale algo que no estaba previsto, te llamamos antes para que decidas. Sin letra pequeña ni arreglos por nuestra cuenta.',
        sobrePuntos: [
          'Llamada previa antes de cambiar cualquier pieza extra',
          'Mantenimiento diario, averías y repaso pre-ITV',
          'Hablas directamente con quien repara tu coche',
        ],
        faqs: [
          { q: '¿Hace falta pedir cita previa?', a: 'Sí, mejor llámanos o mándanos un WhatsApp para reservarte elevador y no hacerte esperar.' },
          { q: '¿Me avisáis del precio antes de empezar?', a: 'Sí. En cuanto revisamos el coche te decimos el coste aproximado y esperamos tu visto bueno.' },
          { q: '¿Preparáis el coche para la ITV?', a: 'Sí, miramos luces, frenos, ruedas, niveles y humos para que vayas tranquilo.' },
        ],
      },
      'chapa-pintura': {
        servicios: [
          { titulo: 'Golpes y carrocería', desc: 'Sacado de bollos, ajuste de paneles y reparación en bancada cuando hace falta.' },
          { titulo: 'Cabina de pintura', desc: 'Sacamos el código exacto de color del coche para que el tono quede igualado.' },
          { titulo: 'Partes con aseguradoras', desc: 'Nos encargamos del parte, las fotos y la visita del perito de tu seguro.' },
          { titulo: 'Pulido de faros y roces', desc: 'Devolvemos transparencia a los faros mate y quitamos roces de aparcamiento.' },
        ],
        sobreTitulo: 'Chapa y pintura bien rematadas',
        sobreTexto: 'Ajustamos bien las holguras de puertas y paragolpes y trabajamos en cabina para que la pintura no desentone.',
        sobrePuntos: [
          'Cabina presurizada y lectura del color original',
          'Trabajamos con todas las compañías de seguros',
          'Revisión final antes de entregar las llaves',
        ],
        faqs: [
          { q: '¿Trabajáis con mi seguro?', a: 'Sí, tramitamos partes con las principales compañías y coordinamos al perito.' },
          { q: '¿Se nota el cambio de tono al pintar una pieza?', a: 'Leemos el color original del vehículo con espectrofotómetro para igualarlo bien.' },
          { q: '¿Arregláis roces pequeños sin pintar todo el lateral?', a: 'Vemos el daño en persona y te decimos la opción más razonable.' },
        ],
      },
      motos: {
        servicios: [
          { titulo: 'Revisiones periódicas', desc: 'Aceite, filtros, kit de arrastre, frenos y repaso general por kilómetros.' },
          { titulo: 'Neumáticos y equilibrado', desc: 'Montaje y equilibrado para scooter, naked, trail o carretera.' },
          { titulo: 'Frenos y suspensiones', desc: 'Pastillas, purgado de frenos, retenes de horquilla y ajuste de suspensión.' },
          { titulo: 'Batería, luces y pre-ITV', desc: 'Comprobamos carga, alternador, alumbrado y holguras antes de la inspección.' },
        ],
        sobreTitulo: 'Taller de motos para el día a día y carretera',
        sobreTexto: 'Igual cambiamos el aceite de un scooter urbano que preparamos una trail para un viaje largo.',
        sobrePuntos: [
          'Scooters, motos de carretera y trail',
          'Cambio de neumáticos con cita rápida',
          'Repaso eléctrico y pre-ITV',
        ],
        faqs: [
          { q: '¿Arregláis scooters y motos grandes?', a: 'Sí, trabajamos tanto scooter de diario como motos de media y alta cilindrada.' },
          { q: '¿Con cuánto tiempo aviso para cambiar ruedas?', a: 'Llámanos antes para confirmar que tenemos la medida y darte hora.' },
          { q: '¿Hacéis revisión antes de pasar ITV?', a: 'Sí, comprobamos escape, luces, frenos, neumáticos y dirección.' },
        ],
      },
      camiones: {
        servicios: [
          { titulo: 'Mantenimiento de flotas', desc: 'Revisiones programadas para camiones y furgonetas industriales intentando parar lo mínimo.' },
          { titulo: 'Frenos de aire y suspensión', desc: 'Circuitos neumáticos, válvulas, ballestas y ejes de carga pesada.' },
          { titulo: 'Diagnosis industrial', desc: 'Lectura de averías electrónicas y sistemas auxiliares para ir al grano.' },
          { titulo: 'Puesta a punto para ITV', desc: 'Repaso de frenado, iluminación y seguridad antes de pasar la línea.' },
        ],
        sobreTitulo: 'Sabemos lo que cuesta tener un camión parado',
        sobreTexto: 'Priorizamos el diagnóstico directo y recambios fiables para que el vehículo vuelva a carretera cuanto antes.',
        sobrePuntos: [
          'Revisiones planificadas para autónomos y empresas',
          'Experiencia en frenado neumático y ballestas',
          'Comunicación directa con el jefe de taller',
        ],
        faqs: [
          { q: '¿Trabajáis con flotas y autónomos?', a: 'Sí, llevamos mantenimientos periódicos y averías urgentes de transporte.' },
          { q: '¿Podemos fijar hora para perder poco tiempo?', a: 'Llámanos y organizamos la entrada para tener el material listo.' },
          { q: '¿Revisáis los frenos neumáticos para ITV?', a: 'Sí, comprobamos fugas, frenada y alumbrado completo.' },
        ],
      },
    },
  },

  peluqueria: {
    id: 'peluqueria',
    nombre: 'Peluquería y Estética',
    schemaType: 'HairSalon',
    textoBotonWhatsapp: 'Pedir cita por WhatsApp',
    textoBotonTelefono: 'Llamar al salón',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería mirar hueco para pedir cita.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Corte, color y cuidado del cabello sin prisas. Valoración de <strong>${nota} estrellas</strong> en ${resenas} reseñas de Google.`
        : `Corte, color y cuidado del cabello con cita previa y tiempo real para ti.`,
    contactoCabecera: 'Escríbenos o llámanos para mirar día y hora. Así vienes sin esperar.',
    contactoEtiquetaPublico: 'Opiniones de clientas',
    pasos: [
      { titulo: '01. Eliges día y hora', desc: 'Nos escribes por WhatsApp o llamas y te confirmamos el hueco.' },
      { titulo: '02. Miramos qué te va mejor', desc: 'Antes de cortar o dar color vemos tu pelo y hablamos de lo que te resulta cómodo.' },
      { titulo: '03. Acabado natural', desc: 'Salir bien del salón está bien, pero que luego se peine fácil en casa todavía más.' },
    ],
    tarifas: [
      { titulo: 'Corte y peinado', precio: 'Desde 24 €', periodo: 'por visita', desc: 'Para mantener forma o cambiar de largo.', features: ['Charla breve antes de cortar', 'Lavado y corte adaptado a tu pelo', 'Secado natural'], destacado: false },
      { titulo: 'Color y cuidado', precio: 'Desde 68 €', periodo: 'la más pedida', desc: 'Color, mechas o matiz cuidando el pelo.', features: ['Elección de tono según tu base', 'Mechas o color completo', 'Mascarilla hidratante y peinado'], destacado: true },
      { titulo: 'Sesión completa', precio: 'Desde 95 €', periodo: 'eventos o cambio', desc: 'Cuando quieres dedicar una tarde entera.', features: ['Tratamiento de recuperación', 'Corte y color a medida', 'Sin prisas en la agenda'], destacado: false },
    ],
    fotos: {
      peluqueria: [{ hero: 'peluqueria.jpg', secundaria: 'peluqueria-detalle.jpg' }],
      barberia: [{ hero: 'peluqueria.jpg', secundaria: 'peluqueria-detalle.jpg' }],
      estetica: [{ hero: 'peluqueria-detalle.jpg', secundaria: 'peluqueria.jpg' }],
    },
    contenido: {
      peluqueria: {
        servicios: [
          { titulo: 'Corte y peinado', desc: 'Cortes pensados para tu tipo de pelo y para que no te pelees con el secador cada mañana.' },
          { titulo: 'Color, mechas y balayage', desc: 'Tonos naturales, cobertura de cana y mechas integradas para que no crezcan con corte.' },
          { titulo: 'Hidratación y recuperación', desc: 'Tratamientos para pelo seco, teñido o encrespado que devuelven suavidad.' },
          { titulo: 'Recogidos y eventos', desc: 'Ondas, recogidos y peinados para bodas, comuniones o cenas.' },
        ],
        sobreTitulo: 'Un salón tranquilo y sin ir a correr',
        sobreTexto: 'Trabajamos con cita para dedicar el tiempo que toca a cada cabeza y decirte con sinceridad qué queda bien y qué no.',
        sobrePuntos: [
          'Hablamos del tono y el corte antes de empezar',
          'Productos que no castigan el cabello',
          'Puntualidad con tu hora de cita',
        ],
        faqs: [
          { q: '¿Hay que pedir cita previa?', a: 'Sí, así te atendemos a tu hora y no pierdes tiempo esperando.' },
          { q: '¿Me aconsejáis si no tengo claro qué hacerme?', a: 'Claro, lo comentamos al llegar antes de pasar al lavacabezas.' },
          { q: '¿Con cuánta antelación pido cita para mechas o bodas?', a: 'Mejor unos días antes, sobre todo si buscas hueco en viernes o sábado.' },
        ],
      },
      barberia: {
        servicios: [
          { titulo: 'Corte clásico y degradado', desc: 'Tijera, fade limpio y contornos bien marcados.' },
          { titulo: 'Arreglo de barba', desc: 'Perfilado a navaja, recorte parejo y toalla templada.' },
          { titulo: 'Corte y barba', desc: 'Todo en la misma visita en unos 45 minutos.' },
          { titulo: 'Afeitado tradicional', desc: 'Espuma, navaja y producto calmante para piel sensible.' },
        ],
        sobreTitulo: 'Barbería directa y puntual',
        sobreTexto: 'Llegas a tu hora, te sientas y sales con un corte limpio que aguanta bien varias semanas.',
        sobrePuntos: [
          'Agenda puntual sin colas en la puerta',
          'Degradados pulidos, tijera y navaja clásica',
          'Cita rápida por WhatsApp o teléfono',
        ],
        faqs: [
          { q: '¿Atendéis con cita o sin cita?', a: 'Con cita te aseguras el turno exacto; si vienes sin ella te decimos el primer hueco.' },
          { q: '¿Cuánto se tarda en corte y barba?', a: 'Unos 45 minutos para hacerlo bien.' },
          { q: '¿Vendéis productos para la barba?', a: 'Solo si te apetece llevarte algo para casa, sin insistir.' },
        ],
      },
      estetica: {
        servicios: [
          { titulo: 'Limpieza e higiene facial', desc: 'Limpieza profunda e hidratación adaptada a piel seca, mixta o sensible.' },
          { titulo: 'Manicura y pedicura', desc: 'Esmaltado normal o semipermanente con instrumental esterilizado.' },
          { titulo: 'Cejas y pestañas', desc: 'Diseño de cejas, laminado y lifting con resultado natural.' },
          { titulo: 'Masajes y bienestar', desc: 'Masajes relajantes o para descargar espalda y cuello.' },
        ],
        sobreTitulo: 'Un rato de calma para cuidarte',
        sobreTexto: 'Antes de empezar miramos cómo tienes la piel ese día para elegir los productos que mejor te sienten.',
        sobrePuntos: [
          'Tratamiento adaptado a tu tipo de piel',
          'Cabinas limpias y ambiente silencioso',
          'Cambio de cita sencillo por WhatsApp',
        ],
        faqs: [
          { q: '¿Qué me recomendáis si es la primera vez?', a: 'Escríbenos qué te preocupa y te orientamos sobre la sesión más útil.' },
          { q: '¿Cada cuánto se hace una higiene facial?', a: 'Lo habitual es cada mes o mes y medio, o en cambios de estación.' },
          { q: '¿Funcionáis con cita previa?', a: 'Sí, para mantener la calma en cabina y dedicarte la hora entera.' },
        ],
      },
    },
  },

  reformas: {
    id: 'reformas',
    nombre: 'Reformas y Oficios',
    schemaType: 'HomeAndConstructionBusiness',
    textoBotonWhatsapp: 'Pedir presupuesto por WhatsApp',
    textoBotonTelefono: 'Llamar ahora',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería pedir presupuesto para un trabajo.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Obras limpias, fechas cumplidas y presupuesto desglosado antes de empezar. Valoración de <strong>${nota} estrellas</strong> en ${resenas} reseñas de Google.`
        : `Obras limpias, fechas cumplidas y presupuesto desglosado antes de empezar.`,
    contactoCabecera: 'Si quieres, mándanos unas fotos por WhatsApp y te decimos cómo lo vemos y cuánto puede costar.',
    contactoEtiquetaPublico: 'Opiniones de clientes',
    pasos: [
      { titulo: '01. Nos mandas fotos o idea', desc: 'Cuéntanos qué quieres cambiar o reparar por teléfono o WhatsApp.' },
      { titulo: '02. Visita y presupuesto', desc: 'Pasamos a medir y te damos un presupuesto detallado por partidas.' },
      { titulo: '03. Obra limpia y al día', desc: 'Trabajamos en las fechas pactadas y dejamos todo recogido al terminar.' },
    ],
    tarifas: [
      { titulo: 'Arreglo puntual', precio: 'Desde 75 €', periodo: 'aviso local', desc: 'Pequeñas reparaciones o remates en casa.', features: ['Explicación previa del trabajo', 'Materiales fiables', 'Todo recogido al acabar'], destacado: false },
      { titulo: 'Baño, cocina o estancia', precio: 'A medida', periodo: 'presupuesto cerrado', desc: 'Renovación parcial con medición previa.', features: ['Visita y toma de medidas', 'Partidas claras por escrito', 'Fechas realistas de entrega'], destacado: true },
      { titulo: 'Reforma completa', precio: 'Sin compromiso', periodo: 'piso o local', desc: 'Coordinamos todos los gremios contigo.', features: ['Un solo interlocutor en obra', 'Seguimiento paso a paso', 'Garantía de los trabajos'], destacado: false },
    ],
    fotos: {
      reformas: [{ hero: 'reformas.jpg', secundaria: 'reformas-detalle.jpg' }],
      fontaneria: [{ hero: 'reformas-detalle.jpg', secundaria: 'reformas.jpg' }],
      electricidad: [{ hero: 'reformas.jpg', secundaria: 'reformas-detalle.jpg' }],
    },
    contenido: {
      reformas: {
        servicios: [
          { titulo: 'Baños y cocinas', desc: 'Fontanería, alicatado, muebles, sanitarios y remates.' },
          { titulo: 'Albañilería y carpintería', desc: 'Suelos, tabiques, puertas, rodapiés y nivelados.' },
          { titulo: 'Pintura y aislamiento', desc: 'Alisado de gotelé, pintura lavable y mejora térmica.' },
          { titulo: 'Puesta a punto de pisos y locales', desc: 'Arreglos rápidos para entrar a vivir, alquilar o abrir tienda.' },
        ],
        sobreTitulo: 'Oficio de toda la vida y obra recogida',
        sobreTexto: 'Organizamos los materiales antes de entrar para no alargar la obra más de lo necesario y respetar el presupuesto acordado.',
        sobrePuntos: [
          'Presupuesto por partidas antes de mover un ladrillo',
          'Coordinamos gremios sin volverte loco con teléfonos',
          'Protección de suelos y limpieza al acabar cada día',
        ],
        faqs: [
          { q: '¿Venís a medir sin compromiso?', a: 'Sí, pasamos a verlo para darte un presupuesto realista.' },
          { q: '¿Hacéis obras pequeñas o solo reformas enteras?', a: 'Tanto cambiar una bañera por ducha como reformar un piso completo.' },
          { q: '¿Cumplís con la fecha de entrega?', a: 'Sí, pedimos el material antes de arrancar para evitar parones a mitad de obra.' },
        ],
      },
      fontaneria: {
        servicios: [
          { titulo: 'Fugas, grifos y sanitarios', desc: 'Localización de pérdidas, cambio de grifería, cisternas y WC.' },
          { titulo: 'Desatascos y desagües', desc: 'Limpieza de sifones, tuberías y bajantes con el mínimo destrozo.' },
          { titulo: 'Termos y calefacción', desc: 'Instalación de termos eléctricos, purgado y revisión de radiadores.' },
          { titulo: 'Cambio de tuberías', desc: 'Renovación de instalaciones viejas en multicapa o cobre.' },
        ],
        sobreTitulo: 'Fontanería clara y sin chapuzas',
        sobreTexto: 'Tanto para un grifo que gotea como para cambiar toda la instalación de agua de un piso.',
        sobrePuntos: [
          'Materiales homologados que duran años',
          'Te decimos coste de mano de obra y piezas antes de poner nada',
          'Protegemos muebles y dejamos el baño limpio',
        ],
        faqs: [
          { q: '¿Atendéis urgencias por fuga?', a: 'Llámanos directamente por teléfono y vemos si podemos pasarnos en el día.' },
          { q: '¿Cambiáis bañera por plato de ducha?', a: 'Sí, hacemos el cambio completo con desagüe, mampara y remate.' },
          { q: '¿Sirve mandar una foto por WhatsApp?', a: 'Sí, así te damos una idea aproximada antes de ir.' },
        ],
      },
      electricidad: {
        servicios: [
          { titulo: 'Averías y cuadros eléctricos', desc: 'Cortes de luz, cambio de diferenciales y puesta al día de cuadros antiguos.' },
          { titulo: 'Enchufes e iluminación', desc: 'Nuevos puntos de luz, focos LED, tomas de red y cambio de mecanismos.' },
          { titulo: 'Boletines y normativa', desc: 'Revisión y adecuación de instalaciones a baja tensión.' },
          { titulo: 'Aire acondicionado y recarga', desc: 'Líneas independientes para inducción, climatización o cargador de coche.' },
        ],
        sobreTitulo: 'Instalaciones seguras y cuadros ordenados',
        sobreTexto: 'Cada circuito queda bien protegido y etiquetado para evitar saltos constantes de luz o sobrecargas.',
        sobrePuntos: [
          'Cuadros eléctricos limpios y bien identificados',
          'Material certificado y comprobación final',
          'Presupuesto antes de hacer el trabajo',
        ],
        faqs: [
          { q: '¿Qué hago si me salta el diferencial a menudo?', a: 'Llámanos para comprobar qué circuito o aparato está fallando.' },
          { q: '¿Podéis poner enchufes nuevos sin picar toda la pared?', a: 'Siempre buscamos aprovechar tubos existentes cuando se puede.' },
          { q: '¿Trabajáis en viviendas y locales?', a: 'Sí, atendemos pisos, comunidades y pequeños negocios.' },
        ],
      },
    },
  },

  negocio: {
    id: 'negocio',
    nombre: 'Servicios y Comercio Local',
    schemaType: 'LocalBusiness',
    textoBotonWhatsapp: 'Escribir por WhatsApp',
    textoBotonTelefono: 'Llamar ahora',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería hacer una consulta.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Atención directa, precios claros y gente del barrio. Valoración de <strong>${nota} estrellas</strong> en ${resenas} reseñas.`
        : `Atención directa, precios claros y respuesta rápida sin centralitas.`,
    contactoCabecera: 'Llámanos o mándanos un mensaje si quieres preguntar precios, horarios o pedir cita.',
    contactoEtiquetaPublico: 'Opiniones de clientes',
    pasos: [
      { titulo: '01. Nos cuentas qué buscas', desc: 'Por teléfono o WhatsApp, sin formularios largos.' },
      { titulo: '02. Te damos precio y plazo', desc: 'Te explicamos las opciones y lo que cuesta antes de decidir nada.' },
      { titulo: '03. Lo dejamos resuelto', desc: 'Cumplimos la fecha acordada y seguimos disponibles por si surge alguna duda.' },
    ],
    tarifas: [
      { titulo: 'Primera consulta', precio: 'Gratis', periodo: 'sin compromiso', desc: 'Para valorar tu caso y resolver dudas.', features: ['Respuesta directa', 'Orientación clara', 'Presupuesto orientativo'], destacado: false },
      { titulo: 'Servicio habitual', precio: 'A medida', periodo: 'presupuesto cerrado', desc: 'Trabajo completo ajustado a lo que necesitas.', features: ['Condiciones claras por escrito', 'Atención personalizada', 'Seguimiento incluido'], destacado: true },
      { titulo: 'Cuota mensual', precio: 'Flexible', periodo: 'según volumen', desc: 'Si necesitas apoyo continuo cada mes.', features: ['Prioridad de agenda', 'Revisión periódica', 'Contacto directo por WhatsApp'], destacado: false },
    ],
    fotos: {
      general: [
        { hero: 'reformas.jpg', secundaria: 'recepcion.jpg' },
        { hero: 'peluqueria-detalle.jpg', secundaria: 'reformas-detalle.jpg' },
      ],
    },
    contenido: {
      general: {
        servicios: [
          { titulo: 'Asesoramiento directo', desc: 'Miramos tu caso en persona o por teléfono y te recomendamos lo más práctico.' },
          { titulo: 'Trabajo a medida', desc: 'Presupuesto previo, plazos claros y buen acabado.' },
          { titulo: 'Atención con cita', desc: 'Nos organizamos por horas para atenderte sin colas ni prisas.' },
          { titulo: 'Seguimiento después', desc: 'Si te surge una pregunta al cabo de unos días, seguimos al otro lado.' },
        ],
        sobreTitulo: 'Trato cercano y las cosas claras',
        sobreTexto: 'Nos gusta explicar bien cada trabajo, dar fechas realistas y responder cuando nos llamas.',
        sobrePuntos: [
          'Hablas directamente con quien lleva tu caso',
          'Precios claros antes de empezar',
          'Clientes habituales en la zona',
        ],
        faqs: [
          { q: '¿Cómo pido cita o información?', a: 'Llámanos o escríbenos por WhatsApp desde esta página y te contestamos rápido.' },
          { q: '¿Dais presupuesto antes?', a: 'Sí, siempre te decimos el importe aproximado y el plazo antes de confirmar.' },
          { q: '¿Cuál es el horario?', a: 'Lo tienes en la parte de contacto. Si necesitas otra hora, pregúntanos.' },
        ],
      },
    },
  },

  hosteleria: {
    id: 'hosteleria',
    nombre: 'Hostelería y Restauración',
    schemaType: 'Restaurant',
    textoBotonWhatsapp: 'Reservar mesa por WhatsApp',
    textoBotonTelefono: 'Llamar para reservar',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería reservar mesa.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Cocina de mercado, producto de temporada y buen trato en mesa. Valoración de <strong>${nota} estrellas</strong> en ${resenas} reseñas.`
        : `Cocina de mercado, producto de temporada y mesa lista para comer a gusto.`,
    contactoCabecera: 'Llámanos o mándanos un WhatsApp para guardar mesa, avisar de alergias o preguntar por grupos.',
    contactoEtiquetaPublico: 'Opiniones de clientes',
    pasos: [
      { titulo: '01. Dinos cuántos sois', desc: 'Indica día, hora y personas por teléfono o WhatsApp.' },
      { titulo: '02. Confirmamos tu mesa', desc: 'Te guardamos sitio y anotamos alergias o si venís con niños.' },
      { titulo: '03. A comer sin prisas', desc: 'Buen producto, platos recién hechos y sala cómoda.' },
    ],
    tarifas: [
      { titulo: 'Menú del día', precio: 'Desde 14 €', periodo: 'de lunes a viernes', desc: 'Platos caseros que cambian cada semana.', features: ['Primero y segundo a elegir', 'Pan, bebida y postre o café', 'Cocina de diario'], destacado: false },
      { titulo: 'Para compartir', precio: 'Desde 28 €', periodo: 'por persona', desc: 'Ideal para cenas y fines de semana.', features: ['Entrantes al centro', 'Plato principal de temporada', 'Postre o vino opcional'], destacado: true },
      { titulo: 'Grupos y celebraciones', precio: 'A medida', periodo: 'desde 8 personas', desc: 'Cumpleaños, familias y comidas de empresa.', features: ['Menú cerrado pactado antes', 'Opciones sin gluten o veganas', 'Reserva directa por WhatsApp'], destacado: false },
    ],
    fotos: {
      restaurante: [{ hero: 'hosteleria.jpg', secundaria: 'hosteleria-detalle.jpg' }],
      cafeteria: [{ hero: 'hosteleria-detalle.jpg', secundaria: 'hosteleria.jpg' }],
      bar: [{ hero: 'hosteleria.jpg', secundaria: 'hosteleria-detalle.jpg' }],
    },
    contenido: {
      restaurante: {
        servicios: [
          { titulo: 'Carta de temporada', desc: 'Platos hechos al momento con producto fresco y recetas de aquí.' },
          { titulo: 'Menú diario y fin de semana', desc: 'Comidas caseras entre semana y propuestas especiales sábado y domingo.' },
          { titulo: 'Comidas de grupo', desc: 'Mesas largas para cumpleaños, familias o cenas de empresa con menú cerrado.' },
          { titulo: 'Para llevar y terraza', desc: 'Encarga para recoger a la hora que digas o come fuera si el tiempo acompaña.' },
        ],
        sobreTitulo: 'Buena comida y ambiente de verdad',
        sobreTexto: 'Cocinamos con producto fresco cada día, servimos a un ritmo cómodo y atendemos como nos gusta que nos atiendan.',
        sobrePuntos: [
          'Adaptamos platos si tienes alergias o intolerancias',
          'Reserva directa por teléfono o WhatsApp, sin plataformas',
          'Sitio cómodo tanto para diario como para celebraciones',
        ],
        faqs: [
          { q: '¿Conviene reservar mesa?', a: 'Sí, sobre todo viernes, sábados, festivos o si venís en grupo.' },
          { q: '¿Tenéis platos sin gluten o vegetarianos?', a: 'Sí, avísanos al reservar y lo tenemos en cuenta en cocina.' },
          { q: '¿Hacéis menús para grupos?', a: 'Sí, te pasamos dos o tres opciones según cuánta gente seáis.' },
        ],
      },
      cafeteria: {
        servicios: [
          { titulo: 'Café de especialidad', desc: 'Grano recién molido, buena leche y bebidas vegetales.' },
          { titulo: 'Desayunos y brunch', desc: 'Tostadas de pan de obrador, bollería del día y opciones saladas.' },
          { titulo: 'Tartas y meriendas', desc: 'Repostería casera para la tarde o para encargar.' },
          { titulo: 'Para llevar', desc: 'Llévate el café y la tostada recién hechos de camino al trabajo.' },
        ],
        sobreTitulo: 'Buen café desde primera hora',
        sobreTexto: 'Preparamos cada taza al momento con buen pan, repostería hecha aquí y sitio tranquilo para sentarse un rato.',
        sobrePuntos: [
          'Café recién molido y leches vegetales',
          'Pan de verdad y bollería diaria',
          'Mesas cómodas para venir solo o con amigos',
        ],
        faqs: [
          { q: '¿Hasta qué hora tenéis desayunos?', a: 'Toda la mañana, desde que abrimos hasta mediodía.' },
          { q: '¿Tenéis leche sin lactosa o vegetal?', a: 'Sí, de avena, soja y sin lactosa sin cobrar suplemento.' },
          { q: '¿Preparáis todo para llevar?', a: 'Sí, tanto café como tostadas y trozos de tarta.' },
        ],
      },
      bar: {
        servicios: [
          { titulo: 'Tapas y raciones', desc: 'Clásicos de barra y platos para compartir al centro de la mesa.' },
          { titulo: 'Cañas, vinos y vermú', desc: 'Cerveza bien tirada, vinos por copas y referencias de la zona.' },
          { titulo: 'Tardeo y sobremesa', desc: 'Un sitio a gusto para quedar después de trabajar o el fin de semana.' },
          { titulo: 'Mesas para grupos', desc: 'Guarda sitio para un cumpleaños o una cena de picoteo.' },
        ],
        sobreTitulo: 'Barra cercana y raciones de cocina',
        sobreTexto: 'Tapas bien hechas, cañas frías y buen ambiente sin complicaciones.',
        sobrePuntos: [
          'Raciones recién salidas de cocina',
          'Vinos locales y cerveza bien tirada',
          'Reserva de mesa para grupos por WhatsApp',
        ],
        faqs: [
          { q: '¿Guardáis mesa para cenar de raciones?', a: 'Sí, escríbenos o llámanos y te reservamos.' },
          { q: '¿Se pueden celebrar cumpleaños?', a: 'Sí, preparamos picoteo cerrado por persona si lo preferís.' },
          { q: '¿Tenéis terraza?', a: 'Pregúntanos al reservar y te confirmamos mesas fuera.' },
        ],
      },
    },
  },

  salud: {
    id: 'salud',
    nombre: 'Salud y Bienestar',
    schemaType: 'MedicalClinic',
    textoBotonWhatsapp: 'Pedir cita por WhatsApp',
    textoBotonTelefono: 'Llamar a la clínica',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería pedir cita o consultar una duda.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Atención individual, calma en consulta y seguimiento cercano. Valoración de <strong>${nota} estrellas</strong> en ${resenas} reseñas.`
        : `Atención individual, calma en consulta y explicaciones claras en cada visita.`,
    contactoCabecera: 'Dinos qué necesitas y te indicamos el primer hueco disponible.',
    contactoEtiquetaPublico: 'Opiniones de pacientes',
    pasos: [
      { titulo: '01. Pides tu cita', desc: 'Nos llamas o escribes por WhatsApp y buscamos la hora que mejor te venga.' },
      { titulo: '02. Valoramos tu caso', desc: 'Te escuchamos con calma y te explicamos un plan sencillo y realista.' },
      { titulo: '03. Seguimiento real', desc: 'Vamos ajustando las sesiones según cómo te vayas encontrando.' },
    ],
    tarifas: [
      { titulo: 'Primera visita', precio: 'Desde 40 €', periodo: '45–60 min', desc: 'Valoración completa y primeras pautas.', features: ['Escucha sin prisas', 'Explicación clara del caso', 'Recomendaciones para casa'], destacado: false },
      { titulo: 'Sesión individual', precio: 'Desde 48 €', periodo: 'la más habitual', desc: 'Trabajo uno a uno en sala privada.', features: ['Atención dedicada toda la sesión', 'Técnicas adaptadas a cómo estés', 'Control de evolución'], destacado: true },
      { titulo: 'Bono de 5 sesiones', precio: 'Desde 215 €', periodo: 'precio reducido', desc: 'Pensado para recuperaciones o seguimiento.', features: ['Preferencia al elegir hora', 'Revisión de objetivos a mitad del bono', 'Amplia caducidad'], destacado: false },
    ],
    fotos: {
      clinica: [{ hero: 'salud.jpg', secundaria: 'salud-detalle.jpg' }],
      fisioterapia: [{ hero: 'salud.jpg', secundaria: 'salud-detalle.jpg' }],
      dentista: [{ hero: 'salud-detalle.jpg', secundaria: 'salud.jpg' }],
      gimnasio: [{ hero: 'salud.jpg', secundaria: 'recepcion.jpg' }],
    },
    contenido: {
      clinica: {
        servicios: [
          { titulo: 'Primera valoración', desc: 'Consulta tranquila para entender qué te ocurre y qué pasos dar.' },
          { titulo: 'Tratamientos individuales', desc: 'Sesiones adaptadas a tu ritmo, horarios y necesidades reales.' },
          { titulo: 'Revisiones y prevención', desc: 'Control periódico para evitar molestias repetidas.' },
          { titulo: 'Dudas entre consultas', desc: 'Respondemos preguntas sencillas por teléfono o WhatsApp si te hace falta.' },
        ],
        sobreTitulo: 'Profesionalidad sin prisas',
        sobreTexto: 'Nos tomamos el tiempo para escucharte y contarte las cosas en lenguaje normal, en un espacio tranquilo y limpio.',
        sobrePuntos: [
          'Citas puntuales sin salas de espera llenas',
          'Explicaciones claras sin tecnicismos raros',
          'Salas privadas, limpias y accesibles',
        ],
        faqs: [
          { q: '¿Qué tengo que llevar el primer día?', a: 'Si tienes informes o pruebas recientes tráelos; si no, empezamos en la propia consulta.' },
          { q: '¿Cuánto dura una sesión?', a: 'Entre 45 y 60 minutos, según el tipo de tratamiento.' },
          { q: '¿Puedo cambiar la cita si me surge algo?', a: 'Sí, avísanos con 24 horas de margen y buscamos otro hueco.' },
        ],
      },
      fisioterapia: {
        servicios: [
          { titulo: 'Fisioterapia manual y deportiva', desc: 'Contracturas, sobrecargas y lesiones para volver a moverte bien.' },
          { titulo: 'Recuperación y ejercicios', desc: 'Progresión sencilla para retomar deporte o trabajo con seguridad.' },
          { titulo: 'Espalda, cuello y postura', desc: 'Alivio de dolor cervical o lumbar y pautas para el día a día.' },
          { titulo: 'Bonos y seguimiento', desc: 'Control de evolución sesión a sesión sin vender sesiones de más.' },
        ],
        sobreTitulo: 'Recupera movilidad y entiende qué te pasa',
        sobreTexto: 'Combinamos trabajo en camilla con unos pocos ejercicios fáciles para que la mejora aguante fuera de consulta.',
        sobrePuntos: [
          'Sesiones individuales de principio a fin con tu fisio',
          'Ejercicios cortos y asumibles para casa',
          'Enfoque práctico para evitar recaídas',
        ],
        faqs: [
          { q: '¿Hace falta volante médico?', a: 'No, puedes venir directamente y valoramos tu caso.' },
          { q: '¿Llevo ropa cómoda?', a: 'Sí, mejor ropa ligera o de deporte.' },
          { q: '¿Tenéis bonos de varias sesiones?', a: 'Sí, si vas a necesitar seguimiento sale más económico.' },
        ],
      },
      dentista: {
        servicios: [
          { titulo: 'Revisión y limpieza', desc: 'Exploración completa, higiene bucodental y prevención de caries.' },
          { titulo: 'Odontología conservadora', desc: 'Empastes, endodoncias y cuidado para conservar tus piezas.' },
          { titulo: 'Estética dental', desc: 'Blanqueamientos y pequeños retoques con resultado natural.' },
          { titulo: 'Trato familiar', desc: 'Explicaciones sencillas y presupuesto antes de empezar cualquier tratamiento.' },
        ],
        sobreTitulo: 'Dentista cercano y precios claros',
        sobreTexto: 'Sabemos que a mucha gente no le gusta ir al dentista. Vamos despacio, te explicamos cada paso y sabes lo que cuesta antes de sentarte.',
        sobrePuntos: [
          'Presupuesto detallado antes de hacer nada',
          'Paciencia extra si te cuesta venir a consulta',
          'Recordatorios sencillos para revisiones anuales',
        ],
        faqs: [
          { q: '¿Me dais presupuesto en la primera visita?', a: 'Sí, te explicamos las opciones y el precio por escrito.' },
          { q: '¿Atendéis urgencias dentales?', a: 'Llámanos pronto por la mañana e intentamos verte el mismo día.' },
          { q: '¿Cada cuánto conviene una limpieza?', a: 'Normalmente una vez al año o cada seis meses según el estado de tus encías.' },
        ],
      },
      gimnasio: {
        servicios: [
          { titulo: 'Entrenamiento personal', desc: 'Sesiones adaptadas a tu forma física, horarios y objetivo.' },
          { titulo: 'Grupos reducidos', desc: 'Poca gente por clase para poder corregir bien la técnica.' },
          { titulo: 'Fuerza y movilidad', desc: 'Entreno progresivo para encontrarte más fuerte y con menos molestias.' },
          { titulo: 'Seguimiento mensual', desc: 'Ajustamos pesos y ejercicios poco a poco para no estancarse.' },
        ],
        sobreTitulo: 'Entrenar bien sin salas masificadas',
        sobreTexto: 'Un espacio donde te conocen por tu nombre, te corrigen la postura y entrenas a tu nivel sin comparaciones.',
        sobrePuntos: [
          'Valoración inicial de movilidad y forma física',
          'Grupos pequeños con atención real',
          'Horarios de mañana y tarde',
        ],
        faqs: [
          { q: '¿Puedo empezar si llevo tiempo parado?', a: 'Claro, adaptamos los ejercicios y la carga desde tu nivel actual.' },
          { q: '¿Puedo probar una clase antes?', a: 'Sí, escríbenos y te buscamos un hueco de prueba.' },
          { q: '¿Hay permanencia?', a: 'No, cuotas mensuales o bonos flexibles.' },
        ],
      },
    },
  },
};

export function detectarSectorYSubnicho(categoria = '', sectorForzado = '') {
  const c = String(categoria).toLowerCase();
  const sf = String(sectorForzado).toLowerCase();

  if (sf === 'negocio') {
    return { sector: 'negocio', subnicho: 'general' };
  }

  if (sf === 'hosteleria' || (!sf && /(restauran|cafeter|bistr|pizzer|hamburgues|bar\b|tapas|panader|pasteler|brunch|sushi|helader)/.test(c))) {
    if (/(cafeter|cafe\b|café|brunch|panader|pasteler|helader)/.test(c)) return { sector: 'hosteleria', subnicho: 'cafeteria' };
    if (/(bar\b|tapas|taberna|cervecer|vinoteca|coctel)/.test(c)) return { sector: 'hosteleria', subnicho: 'bar' };
    return { sector: 'hosteleria', subnicho: 'restaurante' };
  }

  if (sf === 'salud' || (!sf && /(clínic|clinic|dent|fisio|osteop|psicol|podolog|nutric|gimnas|crossfit|pilates|yoga|entrenad|medicin|veterinar)/.test(c))) {
    if (/(fisio|osteop|rehabilit)/.test(c)) return { sector: 'salud', subnicho: 'fisioterapia' };
    if (/(dent|odont|ortodon)/.test(c)) return { sector: 'salud', subnicho: 'dentista' };
    if (/(gimnas|crossfit|pilates|yoga|entrenad|fitness)/.test(c)) return { sector: 'salud', subnicho: 'gimnasio' };
    return { sector: 'salud', subnicho: 'clinica' };
  }

  if (sf === 'peluqueria' || (!sf && /(peluquer|barber|estetic|estétic|salon de belleza|salón de belleza|uñas|manicura)/.test(c))) {
    if (c.includes('barber')) return { sector: 'peluqueria', subnicho: 'barberia' };
    if (/(estetic|estétic|uñas|manicura|facial|spa)/.test(c)) return { sector: 'peluqueria', subnicho: 'estetica' };
    return { sector: 'peluqueria', subnicho: 'peluqueria' };
  }

  if (sf === 'reformas' || (!sf && /(fontaner|electric|reform|albañil|climatiz|calefacc|carpinter|pintor)/.test(c))) {
    if (c.includes('fontaner')) return { sector: 'reformas', subnicho: 'fontaneria' };
    if (c.includes('electric')) return { sector: 'reformas', subnicho: 'electricidad' };
    return { sector: 'reformas', subnicho: 'reformas' };
  }

  if (!sf && /(abogad|asesor|estudio|fotograf|academia|inmobili)/.test(c)) {
    return { sector: 'negocio', subnicho: 'general' };
  }

  // Por defecto: talleres
  if (c.includes('chapa') || c.includes('pintura') || c.includes('chapist')) return { sector: 'talleres', subnicho: 'chapa-pintura' };
  if (c.includes('moto')) return { sector: 'talleres', subnicho: 'motos' };
  if (c.includes('camion') || c.includes('camión') || c.includes('pesad')) return { sector: 'talleres', subnicho: 'camiones' };
  return { sector: 'talleres', subnicho: 'mecanica' };
}

export function obtenerPack(sector = 'talleres') {
  return SECTORES_INFO[sector] || SECTORES_INFO.talleres;
}

export function obtenerContenidoPack(sector = 'talleres', subnicho = 'mecanica') {
  const pack = obtenerPack(sector);
  const claves = Object.keys(pack.contenido);
  return pack.contenido[subnicho] || pack.contenido[claves[0]];
}

export function obtenerFotosPack(sector = 'talleres', subnicho = 'mecanica', indice = 0) {
  const pack = obtenerPack(sector);
  const claves = Object.keys(pack.fotos);
  const lista = pack.fotos[subnicho] || pack.fotos[claves[0]];
  return lista[indice % lista.length];
}
