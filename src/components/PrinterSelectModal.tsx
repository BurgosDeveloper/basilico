import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { DualPrintersConfig } from '../data/mockData';
import {
  IoClose,
  IoPrintOutline,
  IoRestaurantOutline,
  IoCardOutline,
  IoLayersOutline,
  IoCheckmarkCircle,
  IoAlertCircleOutline,
} from 'react-icons/io5';

interface PrinterSelectModalProps {
  isOpen: boolean;
  title?: string;
  jobDescription?: string;
  defaultTarget?: 'cocina' | 'caja' | 'ambas';
  only80mm?: boolean;
  onClose: () => void;
  onSelectPrinter: (target: 'cocina' | 'caja' | 'ambas') => Promise<void> | void;
}

export const PrinterSelectModal: React.FC<PrinterSelectModalProps> = ({
  isOpen,
  title = 'SELECCIONAR IMPRESORA DE DESTINO',
  jobDescription = '¿A cuál impresora térmica deseas enviar este documento?',
  defaultTarget = 'caja',
  only80mm = false,
  onClose,
  onSelectPrinter,
}) => {
  const { getPrintersConfig } = useApp();
  const [printersConfig, setPrintersConfig] = useState<DualPrintersConfig | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<'cocina' | 'caja' | 'ambas'>(defaultTarget);
  const [isPrinting, setIsPrinting] = useState(false);
  const [error, setError] = useState('');
  const wasOpenRef = useRef(false);
  const getPrintersConfigRef = useRef(getPrintersConfig);
  getPrintersConfigRef.current = getPrintersConfig;

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;

    let cancelled = false;
    setError('');
    setSelectedTarget(defaultTarget);
    void getPrintersConfigRef.current()
      .then((cfg) => {
        if (cancelled) return;
        setPrintersConfig(cfg);
        if (only80mm && cfg) {
          const cocina80 = Boolean(cfg.cocina?.enabled && (cfg.cocina?.paperWidth || '80mm') === '80mm');
          const caja80 = Boolean(cfg.caja?.enabled && (cfg.caja?.paperWidth || '80mm') === '80mm');
          if (defaultTarget === 'caja' && !caja80 && cocina80) setSelectedTarget('cocina');
          else if (defaultTarget === 'cocina' && !cocina80 && caja80) setSelectedTarget('caja');
          else if (defaultTarget === 'ambas' && !(cocina80 && caja80)) {
            if (cocina80) setSelectedTarget('cocina');
            else if (caja80) setSelectedTarget('caja');
          }
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      wasOpenRef.current = false;
    };
  }, [isOpen, defaultTarget, only80mm]);

  if (!isOpen) return null;

  const cocina = printersConfig?.cocina;
  const caja = printersConfig?.caja;
  const cocina80Valid = !only80mm || (Boolean(cocina?.enabled) && (cocina?.paperWidth || '80mm') === '80mm');
  const caja80Valid = !only80mm || (Boolean(caja?.enabled) && (caja?.paperWidth || '80mm') === '80mm');
  const ambasValid = !only80mm || (cocina80Valid && caja80Valid);
  const no80mmAvailable = only80mm && Boolean(printersConfig) && !cocina80Valid && !caja80Valid;
  const isTargetAllowed = (t: 'cocina' | 'caja' | 'ambas') =>
    t === 'cocina' ? cocina80Valid : t === 'caja' ? caja80Valid : ambasValid;

  const handleConfirmWith = async (targetToUse?: 'cocina' | 'caja' | 'ambas') => {
    const target = targetToUse || selectedTarget;
    if (!isTargetAllowed(target)) {
      setError('Esta impresión compacta solo está disponible para impresoras configuradas en papel de 80mm.');
      return;
    }
    setIsPrinting(true);
    setError('');
    try {
      await onSelectPrinter(target);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error al enviar a la impresora seleccionada.');
    } finally {
      setIsPrinting(false);
    }
  };

  const handleConfirm = () => handleConfirmWith();

  const cleanTitle = title.replace(/##+/g, '#');

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in select-none">
      <div className="relative w-full max-w-lg bg-white border-2 border-yellow-400 rounded-3xl p-6 shadow-2xl space-y-5 text-gray-900">
        
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-yellow-100 border border-yellow-400 flex items-center justify-center text-black text-xl font-black shadow-xs">
              <IoPrintOutline />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">{cleanTitle}</h3>
              <p className="text-xs text-gray-600 font-bold">{jobDescription}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-600 hover:text-black transition-colors cursor-pointer"
          >
            <IoClose className="text-xl" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-300 text-red-700 text-xs font-bold flex items-center gap-2">
            <IoAlertCircleOutline className="text-lg text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {no80mmAvailable && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-center gap-2">
            <IoAlertCircleOutline className="text-lg text-amber-700 shrink-0" />
            <span>No hay ninguna impresora activa configurada en 80mm. Ajusta el ancho a 80mm en Impresoras o abre la versión PDF.</span>
          </div>
        )}

        {/* PRINTER OPTIONS */}
        <div className="space-y-3">
          {/* Opción 1: Impresora de Cocina */}
          <button
            type="button"
            disabled={!cocina80Valid}
            onClick={() => cocina80Valid && setSelectedTarget('cocina')}
            onDoubleClick={() => cocina80Valid && void handleConfirmWith('cocina')}
            className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
              !cocina80Valid
                ? 'bg-stone-100 border-gray-200 text-gray-400 opacity-55 cursor-not-allowed'
                : selectedTarget === 'cocina'
                ? 'bg-amber-50 border-yellow-400 text-black shadow-md ring-2 ring-yellow-400 cursor-pointer'
                : 'bg-stone-50 border-gray-200 text-gray-800 hover:border-yellow-400 hover:bg-stone-100 cursor-pointer'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-100 border border-yellow-400 flex items-center justify-center text-black text-xl shadow-xs">
                <IoRestaurantOutline />
              </div>
              <div>
                <div className="font-black text-sm text-gray-900 flex items-center gap-2 flex-wrap">
                  <span>🍳 IMPRESORA DE COCINA</span>
                  {cocina?.enabled ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-xs"></span>
                  ) : (
                    <span className="text-[10px] text-red-600 font-bold">(Deshabilitada)</span>
                  )}
                  {only80mm && (cocina?.paperWidth || '80mm') !== '80mm' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-black">
                      Solo 80mm — configurada en {cocina?.paperWidth}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-gray-600 font-mono font-bold">
                  {cocina?.connectionType === 'usb' ? `USB (${cocina?.usbDeviceName || 'Directo'})` : `${cocina?.host || '192.168.1.200'}:${cocina?.port || 9100}`} ({cocina?.paperWidth || '80mm'})
                </div>
              </div>
            </div>
            {selectedTarget === 'cocina' && cocina80Valid && (
              <IoCheckmarkCircle className="text-2xl text-yellow-600" />
            )}
          </button>

          {/* Opción 2: Impresora de Caja */}
          <button
            type="button"
            disabled={!caja80Valid}
            onClick={() => caja80Valid && setSelectedTarget('caja')}
            onDoubleClick={() => caja80Valid && void handleConfirmWith('caja')}
            className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
              !caja80Valid
                ? 'bg-stone-100 border-gray-200 text-gray-400 opacity-55 cursor-not-allowed'
                : selectedTarget === 'caja'
                ? 'bg-emerald-50 border-emerald-500 text-black shadow-md ring-2 ring-emerald-400 cursor-pointer'
                : 'bg-stone-50 border-gray-200 text-gray-800 hover:border-emerald-400 hover:bg-stone-100 cursor-pointer'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-400 flex items-center justify-center text-emerald-800 text-xl shadow-xs">
                <IoCardOutline />
              </div>
              <div>
                <div className="font-black text-sm text-gray-900 flex items-center gap-2 flex-wrap">
                  <span>💳 IMPRESORA DE CAJA</span>
                  {caja?.enabled ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-xs"></span>
                  ) : (
                    <span className="text-[10px] text-red-600 font-bold">(Deshabilitada)</span>
                  )}
                  {only80mm && (caja?.paperWidth || '80mm') !== '80mm' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-black">
                      Solo 80mm — configurada en {caja?.paperWidth}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-gray-600 font-mono font-bold">
                  {caja?.connectionType === 'usb' ? `USB (${caja?.usbDeviceName || 'POS-58'})` : `${caja?.host || '192.168.1.201'}:${caja?.port || 9100}`} ({caja?.paperWidth || '58mm'})
                </div>
              </div>
            </div>
            {selectedTarget === 'caja' && caja80Valid && (
              <IoCheckmarkCircle className="text-2xl text-emerald-600" />
            )}
          </button>

          {/* Opción 3: Ambas Impresoras */}
          <button
            type="button"
            disabled={!ambasValid}
            onClick={() => ambasValid && setSelectedTarget('ambas')}
            onDoubleClick={() => ambasValid && void handleConfirmWith('ambas')}
            className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
              !ambasValid
                ? 'bg-stone-100 border-gray-200 text-gray-400 opacity-55 cursor-not-allowed'
                : selectedTarget === 'ambas'
                ? 'bg-yellow-100/80 border-yellow-500 text-black shadow-md ring-2 ring-yellow-400 cursor-pointer'
                : 'bg-stone-50 border-gray-200 text-gray-800 hover:border-yellow-400 hover:bg-stone-100 cursor-pointer'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-200 border border-yellow-400 flex items-center justify-center text-black text-xl shadow-xs">
                <IoLayersOutline />
              </div>
              <div>
                <div className="font-black text-sm text-gray-900">
                  🖨️ IMPRIMIR EN AMBAS IMPRESORAS
                </div>
                <div className="text-[11px] text-gray-600 font-bold">
                  {only80mm && !ambasValid
                    ? 'Requiere ambas impresoras habilitadas y en 80mm'
                    : 'Envía el ticket tanto a Cocina como a Caja simultáneamente'}
                </div>
              </div>
            </div>
            {selectedTarget === 'ambas' && ambasValid && (
              <IoCheckmarkCircle className="text-2xl text-yellow-600" />
            )}
          </button>
        </div>

        {/* FOOTER BUTTONS */}
        <div className="pt-3 border-t border-gray-200 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 font-black text-xs transition-colors border border-gray-300 cursor-pointer"
          >
            CANCELAR
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isPrinting || no80mmAvailable || !isTargetAllowed(selectedTarget)}
            className="flex-1 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-black font-black text-xs shadow-md border-2 border-yellow-500 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <IoPrintOutline className="text-base" />
            <span>{isPrinting ? 'IMPRIMIENDO...' : 'CONFIRMAR E IMPRIMIR'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
