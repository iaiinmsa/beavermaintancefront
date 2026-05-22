export interface Department {
  id: number;
  nombre: string;
  descripcion?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddDepartamentoDto {
  nombre: string;
  descripcion?: string;
}

export interface UpdateDepartamentoDto {
  nombre?: string;
  descripcion?: string;
}
