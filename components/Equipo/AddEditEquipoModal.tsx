'use client';

import { useState, useEffect } from 'react';
import FileDropzone from '../ui/FileDropzone';
import { Equipo, EstadoEquipo, TipoEquipo } from '@/app/types/Equipo';
import SearchableSelect from '../ui/SearchableSelect';
import { useToast } from '../ui/ToastContext';
import GaleriaDropzone, { GaleriaFile } from '../ui/GaleriaDropzone';

interface AddEditEquipoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (equipo: Equipo) => void;
  onEdited: (equipo: Equipo) => void;
  equipo?: any | null; // Usamos any para poder leer equipo.imagenes sin error de TypeScript
}

export default function AddEditEquipoModal({ isOpen, onClose, onCreated, onEdited, equipo }: AddEditEquipoModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const { showToast } = useToast(); 

  const [ubicaciones, setUbicaciones] = useState<any[]>([]);
  const [departamentos, setDepartamentos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [proveedores, setProveedores] = useState<any[]>([]);
  const [trabajadores, setTrabajadores] = useState<any[]>([]); 
  const [contratistas, setContratistas] = useState<any[]>([]); 
  
  // 👈 NUEVOS ESTADOS PARA IMÁGENES
  const [imagenesGaleria, setImagenesGaleria] = useState<GaleriaFile[]>([]); // Las que vas a subir
  const [imagenesExistentes, setImagenesExistentes] = useState<any[]>([]); // Las que ya están en DB

  const INITIAL_FORM_DATA: Partial<Equipo> = {
    nombre: '', tipo: TipoEquipo.MAQUINARIA, estado: EstadoEquipo.OPERATIVO, numeroSerie: '', 
    fabricante: '', modelo: '', potencia: '', codigoBarras: '', area: '',
    costoAdquisicion: 0, kmActuales: 0, horasActuales: 0,
    descripcion: '', informacionAdicional: '', ubicacionId: null,
    departamentoId: undefined, categoriaId: undefined, proveedorId: undefined, 
    trabajadorPrincipalId: undefined, contratistaId: undefined, 
  };

  const [formData, setFormData] = useState<Partial<Equipo>>(INITIAL_FORM_DATA);
  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
  };

  // Carga inicial
  useEffect(() => {
    if (isOpen) {
      const fetchCatalogos = async () => {
        const noCache = { cache: 'no-store' as RequestCache };
        try {
          const [resUbi, resDep, resCat, resProv, resTrabajadores, resContratistas] = await Promise.all([
            fetch(`${API_URL}/ubicaciones`, noCache), fetch(`${API_URL}/departamentos`, noCache),
            fetch(`${API_URL}/categorias`, noCache), fetch(`${API_URL}/proveedores`, noCache),
            fetch(`${API_URL}/usuarios`, noCache), fetch(`${API_URL}/contratistas`, noCache)
          ]);
          
          if(resUbi.ok) setUbicaciones(await resUbi.json());
          if(resDep.ok) setDepartamentos(await resDep.json());
          if(resCat.ok) setCategorias(await resCat.json());
          if(resProv.ok) setProveedores(await resProv.json());
          if(resTrabajadores.ok) setTrabajadores(await resTrabajadores.json());
          if(resContratistas.ok) setContratistas(await resContratistas.json());
        } catch (error) {
          showToast('error', 'Error al cargar los catálogos.');
        }
      };
      fetchCatalogos();

      if (equipo) {
        setFormData({ ...equipo });
        if (equipo.fechaPuestaServicio) setFormData(p => ({ ...p, fechaPuestaServicio: equipo.fechaPuestaServicio.split('T')[0] }));
        if (equipo.fechaExpiracionGarantia) setFormData(p => ({ ...p, fechaExpiracionGarantia: equipo.fechaExpiracionGarantia.split('T')[0] }));
        setPreviewUrl(equipo.imagenUrl ?? null);

        // 👈 EXTRAEMOS LAS IMÁGENES GUARDADAS SI EXISTEN
        if (equipo.imagenes && Array.isArray(equipo.imagenes)) {
          setImagenesExistentes(equipo.imagenes);
        } else {
          setImagenesExistentes([]);
        }

      } else {
        setFormData(INITIAL_FORM_DATA);
        setPreviewUrl(null);
        setImagenesExistentes([]);
      }
      setSelectedFile(null);
      setImagenesGaleria([]); // Limpiamos las nuevas
    }
  }, [isOpen, equipo, API_URL]);

  // 👈 FUNCIÓN PARA DESCARGAR IMÁGENES DE SHAREPOINT
   // Modifica esta función dentro de AddEditEquipoModal.tsx
 // 👈 FUNCIÓN PARA DESCARGAR CON EL TRUCO DE SHAREPOINT
  const handleDescargarExistente = (url: string, nombreArchivo: string) => {
    try {
      showToast('info', 'Iniciando descarga...');
      
      // Magia de SharePoint: agregamos download=1 para forzar la descarga nativa
      const separator = url.includes('?') ? '&' : '?';
      const downloadUrl = `${url}${separator}download=1`;

      // Creamos un enlace invisible y lo clickeamos
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = nombreArchivo; 
      link.target = '_blank'; // Abrimos en una mini pestaña en segundo plano por seguridad
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (error) {
      console.error("Error al iniciar descarga:", error);
      showToast('error', 'Hubo un fallo al intentar descargar el archivo.');
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const isEditing = !!equipo;
      const equipoUrl = isEditing ? `${API_URL}/equipos/${equipo.id}` : `${API_URL}/equipos`;

      const dataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          dataToSend.append(key, value.toString());
        }
      });
      if (selectedFile) dataToSend.append('imagen', selectedFile);

      const responseEquipo = await fetch(equipoUrl, {
        method: isEditing ? 'PUT' : 'POST',
        body: dataToSend, 
      });

      if (!responseEquipo.ok) {
        const errorData = await responseEquipo.json();
        const msg = Array.isArray(errorData.message) ? errorData.message.join('\n') : errorData.message;
        throw new Error(msg || "Error al guardar el equipo");
      }

      let equipoGuardado = await responseEquipo.json();
      const equipoIdFinal = isEditing ? equipo.id : equipoGuardado.id;

      if (imagenesGaleria.length > 0) {
        const galleryData = new FormData();
        galleryData.append('equipoId', String(equipoIdFinal));
        
        imagenesGaleria.forEach(item => {
          galleryData.append('imagenes', item.file); 
        });

        const responseImagenes = await fetch(`${API_URL}/imagenes-equipo`, {
          method: 'POST',
          body: galleryData
        });

        if (!responseImagenes.ok) {
          showToast('error', 'El equipo se guardó, pero hubo un error al subir la galería a SharePoint.');
        }
        else {
          // 🌟 LA MAGIA AQUÍ: Si subimos fotos nuevas con éxito, 
          // volvemos a pedir el equipo al backend para que traiga las 4 fotos (datos frescos)
          const fetchFresco = await fetch(`${API_URL}/equipos/${equipoIdFinal}`, { cache: 'no-store' });
          if (fetchFresco.ok) {
            equipoGuardado = await fetchFresco.json(); // Actualizamos la variable con los datos completos
          }
        }

      }
      
      isEditing ? onEdited(equipoGuardado) : onCreated(equipoGuardado);
      showToast('success', `Activo ${isEditing ? 'actualizado' : 'registrado'} correctamente.`);
      onClose();
      
    } catch (error: any) {
      showToast('error', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isSubmitting && onClose()}></div>
      <div className="relative w-full max-w-4xl bg-[#1a1d23] rounded-2xl shadow-2xl border border-[#2d313a] flex flex-col max-h-[90vh]">
        
        <div className="px-6 py-4 border-b border-[#2d313a] flex justify-between items-center bg-[#1a1d23] rounded-t-2xl">
          <h2 className="text-xl font-semibold text-[#e2e8f0]">
            {equipo ? 'Editar Activo/Equipo' : 'Registrar Nuevo Activo'}
          </h2>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <form id="equipo-form" onSubmit={handleSubmit} className="space-y-8">
            
            {/* SECCIÓN 1: Identificación Principal */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider border-b border-[#2d313a] pb-2">1. Identificación Principal</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm text-[#94a3b8] mb-1">Nombre del Activo *</label><input required name="nombre" value={formData.nombre || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500 transition-colors" placeholder="Ej: Máquina CNC" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Código de Barras / QR</label><input name="codigoBarras" value={formData.codigoBarras || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500 transition-colors" placeholder="Ej: CB-12345" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Departamento *</label><SearchableSelect options={departamentos.map(dep => ({ id: dep.id, nombre: dep.descripcion ? `${dep.nombre} - ${dep.descripcion}` : dep.nombre }))} value={formData.departamentoId} onChange={(val) => setFormData(p => ({...p, departamentoId: val}))} placeholder="Buscar departamento..." /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Categoría *</label><SearchableSelect options={categorias} value={formData.categoriaId} onChange={(val) => setFormData(p => ({...p, categoriaId: val}))} placeholder="Buscar categoría..." /></div>
                <div>
                  <label className="block text-sm text-[#94a3b8] mb-1">Tipo de Activo</label>
                  <select name="tipo" value={formData.tipo || ''} onChange={handleChange} className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1]">
                    <option value="MAQUINARIA">Maquinaria</option>
                    <option value="VEHICULO">Vehículo</option>
                    <option value="TECNOLOGIA">Tecnologia</option>
                    <option value="MOBILIARIO">Mobiliario</option>
                    <option value="EQUIPO">Equipo General</option>
                    <option value="HERRAMIENTA">Herramienta</option>      
                    <option value="SOFTWARE">Software y Licencias</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#94a3b8] mb-1">Estado de Operación</label>
                  <select name="estado" value={formData.estado || ''} onChange={handleChange} className="w-full px-4 py-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-white outline-none focus:border-[#6366f1]">
                    <option value={EstadoEquipo.OPERATIVO}>Operativo</option>
                    <option value={EstadoEquipo.EN_MANTENIMIENTO}>En Mantenimiento</option>
                    <option value={EstadoEquipo.DADO_DE_BAJA}>Dado de Baja</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECCIÓN 2: Especificaciones Técnicas */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider border-b border-[#2d313a] pb-2">2. Detalles Técnicos</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label className="block text-sm text-[#94a3b8] mb-1">Fabricante</label><input name="fabricante" value={formData.fabricante || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Modelo</label><input name="modelo" value={formData.modelo || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Número de Serie</label><input name="numeroSerie" value={formData.numeroSerie || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Potencia</label><input name="potencia" value={formData.potencia || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Horas Actuales</label><input type="number" name="horasActuales" value={formData.horasActuales || 0} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Kilómetros Actuales</label><input type="number" name="kmActuales" value={formData.kmActuales || 0} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
              </div>
            </div>

            {/* SECCIÓN 3: Asignación y Control */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider border-b border-[#2d313a] pb-2">3. Asignación y Control</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm text-[#94a3b8] mb-1">Ubicación Física</label><SearchableSelect options={ubicaciones} value={formData.ubicacionId} onChange={(val) => setFormData(p => ({...p, ubicacionId: val}))} /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Área específica</label><input name="area" value={formData.area || ''} onChange={handleChange} className="w-full px-4 py-2 bg-[#0f1115] border border-[#2d313a] rounded-lg text-white outline-none focus:border-indigo-500" /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Trabajador</label><SearchableSelect options={trabajadores.map(t => ({ id: t.id, nombre: t.nombre }))} value={formData.trabajadorPrincipalId} onChange={(val) => setFormData(p => ({...p, trabajadorPrincipalId: val}))} /></div>
                <div><label className="block text-sm text-[#94a3b8] mb-1">Contratista</label><SearchableSelect options={contratistas.map(c => ({ id: c.id, nombre: c.nombre }))} value={formData.contratistaId} onChange={(val) => setFormData(p => ({...p, contratistaId: val}))} /></div>
                <div className="md:col-span-2"><label className="block text-sm text-[#94a3b8] mb-1">Proveedor / Vendedor</label><SearchableSelect options={proveedores.map(prov => ({ id: prov.id, nombre: prov.nombre }))} value={formData.proveedorId} onChange={(val) => setFormData(p => ({...p, proveedorId: val}))} /></div>
              </div>
            </div>

            {/* SECCIÓN 4: Foto / Documentación */}
            <div className="space-y-6">
             

              <div className="pt-4 border-t border-[#2d313a]/50">
                <label className="block text-sm text-[#94a3b8] mb-4">Galería Adicional (Placa, Daños, Perspectivas)</label>

                {/* 👈 LISTA DE IMÁGENES GUARDADAS EN BASE DE DATOS */}
               {imagenesExistentes.length > 0 && (
                  <div className="mb-4 p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl space-y-3">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5M5 19v-4a2 2 0 002-2h11a2 2 0 002-2V9a2 2 0 00-2-2h-5l-2-2H7a2 2 0 00-2 2v10m11 4h3m-3 0V7" /></svg>
                      Archivos guardados en SharePoint ({imagenesExistentes.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {imagenesExistentes.map((img) => (
                        <div key={img.id} className="flex items-center justify-between p-2.5 bg-[#0f1115] border border-[#2d313a] rounded-xl text-sm group hover:border-indigo-500/30 transition-all">
                          <div className="flex items-center gap-2 truncate pr-2">
                            <span className="text-base shrink-0">📎</span>
                            <span className="text-[#e2e8f0] truncate" title={img.nombre}>{img.nombre}</span>
                          </div>
                          
                          <div className="flex items-center gap-1 shrink-0">
                            {/* Botón para visualizar en pestaña nueva */}
                            <a 
                              href={img.url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="p-1.5 text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors"
                              title="Visualizar archivo"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            </a>
                            
                            {/* Botón para forzar descarga */}
                           <button 
                              type="button"
                              onClick={() => handleDescargarExistente(img.url, img.nombre)}
                              className="p-1.5 text-green-400 hover:bg-green-500/10 rounded-lg transition-colors"
                              title="Descargar archivo"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              
                <GaleriaDropzone files={imagenesGaleria} onChange={setImagenesGaleria} />
              </div>
            </div>

          </form>
        </div>

        {/* FOOTER FIJO CON BOTONES */}
        <div className="px-6 py-4 border-t border-[#2d313a] bg-[#1a1d23] rounded-b-2xl flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={isSubmitting} className="px-5 py-2.5 text-sm font-medium text-[#94a3b8] hover:bg-[#2d313a] rounded-xl transition-colors">
            Cancelar
          </button>
          <button type="submit" form="equipo-form" disabled={isSubmitting} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold flex items-center gap-2 transition-all">
            {isSubmitting && (
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            )}
            {isSubmitting ? 'Guardando...' : (equipo ? 'Actualizar Activo' : 'Registrar Activo')}
          </button>
        </div>

      </div>
    </div>
  );
}