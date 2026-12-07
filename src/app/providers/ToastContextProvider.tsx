import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import {
  ToastContext,
  type ToastOptions,
} from '@/app/context/ToastContext.tsx';

type ToastMessage = ToastOptions & { id: number };

const intentStyles: Record<ToastOptions['intent'], string> = {
  success: 'border-l-emerald-500',
  error: 'border-l-destructive',
  warning: 'border-l-amber-500',
  info: 'border-l-primary',
};

const ToastMessageView = ({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}) => {
  useEffect(() => {
    const timeout = window.setTimeout(() => onDismiss(toast.id), 5000);
    return () => window.clearTimeout(timeout);
  }, [onDismiss, toast.id]);

  return (
    <div
      role={toast.intent === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border border-l-4 bg-background p-4 text-foreground shadow-lg ${intentStyles[toast.intent]}`}
    >
      <div className={'min-w-0 flex-1'}>
        <p className={'font-medium'}>{toast.title}</p>
        {toast.body && <p className={'mt-1 text-sm text-muted-foreground'}>{toast.body}</p>}
        {toast.subtitle && (
          <p className={'mt-1 text-xs text-muted-foreground'}>{toast.subtitle}</p>
        )}
      </div>
      <button
        type={'button'}
        className={'rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground'}
        aria-label={'Fechar notificação'}
        onClick={() => onDismiss(toast.id)}
      >
        <X aria-hidden={'true'} className={'size-4'} />
      </button>
    </div>
  );
};

export const ToastContextProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);

  const notify = useCallback((options: ToastOptions) => {
    const id = ++nextId.current;
    setToasts((current) => [...current.slice(-2), { ...options, id }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        role={'region'}
        aria-label={'Notificações'}
        aria-live={'polite'}
        className={'pointer-events-none fixed bottom-4 left-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2'}
      >
        {toasts.map((toast) => (
          <div className={'pointer-events-auto'} key={toast.id}>
            <ToastMessageView toast={toast} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
