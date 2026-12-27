import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'sidebar';
}

export function PWAInstallButton({ variant = 'default' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [mostrarGuiaIOS, setMostrarGuiaIOS] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'sidebar'
      ? 'w-full flex items-center gap-2.5 px-2.5 h-[34px] rounded-md text-[13px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111315] dark:hover:text-[#F4F5F7] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22] transition-colors cursor-pointer'
      : 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-[34px] rounded-md studio-btn-secondary text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        title="Instalar WebGen en tu dispositivo"
        className={baseClass}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="truncate">Instalar app</span>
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
          className={baseClass}
        >
          <Share className="w-4 h-4 shrink-0" />
          <span className="truncate">Instalar en iOS</span>
        </button>

        {mostrarGuiaIOS && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Instalar WebGen en iPhone o iPad"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => setMostrarGuiaIOS(false)}
          >
            <div
              className="w-full max-w-sm rounded-lg bg-[#FFFFFF] dark:bg-[#141518] border border-[#E4E4E7] dark:border-[#26282D] p-5 shadow-xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[15px] font-semibold text-[#111315] dark:text-[#F4F5F7]">
                  Instalar en iOS
                </h2>
                <button
                  type="button"
                  onClick={() => setMostrarGuiaIOS(false)}
                  aria-label="Cerrar"
                  className="p-1 rounded-md text-[#71717A] hover:bg-[#F4F4F5] dark:hover:bg-[#1C1E22]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-[13px] text-[#52525B] dark:text-[#A1A1AA] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Pulsa <strong className="text-[#111315] dark:text-[#F4F5F7]">Compartir</strong> en Safari.
                </li>
                <li>
                  Elige <strong className="text-[#111315] dark:text-[#F4F5F7]">Añadir a pantalla de inicio</strong>.
                </li>
                <li>
                  Confirma con <strong className="text-[#111315] dark:text-[#F4F5F7]">Añadir</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setMostrarGuiaIOS(false)}
                className="w-full h-[38px] rounded-md studio-btn-primary text-[13px] font-medium"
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
