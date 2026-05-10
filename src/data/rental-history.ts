export type RentalStatus = 'active' | 'completed' | 'cancelled';

export type CancellationReason = 'powerBankFaulty' | 'userCanceled' | 'other';

export type CardBrand = 'visa' | 'mastercard' | 'amex';

export type ExtraChargeLabel = 'overdue' | 'damage' | 'earlyCancellation';

export interface RentalStation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface RentalPaymentMethod {
  brand: CardBrand;
  last4: string;
}

export interface RentalExtraCharge {
  labelKey: ExtraChargeLabel;
  amount: number;
}

/**
 * Historical rental record. Persisted in MMKV via rental-history.store.
 *
 * Field optionality reflects the lifecycle:
 * - status === 'active': only id, status, startedAt, pickupStation,
 *   hourlyRate are guaranteed. Everything else may be undefined until
 *   the rental finishes (recibo-final.tsx fills the rest at close-out).
 * - status === 'completed': all fields except cancellationReason are set.
 * - status === 'cancelled': endedAt and cancellationReason are set;
 *   paymentMethod may be omitted if total === 0 (no charge); otherwise
 *   total + paymentMethod follow the same rules as completed.
 */
export interface Rental {
  id: string;
  status: RentalStatus;
  startedAt: string;
  endedAt?: string;
  pickupStation: RentalStation;
  returnStation?: RentalStation;
  hourlyRate: number;
  hoursCharged?: number;
  subtotal?: number;
  extraCharges?: RentalExtraCharge[];
  total?: number;
  paymentMethod?: RentalPaymentMethod;
  cancellationReason?: CancellationReason;
}

const STATIONS = {
  poblado: {
    id: 'st-poblado',
    name: 'Estación El Poblado',
    address: 'Calle 10 #43-12, El Poblado',
    latitude: 6.2086,
    longitude: -75.5681,
  },
  andino: {
    id: 'st-andino',
    name: 'C.C. Andino',
    address: 'Carrera 11 #82-71, Chapinero',
    latitude: 4.666,
    longitude: -74.054,
  },
  parque93: {
    id: 'st-parque-93',
    name: 'Parque de la 93',
    address: 'Calle 93 #11-A, Chicó',
    latitude: 4.6764,
    longitude: -74.0481,
  },
  carrera11: {
    id: 'st-carrera-11',
    name: 'Estación Carrera 11',
    address: 'Carrera 11 #95-30, Chicó',
    latitude: 4.6804,
    longitude: -74.0498,
  },
  titan: {
    id: 'st-titan',
    name: 'Titán Plaza',
    address: 'Av. Boyacá #80-94, Engativá',
    latitude: 4.6892,
    longitude: -74.0974,
  },
  santafe: {
    id: 'st-santafe',
    name: 'C.C. Santafé',
    address: 'Calle 185 #45-03, Usaquén',
    latitude: 4.761,
    longitude: -74.0454,
  },
  unicentro: {
    id: 'st-unicentro',
    name: 'C.C. Unicentro',
    address: 'Av. 15 #124-30, Usaquén',
    latitude: 4.7026,
    longitude: -74.0411,
  },
  aeropuerto: {
    id: 'st-aeropuerto',
    name: 'Aeropuerto El Dorado',
    address: 'Av. El Dorado, Terminal 1',
    latitude: 4.7016,
    longitude: -74.1469,
  },
  tequendama: {
    id: 'st-tequendama',
    name: 'Hotel Tequendama',
    address: 'Carrera 10 #26-21, Centro',
    latitude: 4.6126,
    longitude: -74.0697,
  },
} as const satisfies Record<string, RentalStation>;

// MOCK_RENTAL_HISTORY only carries finished rentals (completed +
// cancelled). The currently-active rental (if any) lives exclusively
// in useActiveRentalStore — rental-history.tsx merges both at render
// time so there is one source of truth per concept and no duplication.
export const MOCK_RENTAL_HISTORY: Rental[] = [
  // --- 5 completed ---
  // 2h 35min, same pickup/return
  {
    id: 'RNT-CD5678',
    status: 'completed',
    startedAt: '2026-05-04T14:15:00.000Z',
    endedAt: '2026-05-04T16:50:00.000Z',
    pickupStation: STATIONS.andino,
    returnStation: STATIONS.andino,
    hourlyRate: 5000,
    hoursCharged: 3,
    subtotal: 15000,
    total: 15000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // 1h 5min, different pickup/return
  {
    id: 'RNT-EF9012',
    status: 'completed',
    startedAt: '2026-05-02T18:00:00.000Z',
    endedAt: '2026-05-02T19:05:00.000Z',
    pickupStation: STATIONS.parque93,
    returnStation: STATIONS.carrera11,
    hourlyRate: 5000,
    hoursCharged: 2,
    subtotal: 10000,
    total: 10000,
    paymentMethod: { brand: 'mastercard', last4: '8800' },
  },
  // 3h 40min
  {
    id: 'RNT-GH3456',
    status: 'completed',
    startedAt: '2026-04-29T11:30:00.000Z',
    endedAt: '2026-04-29T15:10:00.000Z',
    pickupStation: STATIONS.titan,
    returnStation: STATIONS.titan,
    hourlyRate: 5000,
    hoursCharged: 4,
    subtotal: 20000,
    total: 20000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // 30 min
  {
    id: 'RNT-IJ7890',
    status: 'completed',
    startedAt: '2026-04-25T10:00:00.000Z',
    endedAt: '2026-04-25T10:30:00.000Z',
    pickupStation: STATIONS.santafe,
    returnStation: STATIONS.santafe,
    hourlyRate: 5000,
    hoursCharged: 1,
    subtotal: 5000,
    total: 5000,
    paymentMethod: { brand: 'amex', last4: '1003' },
  },
  // 53h 30min — overdue with extra charge
  {
    id: 'RNT-KL2345',
    status: 'completed',
    startedAt: '2026-04-15T09:00:00.000Z',
    endedAt: '2026-04-17T14:30:00.000Z',
    pickupStation: STATIONS.unicentro,
    returnStation: STATIONS.titan,
    hourlyRate: 5000,
    hoursCharged: 54,
    subtotal: 270000,
    extraCharges: [{ labelKey: 'overdue', amount: 50000 }],
    total: 320000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },

  // --- 2 cancelled ---
  // No charge — power bank reported faulty within 5min of pickup
  {
    id: 'RNT-MN6789',
    status: 'cancelled',
    startedAt: '2026-04-10T13:00:00.000Z',
    endedAt: '2026-04-10T13:05:00.000Z',
    pickupStation: STATIONS.aeropuerto,
    returnStation: STATIONS.aeropuerto,
    hourlyRate: 5000,
    hoursCharged: 0,
    subtotal: 0,
    total: 0,
    cancellationReason: 'powerBankFaulty',
  },
  // Partial charge — user cancelled mid-rental, hourlyRate * 0.5
  {
    id: 'RNT-OP0123',
    status: 'cancelled',
    startedAt: '2026-04-05T17:00:00.000Z',
    endedAt: '2026-04-05T17:30:00.000Z',
    pickupStation: STATIONS.tequendama,
    returnStation: STATIONS.tequendama,
    hourlyRate: 5000,
    hoursCharged: 0,
    subtotal: 0,
    extraCharges: [{ labelKey: 'earlyCancellation', amount: 2500 }],
    total: 2500,
    paymentMethod: { brand: 'mastercard', last4: '8800' },
    cancellationReason: 'userCanceled',
  },
];
