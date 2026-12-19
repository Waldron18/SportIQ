import React, { useEffect, useState } from 'react';

// Lightweight replacement for window.alert / window.confirm: styled, non-blocking dialogs.
type DialogRequest =
  | { kind: 'notify'; message: string; tone: 'info' | 'error'; resolve: () => void }
  | { kind: 'confirm'; message: string; resolve: (ok: boolean) => void };

let enqueue: ((req: DialogRequest) => void) | null = null;

export function notify(message: string, tone: 'info' | 'error' = 'info'): Promise<void> {
  return new Promise((resolve) => {
    if (enqueue) enqueue({ kind: 'notify', message, tone, resolve });
    else { console.warn(message); resolve(); }
  });
}

export function notifyError(message: string): Promise<void> {
  return notify(message, 'error');
}

export function confirmDialog(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (enqueue) enqueue({ kind: 'confirm', message, resolve });
    else resolve(window.confirm(message));
  });
}

export const DialogHost: React.FC = () => {
  const [queue, setQueue] = useState<DialogRequest[]>([]);

  useEffect(() => {
    enqueue = (req) => setQueue((q) => [...q, req]);
    return () => { enqueue = null; };
  }, []);

  const current = queue[0];
  if (!current) return null;

  const close = (ok: boolean) => {
    if (current.kind === 'confirm') current.resolve(ok);
    else current.resolve();
    setQueue((q) => q.slice(1));
  };

  const isError = current.kind === 'notify' && current.tone === 'error';
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
        <p className={`text-sm leading-relaxed whitespace-pre-line ${isError ? 'text-red-700 font-semibold' : 'text-slate-700'}`}>
          {current.message}
        </p>
        <div className="flex justify-end gap-2">
          {current.kind === 'confirm' && (
            <button type="button" onClick={() => close(false)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
          )}
          <button type="button" autoFocus onClick={() => close(true)} className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-orange-600 hover:bg-orange-700">
            {current.kind === 'confirm' ? 'Confirm' : 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
};
