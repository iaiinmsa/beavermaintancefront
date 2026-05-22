'use client';

import { useToast } from '@/components/ui/ToastContext';
import AddEditUsuarioModal from '@/components/usuario/AddEditUsuarioModal';
import UsuarioList from '@/components/usuario/UsuarioList';
import { useState } from 'react';



export default function UsuariosPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<any | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;
  const { showToast } = useToast();
    

  const handleAdd = () => {
    setEditingUsuario(null);
    setIsModalOpen(true);
  };

  const handleEdit = (usuario: any) => {
    setEditingUsuario(usuario);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    // Si estás editando, envías PUT. Si es nuevo, POST.
    const method = editingUsuario ? 'PUT' : 'POST';
    const url = editingUsuario 
      ? `${API_URL}/usuarios/${editingUsuario.id}` 
      : `${API_URL}/usuarios`;

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      
      showToast('error', `Error: ${error.message || 'Error al guardar usuario'}`);
      throw new Error(error.message);
    }

    setRefreshKey(prev => prev + 1);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">
            Usuarios del Sistema
          </h1>
          <p className="text-gray-600 dark:text-[#94a3b8] mt-1 transition-colors">
            Administra quién tiene acceso al módulo de Mantenimiento
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Habilitar Usuario
        </button>
      </div>

      <UsuarioList key={refreshKey} onEdit={handleEdit} />

      <AddEditUsuarioModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        usuario={editingUsuario}
      />
    </div>
  );
}