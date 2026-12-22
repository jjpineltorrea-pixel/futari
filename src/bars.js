// Iconos claros u oscuros en las barras del móvil según lo que haya debajo.
import { Capacitor, SystemBars } from '@capacitor/core';
const native = Capacitor.isNativePlatform();
const old = +(navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] || 999) < 140; // sin borde a borde: franjas índigo fijas
let base = ['DARK', 'LIGHT'], over = null;
function apply() {
  if (!native) return; const [a, b] = old ? ['DARK', 'DARK'] : over || base;
  SystemBars.setStyle({ style: a, bar: 'StatusBar' }).catch(() => {}); SystemBars.setStyle({ style: b, bar: 'NavigationBar' }).catch(() => {});
}
// 'DARK' = fondo oscuro con iconos claros.
export const bars = (top, bottom) => { base = [top, bottom]; apply(); };
export const barsOver = (top, bottom) => { over = top ? [top, bottom] : null; apply(); };
