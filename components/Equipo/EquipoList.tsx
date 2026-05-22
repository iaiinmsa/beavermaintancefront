'use client';

import { useState, useMemo } from 'react';
import DeleteConfirmModal from '../ui/DeleteConfirmModal';
import { Equipo } from '@/app/types/Equipo';

interface EquipoListProps {
  equipos: Equipo[];
  isLoading: boolean;
  onEdit?: (equipo: Equipo) => void;
  onDelete?: (id: number) => void;
}

export default function EquipoList({ equipos, isLoading, onEdit, onDelete }: EquipoListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [equipoToDelete, setEquipoToDelete] = useState<number | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  const handleConfirmDelete = async () => {
    if (equipoToDelete === null) return;
    try {
      const response = await fetch(`${API_URL}/equipos/${equipoToDelete}`, {
        method: 'DELETE',
        headers: { Accept: '*/*' },
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Código ${response.status}: ${errorText}`);
      }
      onDelete?.(equipoToDelete);
    } catch (error: any) {
      console.error('Error al eliminar:', error);
      alert(`No se pudo eliminar el activo.\n\nMotivo: ${error.message}`);
    } finally {
      setIsDeleteModalOpen(false);
      setEquipoToDelete(null);
    }
  };

  const filteredEquipos = useMemo(() => {
    return equipos.filter((e) => {
      const term = searchTerm.toLowerCase();
      return (
        e.nombre.toLowerCase().includes(term) ||
        (e.numeroSerie && e.numeroSerie.toLowerCase().includes(term)) ||
        (e.modelo && e.modelo.toLowerCase().includes(term)) ||
        e.tipo.toLowerCase().includes(term)
      );
    });
  }, [equipos, searchTerm]);

  const paginatedEquipos = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredEquipos.slice(start, start + itemsPerPage);
  }, [filteredEquipos, page]);

  const totalPages = Math.ceil(filteredEquipos.length / itemsPerPage);

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case 'OPERATIVO':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">Operativo</span>;
      case 'MANTENIMIENTO':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">Mantenimiento</span>;
      case 'FUERA_SERVICIO':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-400 border border-red-200 dark:border-red-500/20">Fuera de Servicio</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 dark:bg-gray-500/10 dark:text-gray-400">{estado}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-[#94a3b8]">
        <svg className="w-10 h-10 mb-4 animate-spin text-indigo-600 dark:text-[#6366f1]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="font-medium">Cargando catálogo de activos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-[#94a3b8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar por nombre, serie o modelo..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-xl text-gray-900 dark:text-[#e2e8f0] placeholder-gray-400 dark:placeholder-[#94a3b8] focus:border-indigo-500 dark:focus:border-[#6366f1] focus:ring-1 focus:ring-indigo-500 outline-none transition-all shadow-sm"
          />
        </div>
        <div className="text-sm font-medium text-gray-500 dark:text-[#94a3b8] bg-white dark:bg-[#1a1d23] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#2d313a]">
          Mostrando {paginatedEquipos.length} de {filteredEquipos.length}
        </div>
      </div>

      <div className="bg-white dark:bg-[#1a1d23] rounded-2xl border border-gray-200 dark:border-[#2d313a] overflow-hidden shadow-sm transition-colors">
        <div className="overflow-x-auto">
          {filteredEquipos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4 border border-gray-200 dark:border-white/10">
                <svg className="w-10 h-10 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Sin activos</h3>
              <p className="text-gray-500 dark:text-[#94a3b8] mt-2 mb-8 text-center max-w-xs">
                No encontramos activos que coincidan con <span className="font-semibold text-indigo-500">"{searchTerm}"</span>.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#0f1115] border-b border-gray-200 dark:border-[#2d313a]">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Activo</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Categoría / Tipo</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Modelo y Serie</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-[#2d313a]">
                {paginatedEquipos.map((equipo) => (
                  <tr key={equipo.id} className="hover:bg-gray-50/50 dark:hover:bg-[#2d313a]/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        {equipo.imagenUrl ? (
                          <img src={equipo.imagenUrl} alt={equipo.nombre} className="h-10 w-10 rounded-lg object-cover border border-[#2d313a]" />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-[#2d313a] flex items-center justify-center text-gray-400 border border-gray-200 dark:border-[#3f4451]">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white">{equipo.nombre}</div>
                          <div className="text-xs text-gray-500 dark:text-[#94a3b8]">ID: #{equipo.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 dark:text-[#e2e8f0]">{equipo.tipo}</div>
                      {equipo.area && <div className="text-xs text-gray-500 dark:text-[#94a3b8]">Área: {equipo.area}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 dark:text-[#e2e8f0] truncate max-wxs">{equipo.modelo || 'Sin modelo'}</div>
                      <div className="text-xs text-gray-500 dark:text-[#94a3b8] font-mono">{equipo.numeroSerie || 'S/N no registrado'}</div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(equipo.estado)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onEdit?.(equipo)} className="p-2 text-indigo-600 dark:text-[#6366f1] hover:bg-indigo-50 dark:hover:bg-[#6366f1]/10 rounded-lg transition-colors" title="Editar">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => { setEquipoToDelete(equipo.id); setIsDeleteModalOpen(true); }} className="p-2 text-red-600 dark:text-[#f43f5e] hover:bg-red-50 dark:hover:bg-[#f43f5e]/10 rounded-lg transition-colors" title="Eliminar">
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-[#e2e8f0] bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-lg hover:bg-gray-50 dark:hover:bg-[#2d313a] disabled:opacity-50 transition-all">
            Anterior
          </button>
          <span className="text-sm font-medium text-gray-500 dark:text-[#94a3b8]">
            Página <span className="text-gray-900 dark:text-white">{page}</span> de {totalPages}
          </span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-[#e2e8f0] bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-lg hover:bg-gray-50 dark:hover:bg-[#2d313a] disabled:opacity-50 transition-all">
            Siguiente
          </button>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setEquipoToDelete(null); }}
        onConfirm={handleConfirmDelete}
        title="Dar de baja equipo"
        message="¿Estás seguro de que deseas eliminar este activo del sistema? Se perderá su historial de asociación."
      />
    </div>
  );
}