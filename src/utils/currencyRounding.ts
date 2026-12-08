/**
 * Redondeo Comercial Contable para Basilico POS
 *
 * Reglas de Moneda:
 * - COP (Pesos Colombianos): Los montos a cobrar en COP siempre se redondean al alza
 *   al múltiplo de 1.000 COP más cercano cuando exista cualquier residuo mayor a 0
 *   (ej. 13.000 -> 13.000, 13.200 -> 14.000, 13.500 -> 14.000).
 * - Bs (Bolívares Digitales / Físicos): Se redondean con precisión contable de 2 decimales.
 * - USD / EUR: Se calculan y redondean con 2 decimales.
 *
 * Vueltos (Change Given):
 * - NUNCA se aproximan al alza. En COP se entregan en múltiplos exactos de 1.000 COP a la baja (roundChangeCOP).
 */

export function roundCOP(amountCOP: number): number {
  if (!amountCOP || amountCOP <= 0 || isNaN(amountCOP)) return 0;
  const clean = Math.round(amountCOP * 100) / 100;
  return Math.ceil(clean / 1000) * 1000;
}

export function roundChangeCOP(amountCOP: number): number {
  if (!amountCOP || amountCOP <= 0 || isNaN(amountCOP)) return 0;
  const clean = Math.round(amountCOP * 100) / 100;
  return Math.floor(clean / 1000) * 1000;
}

export function roundBs(amountBs: number): number {
  if (!amountBs || amountBs <= 0 || isNaN(amountBs)) return 0;
  return Math.round(amountBs * 100) / 100;
}

export function roundUSD(amountUSD: number): number {
  if (!amountUSD || amountUSD <= 0 || isNaN(amountUSD)) return 0;
  return Math.round(amountUSD * 100) / 100;
}

export function formatCOP(amountCOP: number): string {
  return roundCOP(amountCOP).toLocaleString('es-CO');
}

export function formatBs(amountBs: number): string {
  return roundBs(amountBs).toFixed(2);
}

export function formatUSD(amountUSD: number): string {
  return roundUSD(amountUSD).toFixed(2);
}
