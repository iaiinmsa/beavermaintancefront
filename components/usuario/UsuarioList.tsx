'use client';

import { useState, useMemo, useEffect } from 'react';
import DeleteConfirmModal from '../ui/DeleteConfirmModal';

export default function UsuarioList({ onEdit }: { onEdit: (u: any) => void }) {
  // Estados de paginación y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  // Cargar datos
  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const response = await fetch(`${API_URL}/usuarios`);
        if (!response.ok) throw new Error('Error al conectar con la API');
        const data = await response.json();
        setUsuarios(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsuarios();
  }, [API_URL]);

  const handleConfirmDelete = async () => {
    if (userToDelete === null) return;
    try {
      const response = await fetch(`${API_URL}/usuarios/${userToDelete}`, {
        method: 'DELETE',
        headers: { 'Accept': '*/*' }
      });

      if (!response.ok) throw new Error('Error al eliminar');

      setUsuarios((prev) => prev.filter((u) => u.id !== userToDelete));
    } catch (error: any) {
      alert(`No se pudo eliminar.\nMotivo: ${error.message}`);
    } finally {
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  // 1. Lógica de Filtros
  const filteredUsuarios = useMemo(() => {
    return usuarios.filter(
      (u) =>
        u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.departamento?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [usuarios, searchTerm]);

  // 2. Lógica de Paginación
  const paginatedUsuarios = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return filteredUsuarios.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsuarios, page]);

  const totalPages = Math.ceil(filteredUsuarios.length / itemsPerPage);

  // --- ESTADO DE CARGA CON SPINNER ANIMADO ---
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-[#94a3b8]">
        <svg className="w-10 h-10 mb-4 animate-spin text-indigo-600 dark:text-[#6366f1]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="font-medium">Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* BARRA DE BÚSQUEDA Y CONTADOR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-[#94a3b8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por nombre o correo..."
            value={searchTerm}
            // Al buscar, regresamos a la página 1 automáticamente
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-xl text-gray-900 dark:text-[#e2e8f0] outline-none focus:ring-2 focus:ring-[#6366f1] transition-all shadow-sm"
          />
        </div>
        <div className="text-sm font-medium text-gray-500 dark:text-[#94a3b8] bg-white dark:bg-[#1a1d23] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#2d313a]">
          Mostrando {paginatedUsuarios.length} de {filteredUsuarios.length}
        </div>
      </div>

      {/* CONTENEDOR DE LA TABLA */}
      <div className="bg-white dark:bg-[#1a1d23] rounded-2xl border border-gray-200 dark:border-[#2d313a] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {filteredUsuarios.length === 0 ? (
            /* ESTADO VACÍO CUANDO NO HAY COINCIDENCIAS */
            <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#1a1d23]">
              <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4 border border-gray-200 dark:border-white/10">
                <svg className="w-10 h-10 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Sin coincidencias</h3>
              <p className="text-gray-500 dark:text-[#94a3b8] mt-2 mb-8 text-center px-4">
                No encontramos usuarios para "<span className="font-semibold text-[#6366f1]">{searchTerm}</span>".
              </p>
              <button
                onClick={() => setSearchTerm('')} 
                className="px-6 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            /* TABLA NORMAL CON DATOS PAGINADOS */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#0f1115] border-b border-gray-200 dark:border-[#2d313a]">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Departamento</th>

                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">ID Central</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-[#2d313a]">
                {paginatedUsuarios.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-gray-50/50 dark:hover:bg-[#2d313a]/30 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900 dark:text-white">{usuario.nombre}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-[#94a3b8]">
                      {usuario.email}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-[#e2e8f0]">
                      {/* Usamos el símbolo ? por si algún usuario no tiene departamento, no se rompa la app */}
                      {usuario.departamento?.nombre || <span className="italic text-gray-500">Sin asignar</span>}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                        {usuario.externoId}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => onEdit?.(usuario)} className="p-2 text-indigo-600 dark:text-[#6366f1] hover:bg-indigo-50 dark:hover:bg-[#6366f1]/10 rounded-lg">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => { setUserToDelete(usuario.id); setIsDeleteModalOpen(true); }} className="p-2 text-red-600 dark:text-[#f43f5e] hover:bg-red-50 dark:hover:bg-[#f43f5e]/10 rounded-lg">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CONTROLES DE PAGINACIÓN */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-[#e2e8f0] bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-lg disabled:opacity-50 transition-all">
            Anterior
          </button>
          <span className="text-sm font-medium text-gray-500 dark:text-[#94a3b8]">
            Página <span className="text-gray-900 dark:text-white">{page}</span> de {totalPages}
          </span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-[#e2e8f0] bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-lg disabled:opacity-50 transition-all">
            Siguiente
          </button>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setUserToDelete(null); }}
        onConfirm={handleConfirmDelete}
        title="Revocar Acceso"
        message="¿Estás seguro de que deseas eliminar este usuario? Perderá acceso a este sistema de mantenimiento."
      />
    </div>
  );
}