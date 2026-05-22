'use client';

import { useState, useCallback } from 'react';
import DepartmentList from '../../../components/Department/DepartmentList';
import AddEditDepartmentModal from '../../../components/Department/AddEditDepartmentModal';
import { AddDepartamentoDto, Department, UpdateDepartamentoDto } from '@/app/types/department';



export default function DepartmentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // Para recargar la lista después de cambios

  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  const handleAdd = () => {
    setEditingDepartment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (department: Department) => {
    setEditingDepartment(department);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: AddDepartamentoDto | UpdateDepartamentoDto) => {
    const method = editingDepartment ? 'PUT' : 'POST';
    const url = editingDepartment 
      ? `${API_URL}/departamentos/${editingDepartment.id}` 
      : `${API_URL}/departamentos`;

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      alert(`Error: ${error.message}`);
      throw new Error(error.message);
    }

    // Si todo sale bien, refrescamos la lista y cerramos modal
    setRefreshKey(prev => prev + 1);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* HEADER DE LA PÁGINA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">
            Departamentos
          </h1>
          <p className="text-gray-600 dark:text-[#94a3b8] mt-1 transition-colors">
            Gestión de áreas operativas de 
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Nuevo Departamento
        </button>
      </div>

      {/* COMPONENTE DE LISTA (Contiene Buscador + Tabla + Paginación) */}
      <DepartmentList 
        key={refreshKey} 
        onEdit={handleEdit} 
      />

      {/* MODAL DE AGREGAR/EDITAR */}
      <AddEditDepartmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        department={editingDepartment}
      />
    </div>
  );
}