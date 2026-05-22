'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Departamentos', href: '/dashboard/departments', icon: '🏢' },
    { name: 'Categorías', href: '/dashboard/categories', icon: '📁' },
    { name: 'Ubicaciones', href: '/dashboard/locations', icon: '📍' },
    { name: 'Equipos', href: '/dashboard/equipo', icon: '🛠️' },
    { name: 'Usuarios', href: '/dashboard/usuario', icon: '👥' },
    
  ];

  return (
    <aside className="w-64 bg-white dark:bg-[#1a1d23] border-r border-gray-200 dark:border-[#2d313a] flex flex-col transition-colors duration-300">
      <div className="p-6">
        <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">BeaverMaint</span>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center px-4 py-3 rounded-xl transition-all ${
              pathname === item.href
                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold'
                : 'text-gray-600 dark:text-[#94a3b8] hover:bg-gray-100 dark:hover:bg-[#2d313a]'
            }`}
          >
            <span className="mr-3">{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-[#2d313a]">
        <button className="flex items-center w-full px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl transition-all">
          <span className="mr-3">🚪</span> Salir
        </button>
      </div>
    </aside>
  );
}