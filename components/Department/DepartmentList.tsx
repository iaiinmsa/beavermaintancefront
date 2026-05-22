'use client';

import { useState, useMemo, useEffect } from 'react';
import DeleteConfirmModal from '../ui/DeleteConfirmModal';
import { AddDepartamentoDto, Department } from '@/app/types/department';

interface DepartmentListProps {
  onEdit?: (department: Department) => void;
  onDelete?: (id: number) => void;
  onAdd?: (department: AddDepartamentoDto) => void;
}

export default function DepartmentList({ onEdit, onDelete }: DepartmentListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  
  const [departamentos, setDepartamentos] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState<number | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  // Cargar datos
  useEffect(() => {
    const fetchDepartamentos = async () => {
      try {
        const response = await fetch(`${API_URL}/departamentos`);
        if (!response.ok) throw new Error('Error al conectar con la API');
        const data = await response.json();
        setDepartamentos(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDepartamentos();
  }, [API_URL]);

  const handleConfirmDelete = async () => {
    if (departmentToDelete === null) return;
    try {
      const response = await fetch(`${API_URL}/departamentos/${departmentToDelete}`, {
        method: 'DELETE',
        headers: { 'Accept': '*/*' }
      });

      if (!response.ok) {
        const errorText = await response.text(); 
        throw new Error(`Código ${response.status}: ${errorText}`);
      }

      setDepartamentos((prev) => prev.filter((dept) => dept.id !== departmentToDelete));
      onDelete?.(departmentToDelete);
    } catch (error: any) {
      alert(`No se pudo eliminar.\n\nMotivo del servidor:\n${error.message}`);
    } finally {
      setIsDeleteModalOpen(false);
      setDepartmentToDelete(null);
    }
  };

  // Filtros y Paginación
  const filteredDepartments = useMemo(() => {
    return departamentos.filter(
      (dept) =>
        dept.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (dept.descripcion && dept.descripcion.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [departamentos, searchTerm]);

  const paginatedDepartments = useMemo(() => {
    const startIndex = (page - 1) * itemsPerPage;
    return filteredDepartments.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredDepartments, page]);

  const totalPages = Math.ceil(filteredDepartments.length / itemsPerPage);

  // 1. Cargando (Se mantiene igual)
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-[#94a3b8]">
        <svg className="w-10 h-10 mb-4 animate-spin text-indigo-600 dark:text-[#6366f1]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="font-medium">Cargando departamentos...</p>
      </div>
    );
  }

  // 2. RETORNO PRINCIPAL (Siempre se ejecuta si no está cargando)
  return (
    <div className="space-y-6">
      {/* Barra de Búsqueda y Contador: SIEMPRE VISIBLES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-[#94a3b8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar departamentos..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2d313a] rounded-xl text-gray-900 dark:text-[#e2e8f0] outline-none focus:ring-2 focus:ring-[#6366f1] transition-all shadow-sm"
          />
        </div>
        <div className="text-sm font-medium text-gray-500 dark:text-[#94a3b8] bg-white dark:bg-[#1a1d23] px-4 py-2 rounded-lg border border-gray-200 dark:border-[#2d313a]">
          Mostrando {paginatedDepartments.length} de {filteredDepartments.length}
        </div>
      </div>

      <div className="bg-white dark:bg-[#1a1d23] rounded-2xl border border-gray-200 dark:border-[#2d313a] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {filteredDepartments.length === 0 ? (
            /* ESTADO VACÍO CON BOTÓN DE REINICIO */
            <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#1a1d23]">
              <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4 border border-gray-200 dark:border-white/10">
                <svg className="w-10 h-10 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Sin coincidencias</h3>
              <p className="text-gray-500 dark:text-[#94a3b8] mt-2 mb-8 text-center px-4">
                No encontramos departamentos para "<span className="font-semibold text-[#6366f1]">{searchTerm}</span>".
              </p>
              <button
                onClick={() => setSearchTerm('')} 
                className="px-6 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Limpiar filtros
              </button>
            </div>
          ) : (
            /* TABLA NORMAL */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#0f1115] border-b border-gray-200 dark:border-[#2d313a]">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Descripción</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 dark:text-[#94a3b8] uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-[#2d313a]">
                {paginatedDepartments.map((department) => (
                  <tr key={department.id} className="hover:bg-gray-50/50 dark:hover:bg-[#2d313a]/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-[#94a3b8]">#{department.id}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                        {department.nombre}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-[#e2e8f0] truncate max-w-xs">
                      {department.descripcion || <span className="italic text-gray-400">Sin descripción</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => onEdit?.(department)} className="p-2 text-indigo-600 dark:text-[#6366f1] hover:bg-indigo-50 dark:hover:bg-[#6366f1]/10 rounded-lg">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => { setDepartmentToDelete(department.id); setIsDeleteModalOpen(true); }} className="p-2 text-red-600 dark:text-[#f43f5e] hover:bg-red-50 dark:hover:bg-[#f43f5e]/10 rounded-lg">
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

      {/* Paginación (Se mantiene igual) */}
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

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setDepartmentToDelete(null); }}
        onConfirm={handleConfirmDelete}
        title="Eliminar Departamento"
        message="¿Estás seguro de que deseas eliminar este departamento?"
      />
    </div>
  );
}