import { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

export const STORAGE_KEY_MOBILE_WELCOME = 'webgen-mobile-welcome-v1';

interface MobileInstallWelcomeProps {
  forzarAbierto?: boolean;
  onCerrar: (iniciarTutorial?: boolean) => void;
}

export function MobileInstallWelcome({ forzarAbierto = false, onCerrar }: MobileInstallWelcomeProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (forzarAbierto) {
      setVisible(true);
      return;
    }
    if (typeof window === 'undefined') return;
    const esMovil = window.matchMedia('(max-width: 768px)').matches;
    const yaVisto = window.localStorage.getItem(STORAGE_KEY_MOBILE_WELCOME) === '1';
    const esStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (!esMovil || yaVisto || esStandalone) {
      return;
    }

    const t = window.setTimeout(() => setVisible(true), 420);
    return () => window.clearTimeout(t);
  }, [forzarAbierto]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function cerrar(iniciarTutorial = false) {
    try {
      window.localStorage.setItem(STORAGE_KEY_MOBILE_WELCOME, '1');
    } catch {
      // Sin almacenamiento disponible
    }
    setVisible(false);
    onCerrar(iniciarTutorial);
  }

  async function manejarInstalar() {
    const ok = await install();
    if (ok) {
      cerrar(true);
    }
  }

  if (!visible || (isInstalled && !forzarAbierto)) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instalar WebGen en tu móvil"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      {/* Fondo con entrada suave */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[3px] webgen-fade-in"
        onClick={() => cerrar(false)}
      />

      {/* Hoja móvil animada */}
      <div className="relative w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl bg-[#FFFFFF] dark:bg-[#141518] border-t sm:border border-[#E4E4E7] dark:border-[#26282D] px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl webgen-sheet-up">
        {/* Tirador sutil en móvil */}
        <div
          className="sm:hidden w-10 h-1 rounded-full bg-[#D4D4D8] dark:bg-[#34373E] mx-auto mb-4"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={() => cerrar(false)}
          aria-label="Cerrar bienvenida"
          className="absolute top-4 right-4 w-8 h-8 inline-flex items-center justify-center rounded-md text-[#71717A] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Marca animada limpia */}
        <div className="flex flex-col items-center text-center pt-1 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-[#111315] dark:bg-[#F4F5F7] text-[#FFFFFF] dark:text-[#111315] flex items-center justify-center shadow-lg mb-4 webgen-pop">
            <Smartphone className="w-7 h-7 stroke-[1.8]" />
          </div>

          <div className="text-[11.5px] font-medium text-[#2563EB] dark:text-[#60A5FA] mb-1">
            WebGen Beta · App instalable
          </div>
          <h2 className="text-[19px] font-semibold tracking-tight text-[#111315] dark:text-[#F4F5F7] leading-snug">
            Llévala en tu pantalla de inicio
          </h2>
          <p className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] mt-2 leading-relaxed max-w-[32ch]">
            Se abre a pantalla completa como una app normal, va rápida en móvil y guarda tus pruebas en el propio teléfono.
          </p>
        </div>

        {/* Bloque contextual según plataforma */}
        {isInstallable ? (
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                void manejarInstalar();
              }}
              className="w-full h-[44px] rounded-lg studio-btn-primary text-[14px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              Instalar app ahora
            </button>
          </div>
        ) : isIOS ? (
          <div className="rounded-lg bg-[#FAFAFA] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] p-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B] dark:text-[#A1A1AA]">
              <span className="w-5 h-5 rounded-md bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] flex items-center justify-center shrink-0 text-[11px] font-mono font-semibold text-[#111315] dark:text-[#F4F5F7]">
                1
              </span>
              <span className="pt-0.5 leading-snug">
                Pulsa <strong className="text-[#111315] dark:text-[#F4F5F7] inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Compartir</strong> en la barra inferior de Safari.
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B] dark:text-[#A1A1AA]">
              <span className="w-5 h-5 rounded-md bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] flex items-center justify-center shrink-0 text-[11px] font-mono font-semibold text-[#111315] dark:text-[#F4F5F7]">
                2
              </span>
              <span className="pt-0.5 leading-snug">
                Elige <strong className="text-[#111315] dark:text-[#F4F5F7] inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline" /> Añadir a pantalla de inicio</strong>.
              </span>
            </div>
            <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B] dark:text-[#A1A1AA]">
              <span className="w-5 h-5 rounded-md bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] flex items-center justify-center shrink-0 text-[11px] font-mono font-semibold text-[#111315] dark:text-[#F4F5F7]">
                3
              </span>
              <span className="pt-0.5 leading-snug">
                Confirma arriba en <strong className="text-[#111315] dark:text-[#F4F5F7]">Añadir</strong>.
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-[#FAFAFA] dark:bg-[#1C1E22] border border-[#E4E4E7] dark:border-[#26282D] p-3.5 text-[12.5px] text-[#52525B] dark:text-[#A1A1AA] leading-relaxed text-center">
            En Chrome o Edge abre el menú (<strong className="text-[#111315] dark:text-[#F4F5F7]">⋮</strong>) y pulsa <strong className="text-[#111315] dark:text-[#F4F5F7]">Instalar aplicación</strong> o <strong className="text-[#111315] dark:text-[#F4F5F7]">Añadir a pantalla de inicio</strong>.
          </div>
        )}

        {/* Acciones secundarias */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => cerrar(false)}
            className="h-[40px] rounded-lg studio-btn-secondary text-[13px] font-medium cursor-pointer"
          >
            Ahora no
          </button>
          <button
            type="button"
            onClick={() => cerrar(true)}
            className="h-[40px] rounded-lg border border-[#E4E4E7] dark:border-[#26282D] bg-[#F4F4F5] dark:bg-[#1C1E22] text-[#111315] dark:text-[#F4F5F7] hover:bg-[#E4E4E7] dark:hover:bg-[#26282D] text-[13px] font-medium transition-colors cursor-pointer"
          >
            Ver guía rápida
          </button>
        </div>
      </div>
    </div>
  );
}
