export interface Station {
  id: string;
  nombre: string;
  latitude: number;
  longitude: number;
  distanciaMetros: number;
  disponibles: number;
  precioPorHora: number;
  estado: 'listo' | 'mantenimiento' | 'lleno';
  abierto: boolean;
  zona?: string;
  descripcion?: string;
}

export const FALLBACK_LOCATION = {
  latitude: 4.6097,
  longitude: -74.0817,
};
