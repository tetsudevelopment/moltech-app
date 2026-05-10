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
  granEstacion: {
    id: 'st-gran-estacion',
    name: 'C.C. Gran Estación',
    address: 'Av. La Esperanza #62-49, Salitre',
    latitude: 4.6533,
    longitude: -74.0833,
  },
  centroMayor: {
    id: 'st-centro-mayor',
    name: 'C.C. Centro Mayor',
    address: 'Calle 38A Sur #34D-51, Restrepo',
    latitude: 4.5775,
    longitude: -74.1011,
  },
  bulevarNiza: {
    id: 'st-bulevar-niza',
    name: 'Bulevar Niza',
    address: 'Calle 127 #60-25, Suba',
    latitude: 4.7196,
    longitude: -74.0727,
  },
} as const satisfies Record<string, RentalStation>;

// MOCK_RENTAL_HISTORY only carries finished rentals (completed +
// cancelled). The currently-active rental (if any) lives exclusively
// in useActiveRentalStore — rental-history.tsx merges both at render
// time so there is one source of truth per concept and no duplication.
//
// Ordered chronologically descending (most recent first). 16 completed +
// 4 cancelled = 20 entries total, providing enough volume to exercise
// the paginated "Cargar más" UI.
export const MOCK_RENTAL_HISTORY: Rental[] = [
  // 1h, 2026-05-09
  {
    id: 'RNT-QR4567',
    status: 'completed',
    startedAt: '2026-05-09T08:00:00.000Z',
    endedAt: '2026-05-09T09:00:00.000Z',
    pickupStation: STATIONS.andino,
    returnStation: STATIONS.andino,
    hourlyRate: 5000,
    hoursCharged: 1,
    subtotal: 5000,
    total: 5000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // 2h 15min, 2026-05-07
  {
    id: 'RNT-ST8901',
    status: 'completed',
    startedAt: '2026-05-07T19:30:00.000Z',
    endedAt: '2026-05-07T21:45:00.000Z',
    pickupStation: STATIONS.granEstacion,
    returnStation: STATIONS.granEstacion,
    hourlyRate: 5500,
    hoursCharged: 3,
    subtotal: 16500,
    total: 16500,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // 4h, 2026-05-06
  {
    id: 'RNT-UV2345',
    status: 'completed',
    startedAt: '2026-05-06T10:30:00.000Z',
    endedAt: '2026-05-06T14:30:00.000Z',
    pickupStation: STATIONS.unicentro,
    returnStation: STATIONS.unicentro,
    hourlyRate: 5500,
    hoursCharged: 4,
    subtotal: 22000,
    total: 22000,
    paymentMethod: { brand: 'mastercard', last4: '8800' },
  },
  // 2h 35min, 2026-05-04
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
  // 1h 5min, different pickup/return, 2026-05-02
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
  // 30 min, 2026-05-01
  {
    id: 'RNT-WX6789',
    status: 'completed',
    startedAt: '2026-05-01T16:00:00.000Z',
    endedAt: '2026-05-01T16:30:00.000Z',
    pickupStation: STATIONS.santafe,
    returnStation: STATIONS.santafe,
    hourlyRate: 4500,
    hoursCharged: 1,
    subtotal: 4500,
    total: 4500,
    paymentMethod: { brand: 'amex', last4: '1003' },
  },
  // 2h 50min, 2026-04-30
  {
    id: 'RNT-YZ0123',
    status: 'completed',
    startedAt: '2026-04-30T20:10:00.000Z',
    endedAt: '2026-04-30T23:00:00.000Z',
    pickupStation: STATIONS.parque93,
    returnStation: STATIONS.parque93,
    hourlyRate: 5000,
    hoursCharged: 3,
    subtotal: 15000,
    total: 15000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // 3h 40min, 2026-04-29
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
  // Cancelled, no charge — bulevar-niza powerbank faulty, 2026-04-28
  {
    id: 'RNT-AB4567',
    status: 'cancelled',
    startedAt: '2026-04-28T08:30:00.000Z',
    endedAt: '2026-04-28T08:38:00.000Z',
    pickupStation: STATIONS.bulevarNiza,
    returnStation: STATIONS.bulevarNiza,
    hourlyRate: 5000,
    hoursCharged: 0,
    subtotal: 0,
    total: 0,
    cancellationReason: 'powerBankFaulty',
  },
  // 30 min, 2026-04-25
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
  // 3h, 2026-04-22
  {
    id: 'RNT-CD8901',
    status: 'completed',
    startedAt: '2026-04-22T13:00:00.000Z',
    endedAt: '2026-04-22T16:00:00.000Z',
    pickupStation: STATIONS.titan,
    returnStation: STATIONS.titan,
    hourlyRate: 5000,
    hoursCharged: 3,
    subtotal: 15000,
    total: 15000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // 5h, 2026-04-18
  {
    id: 'RNT-EF2345',
    status: 'completed',
    startedAt: '2026-04-18T09:00:00.000Z',
    endedAt: '2026-04-18T14:00:00.000Z',
    pickupStation: STATIONS.centroMayor,
    returnStation: STATIONS.centroMayor,
    hourlyRate: 4500,
    hoursCharged: 5,
    subtotal: 22500,
    total: 22500,
    paymentMethod: { brand: 'mastercard', last4: '8800' },
  },
  // 53h 30min — overdue with extra charge, 2026-04-15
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
  // 1h 30min, 2026-04-12
  {
    id: 'RNT-GH6789',
    status: 'completed',
    startedAt: '2026-04-12T15:30:00.000Z',
    endedAt: '2026-04-12T17:00:00.000Z',
    pickupStation: STATIONS.granEstacion,
    returnStation: STATIONS.granEstacion,
    hourlyRate: 5500,
    hoursCharged: 2,
    subtotal: 11000,
    total: 11000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // Cancelled, no charge — aeropuerto powerbank faulty, 2026-04-10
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
  // 2h, 2026-04-08
  {
    id: 'RNT-IJ0123',
    status: 'completed',
    startedAt: '2026-04-08T19:00:00.000Z',
    endedAt: '2026-04-08T21:00:00.000Z',
    pickupStation: STATIONS.carrera11,
    returnStation: STATIONS.carrera11,
    hourlyRate: 5000,
    hoursCharged: 2,
    subtotal: 10000,
    total: 10000,
    paymentMethod: { brand: 'mastercard', last4: '8800' },
  },
  // Cancelled, partial — user cancelled mid-rental, 2026-04-05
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
  // 3h, El Poblado (Medellín, higher rate), 2026-04-02
  {
    id: 'RNT-KL4567',
    status: 'completed',
    startedAt: '2026-04-02T12:00:00.000Z',
    endedAt: '2026-04-02T15:00:00.000Z',
    pickupStation: STATIONS.poblado,
    returnStation: STATIONS.poblado,
    hourlyRate: 6000,
    hoursCharged: 3,
    subtotal: 18000,
    total: 18000,
    paymentMethod: { brand: 'amex', last4: '1003' },
  },
  // Heavy overdue (~60h) with sizeable extra charge, 2026-03-28
  {
    id: 'RNT-MN8901',
    status: 'completed',
    startedAt: '2026-03-28T08:00:00.000Z',
    endedAt: '2026-03-30T20:00:00.000Z',
    pickupStation: STATIONS.andino,
    returnStation: STATIONS.santafe,
    hourlyRate: 5000,
    hoursCharged: 60,
    subtotal: 300000,
    extraCharges: [{ labelKey: 'overdue', amount: 75000 }],
    total: 375000,
    paymentMethod: { brand: 'visa', last4: '4242' },
  },
  // Cancelled, "other" reason, no charge, 2026-03-22
  {
    id: 'RNT-OP4567',
    status: 'cancelled',
    startedAt: '2026-03-22T10:30:00.000Z',
    endedAt: '2026-03-22T10:40:00.000Z',
    pickupStation: STATIONS.granEstacion,
    returnStation: STATIONS.granEstacion,
    hourlyRate: 5500,
    hoursCharged: 0,
    subtotal: 0,
    total: 0,
    cancellationReason: 'other',
  },
];
