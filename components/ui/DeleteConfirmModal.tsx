

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

export default function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Eliminar registro?',
  message = '¿Estás seguro de que deseas eliminar este elemento? Esta acción no se puede deshacer.'
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm transition-opacity">
      {/* Contenedor del Modal */}
      <div className="bg-[#0f1115] border border-[#2d313a] rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Contenido */}
        <div className="p-6">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#f43f5e]/10 mb-4">
            <svg className="w-6 h-6 text-[#f43f5e]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-[#e2e8f0] mb-2">{title}</h3>
          <p className="text-sm text-[#94a3b8]">{message}</p>
        </div>

        {/* Botones de acción */}
        <div className="px-6 py-4 bg-[#1a1d24] border-t border-[#2d313a] flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#e2e8f0] bg-transparent border border-[#2d313a] hover:bg-[#2d313a] transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onConfirm();
            }}
            className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-[#f43f5e] hover:bg-[#e11d48] shadow-lg shadow-[#f43f5e]/20 transition-colors"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  );
}