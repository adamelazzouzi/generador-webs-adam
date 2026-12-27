import { useEffect, useState } from 'react';

export interface ViewportInfo {
  width: number;
  esMovil: boolean;
  esTablet: boolean;
  esEscritorio: boolean;
}

function leerViewport(): ViewportInfo {
  if (typeof window === 'undefined') {
    return { width: 1280, esMovil: false, esTablet: false, esEscritorio: true };
  }
  const width = window.innerWidth;
  return {
    width,
    esMovil: width < 768,
    esTablet: width >= 768 && width < 1024,
    esEscritorio: width >= 1024,
  };
}

export function useViewport(): ViewportInfo {
  const [info, setInfo] = useState<ViewportInfo>(leerViewport);

  useEffect(() => {
    const actualizar = () => setInfo(leerViewport());
    window.addEventListener('resize', actualizar, { passive: true });
    return () => window.removeEventListener('resize', actualizar);
  }, []);

  return info;
}
