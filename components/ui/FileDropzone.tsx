'use client';
import { useState } from 'react';

interface FileDropzoneProps {
  selectedFile: File | null;
  previewUrl: string | null;
  onFileChange: (file: File | null, preview: string | null) => void;
}

export default function FileDropzone({ selectedFile, previewUrl, onFileChange }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const processFile = (file?: File) => {
    if (!file) return;
    const preview = file.type.startsWith('image/') ? URL.createObjectURL(file) : null;
    onFileChange(file, preview);
  };

  const clearFile = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    onFileChange(null, null);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#94a3b8]">
        Adjuntar Documentación (Planos, Excel, Manuales, Fotos)
      </label>
      <div 
        onDragOver={handleDragOver} 
        onDragEnter={handleDragOver} 
        onDragLeave={handleDragLeave} 
        onDrop={handleDrop}
        className={`relative group border-2 border-dashed rounded-xl p-6 transition-all ${isDragging ? 'border-[#6366f1] bg-[#6366f1]/10' : 'border-[#2d313a] bg-[#0f1115] hover:border-[#6366f1]'}`}
      >
        {selectedFile || previewUrl ? (
          <div className="relative flex flex-col items-center text-center z-10">
            
            {/* VISTA PREVIA O ICONO */}
            {previewUrl && previewUrl.startsWith('blob:') ? (
              <img src={previewUrl} alt="Preview" className="h-32 w-auto object-cover rounded-lg mb-3" />
            ) : (
              <div className="h-24 w-24 bg-[#1a1d23] rounded-2xl flex items-center justify-center mb-3 border border-[#2d313a]">
                <svg className="w-12 h-12 text-[#6366f1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            )}

            {/* NOMBRE DEL ARCHIVO O LINK A SHAREPOINT */}
            {previewUrl && !previewUrl.startsWith('blob:') && !selectedFile ? (
              <a 
                href={previewUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-sm font-medium text-[#6366f1] hover:text-[#4f46e5] hover:underline truncate w-full max-w-xs mb-1"
                onClick={(e) => e.stopPropagation()} 
              >
                Ver archivo en SharePoint ↗
              </a>
            ) : (
              <p className="text-sm font-medium text-[#e2e8f0] truncate w-full max-w-xs">
                {selectedFile ? selectedFile.name : 'Archivo adjunto'}
              </p>
            )}

            <p className="text-xs text-[#94a3b8] mt-1 uppercase">
              {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : 'Haz clic ✕ para eliminar/reemplazar'}
            </p>

            {/* BOTÓN CERRAR / ELIMINAR */}
            <button
              type="button"
              onClick={clearFile}
              className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors z-20"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center cursor-pointer py-6">
            <svg className={`w-12 h-12 mb-3 transition-colors ${isDragging ? 'text-[#6366f1]' : 'text-[#94a3b8]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="text-sm text-[#94a3b8] font-medium">
              {isDragging ? '¡Suéltalo para adjuntar!' : 'Sube planos, fotos o documentos'}
            </span>
            <p className="text-xs text-[#64748b] mt-2">
              Formatos aceptados: DWG, PDF, Excel, Word e Imágenes
            </p>
            <input 
              type="file" 
              className="hidden" 
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx,.dwg" 
              onChange={handleInput} 
            />
          </label>
        )}
      </div>
    </div>
  );
}