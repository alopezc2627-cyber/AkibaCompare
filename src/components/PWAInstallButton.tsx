import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'default',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#141413] hover:bg-[#2A2A27] text-white font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          variant === 'compact'
            ? 'min-h-[40px] px-3.5 py-2 text-xs'
            : 'min-h-[44px] px-4 py-2.5 text-xs sm:text-sm'
        }`}
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Instalar app
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCDCD6] hover:border-[#141413] bg-white text-[#141413] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            variant === 'compact'
              ? 'min-h-[40px] px-3.5 py-2 text-xs'
              : 'min-h-[44px] px-4 py-2.5 text-xs sm:text-sm'
          }`}
        >
          <Share className="w-4 h-4" aria-hidden="true" />
          Instalar en iOS
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Instalar AkibaCompare en iPhone o iPad"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E4E4E0] p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-[#141413]">
                  Instalar en iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar instrucciones"
                  className="min-w-[40px] min-h-[40px] -mr-2 -mt-2 flex items-center justify-center rounded-lg text-[#52524E] hover:bg-[#F4F4F0] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#52524E] list-decimal list-inside">
                <li>
                  Pulsa el botón <strong className="text-[#141413]">Compartir</strong> en la
                  barra de Safari.
                </li>
                <li>
                  Desliza hacia abajo y selecciona{' '}
                  <strong className="text-[#141413]">Añadir a pantalla de inicio</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-lg bg-[#141413] text-white text-sm font-medium hover:bg-[#2A2A27] transition-colors cursor-pointer"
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
};
