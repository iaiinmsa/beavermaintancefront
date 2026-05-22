'use client';

import { useState, useEffect } from 'react';

import { Equipo } from '@/app/types/Equipo';
import EquipoList from '@/components/Equipo/EquipoList';
import AddEditEquipoModal from '@/components/Equipo/AddEditEquipoModal';
import ImportarEquiposModal from '@/components/Equipo/ImportarEquiposModal';

export default function EquiposPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEquipo, setEditingEquipo] = useState<Equipo | null>(null);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);


  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  const fetchEquipos = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/equipos`);
      if (res.ok) {
        const data = await res.json();
        setEquipos(data);
      }
    } catch (err) {
      console.error('Error obteniendo equipos:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipos();
  }, [API_URL]);

  const handleAdd = () => {
    setEditingEquipo(null);
    setIsModalOpen(true);
  };

  const handleEdit = (equipo: Equipo) => {
    setEditingEquipo(equipo);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setEquipos(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">
            Equipos y Activos
          </h1>
          <p className="text-gray-600 dark:text-[#94a3b8] mt-1 transition-colors">
            Inventario general de maquinaria, herramientas e instalaciones.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* BOTÓN NUEVO: Importar Excel */}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-[#2d313a] hover:bg-[#3f4451] border border-[#475569] text-white px-5 py-2.5 rounded-xl font-semibold transition-all active:scale-95"
          >
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Importar Masivo
          </button>

          {/* BOTÓN EXISTENTE: Registrar Activo */}
          <button
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Registrar Activo
          </button>
        </div>
      </div>
     

      {/* LISTADO */}
      <EquipoList
        equipos={equipos}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* MODAL */}
      <AddEditEquipoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={(nuevo) => setEquipos(prev => [...prev, nuevo])}
        onEdited={(editado) => setEquipos(prev =>
          prev.map(e => e.id === editado.id ? editado : e)
        )}
        equipo={editingEquipo}
      />


      <ImportarEquiposModal 
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
           fetchEquipos(); // Recarga la lista de activos
           setIsImportModalOpen(false); // Cierra el modal
        }}
      />
    </div>
  );
}