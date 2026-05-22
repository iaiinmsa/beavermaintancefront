'use client';

import { useState, useCallback, useEffect } from 'react';
import DepartmentList from '../../../components/Department/DepartmentList';
import AddEditDepartmentModal from '../../../components/Department/AddEditDepartmentModal';
import UbicacionList from '@/components/locations/UbicacionList';
import AddEditUbicacionModal from '@/components/locations/AddEditUbicacionModal';
import { AddUbicacionDto, Ubicacion, UpdateUbicacionDto } from '@/app/types/Ubicacion';



export default function DepartmentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUbicacion, setEditingUbicacion] = useState<Ubicacion | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // Para recargar la lista después de cambios

  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([]);
const [isLoading, setIsLoading] = useState(true);


  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;


  const handleUbicacionCreada = (nuevaUbicacion: Ubicacion) => {
  setUbicaciones((prev) => [...prev, nuevaUbicacion]);
};

const handleUbicacionEditada = (ubicacionEditada: Ubicacion) => {
  setUbicaciones((prev) =>
    prev.map((u) => u.id === ubicacionEditada.id ? ubicacionEditada : u)
  );
};


  const handleAdd = () => {
    setEditingUbicacion(null);
    setIsModalOpen(true);
  };

    useEffect(() => {
    const fetchUbicaciones = async () => {
      try {
        const res = await fetch(`${API_URL}/ubicaciones`);
        if (res.ok) setUbicaciones(await res.json());
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUbicaciones();
  }, []);



  
  const handleEdit = (ubicacion: Ubicacion) => {
    setEditingUbicacion(ubicacion);
    setIsModalOpen(true);
  };

   const handleDelete = (id: number) => {
    setUbicaciones(prev => prev.filter(u => u.id !== id));
  };


  const handleSubmit = async (data: AddUbicacionDto | UpdateUbicacionDto) => {
    const method = editingUbicacion ? 'PUT' : 'POST';
    const url = editingUbicacion 
      ? `${API_URL}/ubicaciones/${editingUbicacion.id}` 
      : `${API_URL}/ubicaciones`;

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
            Ubicacion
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
          Nueva Ubicacion
        </button>
      </div>

      {/* COMPONENTE DE LISTA (Contiene Buscador + Tabla + Paginación) */}
      <UbicacionList
        ubicaciones={ubicaciones}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* MODAL DE AGREGAR/EDITAR */}


 <AddEditUbicacionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={(nueva) => setUbicaciones(prev => [...prev, nueva])}
        onEdited={(editada) => setUbicaciones(prev =>
          prev.map(u => u.id === editada.id ? editada : u)
        )}
        ubicacion={editingUbicacion}
      />
      
    </div>
  );
}