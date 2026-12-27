import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Shuffle, X } from 'lucide-react';

export const STORAGE_KEY_TUTORIAL = 'webgen-tutorial-seen-v1';

export type VistaTutorial = 'ejemplos' | 'proyectos' | 'generar' | 'estudio' | 'motor';

interface PasoTutorial {
  id: string;
  vista: VistaTutorial;
  titulo: string;
  texto: string;
  consejo: string;
}

const PASOS: PasoTutorial[] = [
  {
    id: 'bienvenida',
    vista: 'ejemplos',
    titulo: 'Bienvenido a WebGen Beta',
    texto: 'Esta app monta webs completas en el propio navegador, sin cuentas ni registros. Está pensada para probar ideas rápido y enseñarlas desde el móvil o el portátil.',
    consejo: 'En menos de un minuto verás cómo abrir un ejemplo y crear el tuyo.',
  },
  {
    id: 'ejemplos',
    vista: 'ejemplos',
    titulo: '1. Explora los 10 ejemplos',
    texto: 'Aquí tienes diez negocios distintos con colores, tipografías y diseños ya montados. Pulsa "Abrir web" para ver cualquiera a pantalla completa en una pestaña nueva.',
    consejo: 'Si una te gusta, usa "Editar copia" para hacerla tuya y modificarla.',
  },
  {
    id: 'crear',
    vista: 'generar',
    titulo: '2. Crea tu primera web',
    texto: 'En Crear puedes escribir el nombre del negocio, elegir un sector o pegar unas notas rápidas. También tienes "Mezclar estilo" para probar combinaciones al azar.',
    consejo: 'Prueba a cambiar el nombre a algo inventado y mira cómo cambia la vista previa.',
  },
  {
    id: 'estudio',
    vista: 'estudio',
    titulo: '3. Personaliza en el Estudio',
    texto: 'Aquí cambias el diseño general, las 10 paletas (incluidas dos oscuras), las tipografías, los bloques visibles y los textos viendo el resultado al momento.',
    consejo: 'En móvil puedes alternar entre Editor y Vista previa con el selector de arriba.',
  },
  {
    id: 'listo',
    vista: 'ejemplos',
    titulo: 'Todo listo para probar',
    texto: 'Todo lo que hagas se guarda en este dispositivo. Cuando quieras, puedes repetir esta guía o instalar la app desde Ajustes.',
    consejo: '¿Empezamos mezclando una web al azar para ver qué sale?',
  },
];

interface OnboardingTutorialProps {
  abierto: boolean;
  onCambiarVista: (vista: VistaTutorial) => void;
  onCerrar: () => void;
  onSorprendeme: () => void;
  onIrACrear: () => void;
}

export function OnboardingTutorial({
  abierto,
  onCambiarVista,
  onCerrar,
  onSorprendeme,
  onIrACrear,
}: OnboardingTutorialProps) {
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    if (!abierto) return;
    setIndice(0);
    onCambiarVista(PASOS[0].vista);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  useEffect(() => {
    if (!abierto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrarYGuardar();
      if (e.key === 'ArrowRight') irSiguiente();
      if (e.key === 'ArrowLeft') irAnterior();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, indice]);

  if (!abierto) return null;

  const paso = PASOS[indice];
  const esPrimero = indice === 0;
  const esUltimo = indice === PASOS.length - 1;
  const progreso = ((indice + 1) / PASOS.length) * 100;

  function cerrarYGuardar() {
    try {
      window.localStorage.setItem(STORAGE_KEY_TUTORIAL, '1');
    } catch {
      // Sin almacenamiento disponible
    }
    onCerrar();
  }

  function irPaso(nextIdx: number) {
    const clamped = Math.max(0, Math.min(PASOS.length - 1, nextIdx));
    setIndice(clamped);
    onCambiarVista(PASOS[clamped].vista);
  }

  function irSiguiente() {
    if (esUltimo) {
      cerrarYGuardar();
      return;
    }
    irPaso(indice + 1);
  }

  function irAnterior() {
    if (esPrimero) return;
    irPaso(indice - 1);
  }

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={`Guía rápida: paso ${indice + 1} de ${PASOS.length}`}
      className="fixed z-40 inset-x-3 sm:inset-x-auto sm:right-6 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-6 sm:w-[368px] webgen-sheet-up"
    >
      <div className="bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] rounded-xl shadow-2xl overflow-hidden">
        {/* Barra de progreso limpia */}
        <div className="h-[3px] w-full bg-[#F4F4F5] dark:bg-[#1C1E22]">
          <div
            className="h-full bg-[#111315] dark:bg-[#F4F5F7] transition-[width] duration-200"
            style={{ width: `${progreso}%` }}
          />
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11.5px] font-mono tabular-nums text-[#71717A] dark:text-[#848894] mb-1">
                Paso {indice + 1} / {PASOS.length}
              </div>
              <h2 className="text-[15px] font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7] leading-snug">
                {paso.titulo}
              </h2>
            </div>
            <button
              type="button"
              onClick={cerrarYGuardar}
              aria-label="Cerrar guía"
              className="w-7 h-7 inline-flex items-center justify-center rounded-md text-[#71717A] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
            {paso.texto}
          </p>

          <p className="text-[12px] text-[#2563EB] dark:text-[#60A5FA] bg-[#F4F4F5]/70 dark:bg-[#1C1E22] rounded-md px-3 py-2 leading-snug">
            {paso.consejo}
          </p>

          {esUltimo ? (
            <div className="pt-1 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  cerrarYGuardar();
                  onSorprendeme();
                }}
                className="w-full h-[38px] rounded-md studio-btn-primary text-[13px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 shrink-0" />
                Probar una al azar
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    cerrarYGuardar();
                    onIrACrear();
                  }}
                  className="h-[36px] rounded-md studio-btn-secondary text-[12.5px] font-medium cursor-pointer"
                >
                  Ir a Crear
                </button>
                <button
                  type="button"
                  onClick={cerrarYGuardar}
                  className="h-[36px] rounded-md studio-btn-secondary text-[12.5px] font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  Finalizar
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-1 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={cerrarYGuardar}
                className="text-[12px] font-medium text-[#71717A] dark:text-[#848894] hover:text-[#111315] dark:hover:text-[#F4F5F7] cursor-pointer"
              >
                Saltar
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={esPrimero}
                  onClick={irAnterior}
                  aria-label="Paso anterior"
                  className="h-[34px] px-2.5 rounded-md studio-btn-secondary inline-flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={irSiguiente}
                  className="h-[34px] px-3.5 rounded-md studio-btn-primary text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{esPrimero ? 'Empezar' : 'Siguiente'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
