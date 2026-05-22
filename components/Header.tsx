'use client'; 

import { useState, useEffect } from 'react';

export default function Header() {
  // 1. Empezamos asumiendo que NO estamos en el navegador todavía
  const [mounted, setMounted] = useState(false);
  
  // 2. Un estado por defecto fijo (oscuro) para que el servidor no falle
  const [darkMode, setDarkMode] = useState(true);

  // 3. Este efecto SOLO corre en el navegador. Aquí leemos el localStorage
  useEffect(() => {
    setMounted(true); // Ya estamos en el navegador
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      setDarkMode(false);
    }
  }, []);

  // 4. Aplicamos el cambio de clases
  useEffect(() => {
    if (!mounted) return; // Si no ha montado, no hacemos nada

    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode, mounted]);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  return (
    <header className="h-16 bg-white dark:bg-[#1a1d23] border-b border-gray-200 dark:border-[#2d313a] flex items-center justify-between px-8 transition-colors duration-300">
      <h1 className="text-xl font-semibold text-gray-900 dark:text-[#e2e8f0]">Portal</h1>

      <div className="flex items-center space-x-6">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-gray-100 dark:bg-[#2d313a] text-gray-600 dark:text-[#94a3b8] hover:text-[#6366f1] hover:bg-gray-200 dark:hover:bg-[#3f4654] transition-all flex items-center 
          space-x-2 min-w-30 justify-center"
        >
          {/* MAGIA AQUÍ: Mostramos un texto vacío hasta que el navegador tome el control */}
          {mounted ? (
            <>
              <span>{darkMode ? '🌙' : '☀️'}</span>
              <span className="text-sm font-medium">{darkMode ? 'Modo Oscuro' : 'Modo Claro'}</span>
            </>
          ) : (
            <span className="text-sm font-medium opacity-0">Cargando...</span>
          )}
        </button>

        <div className="flex items-center space-x-3 border-l border-gray-200 dark:border-[#2d313a] pl-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900 dark:text-[#e2e8f0]">Admin User</p>
            <p className="text-xs text-gray-500 dark:text-[#94a3b8]">admin@mantenimientos.com</p>
          </div>
          <div className="w-10 h-10 bg-linear-to-br from-[#6366f1] to-[#4f46e5] rounded-full flex items-center justify-center text-white font-bold ring-2 ring-[#6366f1]/20">
            AU
          </div>
        </div>
      </div>
    </header>
  );
}