'use client';

import { useState, useEffect } from 'react';
import SearchableSelect from '../ui/SearchableSelect'; // Asegúrate de que la ruta sea correcta
import { useToast } from '../ui/ToastContext';

import GaleriaDropzone, { GaleriaFile } from '../ui/GaleriaDropzone';



interface AddEditUsuarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  usuario?: any | null; // El usuario si lo estamos editando
}

export default function AddEditUsuarioModal({ isOpen, onClose, onSubmit, usuario }: AddEditUsuarioModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [usuariosCentrales, setUsuariosCentrales] = useState<any[]>([]);
  const [departamentos, setDepartamentos] = useState<any[]>([]);
  const { showToast } = useToast();



const [imagenesGaleria, setImagenesGaleria] = useState<GaleriaFile[]>([]);

  
  // Estado del formulario
  const [formData, setFormData] = useState({
    externoId: '',
    nombre: '',
    email: '',
    departamentoId: 0,
  });

  const API_CENTRAL = process.env.NEXT_PUBLIC_API_URLSECURITY + '/users';
  const API_LOCAL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  // Cargar catálogos al abrir el modal
  useEffect(() => {
    if (isOpen) {
      const fetchDatos = async () => {
        try {
          // Pedimos la lista de usuarios globales Y tus departamentos locales
          const [resUsuarios, resDep] = await Promise.all([
            fetch(API_CENTRAL),
            fetch(`${API_LOCAL}/departamentos`)
      
          ]);
          
          if(resUsuarios.ok) setUsuariosCentrales(await resUsuarios.json());
          if(resDep.ok) setDepartamentos(await resDep.json());
        } catch (error) {
          console.error("Error cargando datos", error);
        }
      };
      fetchDatos();

      // Si editamos, cargamos los datos. Si es nuevo, limpiamos.
      if (usuario) {
        setFormData({
          externoId: usuario.externoId || String(usuario.id), // Depende de cómo venga de tu BD
          nombre: usuario.nombre,
          email: usuario.email,
          departamentoId: usuario.departamentoId ? Number(usuario.departamentoId) : 0,
        });
      } else {
        setFormData({ externoId: '', nombre: '', email: '', departamentoId: 0 });
      }
    }
  }, [isOpen, usuario, API_LOCAL]);

  // Cuando el admin elige un usuario del buscador central, autocompletamos los datos
  const handleSelectUsuarioCentral = (userId: number | null ) => {

    if (userId === null) {
      setFormData(prev => ({
        ...prev,
        externoId: '',
        nombre: '',
        email: '',
        departamentoId: 0 // (o 0, según la opción que elegiste en el paso anterior)
      }));
      return; // Detenemos la ejecución aquí
    }

    const userElegido = usuariosCentrales.find(u => u.id === userId);
    if (userElegido) {
      setFormData(prev => ({
        ...prev,
        externoId: String(userElegido.id),
        nombre: `${userElegido.name} ${userElegido.lastname}`,
        email: userElegido.email,
        departamentoId: userElegido.departmentId
      }));
    }

  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.externoId || !formData.departamentoId) {
      showToast('error', 'Debes seleccionar un usuario y asegurarte de que tenga un departamento válido.');
     
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isSubmitting && onClose()}></div>
      <div className="relative w-full max-w-lg bg-[#1a1d23] rounded-2xl shadow-2xl border border-[#2d313a] ">
        
        <div className="px-6 py-4 border-b border-[#2d313a] flex items-center justify-between bg-[#1a1d23]">
          <h2 className="text-xl font-semibold text-[#e2e8f0]">
            {usuario ? 'Editar Usuario Local' : 'Habilitar Usuario Central'}
          </h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* BUSCADOR DE USUARIOS DE RRHH (Solo se muestra si es nuevo) */}
          {!usuario && (
            <div>
              <label className="block text-sm font-medium text-[#94a3b8] mb-2">Buscar Empleado (Base Central) *</label>
              <SearchableSelect 
                options={usuariosCentrales.map(u => ({ id: u.id, nombre: `${u.name} ${u.lastname} (${u.email})` }))}
                value={formData.externoId ? Number(formData.externoId) : undefined}
                onChange={handleSelectUsuarioCentral }
                placeholder="Buscar por nombre o correo..."
              />
            </div>
          )}

          {/* DATOS AUTOCOMPLETADOS (Solo lectura para que el admin confirme) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#94a3b8] mb-1">Nombre</label>
              <input type="text" value={formData.nombre} readOnly className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-xl text-gray-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#94a3b8] mb-1">Correo</label>
              <input type="text" value={formData.email} readOnly className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-xl text-gray-400 cursor-not-allowed" />
            </div>
          </div>

          {/* DEPARTAMENTO LOCAL */}
         <div>
  <label className="block text-sm font-medium text-[#94a3b8] mb-2">Asignar Departamento en Mantenimiento *</label>
  <SearchableSelect 
    // 1. Mapeamos los datos igual que arriba para que el componente no se rompa
    options={departamentos.map(dep => ({ 
      id: dep.id, 
      nombre: dep.descripcion ? `${dep.nombre} - ${dep.descripcion}` : dep.nombre 
    }))}
    // 2. Si el ID es 0 o null, le pasamos undefined para que muestre el placeholder
    value={formData.departamentoId ? Number(formData.departamentoId) : undefined}
    onChange={(val) => setFormData(p => ({ ...p, departamentoId: val ?? 0 }))}
    placeholder="Confirmar departamento..."
  />
  <p className="mt-1 text-xs text-indigo-400">
    * El departamento se autocompleta desde RRHH, pero puedes cambiarlo si en este sistema pertenece a otra área.
  </p>
</div>
          
          {/* BOTONES */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#2d313a]">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-5 py-2.5 text-sm text-[#94a3b8] hover:bg-[#2d313a] rounded-xl">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-[#6366f1] text-white rounded-xl font-semibold">
              {isSubmitting ? 'Guardando...' : (usuario ? 'Actualizar' : 'Habilitar Acceso')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}