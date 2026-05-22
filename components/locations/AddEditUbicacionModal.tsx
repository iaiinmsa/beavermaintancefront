'use client';

import { Ubicacion, AddUbicacionDto, UpdateUbicacionDto } from '@/app/types/Ubicacion';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import FileDropzone from '../ui/FileDropzone';

interface AddEditUbicacionModalProps {
  isOpen: boolean;
  onClose: () => void;
   onCreated: (ubicacion: Ubicacion) => void; // 👈 nuevo
  onEdited: (ubicacion: Ubicacion) => void;  // 👈 nuevo
 // onSubmit: (data: AddUbicacionDto | UpdateUbicacionDto) => Promise<void>;
  ubicacion?: Ubicacion | null;
}

//export default function AddEditUbicacionModal({ isOpen, onClose, onSubmit, ubicacion }: AddEditUbicacionModalProps) {
  export default function AddEditUbicacionModal({ isOpen, onClose, onCreated, onEdited, ubicacion }: AddEditUbicacionModalProps) {
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [parentUbicacionId, setParentUbicacionId] = useState<number | null>(null);
  const [ponerEnMapa, setPonerEnMapa] = useState(false);
  const [latitud, setLatitud] = useState<number | ''>('');
  const [longitud, setLongitud] = useState<number | ''>('');
  
  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([]);
  const [nombreError, setNombreError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
const [previewUrl, setPreviewUrl] = useState<string | null>(null);




const MapPicker = dynamic(() => import('./MapPicker'), {
  ssr: false,
  loading: () => (
    <div className="h-64 rounded-xl bg-[#0f1115] border border-[#2d313a] flex items-center justify-center text-[#94a3b8] text-sm">
      Cargando mapa...
    </div>
  ),
});

  useEffect(() => {
    if (isOpen) {
      // Cargar ubicaciones para el select de padre
      const fetchUbicaciones = async () => {
        try {
          const response = await fetch(`${API_URL}/ubicaciones`);
          if (response.ok) {
            const data = await response.json();
            setUbicaciones(data);
          }
        } catch (error) {
          console.error("Error al cargar ubicaciones:", error);
        }
      };
      fetchUbicaciones();

      if (ubicacion) {
        setNombre(ubicacion.nombre);
        setDireccion(ubicacion.direccion || '');
        setParentUbicacionId(ubicacion.parentUbicacionId);
        setPonerEnMapa(ubicacion.ponerEnMapa);
        setLatitud(ubicacion.latitud ?? '');
        setLongitud(ubicacion.longitud ?? '');
        setSelectedFile(null);
        setPreviewUrl(ubicacion.imagenUrl ?? null);
      } else {
        setNombre('');
        setDireccion('');
        setParentUbicacionId(null);
        setPonerEnMapa(false);
        setLatitud('');
        setLongitud('');
        setSelectedFile(null);   // ✅ limpiar imagen
        setPreviewUrl(null);   
      }
      setNombreError('');
      setIsSubmitting(false);
    }
  }, [isOpen, ubicacion, API_URL]);



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const isEditing = !!ubicacion;
      // Usamos PUT si es edición (como tienes tu backend) o POST si es creación
      const url = isEditing
        ? `${API_URL}/ubicaciones/${ubicacion.id}`
        : `${API_URL}/ubicaciones`;

      // 1. Creamos el FormData (La ÚNICA caja que enviará datos y foto juntos)
      const formData = new FormData();

      // 2. Metemos los datos de texto
      formData.append('nombre', nombre.trim());
      formData.append('direccion', direccion.trim() || '');
      
      if (parentUbicacionId) {
        formData.append('parentUbicacionId', parentUbicacionId.toString());
      }
      
      formData.append('ponerEnMapa', ponerEnMapa ? 'true' : 'false');
      
      if (ponerEnMapa) {
        if (latitud !== '') formData.append('latitud', latitud.toString());
        if (longitud !== '') formData.append('longitud', longitud.toString());
      }

      // 3. Metemos el archivo en la MISMA caja
      if (selectedFile) {
        formData.append('imagen', selectedFile);
      }

      console.log(`Enviando petición ${isEditing ? 'PUT' : 'POST'} a ${url}`);

      // 4. EL ÚNICO FETCH (Adiós al error 404)
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        // NO enviamos headers de Content-Type. El body: formData hace la magia solo.
        body: formData, 
      });

      if (!response.ok) {
        const errorDetail = await response.json();
        console.error("Error detallado del backend:", errorDetail);
        throw new Error(errorDetail.message || "Fallo al guardar en BD/SharePoint");
      }

      const result = await response.json();

      // 5. Actualizamos la tabla
      if (isEditing) {
        onEdited(result); 
      } else {
        onCreated(result); 
      }

      console.log('¡Ubicación guardada con éxito en un solo paso!', result);
      onClose(); // Cerramos el modal
      
    } catch (error: any) {
      console.error('Error:', error);
      alert(`Error al guardar:\n${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isSubmitting && onClose()}></div>
      <div className="relative w-full max-w-lg bg-[#1a1d23] rounded-2xl shadow-2xl border border-[#2d313a] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#2d313a] flex items-center justify-between bg-[#1a1d23]">
          <h2 className="text-xl font-semibold text-[#e2e8f0]">
            {ubicacion ? 'Editar Ubicación' : 'Nueva Ubicación'}
          </h2>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Nombre de la Ubicación *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => { setNombre(e.target.value); setNombreError(''); }}
              disabled={isSubmitting}
              className={`w-full px-4 py-2.5 bg-[#0f1115] border ${nombreError ? 'border-red-500' : 'border-[#2d313a]'} rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors`}
              placeholder="Ej: Planta Principal"
            />
            {nombreError && <p className="mt-1 text-xs text-red-500">{nombreError}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Dirección</label>
            <textarea
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              disabled={isSubmitting}
              rows={2}
              className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors resize-none"
              placeholder="Dirección física..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Ubicación Padre</label>
            <select
              value={parentUbicacionId || ''}
              onChange={(e) => setParentUbicacionId(e.target.value ? Number(e.target.value) : null)}
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors appearance-none"
            >
              <option value="">(Ninguna - Raíz)</option>
              {ubicaciones
                .filter(u => u.id !== ubicacion?.id)
                .map((u) => (
                  <option key={u.id} value={u.id}>{u.nombre}</option>
                ))}
            </select>
          </div>

  <FileDropzone 
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            onFileChange={(file, preview) => {
              setSelectedFile(file);
              setPreviewUrl(preview);
            }}
          />
 

          <div className="flex items-center gap-3 py-2">
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer"
                checked={ponerEnMapa}
                onChange={(e) => setPonerEnMapa(e.target.checked)}
                disabled={isSubmitting}
              /> 
              <div className="w-11 h-6 bg-[#2d313a] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6366f1]"></div>
              <span className="ml-3 text-sm font-medium text-[#94a3b8]">Mostrar en mapa</span>
            </label>
          </div>

       {ponerEnMapa && (
  <div className="space-y-3">
    {/* Mapa interactivo */}
    <div>
      <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">
        Selecciona la ubicación en el mapa
      </label>
      <p className="text-xs text-[#64748b] mb-2">
        Haz clic en el mapa para colocar el pin 📍
      </p>
      <MapPicker
        latitud={typeof latitud === 'number' ? latitud : null}
        longitud={typeof longitud === 'number' ? longitud : null}
        onChange={(lat, lng) => {
          setLatitud(lat);
          setLongitud(lng);
        }}
      />
    </div>

    {/* Inputs manuales — se llenan solos al hacer clic */}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Latitud</label>
        <input
          type="number"
          step="any"
          value={latitud}
          onChange={(e) => setLatitud(e.target.value === '' ? '' : Number(e.target.value))}
          className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors"
          placeholder="Se llena al hacer clic"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[#94a3b8] mb-1.5">Longitud</label>
        <input
          type="number"
          step="any"
          value={longitud}
          onChange={(e) => setLongitud(e.target.value === '' ? '' : Number(e.target.value))}
          className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1] transition-colors"
          placeholder="Se llena al hacer clic"
        />
      </div>
    </div>
  </div>
)}

          
          <div className="flex justify-end gap-3 pt-4 sticky bottom-0 bg-[#1a1d23]">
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
              {ubicacion ? 'Actualizar' : 'Crear Ubicación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
