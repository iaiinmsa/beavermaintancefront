'use client';

import { useState, useMemo, useEffect } from 'react';
import DeleteConfirmModal from '../ui/DeleteConfirmModal';
import { Ubicacion } from '@/app/types/Ubicacion';

// ── Tipos ────────────────────────────────────────────────────────────────────

interface UbicacionListProps {
  ubicaciones: Ubicacion[];           // 👈 recibe datos del padre
  isLoading: boolean;                 // 👈 recibe loading del padre
  onEdit?: (ubicacion: Ubicacion) => void;
  onDelete?: (id: number) => void;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

// ── Componente ───────────────────────────────────────────────────────────────
//export default function UbicacionList({ onEdit, onDelete }: UbicacionListProps) {
  export default function UbicacionList({ ubicaciones, isLoading, onEdit, onDelete }: UbicacionListProps) {

    
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  //const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([]);
  //const [isLoading, setIsLoading] = useState(true);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [ubicacionToDelete, setUbicacionToDelete] = useState<number | null>(null);

  // ── Fetch ─────────────────────────────────────────────────────────────────
  /*useEffect(() => {
    const fetchUbicaciones = async () => {
      try {
        const response = await fetch(`${API_URL}/ubicaciones`);
        if (!response.ok) throw new Error('Error al conectar con la API');
        const data = await response.json();
        setUbicaciones(data);
      } catch (error) {
        console.error('Error fetching ubicaciones:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUbicaciones();
  }, []);
  */

  // ── Delete ────────────────────────────────────────────────────────────────
 const handleConfirmDelete = async () => {
  if (ubicacionToDelete === null) return;
  try {
    const response = await fetch(`${API_URL}/ubicaciones/${ubicacionToDelete}`, {
      method: 'DELETE',
      headers: { Accept: '*/*' },
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Código ${response.status}: ${errorText}`);
    }
    // ✅ Ya no usamos setUbicaciones — avisamos al padre
    onDelete?.(ubicacionToDelete);
  } catch (error: any) {
    console.error('Error al eliminar:', error);
    alert(`No se pudo eliminar.\n\nMotivo: ${error.message}`);
  } finally {
    setIsDeleteModalOpen(false);
    setUbicacionToDelete(null);
  }
};

  // ── Mapa de nombres para mostrar padre ───────────────────────────────────
  const nombresMap = useMemo(() => {
    const map: Record<number, string> = {};
    ubicaciones.forEach((u) => { map[u.id] = u.nombre; });
    return map;
  }, [ubicaciones]);

  // ── Filtros y paginación ─────────────────────────────────────────────────
  const filteredUbicaciones = useMemo(() => {
    return ubicaciones.filter(
      (u) =>
        u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.direccion.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.parentUbicacionId &&
          nombresMap[u.parentUbicacionId]
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()))
    );
  }, [ubicaciones, searchTerm, nombresMap]);

  const paginatedUbicaciones = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredUbicaciones.slice(start, start + itemsPerPage);
  }, [filteredUbicaciones, page]);

  const totalPages = Math.ceil(filteredUbicaciones.length / itemsPerPage);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-[#94a3b8]">
        <svg className="w-10 h-10 mb-4 animate-spin text-indigo-600 dark:text-[#6366f1]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="font-medium">Cargando ubicaciones...</p>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Barra de búsqueda y contador */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-[#94a3b8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar ubicaciones..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-xl text-gray-900 dark:text-[#e2e8f0] placeholder-gray-400 dark:placeholder-[#94a3b8] focus:border-indigo-500 dark:focus:border-[#6366f1] focus:ring-1 focus:ring-indigo-500 outline-none transition-all shadow-sm"
          />
        </div>
        <div className="text-sm font-medium text-gray-500 dark:text-[#94a3b8] bg-white dark:bg-[#1a1d23] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#2d313a]">
          Mostrando {paginatedUbicaciones.length} de {filteredUbicaciones.length}
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white dark:bg-[#1a1d23] rounded-2xl border border-gray-200 dark:border-[#2d313a] overflow-hidden shadow-sm transition-colors">
        <div className="overflow-x-auto">
          {filteredUbicaciones.length === 0 ? (

            /* Estado vacío */
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4 border border-gray-200 dark:border-white/10">
                <svg className="w-10 h-10 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Sin coincidencias</h3>
              <p className="text-gray-500 dark:text-[#94a3b8] mt-2 mb-8 text-center max-w-xs">
                No encontramos ubicaciones para{' '}
                <span className="font-semibold text-indigo-500">"{searchTerm}"</span>.
              </p>
              <button
                onClick={() => setSearchTerm('')}
                className="px-6 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Limpiar filtros
              </button>
            </div>

          ) : (

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#0f1115] border-b border-gray-200 dark:border-[#2d313a]">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Dirección</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Ubicación padre</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Mapa</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-[#2d313a]">
                {paginatedUbicaciones.map((ubicacion) => (
                  <tr key={ubicacion.id} className="hover:bg-gray-50/50 dark:hover:bg-[#2d313a]/30 transition-colors group">

                    {/* ID */}
                    <td className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-[#94a3b8]">
                      #{ubicacion.id}
                    </td>

                    {/* Nombre */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* Icono visual: si tiene padre es sub-ubicación */}
                        {ubicacion.parentUbicacionId ? (
                          <span className="text-indigo-400 dark:text-indigo-400" title="Sub-ubicación">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h4l2 4h10M3 7v10m0-10l2-2" />
                            </svg>
                          </span>
                        ) : (
                          <span className="text-emerald-500" title="Ubicación raíz">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </span>
                        )}
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                          {ubicacion.nombre}
                        </span>
                      </div>
                    </td>

                    {/* Dirección */}
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-[#e2e8f0] max-w-xs truncate">
                      {ubicacion.direccion || (
                        <span className="italic text-gray-400 dark:text-gray-600">Sin dirección</span>
                      )}
                    </td>

                    {/* Ubicación padre */}
                    <td className="px-6 py-4 text-sm">
                      {ubicacion.parentUbicacionId ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                          </svg>
                          {nombresMap[ubicacion.parentUbicacionId] ?? `#${ubicacion.parentUbicacionId}`}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3l14 9-14 9V3z" />
                          </svg>
                          Raíz
                        </span>
                      )}
                    </td>

                    {/* Mapa */}
                    <td className="px-6 py-4 text-sm">
                      {ubicacion.ponerEnMapa ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                          </svg>
                          Visible
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-500 border border-gray-200 dark:border-white/10">
                          Oculto
                        </span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEdit?.(ubicacion)}
                          className="p-2 text-indigo-600 dark:text-[#6366f1] hover:bg-indigo-50 dark:hover:bg-[#6366f1]/10 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => { setUbicacionToDelete(ubicacion.id); setIsDeleteModalOpen(true); }}
                          className="p-2 text-red-600 dark:text-[#f43f5e] hover:bg-red-50 dark:hover:bg-[#f43f5e]/10 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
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

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-[#e2e8f0] bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-lg hover:bg-gray-50 dark:hover:bg-[#2d313a] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Anterior
          </button>
          <span className="text-sm font-medium text-gray-500 dark:text-[#94a3b8]">
            Página <span className="text-gray-900 dark:text-white">{page}</span> de {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-[#e2e8f0] bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-lg hover:bg-gray-50 dark:hover:bg-[#2d313a] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Siguiente
          </button>
        </div>
      )}

      {/* Modal eliminar */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setUbicacionToDelete(null); }}
        onConfirm={handleConfirmDelete}
        title="Eliminar Ubicación"
        message="¿Estás seguro de que deseas eliminar esta ubicación? Las sub-ubicaciones que dependan de ella podrían quedar sin padre."
      />
    </div>
  );
}
