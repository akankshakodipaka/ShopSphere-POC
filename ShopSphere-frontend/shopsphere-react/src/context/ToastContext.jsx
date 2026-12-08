import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Small pop-up messages (top right): toast.success('Saved'), toast.error('Something failed')
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback(id => setToasts(list => list.filter(t => t.id !== id)), []);

  const push = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts(list => [...list, { id, type, message }]);
    setTimeout(() => remove(id), 4000);
  }, [remove]);

  const api = useMemo(() => ({
    success: message => push('success', message),
    error: message => push('error', message)
  }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={'toast ' + t.type} onClick={() => remove(t.id)}>{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
