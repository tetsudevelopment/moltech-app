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
}

export const MOCK_STATIONS: Station[] = [
  {
    id: 'andino',
    nombre: 'C.C. Andino',
    latitude: 4.666,
    longitude: -74.054,
    distanciaMetros: 300,
    disponibles: 5,
    precioPorHora: 5000,
    estado: 'listo',
    abierto: true,
  },
  {
    id: 'centro-mayor',
    nombre: 'C.C. Centro Mayor',
    latitude: 4.5786,
    longitude: -74.1004,
    distanciaMetros: 850,
    disponibles: 3,
    precioPorHora: 5000,
    estado: 'listo',
    abierto: true,
  },
  {
    id: 'santafe',
    nombre: 'C.C. Santafé',
    latitude: 4.761,
    longitude: -74.0454,
    distanciaMetros: 1200,
    disponibles: 8,
    precioPorHora: 4500,
    estado: 'listo',
    abierto: true,
  },
  {
    id: 'unicentro',
    nombre: 'C.C. Unicentro',
    latitude: 4.7026,
    longitude: -74.0411,
    distanciaMetros: 1500,
    disponibles: 2,
    precioPorHora: 5500,
    estado: 'listo',
    abierto: false,
  },
  {
    id: 'sabana',
    nombre: 'Estación de la Sabana',
    latitude: 4.6097,
    longitude: -74.0817,
    distanciaMetros: 2100,
    disponibles: 6,
    precioPorHora: 4000,
    estado: 'listo',
    abierto: true,
  },
];

export const FALLBACK_LOCATION = {
  latitude: 4.6097,
  longitude: -74.0817,
};
