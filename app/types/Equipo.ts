export interface Equipo {
  id: number;
  nombre: string;
  tipo: string;
  numeroSerie?: string;
  estado: string;
  departamentoId?: number | null;
  categoriaId?: number | null;
  descripcion?: string;
  fabricante?: string;
  modelo?: string;
  potencia?: string;
  codigoBarras?: string;
  costoAdquisicion?: number;
  ubicacionId?: number | null;
  area?: string;
  kmActuales?: number;
  horasActuales?: number;
  trabajadorPrincipalId?: number | null;
  equipoPadreId?: number | null;
  contratistaId?: number | null;
  proveedorId?: number | null;
  fechaPuestaServicio?: string;
  fechaExpiracionGarantia?: string;
  informacionAdicional?: string;
  imagenUrl?: string | null; // Asumo que querrás fotos igual que en ubicaciones
}


export enum TipoEquipo {
  MOBILIARIO = 'MOBILIARIO',
  MAQUINARIA = 'MAQUINARIA'
}

export enum EstadoEquipo {
  OPERATIVO = 'OPERATIVO',
  EN_MANTENIMIENTO = 'EN_MANTENIMIENTO',
  DADO_DE_BAJA = 'DADO_DE_BAJA'
}

