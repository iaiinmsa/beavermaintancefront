'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';


interface ImportarEquipoAyudaProps {
  isOpen: boolean;
  onClose: () => void;
}

const CAMPOS = [
  { nombre: 'NombreActivo', req: true, desc: 'Nombre descriptivo del equipo.', ejemplo: 'Máquina CNC', valores: [] },
  { nombre: 'Departamento', req: true, desc: 'Nombre exacto del departamento en el sistema.', ejemplo: 'MTO, Producción', valores: [] },
  { nombre: 'Categoria', req: true, desc: 'Categoría tal como existe en el catálogo.', ejemplo: 'PC ESCRITORIO', valores: [] },
  { nombre: 'Tipo', req: true, desc: 'Valor exacto en mayúsculas.', ejemplo: '', valores: ['MAQUINARIA','VEHICULO','TECNOLOGIA','MOBILIARIO','EQUIPO','HERRAMIENTA','SOFTWARE'] },
  { nombre: 'Estado', req: true, desc: 'Estado operativo exacto.', ejemplo: '', valores: ['OPERATIVO','EN_MANTENIMIENTO','DADO_DE_BAJA'] },
  { nombre: 'NumeroSerie', req: false, desc: 'Número de serie del fabricante. Debe ser único.', ejemplo: 'SN-9988', valores: [] },
  { nombre: 'Modelo', req: false, desc: 'Modelo del equipo.', ejemplo: 'DROP, CRACKER', valores: [] },
  { nombre: 'Fabricante', req: false, desc: 'Nombre del fabricante o marca.', ejemplo: 'Dell, Siemens', valores: [] },
  { nombre: 'CodigoBarras', req: false, desc: 'Código de barras o QR asociado.', ejemplo: '100, CB-2025', valores: [] },
  { nombre: 'TrabajadorResponsable', req: false, desc: 'Email del usuario activo en el sistema.', ejemplo: 'usuario@empresa.com', valores: [] },
  { nombre: 'Ubicacion', req: false, desc: 'Nombre exacto de la ubicación registrada.', ejemplo: 'OFICINA IT', valores: [] },
  { nombre: 'Area', req: false, desc: 'Área específica dentro de la ubicación.', ejemplo: 'informatica, Zona A', valores: [] },
  { nombre: 'Potencia', req: false, desc: 'Potencia como texto libre.', ejemplo: '12000, 5HP', valores: [] },
  { nombre: 'HorasActuales', req: false, desc: 'Número entero o decimal. Dejar vacío si no aplica.', ejemplo: '0, 1000', valores: [] },
  { nombre: 'KmActuales', req: false, desc: 'Solo para vehículos. Dejar vacío si no aplica.', ejemplo: '6000, 125000', valores: [] },
  { nombre: 'CostoAdquisicion', req: false, desc: 'Solo el número, sin símbolo de moneda ni comas.', ejemplo: '15000', valores: [] },
  { nombre: 'FechaPuestaServicio', req: false, desc: 'Formato YYYY-MM-DD.', ejemplo: '2024-02-16', valores: [] },
  { nombre: 'FechaExpiracionGarantia', req: false, desc: 'Formato YYYY-MM-DD.', ejemplo: '2026-02-16', valores: [] },
  { nombre: 'Contratista', req: false, desc: 'Nombre exacto del contratista registrado.', ejemplo: 'Constructora ABC', valores: [] },
  { nombre: 'Proveedor', req: false, desc: 'Nombre exacto del proveedor registrado.', ejemplo: 'tecnova', valores: [] },
  { nombre: 'Descripcion', req: false, desc: 'Texto libre. Sin saltos de línea dentro de la celda.', ejemplo: '8 gb ram, color gris', valores: [] },
  { nombre: 'InformacionAdicional', req: false, desc: 'Notas extra del activo.', ejemplo: 'Comprado por proyecto especial', valores: [] },
  { nombre: 'EquipoPadre', req: false, desc: 'NumeroSerie del equipo padre si aplica.', ejemplo: 'SN-0001', valores: [] },
];

const ERRORES = [
  {
    titulo: 'Columna con nombre incorrecto',
    detalle: 'Si dice nombreActivo en vez de NombreActivo el sistema no la reconoce. Copia los nombres exactamente como aparecen en la pestaña "Columnas".',
  },
  {
    titulo: 'Valor de Tipo o Estado inválido',
    detalle: 'Solo se aceptan valores exactos en mayúsculas. "tecnologia" o "Tecnología" causará error — debe ser TECNOLOGIA.',
  },
  {
    titulo: 'Fechas en formato incorrecto',
    detalle: 'Excel guarda fechas como 16/02/2024. El sistema requiere 2024-02-16. Formatea esas celdas como texto con ese patrón.',
  },
  {
    titulo: 'Departamento o Categoría no registrada',
    detalle: 'Si el nombre no existe en el sistema la fila se rechaza. Verifica que estén creados antes de importar.',
  },
  {
    titulo: 'Email de trabajador no encontrado',
    detalle: 'TrabajadorResponsable debe ser el email exacto de un usuario activo en el sistema.',
  },
  {
    titulo: 'Costo con símbolo de moneda',
    detalle: 'Escribir $15,000 o 15.000,00 causa error. Usar solo el número: 15000.',
  },
  {
    titulo: 'Columnas requeridas vacías',
    detalle: 'Si NombreActivo, Departamento, Categoria, Tipo o Estado están vacíos, esa fila se salta o lanza error.',
  },
];

const PASOS = [
  {
    titulo: 'Descarga la plantilla',
    detalle: 'Usa el botón "Descargar plantilla" — ya tiene los nombres de columna correctos y filas de ejemplo.',
  },
  {
    titulo: 'Llena los datos',
    detalle: 'Borra las filas de ejemplo antes de subir. No agregues columnas extra ni cambies el orden existente.',
  },
  {
    titulo: 'Verifica los valores exactos',
    detalle: 'Revisa que Tipo y Estado usen exactamente los valores permitidos en mayúsculas.',
  },
  {
    titulo: 'Comprime en .zip',
    detalle: 'Incluye el Excel y opcionalmente las fotografías. Las fotos deben llamarse igual que el NumeroSerie del equipo.',
  },
  {
    titulo: 'Sube el archivo',
    detalle: 'Arrastra el .zip al área de importación o haz clic para seleccionarlo.',
  },
  {
    titulo: 'Revisa el resultado',
    detalle: 'El sistema mostrará cuántos registros se importaron y cuáles tuvieron error con el motivo exacto.',
  },
];


const descargarPlantilla = () => {
  // 1. Definimos los encabezados y una fila de ejemplo
  const datosEjemplo = [
    {
      NombreActivo: 'MotorSiemensPrueba',
      NumeroSerie: '55-XYZ',
      Modelo: 'CRACKER',
      Departamento: 'MTO', // Debe coincidir con la BD
      Categoria: 'PC ESCRITORIO', // Debe coincidir con la BD
      TrabajadorResponsable: 'smunguia@inmsaargo.com',
      Tipo: 'TECNOLOGIA',
      Estado: 'OPERATIVO',
      Fabricante: 'Siemens',
      CodigoBarras: '101',
      Potencia: '',
      HorasActuales: '12000',
      KmActuales: '1000',
      Descripcion: 'medidas de 12 x 10',
      CostoAdquisicion: '30000',
      Ubicacion: 'preparavion',
      Area: 'ALMACEN',
      EquipoPadre: '',
      Contratista: 'Constructora ABC',
      Proveedor: 'tecnova',
      FechaPuestaServicio: '2024-02-16',
      FechaExpiracionGarantia: '2026-02-16',
      InformacionAdicional: '',
      FotoPrincipal: 'motor_siemens.jpg' // Nombre exacto del archivo en el ZIP
    }
  ];

  // 2. Convertimos el JSON a una hoja de cálculo
  const worksheet = XLSX.utils.json_to_sheet(datosEjemplo);
  const workbook = XLSX.utils.book_new();
  
  // 3. Añadimos la hoja al libro de trabajo
  XLSX.utils.book_append_sheet(workbook, worksheet, "Plantilla Activos");

  // 4. Forzamos la descarga como un archivo Excel nativo (.xlsx)
  XLSX.writeFile(workbook, "Plantilla_Importacion_Activos.xlsx");
};


type Tab = 'columnas' | 'errores' | 'pasos';

export default function ImportarEquipoAyuda({ isOpen, onClose }: ImportarEquipoAyudaProps) {
  const [tab, setTab] = useState<Tab>('columnas');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-[#1a1d23] rounded-2xl shadow-2xl border border-[#2d313a] flex flex-col max-h-[85vh]">

        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2d313a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#e2e8f0]">Guía de Importación Masiva</h2>
              <p className="text-xs text-[#64748b]">Cómo preparar correctamente el archivo Excel</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#94a3b8] hover:text-white transition-colors p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between px-6 pt-4 border-b border-[#2d313a]">
          <div className="flex gap-1">
            {(['columnas', 'errores', 'pasos'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all capitalize ${
                  tab === t
                    ? 'bg-[#0f1115] text-indigo-400 border border-b-0 border-[#2d313a]'
                    : 'text-[#64748b] hover:text-[#94a3b8]'
                }`}
              >
                {t === 'columnas' ? 'Columnas del Excel' : t === 'errores' ? 'Errores comunes' : 'Paso a paso'}
              </button>
            ))}
          </div>

          {/* Descargar plantilla */}
          <button
            onClick={descargarPlantilla}
            className="flex items-center gap-1.5 px-3 py-1.5 mb-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-lg border border-emerald-500/20 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Descargar plantilla
          </button>
        </div>

        {/* Contenido */}
        <div className="overflow-y-auto flex-1 p-6">

          {/* ── Columnas ── */}
          {tab === 'columnas' && (
            <div className="space-y-1">
              <div className="flex items-center gap-3 mb-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-300">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                La primera fila del Excel debe contener exactamente los nombres de columna tal como se muestran aquí.
              </div>

              {/* Requeridas */}
              <p className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider mb-2">Campos obligatorios</p>
              {CAMPOS.filter((c) => c.req).map((c) => (
                <div key={c.nombre} className="flex items-start gap-3 py-2.5 border-b border-[#2d313a]/60 last:border-0">
                  <code className="text-xs font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded shrink-0 mt-0.5 whitespace-nowrap">
                    {c.nombre}
                  </code>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs px-1.5 py-0.5 rounded font-medium bg-red-500/15 text-red-400">requerido</span>
                      <span className="text-xs text-[#94a3b8]">{c.desc}</span>
                    </div>
                    {c.valores.length > 0 ? (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {c.valores.map((v) => (
                          <span key={v} className="text-xs font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20">{v}</span>
                        ))}
                      </div>
                    ) : c.ejemplo ? (
                      <span className="text-xs text-[#64748b] mt-0.5 block">Ej: {c.ejemplo}</span>
                    ) : null}
                  </div>
                </div>
              ))}

              {/* Opcionales */}
              <p className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider mt-5 mb-2">Campos opcionales</p>
              {CAMPOS.filter((c) => !c.req).map((c) => (
                <div key={c.nombre} className="flex items-start gap-3 py-2.5 border-b border-[#2d313a]/60 last:border-0">
                  <code className="text-xs font-mono text-[#94a3b8] bg-[#2d313a] px-2 py-0.5 rounded shrink-0 mt-0.5 whitespace-nowrap">
                    {c.nombre}
                  </code>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs px-1.5 py-0.5 rounded font-medium bg-[#2d313a] text-[#64748b]">opcional</span>
                      <span className="text-xs text-[#94a3b8]">{c.desc}</span>
                    </div>
                    {c.ejemplo && <span className="text-xs text-[#64748b] mt-0.5 block">Ej: {c.ejemplo}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Errores ── */}
          {tab === 'errores' && (
            <div className="space-y-3">
              {ERRORES.map((e, i) => (
                <div key={i} className="flex gap-3 p-4 bg-red-500/5 border border-red-500/15 rounded-xl">
                  <svg className="w-5 h-5 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-[#e2e8f0] mb-1">{e.titulo}</p>
                    <p className="text-xs text-[#94a3b8] leading-relaxed">{e.detalle}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Pasos ── */}
          {tab === 'pasos' && (
            <div className="space-y-4">
              {PASOS.map((p, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-sm font-semibold shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-sm font-semibold text-[#e2e8f0] mb-0.5">{p.titulo}</p>
                    <p className="text-xs text-[#94a3b8] leading-relaxed">{p.detalle}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#2d313a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
