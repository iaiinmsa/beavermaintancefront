'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URLSECURITY;

// Usuario demo para cuando no hay acceso al servidor
const DEMO_USER = {
  email: 'admin@demo.com',
  password: 'admin123',
};

export default function LoginPage() {
  const router = useRouter();
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState<'email' | 'user'>('email');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ text: string; type: 'error' | 'success' } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    const field = activeTab === 'email' ? email : username;

    if (!field || !password) {
      setMsg({ text: 'Por favor completa todos los campos.', type: 'error' });
      return;
    }

    setIsLoading(true);
    setMsg(null);

    console.log(`${API_URL}/users/login`);

    // --- 1. Intentar con la API real ---
    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: field, password }),
        signal: AbortSignal.timeout(5000), // 5 segundos de timeout
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Respuesta del servidor:', data);
        // Guarda el token si tu API lo devuelve
        if (!data.token) {
        
          localStorage.setItem('name', JSON.stringify(data.user.name));
          localStorage.setItem('useremail', JSON.stringify(data.user.useremail));
           localStorage.setItem('user_roles', JSON.stringify(data.user.user_roles));
          
        }
        setMsg({ text: '✓ Acceso concedido, redirigiendo...', type: 'success' });
        setTimeout(() => router.push('/dashboard'), 1000);
        return;
      } else {
        setMsg({ text: 'Credenciales incorrectas.', type: 'error' });
        return;
      }
    } catch {
      // --- 2. Si falla la red, intentar con usuario demo ---
      const isDemo =
        field === DEMO_USER.email && password === DEMO_USER.password;

      if (isDemo) {
        setMsg({ text: '✓ Modo demo activo, redirigiendo...', type: 'success' });
        setTimeout(() => router.push('/dashboard'), 1000);
      } else {
        setMsg({
          text: `Sin conexión al servidor. Usa demo: ${DEMO_USER.email} / ${DEMO_USER.password}`,
          type: 'error',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 ${isDark ? 'bg-[#0f1117]' : 'bg-slate-100'}`}>
      <div className={`w-full max-w-md rounded-2xl p-10 border transition-colors duration-300 ${isDark ? 'bg-[#1a1d23] border-[#2d313a]' : 'bg-white border-slate-200'}`}>

        {/* Toggle tema */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setIsDark(!isDark)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm border transition-colors ${isDark ? 'border-[#2d313a] text-slate-400 hover:bg-[#2d313a]' : 'border-slate-200 text-slate-500 hover:bg-slate-100'}`}
          >
            {isDark ? '🌙 Oscuro' : '☀️ Claro'}
          </button>
        </div>

        {/* Logo */}
        <div className="w-13 h-13 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-5 p-3">
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>

        <h1 className={`text-center text-xl font-medium mb-1 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          Bienvenido
        </h1>
        <p className={`text-center text-sm mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Sistema de mantenimiento
        </p>

        {/* Tabs */}
        <div className={`flex gap-1.5 p-1 rounded-xl mb-5 ${isDark ? 'bg-[#0f1117]' : 'bg-slate-100'}`}>
          {(['email', 'user'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? 'bg-indigo-500 text-white' : isDark ? 'text-slate-500' : 'text-slate-400'}`}
            >
              {tab === 'email' ? 'Email' : 'Usuario'}
            </button>
          ))}
        </div>

        {/* Campo email o usuario */}
        <div className="mb-4">
          <label className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {activeTab === 'email' ? 'Correo electrónico' : 'Nombre de usuario'}
          </label>
          <input
            type={activeTab === 'email' ? 'email' : 'text'}
            value={activeTab === 'email' ? email : username}
            onChange={(e) => activeTab === 'email' ? setEmail(e.target.value) : setUsername(e.target.value)}
            placeholder={activeTab === 'email' ? 'correo@empresa.com' : 'tu_usuario'}
            className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none border transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${isDark ? 'bg-[#0f1117] border-[#2d313a] text-slate-200 placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'}`}
          />
        </div>

        {/* Contraseña */}
        <div className="mb-4">
          <label className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Contraseña
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              placeholder="••••••••"
              className={`w-full px-4 py-2.5 pr-10 rounded-xl text-sm outline-none border transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${isDark ? 'bg-[#0f1117] border-[#2d313a] text-slate-200 placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'}`}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm ${isDark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {showPass ? '🙈' : '👁️'}
            </button>
          </div>
        </div>

        {/* Recordarme y olvidé contraseña */}
        <div className="flex items-center justify-between mb-5">
          <label className={`flex items-center gap-2 text-xs cursor-pointer ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="accent-indigo-500 w-3.5 h-3.5"
            />
            Recordarme
          </label>
          <button className="text-xs text-indigo-500 hover:text-indigo-400 font-medium">
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        {/* Botón */}
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Verificando...' : 'Iniciar sesión'}
        </button>

        {/* Mensaje */}
        {msg && (
          <p className={`text-center text-xs mt-3 ${msg.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`}>
            {msg.text}
          </p>
        )}
      </div>
    </div>
  );
}