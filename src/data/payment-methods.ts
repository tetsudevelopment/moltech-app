export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'diners' | 'otro';

export interface PaymentMethod {
  id: string;
  titular: string;
  marca: CardBrand;
  ultimosDigitos: string;
  mesVencimiento: number;
  anioVencimiento: number;
  esPredeterminada: boolean;
  tokenPasarela: string;
  /**
   * Optional human-readable label set from the Edit Card screen
   * (e.g. "Mi tarjeta personal"). `| undefined` is explicit so
   * updateCard can pass `{ alias: undefined }` to clear it under
   * exactOptionalPropertyTypes.
   */
  alias?: string | undefined;
}

export const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'card-1',
    titular: 'Brayan Marin',
    marca: 'visa',
    ultimosDigitos: '1234',
    mesVencimiento: 5,
    anioVencimiento: 26,
    esPredeterminada: true,
    tokenPasarela: 'mock_tok_visa_1234',
  },
  {
    id: 'card-2',
    titular: 'Brayan Marin',
    marca: 'mastercard',
    ultimosDigitos: '5678',
    mesVencimiento: 9,
    anioVencimiento: 25,
    esPredeterminada: false,
    tokenPasarela: 'mock_tok_mc_5678',
  },
  {
    id: 'card-3',
    titular: 'Brayan Marin',
    marca: 'visa',
    ultimosDigitos: '9012',
    mesVencimiento: 12,
    anioVencimiento: 27,
    esPredeterminada: false,
    tokenPasarela: 'mock_tok_visa_9012',
  },
];
