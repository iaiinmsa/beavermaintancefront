'use client';
import { useState, useRef, useEffect } from 'react';

interface Option {
  id: number;
  nombre: string;
}

interface SearchableSelectProps {
  options: Option[];
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  placeholder?: string;
}

export default function SearchableSelect({ options, value, onChange, placeholder = "Seleccionar..." }: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera del componente
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => 
    opt.nombre.toLowerCase().includes(search.toLowerCase())
  );
  
  const selectedOption = options.find(opt => opt.id === value);

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Caja principal */}
      <div
        className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white flex justify-between items-center cursor-pointer hover:border-[#6366f1] transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="truncate text-sm">{selectedOption ? selectedOption.nombre : placeholder}</span>
        <svg className={`w-4 h-4 text-[#94a3b8] transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </div>

      {/* Menú desplegable con buscador */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-[#1a1d23] border border-[#2d313a] rounded-xl shadow-2xl max-h-64 flex flex-col overflow-hidden">
          {/* Input de búsqueda */}
          <div className="p-2 border-b border-[#2d313a] bg-[#1a1d23]">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input
                type="text"
                className="w-full bg-[#0f1115] border border-[#2d313a] rounded-lg pl-9 pr-3 py-2 text-sm text-white outline-none focus:border-[#6366f1] transition-colors"
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClick={(e) => e.stopPropagation()} 
                autoFocus
              />
            </div>
          </div>
          
          {/* Lista de opciones */}
          <ul className="overflow-y-auto p-1 custom-scrollbar">
            <li
              className="px-3 py-2 text-sm text-[#94a3b8] hover:bg-[#2d313a] hover:text-white cursor-pointer rounded-lg transition-colors"
              onClick={() => { onChange(null); setIsOpen(false); setSearch(''); }}
            >
              -- Ninguno --
            </li>
            {filteredOptions.map(opt => (
              <li
                key={opt.id}
                className={`px-3 py-2 text-sm cursor-pointer rounded-lg transition-colors ${value === opt.id ? 'bg-[#6366f1]/20 text-[#6366f1] font-medium' : 'text-[#e2e8f0] hover:bg-[#2d313a] hover:text-white'}`}
                onClick={() => { onChange(opt.id); setIsOpen(false); setSearch(''); }}
              >
                {opt.nombre}
              </li>
            ))}
            {filteredOptions.length === 0 && (
              <li className="px-3 py-4 text-sm text-[#64748b] text-center">No se encontraron resultados</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}