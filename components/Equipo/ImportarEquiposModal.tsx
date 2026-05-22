'use client';

import { useState } from 'react';
import { useToast } from '../ui/ToastContext';
import ImportarEquipoAyuda from './ImportarEquipoAyuda';

interface ImportarEquiposModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void; // Para recargar la tabla después de importar
}

export default function ImportarEquiposModal({ isOpen, onClose, onSuccess }: ImportarEquiposModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedZip, setSelectedZip] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [resultado, setResultado] = useState<any>(null); // Para mostrar errores si los hay
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  
  const { showToast } = useToast();
  const API_URL = process.env.NEXT_PUBLIC_API_URLMAINTENANCE;

  // --- DRAG & DROP HANDLERS ---
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed') {
        setSelectedZip(file);
        setResultado(null); // Limpiamos resultados anteriores
      } else {
        showToast('error', 'Por favor, sube únicamente un archivo .zip');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedZip(e.target.files[0]);
      setResultado(null);
    }
  };

  // --- SUBIR AL BACKEND ---
  const handleUpload = async () => {
    if (!selectedZip) return;
    
    setIsUploading(true);
    setResultado(null);

    const formData = new FormData();
    formData.append('archivoZip', selectedZip); // Debe coincidir con el FileInterceptor del Backend

    try {
      const response = await fetch(`${API_URL}/equipos/excel-zip`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al procesar el archivo ZIP');
      }

      // El backend nos devuelve { mensaje, totalErrores, detallesErrores }
      setResultado(data);
      
      if (data.totalErrores === 0) {
        showToast('success', data.mensaje);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 2000);
      } else {
        showToast('warning', `Proceso terminado con ${data.totalErrores} errores en el Excel.`);
        onSuccess(); // Recargamos de todos modos porque algunos sí se crearon
      }

    } catch (error: any) {
      showToast('error', error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Limpiar al cerrar
  const handleClose = () => {
    if (!isUploading) {
      setSelectedZip(null);
      setResultado(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose}></div>
      <div className="relative w-full max-w-xl bg-[#1a1d23] rounded-2xl shadow-2xl border border-[#2d313a] flex flex-col">
        
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-[#2d313a] flex justify-between items-center bg-[#1a1d23] rounded-t-2xl">
          <h2 className="text-xl font-semibold text-[#e2e8f0] flex items-center gap-2">
            <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Importación Masiva
          </h2>

          <button 
                onClick={() => setIsHelpOpen(true)}
                className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-colors text-sm font-bold"
                title="Ver instrucciones"
              >
                ?
              </button>

          <button onClick={handleClose} disabled={isUploading} className="text-[#94a3b8] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* CONTENIDO */}
        <div className="p-6">
          <p className="text-sm text-[#94a3b8] mb-4">
            Comprime tu archivo <span className="text-white font-semibold">Excel (.xlsx)</span> y las <span className="text-white font-semibold">fotografías</span> en un solo archivo <span className="text-white font-semibold">.zip</span> y súbelo aquí.
          </p>

          {!resultado ? (
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative flex flex-col items-center justify-center w-full p-10 border-2 border-dashed rounded-xl transition-all ${
                isDragging ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' : 'border-[#2d313a] bg-[#0f1115] hover:border-[#475569]'
              }`}
            >
              <input 
                type="file" 
                accept=".zip,application/zip"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isUploading}
              />
              
              <div className="flex flex-col items-center text-center">
                <div className={`p-4 rounded-full mb-3 ${selectedZip ? 'bg-green-500/20 text-green-400' : 'bg-[#1a1d23] text-indigo-400'}`}>
                  {selectedZip ? (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  ) : (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  )}
                </div>
                
                <h3 className="text-base font-semibold text-white mb-1">
                  {selectedZip ? selectedZip.name : (isDragging ? 'Suelta el ZIP aquí' : 'Selecciona un archivo .zip')}
                </h3>
                <p className="text-xs text-[#64748b]">
                  {selectedZip ? `${(selectedZip.size / 1024 / 1024).toFixed(2)} MB listos para subir` : 'O arrástralo y suéltalo dentro de esta área'}
                </p>
              </div>
            </div>
          ) : (
            /* RESUMEN DE RESULTADOS */
            <div className="bg-[#0f1115] border border-[#2d313a] rounded-xl p-5">
              <h3 className={`text-lg font-bold mb-2 flex items-center gap-2 ${resultado.totalErrores === 0 ? 'text-green-400' : 'text-yellow-400'}`}>
                {resultado.totalErrores === 0 ? '¡Importación Exitosa!' : 'Importación con Errores'}
              </h3>
              <p className="text-sm text-[#e2e8f0] mb-4">{resultado.mensaje}</p>
              
              {resultado.totalErrores > 0 && (
                <div className="bg-[#1a1d23] rounded-lg p-3 max-h-48 overflow-y-auto border border-red-500/20">
                  <p className="text-xs font-semibold text-red-400 mb-2 uppercase tracking-wider">Filas que fallaron ({resultado.totalErrores}):</p>
                  <ul className="space-y-1 text-sm text-[#94a3b8]">
                    {resultado.detallesErrores.map((err: string, i: number) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-red-500">•</span> {err}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-[#2d313a] bg-[#1a1d23] rounded-b-2xl flex justify-end gap-3">
          <button type="button" onClick={handleClose} disabled={isUploading} className="px-5 py-2.5 text-sm font-medium text-[#94a3b8] hover:bg-[#2d313a] rounded-xl transition-colors">
            {resultado ? 'Cerrar' : 'Cancelar'}
          </button>
          
          {!resultado && (
            <button 
              onClick={handleUpload} 
              disabled={!selectedZip || isUploading} 
              className={`px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all ${
                !selectedZip || isUploading ? 'bg-indigo-600/50 text-white/50 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              }`}
            >
              {isUploading ? (
                <>
                  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Procesando ZIP...
                </>
              ) : 'Importar Equipos'}
            </button>
          )}
        </div>


        <ImportarEquipoAyuda 
        isOpen={isHelpOpen} 
        onClose={() => setIsHelpOpen(false)} 
      />

      </div>
    </div>
  );
}