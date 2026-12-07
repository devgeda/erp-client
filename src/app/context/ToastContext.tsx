import { createContext, useContext } from 'react';

export type ToastIntent = 'success' | 'error' | 'warning' | 'info';

export type ToastOptions = {
  intent: ToastIntent;
  title: string;
  body: string;
  subtitle?: string;
};

export const ToastContext = createContext<(options: ToastOptions) => void>(
  () => {}
);

export const useAppToast = () => useContext(ToastContext);
