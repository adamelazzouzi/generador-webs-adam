/**
 * Packs de contenido y esquema por sector (Multi-Nicho v3).
 * Isomórfico: cero dependencias de Node.
 */

export const SECTORES_INFO = {
  talleres: {
    id: 'talleres',
    nombre: 'Talleres y Automoción',
    schemaType: 'AutoRepair',
    textoBotonWhatsapp: 'Pedir cita por WhatsApp',
    textoBotonTelefono: 'Llamar al taller',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería pedir cita o presupuesto.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Atención directa, diagnóstico claro y presupuesto antes de empezar. Valoración media de <strong>${nota} estrellas</strong> basada en ${resenas} reseñas reales en Google.`
        : `Atención directa, diagnóstico claro y presupuesto cerrado antes de empezar cualquier reparación.`,
    contactoCabecera: 'Cuéntanos qué vehículo tienes y qué necesitas. Te atendemos directamente desde el taller.',
    contactoEtiquetaPublico: 'Opiniones reales de conductores',
    pasos: [
      { titulo: '01. Contacto rápido', desc: 'Llamas o escribes contándonos qué le ocurre al vehículo y fijamos hora de entrada.' },
      { titulo: '02. Diagnóstico y presupuesto', desc: 'Revisamos el fallo en el taller y te confirmamos coste aproximado antes de reparar.' },
      { titulo: '03. Entrega explicada', desc: 'Recoges el vehículo probado y con detalle claro de todo lo realizado.' },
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
          { titulo: 'Revisiones y mantenimiento integral', desc: 'Cambios de aceite, filtros, pastillas de freno y puesta a punto recomendada por el fabricante.' },
          { titulo: 'Diagnosis electrónica avanzada', desc: 'Lectura de centralitas, localización precisa de averías y presupuesto claro antes de intervenir.' },
          { titulo: 'Pre-ITV, frenos y neumáticos', desc: 'Comprobación de emisiones, iluminación, suspensión y alineación para superar la ITV sin contratiempos.' },
          { titulo: 'Embrague, distribución y motor', desc: 'Sustitución de kits de distribución, embragues y reparaciones mecánicas con garantía.' },
        ],
        sobreTitulo: 'Mecánica honesta y explicada sin tecnicismos',
        sobreTexto: 'Revisamos cada punto crítico del vehículo y te llamamos antes de cambiar cualquier pieza fuera de presupuesto.',
        sobrePuntos: [
          'Presupuesto previo antes de sustituir cualquier pieza',
          'Mantenimiento preventivo, averías y preparación pre-ITV',
          'Atención directa con el equipo del taller',
        ],
        faqs: [
          { q: '¿Necesito pedir cita previa antes de llevar el coche?', a: 'Recomendamos llamar o escribir antes para darte hora exacta de recepción y evitar esperas.' },
          { q: '¿Dais presupuesto antes de empezar la reparación?', a: 'Sí. Tras la inspección inicial te confirmamos el importe aproximado y los plazos antes de tocar nada.' },
          { q: '¿Hacéis revisión completa pre-ITV?', a: 'Sí, comprobamos frenos, neumáticos, luces, niveles y emisiones para ir con tranquilidad.' },
        ],
      },
      'chapa-pintura': {
        servicios: [
          { titulo: 'Reparación de carrocería y bancada', desc: 'Corrección de golpes, abolladuras y sustitución de paneles ajustando holguras de origen.' },
          { titulo: 'Cabina de pintura e igualación', desc: 'Espectrofotometría para igualar exactamente el código de color y barnices de alta durabilidad.' },
          { titulo: 'Gestión con aseguradoras', desc: 'Tramitación ágil de partes, peritaciones y seguimiento completo con tu compañía de seguros.' },
          { titulo: 'Pulido de faros y estética', desc: 'Recuperación de transparencia en ópticas y eliminación de roces superficiales.' },
        ],
        sobreTitulo: 'Acabados limpios de carrocería y pintura',
        sobreTexto: 'Cuidamos los ajustes de chapa, las transiciones de color en cabina y los tiempos de entrega para dejar tu coche impecable.',
        sobrePuntos: [
          'Cabina presurizada e igualación digital de color',
          'Tramitación directa con todas las aseguradoras',
          'Control de holguras y acabado final revisado',
        ],
        faqs: [
          { q: '¿Trabajáis con todas las compañías de seguros?', a: 'Sí, gestionamos partes con las principales aseguradoras y coordinamos la peritación.' },
          { q: '¿Se nota diferencia de tono en la pintura?', a: 'Utilizamos lectura digital del color original y pintado en cabina para evitar saltos de tono.' },
          { q: '¿Reparáis roces pequeños sin pintar toda la pieza?', a: 'Evaluamos cada daño y proponemos la solución más rápida y ajustada.' },
        ],
      },
      motos: {
        servicios: [
          { titulo: 'Mantenimiento periódico y revisiones', desc: 'Aceite, filtros, kit de arrastre, reglaje y revisión completa por kilometraje.' },
          { titulo: 'Neumáticos y equilibrado de precisión', desc: 'Montaje para scooter, naked, trail o carretera con equilibrado y revisión de válvulas.' },
          { titulo: 'Frenos, horquillas y suspensión', desc: 'Cambio de pastillas, purgado de circuito, retenes y puesta a punto según tu uso.' },
          { titulo: 'Electricidad, batería y pre-ITV', desc: 'Comprobación de carga, alternador, alumbrado y puesta a punto antes de pasar inspección.' },
        ],
        sobreTitulo: 'Especialistas en dos ruedas',
        sobreTexto: 'Tratamos cada moto con precisión, desde mantenimiento diario de scooters urbanos hasta revisiones completas de carretera.',
        sobrePuntos: [
          'Scooters urbanos y motos de carretera o trail',
          'Montaje rápido de neumáticos bajo cita',
          'Revisión eléctrica y preparación pre-ITV',
        ],
        faqs: [
          { q: '¿Atendéis scooters y motos de gran cilindrada?', a: 'Sí, trabajamos tanto scooter de uso diario como motos de carretera y trail.' },
          { q: '¿Cuánta antelación hace falta para cambiar neumáticos?', a: 'Llámanos antes para confirmar medida en stock y cerrar cita en el día.' },
          { q: '¿Realizáis revisión pre-ITV?', a: 'Sí, revisamos ruidos, luces, frenos, neumáticos y holguras antes de tu cita.' },
        ],
      },
      camiones: {
        servicios: [
          { titulo: 'Mantenimiento preventivo de flotas', desc: 'Planificación de revisiones para camiones y vehículos industriales reduciendo paradas.' },
          { titulo: 'Frenado neumático y suspensión', desc: 'Revisión de circuitos de aire, válvulas, ballestas y ejes de carga pesada.' },
          { titulo: 'Diagnosis electrónica industrial', desc: 'Lectura de códigos de avería y sistemas auxiliares para diagnóstico rápido.' },
          { titulo: 'Preparación completa para ITV', desc: 'Puesta a punto integral de frenado, iluminación y seguridad reglamentaria.' },
        ],
        sobreTitulo: 'Respuesta ágil para vehículos industriales',
        sobreTexto: 'Cada hora con un camión parado cuenta. Priorizamos el diagnóstico directo y recambios fiables para devolverte a ruta.',
        sobrePuntos: [
          'Planificación de revisiones para transportistas y flotas',
          'Especialistas en frenado neumático y ballestas',
          'Atención rápida para reducir horas de vehículo parado',
        ],
        faqs: [
          { q: '¿Atendéis flotas de empresas y autónomos?', a: 'Sí, coordinamos mantenimientos programados y urgencias para transportistas.' },
          { q: '¿Se puede concertar hora para no perder la jornada?', a: 'Llámanos para planificar la entrada y preparar el mantenimiento.' },
          { q: '¿Revisáis sistemas neumáticos antes de ITV?', a: 'Sí, comprobamos estanqueidad, frenado y alumbrado completo.' },
        ],
      },
    },
  },

  peluqueria: {
    id: 'peluqueria',
    nombre: 'Peluquería y Estética',
    schemaType: 'HairSalon',
    textoBotonWhatsapp: 'Reservar cita por WhatsApp',
    textoBotonTelefono: 'Llamar al salón',
    mensajeWhatsapp: (nombre) => `Hola, vi la web de ${nombre} y quería consultar disponibilidad para pedir cita.`,
    subtituloHero: (nota, resenas) =>
      resenas > 0
        ? `Asesoramiento personalizado, corte, color cuidado y tiempo real para ti. Valoración de <strong>${nota} estrellas</strong> basada en ${resenas} reseñas reales en Google.`
        : `Asesoramiento personalizado, técnica cuidada y tiempo real para ti en cada cita.`,
    contactoCabecera: 'Escríbenos o llámanos para reservar tu hueco sin esperas y consultar cualquier servicio.',
    contactoEtiquetaPublico: 'Opiniones reales de clientas',
    pasos: [
      { titulo: '01. Reserva sencilla', desc: 'Escribes o llamas para elegir el día y la franja horaria que mejor te encaje.' },
      { titulo: '02. Diagnóstico capilar', desc: 'Valoramos tu tipo de cabello, tono y estilo antes de empezar cualquier servicio.' },
      { titulo: '03. Resultado duradero', desc: 'Sales con un acabado natural pensado para mantenerlo cómodo en casa.' },
    ],
    fotos: {
      peluqueria: [{ hero: 'peluqueria.jpg', secundaria: 'peluqueria-detalle.jpg' }],
      barberia: [{ hero: 'peluqueria.jpg', secundaria: 'peluqueria-detalle.jpg' }],
      estetica: [{ hero: 'peluqueria-detalle.jpg', secundaria: 'peluqueria.jpg' }],
    },
    contenido: {
      peluqueria: {
        servicios: [
          { titulo: 'Corte y asesoramiento de imagen', desc: 'Corte adaptado a tus facciones, textura natural y rutina diaria de peinado.' },
          { titulo: 'Coloración, balayage y matices', desc: 'Mechas integradas, brillo y cobertura respetando la salud de la fibra capilar.' },
          { titulo: 'Hidratación y rituales capilares', desc: 'Tratamientos nutritivos y reconstrucción profunda para devolver suavidad y cuerpo.' },
          { titulo: 'Peinados y eventos', desc: 'Recogidos naturales, ondas y preparación completa para celebraciones.' },
        ],
        sobreTitulo: 'Cuidado capilar sin prisas ni sorpresas',
        sobreTexto: 'Trabajamos con cita previa para dedicar el tiempo necesario a escuchar qué buscas y cuidar cada detalle del acabado.',
        sobrePuntos: [
          'Diagnóstico previo antes de aplicar color o tratamiento',
          'Productos respetuosos y técnicas actuales',
          'Trato cercano y puntualidad en cada cita',
        ],
        faqs: [
          { q: '¿Es necesario pedir cita previa?', a: 'Sí, trabajamos por agenda para atenderte puntual y sin tiempos de espera.' },
          { q: '¿Asesoráis sobre el tono o el corte si no lo tengo claro?', a: 'Por supuesto. Dedicamos unos minutos al inicio a valorar lo que mejor encaja contigo.' },
          { q: '¿Con cuánta antelación conviene reservar para color o eventos?', a: 'Recomendamos reservar con varios días de margen, especialmente para viernes y sábados.' },
        ],
      },
      barberia: {
        servicios: [
          { titulo: 'Corte clásico y degradados', desc: 'Tijera, fade limpio y perfilado preciso adaptado a tu estilo.' },
          { titulo: 'Arreglo y ritual de barba', desc: 'Perfilado con navaja, hidratación y toalla templada para cuidar la piel.' },
          { titulo: 'Combo corte + barba', desc: 'Sesión completa en una sola visita con acabado limpio y duradero.' },
          { titulo: 'Afeitado tradicional y cuidado facial', desc: 'Limpieza suave y productos calmantes para evitar irritaciones.' },
        ],
        sobreTitulo: 'Barbería de precisión y trato directo',
        sobreTexto: 'Cortes bien rematados, puntualidad en tu turno y asesoramiento sencillo para mantener pelo y barba cómodos entre visitas.',
        sobrePuntos: [
          'Turnos puntuales sin colas interminables',
          'Navaja clásica, degradados pulidos y ritual de toalla',
          'Ubicación cómoda y cita rápida por teléfono',
        ],
        faqs: [
          { q: '¿Trabajáis con cita o por orden de llegada?', a: 'Con cita previa aseguras tu hora exacta al instante.' },
          { q: '¿Cuánto dura el servicio de corte y barba?', a: 'Aproximadamente 45 minutos para trabajar ambos detalles con calma.' },
          { q: '¿Aconsejáis productos para casa?', a: 'Sí, solo si lo necesitas para fijación o cuidado de barba.' },
        ],
      },
      estetica: {
        servicios: [
          { titulo: 'Higiene y cuidado facial', desc: 'Limpiezas profundas y protocolos calmantes adaptados a tu tipo de piel.' },
          { titulo: 'Manicura y pedicura cuidada', desc: 'Esmaltado natural o semipermanente con máxima higiene en instrumental.' },
          { titulo: 'Cejas y mirada', desc: 'Diseño de cejas, laminado y lifting de pestañas de acabado natural.' },
          { titulo: 'Bienestar y masajes', desc: 'Sesiones relajantes y descontracturantes en un entorno tranquilo.' },
        ],
        sobreTitulo: 'Un espacio tranquilo para cuidarte',
        sobreTexto: 'Cada sesión empieza escuchando qué necesita tu piel para aplicar el protocolo adecuado con calma y rigor higiénico.',
        sobrePuntos: [
          'Protocolos personalizados según estado de la piel',
          'Cabinas limpias y ambiente relajado',
          'Reserva directa y flexible',
        ],
        faqs: [
          { q: '¿Qué tratamiento me recomendáis para empezar?', a: 'Te orientamos por WhatsApp o teléfono según tu objetivo y sensibilidad de piel.' },
          { q: '¿Con qué frecuencia conviene hacer higiene facial?', a: 'Suele recomendarse cada 4–6 semanas o en cambios de estación.' },
          { q: '¿Trabajáis bajo cita previa?', a: 'Sí, para mantener un ambiente silencioso y dedicar tiempo exclusivo a cada persona.' },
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
        ? `Trabajos limpios, plazos cumplidos y presupuesto detallado sin sorpresas. Valoración media de <strong>${nota} estrellas</strong> basada en ${resenas} reseñas reales en Google.`
        : `Trabajos limpios, plazos cumplidos y presupuesto detallado sin sorpresas desde el primer día.`,
    contactoCabecera: 'Cuéntanos qué necesitas reparar o reformar y te orientamos con plazos y presupuesto.',
    contactoEtiquetaPublico: 'Opiniones reales de clientes',
    pasos: [
      { titulo: '01. Nos cuentas el caso', desc: 'Nos explicas la avería o reforma por teléfono o WhatsApp con unas fotos orientativas.' },
      { titulo: '02. Visita y presupuesto cerrado', desc: 'Revisamos en sitio si hace falta y te damos presupuesto claro por escrito.' },
      { titulo: '03. Ejecución limpia', desc: 'Realizamos el trabajo en fecha acordada dejando la zona recogida y revisada.' },
    ],
    fotos: {
      reformas: [{ hero: 'reformas.jpg', secundaria: 'reformas-detalle.jpg' }],
      fontaneria: [{ hero: 'reformas-detalle.jpg', secundaria: 'reformas.jpg' }],
      electricidad: [{ hero: 'reformas.jpg', secundaria: 'reformas-detalle.jpg' }],
    },
    contenido: {
      reformas: {
        servicios: [
          { titulo: 'Reformas de baños y cocinas', desc: 'Renovación integral de fontanería, alicatados, mobiliario y acabados.' },
          { titulo: 'Albañilería y carpintería', desc: 'Suelos, tabiquería, puertas y remates cuidados hasta el último detalle.' },
          { titulo: 'Pintura y aislamiento', desc: 'Alisado de paredes, pintura plástica lavable y mejora térmica.' },
          { titulo: 'Mantenimiento de viviendas y locales', desc: 'Pequeñas adecuaciones y puesta a punto rápida para entrar a vivir o abrir negocio.' },
        ],
        sobreTitulo: 'Oficio serio, plazos reales y obra limpia',
        sobreTexto: 'Coordinamos cada gremio para evitar retrasos, explicamos las calidades desde el minuto uno y cumplimos el presupuesto pactado.',
        sobrePuntos: [
          'Presupuesto detallado por partidas antes de iniciar',
          'Coordinación completa sin intermediarios ocultos',
          'Limpieza al terminar cada jornada',
        ],
        faqs: [
          { q: '¿Hacéis presupuesto sin compromiso?', a: 'Sí, visitamos la vivienda o local para medir y darte un presupuesto claro.' },
          { q: '¿Trabajáis pequeñas reformas o solo obras completas?', a: 'Atendemos tanto cambios de plato de ducha o cocina como reformas integrales.' },
          { q: '¿Cumplís fechas de entrega?', a: 'Planificamos los materiales antes de entrar para reducir al mínimo los días de obra.' },
        ],
      },
      fontaneria: {
        servicios: [
          { titulo: 'Fugas, grifería y sanitarios', desc: 'Localización de pérdidas, cambio de grifos, cisternas y sustitución de sanitarios.' },
          { titulo: 'Desatascos y desagües', desc: 'Limpieza de tuberías, sifones y bajantes evitando daños en la vivienda.' },
          { titulo: 'Termos, calderas y calefacción', desc: 'Instalación, purgado de radiadores y mantenimiento de circuitos de agua caliente.' },
          { titulo: 'Renovación de tuberías', desc: 'Sustitución de instalaciones antiguas en cobre o multicapa con garantía.' },
        ],
        sobreTitulo: 'Fontanería rápida y sin chapuzas',
        sobreTexto: 'Atendemos tanto urgencias domésticas como instalaciones completas en viviendas y comunidades, siempre con diagnóstico honesto.',
        sobrePuntos: [
          'Materiales homologados de primera calidad',
          'Explicación previa del coste de mano de obra y piezas',
          'Servicio limpio protegiendo muebles y suelos',
        ],
        faqs: [
          { q: '¿Atendéis avisos urgentes por fuga de agua?', a: 'Llámanos por teléfono directamente para valorar el desplazamiento en el día.' },
          { q: '¿Cambiáis bañera por plato de ducha?', a: 'Sí, hacemos el cambio completo incluyendo desagüe, grifería y remate.' },
          { q: '¿Dais orientación aproximada por teléfono?', a: 'Si nos envías una foto por WhatsApp te orientamos al momento.' },
        ],
      },
      electricidad: {
        servicios: [
          { titulo: 'Averías, diferenciales y cuadros', desc: 'Localización de cortes de luz, sustitución de magnetotérmicos y puesta al día.' },
          { titulo: 'Iluminación LED y enchufes', desc: 'Nuevos puntos de luz, tiras LED, tomas de red y renovación de mecanismos.' },
          { titulo: 'Boletines y adecuación normativa', desc: 'Revisión de instalaciones antiguas para cumplir normativa de baja tensión.' },
          { titulo: 'Climatización y puntos de recarga', desc: 'Líneas dedicadas para aire acondicionado, inducción y cargador de vehículo.' },
        ],
        sobreTitulo: 'Seguridad eléctrica y trabajo limpio',
        sobreTexto: 'Revisamos cada circuito con criterio técnico para proteger tu vivienda o local evitando fallos recurrentes y sobrecargas.',
        sobrePuntos: [
          'Cuadros eléctricos ordenados y etiquetados',
          'Material certificado y mediciones de seguridad',
          'Presupuesto claro antes de intervenir',
        ],
        faqs: [
          { q: '¿Qué hago si me salta el diferencial constantemente?', a: 'Llámanos para localizar qué circuito o electrodoméstico provoca la derivación.' },
          { q: '¿Instaláis tomas nuevas sin hacer mucha obra?', a: 'Buscamos siempre el trazado más limpio aprovechando canalizaciones existentes cuando es posible.' },
          { q: '¿Atendéis viviendas y pequeños locales?', a: 'Sí, ambos tipos de instalaciones.' },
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
        ? `Atención cercana, información clara y trato directo. Valoración media de <strong>${nota} estrellas</strong> basada en ${resenas} reseñas reales.`
        : `Atención profesional, claridad en cada servicio y contacto directo sin intermediarios.`,
    contactoCabecera: 'Escríbenos o llámanos para resolver tus dudas o concertar una cita.',
    contactoEtiquetaPublico: 'Opiniones de clientes',
    pasos: [
      { titulo: '01. Primera consulta', desc: 'Nos escribes o llamas explicando qué necesitas y te orientamos rápido.' },
      { titulo: '02. Propuesta clara', desc: 'Definimos alcance, opciones y condiciones por adelantado sin letra pequeña.' },
      { titulo: '03. Atención y seguimiento', desc: 'Ejecutamos el servicio en fecha acordada y resolvemos cualquier duda.' },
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
          { titulo: 'Asesoramiento personalizado', desc: 'Analizamos tu caso para proponerte la solución más práctica y ajustada.' },
          { titulo: 'Servicios principales a medida', desc: 'Trabajo cuidado con plazos claros, comunicación directa y materiales de calidad.' },
          { titulo: 'Atención ágil con cita previa', desc: 'Nos organizamos por franjas para darte atención puntual y sin esperas innecesarias.' },
          { titulo: 'Soporte y seguimiento', desc: 'Estamos disponibles antes y después de cada servicio para resolver cualquier consulta.' },
        ],
        sobreTitulo: 'Trato cercano, criterio profesional y claridad',
        sobreTexto: 'Creemos en hacer bien las cosas desde la primera conversación: tiempos realistas, precios claros y atención directa.',
        sobrePuntos: [
          'Comunicación directa sin centralitas ni formularios eternos',
          'Propuesta detallada antes de empezar cualquier trabajo',
          'Experiencia contrastada con clientes de la zona',
        ],
        faqs: [
          { q: '¿Cómo puedo pedir cita o información?', a: 'Puedes llamarnos o enviarnos un WhatsApp directamente desde esta página y te respondemos lo antes posible.' },
          { q: '¿Trabajáis con presupuesto previo?', a: 'Sí, siempre te detallamos el importe aproximado y los plazos antes de confirmar.' },
          { q: '¿Qué horario de atención tenéis?', a: 'Consulta nuestro horario actualizado en la sección de contacto o escríbenos para confirmar disponibilidad.' },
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

  if (!sf && /(clínic|clinic|dent|fisio|abogad|asesor|estudio|fotograf|restauran|cafeter|gimnas|academia|veterinar|inmobili|psicol)/.test(c)) {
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

