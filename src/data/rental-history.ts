export type RentalStatus = 'activo' | 'finalizado' | 'cancelado' | 'penalizado';

export interface Rental {
  id: string;
  estacion: string;
  fechaInicio: string; // ISO date
  duracionMinutos: number; // total minutos
  costoFinal: number; // COP
  estado: RentalStatus;
}

export const MOCK_RENTAL_HISTORY: Rental[] = [
  {
    id: 'rental-1',
    estacion: 'C.C. Santafé',
    fechaInicio: '2025-05-06T09:30:00.000Z',
    duracionMinutos: 0, // en curso, no aplica
    costoFinal: 0, // en curso, sin costo final aún
    estado: 'activo',
  },
  {
    id: 'rental-2',
    estacion: 'C.C. Andino',
    fechaInicio: '2025-05-04T14:15:00.000Z',
    duracionMinutos: 135, // 2h 15m
    costoFinal: 11250,
    estado: 'finalizado',
  },
  {
    id: 'rental-3',
    estacion: 'Parque de la 93',
    fechaInicio: '2025-05-02T18:00:00.000Z',
    duracionMinutos: 65, // 1h 05m
    costoFinal: 5500,
    estado: 'finalizado',
  },
  {
    id: 'rental-4',
    estacion: 'Titán Plaza',
    fechaInicio: '2025-04-29T11:30:00.000Z',
    duracionMinutos: 220, // 3h 40m
    costoFinal: 18400,
    estado: 'finalizado',
  },
  {
    id: 'rental-5',
    estacion: 'C.C. Unicentro',
    fechaInicio: '2025-04-25T16:00:00.000Z',
    duracionMinutos: 0, // se canceló antes
    costoFinal: 0,
    estado: 'cancelado',
  },
];
