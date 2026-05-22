'use client';

import { AddDepartamentoDto, Department, UpdateDepartamentoDto } from '@/app/types/department';
import { useState, useEffect } from 'react';

interface AddEditDepartmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AddDepartamentoDto | UpdateDepartamentoDto) => Promise<void>;
  department?: Department | null;
}

export default function AddEditDepartmentModal({ isOpen, onClose, onSubmit, department }: AddEditDepartmentModalProps) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [nombreError, setNombreError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (department) {
        setNombre(department.nombre);
        setDescripcion(department.descripcion || '');
      } else {
        setNombre('');
        setDescripcion('');
      }
      setNombreError('');
      setIsSubmitting(false);
    }
  }, [isOpen, department]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setNombreError('El nombre es obligatorio');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit({
        nombre,
        descripcion: descripcion.trim() || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Error al guardar:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isSubmitting && onClose()}></div>
      <div className="relative w-full max-w-lg bg-[#1a1d23] rounded-2xl shadow-2xl border border-[#2d313a] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2d313a] flex items-center justify-between bg-[#1a1d23]">
          <h2 className="text-xl font-semibold text-[#e2e8f0]">
            {department ? 'Editar Departamento' : 'Nuevo Departamento'}
          </h2>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Nombre del Departamento *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => { setNombre(e.target.value); setNombreError(''); }}
              disabled={isSubmitting}
              className={`w-full px-4 py-3 bg-[#0f1115] border ${nombreError ? 'border-red-500' : 'border-[#2d313a]'} rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors`}
              placeholder="Ej: Mantenimiento Industrial"
            />
            {nombreError && <p className="mt-1 text-xs text-red-500">{nombreError}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Descripción</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              disabled={isSubmitting}
              rows={3}
              className="w-full px-4 py-3 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors resize-none"
              placeholder="Breve descripción del área..."
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 text-sm font-medium text-[#94a3b8] hover:bg-[#2d313a] rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#6366f1] hover:bg-[#4f46e5] text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 flex items-center gap-2"
            >
              {isSubmitting && <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
              {department ? 'Actualizar' : 'Crear Departamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}