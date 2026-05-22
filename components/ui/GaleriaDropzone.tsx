'use client';

import { useState, useRef, useCallback } from 'react';

export interface GaleriaFile {
  file: File;
  previewUrl: string;
  id: string; // único para React key
}

interface GaleriaDropzoneProps {
  files: GaleriaFile[];
  onChange: (files: GaleriaFile[]) => void;
}

export default function GaleriaDropzone({ files, onChange }: GaleriaDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Procesar archivos nuevos ──────────────────────────────────────────────
  const processFiles = useCallback((newFiles: FileList | File[]) => {
    const arr = Array.from(newFiles);
    const nuevos: GaleriaFile[] = arr.map((file) => ({
      file,
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
    }));
    onChange([...files, ...nuevos]);
  }, [files, onChange]);

  // ── Drag & Drop handlers (ARREGLADO) ──────────────────────────────────────
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy'; // 👈 Esto le dice al navegador que permita soltar el archivo
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  // ── Input file handler ────────────────────────────────────────────────────
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
      e.target.value = ''; 
    }
  };

  // ── Eliminar archivo ──────────────────────────────────────────────────────
  const handleRemove = (id: string) => {
    const updated = files.filter((f) => f.id !== id);
    onChange(updated);
  };

  // ── Descargar archivo local (antes de subir) ──────────────────────────────
  const handleDownload = (item: GaleriaFile) => {
    const url = item.previewUrl || URL.createObjectURL(item.file);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ── Icono por tipo de archivo ─────────────────────────────────────────────
  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return null; 
    if (file.type === 'application/pdf') return '📄';
    if (file.type.includes('word')) return '📝';
    if (file.type.includes('excel') || file.type.includes('spreadsheet')) return '📊';
    if (file.name.endsWith('.dwg')) return '📐';
    return '📎';
  };

  return (
    <div className="space-y-3">
      {/* Zona de drop */}
      <div
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl p-6 cursor-pointer transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]'
            : 'border-[#2d313a] bg-[#0f1115] hover:border-indigo-500/60 hover:bg-indigo-500/5'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.dwg"
          onChange={handleInputChange}
          className="hidden"
        />

        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
          isDragging ? 'bg-indigo-500/20' : 'bg-[#1a1d23]'
        }`}>
          <svg className={`w-6 h-6 transition-colors ${isDragging ? 'text-indigo-400' : 'text-[#94a3b8]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>

        <div className="text-center">
          <p className={`text-sm font-medium transition-colors ${isDragging ? 'text-indigo-400' : 'text-[#94a3b8]'}`}>
            {isDragging ? '¡Suelta los archivos aquí!' : 'Arrastra archivos aquí o haz clic'}
          </p>
          <p className="text-xs text-[#64748b] mt-1">
            Imágenes, PDF, Excel, Word, DWG — Múltiples archivos permitidos
          </p>
        </div>
      </div>

      {/* Grid de previews (Fotos Nuevas) */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {files.map((item) => {
            const icon = getFileIcon(item.file);
            const isImage = item.file.type.startsWith('image/');
            const sizeMB = (item.file.size / 1024 / 1024).toFixed(2);

            return (
              <div key={item.id} className="group relative bg-[#0f1115] border border-[#2d313a] rounded-xl overflow-hidden hover:border-indigo-500/40 transition-all">
                {/* Vista previa */}
                <div className="h-28 flex items-center justify-center bg-[#0f1115]">
                  {isImage && item.previewUrl ? (
                    <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-4xl">{icon}</span>
                      <span className="text-xs text-[#64748b] uppercase font-mono">{item.file.name.split('.').pop()}</span>
                    </div>
                  )}

                  {/* Overlay con acciones */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleDownload(item); }} className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg" title="Descargar">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    </button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); handleRemove(item.id); }} className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg" title="Eliminar">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>

                {/* Info del archivo */}
                <div className="px-2.5 py-2 border-t border-[#2d313a]">
                  <p className="text-xs font-medium text-[#e2e8f0] truncate">{item.file.name}</p>
                  <p className="text-xs text-[#64748b] mt-0.5">{sizeMB} MB</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}