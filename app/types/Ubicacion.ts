export interface Ubicacion {
  id: number;
  nombre: string;
  direccion: string;
  parentUbicacionId: number | null;
  ponerEnMapa: boolean;
  latitud: number | null;
  longitud: number | null;
  imagenUrl: string | null;
  createdAt: string;
  updatedAt: string;
}



// DTO para crear una nueva ubicación (todos los campos son opcionales excepto 'nombre')
export interface AddUbicacionDto {
  nombre: string;
  direccion?: string;
  parentUbicacionId?: number;
  ponerEnMapa?: boolean;
  latitud?: number;
  longitud?: number;
}

// DTO para actualizar una ubicación existente (todos los campos son opcionales)
export interface UpdateUbicacionDto {
  nombre?: string;
  direccion?: string;
  parentUbicacionId?: number;
  ponerEnMapa?: boolean;
  latitud?: number;
  longitud?: number;
}

