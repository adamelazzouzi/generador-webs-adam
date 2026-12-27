import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [mostrarGuiaIOS, setMostrarGuiaIOS] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        title="Instalar WebGen en tu dispositivo"
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Instalar app</span>
        <span className="sm:hidden">App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setMostrarGuiaIOS(true)}
          title="Cómo instalar WebGen en iPhone o iPad"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Share className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Instalar en iOS</span>
          <span className="sm:hidden">App</span>
        </button>

        {mostrarGuiaIOS && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Instalar WebGen en iPhone o iPad"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
            onClick={() => setMostrarGuiaIOS(false)}
          >
            <div
              className="w-full max-w-sm rounded-xl bg-white border border-slate-200 p-5 shadow-xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900">Instalar WebGen en iOS</h2>
                <button
                  type="button"
                  onClick={() => setMostrarGuiaIOS(false)}
                  aria-label="Cerrar"
                  className="p-1 rounded-md text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-slate-600 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Pulsa el botón <strong className="text-slate-900">Compartir</strong> en Safari.
                </li>
                <li>
                  Baja y elige <strong className="text-slate-900">Añadir a pantalla de inicio</strong>.
                </li>
                <li>
                  Confirma pulsando <strong className="text-slate-900">Añadir</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setMostrarGuiaIOS(false)}
                className="w-full min-h-[42px] rounded-md bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
