'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

// Definimos los tipos de alertas que podemos tener
type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastContextProps {
  showToast: (type: ToastType, message: string) => void;
}

// Creamos el contexto
const ToastContext = createContext<ToastContextProps | undefined>(undefined);

// Este es el componente que envolverá tu aplicación
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  // Auto-ocultar después de 4 segundos
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <ToastContext.Provider value={{ showToast: (type, message) => setToast({ type, message }) }}>
      {children}
      
      {/* EL DISEÑO FLOTANTE GLOBAL */}
      {toast && (
        <div className={`fixed top-6 right-6 z-9999 px-6 py-4 rounded-xl shadow-2xl border flex items-center gap-3 transition-all animate-fade-in-down ${
          toast.type === 'error' 
            ? 'bg-red-500/10 border-red-500/20 text-red-500 backdrop-blur-md' 
            : toast.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 backdrop-blur-md'
            : toast.type === 'warning'
            ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400 backdrop-blur-md'
            : 'bg-blue-500/10 border-blue-500/20 text-blue-400 backdrop-blur-md'
        }`}>
          {/* Iconos Dinámicos */}
          {toast.type === 'error' && (
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )}
          {toast.type === 'success' && (
            <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )}
          
          <p className="font-medium whitespace-pre-wrap">{toast.message}</p>
          
          <button onClick={() => setToast(null)} className="ml-4 opacity-50 hover:opacity-100 transition-opacity">✕</button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

// Hook personalizado para usarlo fácilmente en cualquier archivo
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast debe ser usado dentro de un ToastProvider');
  return context;
}