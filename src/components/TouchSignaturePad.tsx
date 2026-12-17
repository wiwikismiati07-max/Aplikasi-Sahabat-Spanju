import React, { useRef, useEffect, useState } from 'react';
import { RotateCcw, Check, Lock } from 'lucide-react';

interface TouchSignaturePadProps {
  label: string;
  initialSignature?: string;
  isLocked?: boolean;
  onSave: (dataUrl: string) => void;
  onClear?: () => void;
  canUnlock?: boolean;
  onUnlock?: () => void;
  canLockAgain?: boolean;
  onLockAgain?: () => void;
  lockedLabel?: string;
  lockedNotice?: string;
  unlockLabel?: string;
  clearLabel?: string;
}

export const TouchSignaturePad: React.FC<TouchSignaturePadProps> = ({
  label,
  initialSignature = '',
  isLocked = false,
  onSave,
  onClear,
  canUnlock = false,
  onUnlock,
  canLockAgain = false,
  onLockAgain,
  lockedLabel = 'Terkunci Otomatis (Dilindungi)',
  lockedNotice,
  unlockLabel = 'Buka Kunci TTD (Khusus Operator)',
  clearLabel = 'Hapus Goresan',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(!!initialSignature);

  useEffect(() => {
    setHasDrawn(!!initialSignature);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set resolution for sharp display
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.strokeStyle = '#0f172a'; // Deep navy blue
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // If there's an initial signature, draw it
    if (initialSignature) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = initialSignature;
    }
  }, [initialSignature]);

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isLocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || isLocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL('image/png'));
    }
  };

  const handleClear = () => {
    if (isLocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    if (onClear) onClear();
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span>{label}</span>
        {isLocked ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
            <Lock className="w-3 h-3" /> {lockedLabel}
          </span>
        ) : (
          <span className="text-[11px] text-slate-500">Goreskan jari / stylus / mouse</span>
        )}
      </div>

      <div
        className={`relative border-2 border-dashed rounded-xl overflow-hidden shadow-inner ${
          isLocked
            ? 'border-emerald-300 bg-slate-50/70'
            : 'border-slate-300 bg-white'
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerLeave={stopDrawing}
          style={{ touchAction: 'none' }}
          className={`w-full h-32 ${
            isLocked ? 'pointer-events-none opacity-85 cursor-not-allowed' : 'cursor-crosshair'
          }`}
        />

        {!hasDrawn && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs text-slate-400 select-none">
            {isLocked ? 'Tidak ada tanda tangan tersimpan' : 'Tanda Tangan di Sini'}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
        {!isLocked ? (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {clearLabel}
              </button>
              {canLockAgain && onLockAgain && (
                <button
                  type="button"
                  onClick={onLockAgain}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-semibold transition-colors cursor-pointer"
                >
                  <Lock className="w-3 h-3" /> Kunci Kembali
                </button>
              )}
            </div>
            <span className="text-emerald-600 inline-flex items-center gap-1 text-[11px] font-medium">
              <Check className="w-3.5 h-3.5" /> Tersimpan Otomatis
            </span>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            {lockedNotice && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                <Lock className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                <span>{lockedNotice}</span>
              </span>
            )}
            {canUnlock && onUnlock && (
              <button
                type="button"
                onClick={onUnlock}
                className="inline-flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-300 font-semibold transition-colors cursor-pointer ml-auto"
              >
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>{unlockLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
