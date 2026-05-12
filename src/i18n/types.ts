import 'i18next';

import type activeRentalBannerEsCO from './locales/es-CO/activeRentalBanner.json';
import type alquilerActivoEsCO from './locales/es-CO/alquilerActivo.json';
import type authEsCO from './locales/es-CO/auth.json';
import type cambiarContrasenaEsCO from './locales/es-CO/cambiarContrasena.json';
import type cameraPermissionEsCO from './locales/es-CO/cameraPermission.json';
import type commonEsCO from './locales/es-CO/common.json';
import type configurarAlquilerEsCO from './locales/es-CO/configurarAlquiler.json';
import type devolverPowerbankEsCO from './locales/es-CO/devolverPowerbank.json';
import type editarPerfilEsCO from './locales/es-CO/editarPerfil.json';
import type editarTarjetaEsCO from './locales/es-CO/editarTarjeta.json';
import type escanearEsCO from './locales/es-CO/escanear.json';
import type forgotPasswordEsCO from './locales/es-CO/forgotPassword.json';
import type homeEsCO from './locales/es-CO/home.json';
import type notificationsEsCO from './locales/es-CO/notifications.json';
import type pagosEsCO from './locales/es-CO/pagos.json';
import type perfilEsCO from './locales/es-CO/perfil.json';
import type politicaPrivacidadEsCO from './locales/es-CO/politicaPrivacidad.json';
import type reciboEsCO from './locales/es-CO/recibo.json';
import type registerVerificationEsCO from './locales/es-CO/registerVerification.json';
import type rentalDetailEsCO from './locales/es-CO/rentalDetail.json';
import type rentalHistoryEsCO from './locales/es-CO/rentalHistory.json';
import type scanCardEsCO from './locales/es-CO/scanCard.json';
import type scanQrPowerbankEsCO from './locales/es-CO/scanQrPowerbank.json';
import type soporteTecnicoEsCO from './locales/es-CO/soporteTecnico.json';

/**
 * i18next module augmentation: feeds the resource shape from the
 * default locale (es-CO) into i18next's CustomTypeOptions so `t()`
 * autocompletes keys and rejects typos at compile time.
 *
 * The other locales (en-US) must keep the same shape, enforced by
 * the loaded resources matching this typing.
 *
 * Reference: https://www.i18next.com/overview/typescript
 */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: typeof commonEsCO;
      auth: typeof authEsCO;
      escanear: typeof escanearEsCO;
      perfil: typeof perfilEsCO;
      home: typeof homeEsCO;
      notifications: typeof notificationsEsCO;
      pagos: typeof pagosEsCO;
      scanCard: typeof scanCardEsCO;
      rentalHistory: typeof rentalHistoryEsCO;
      configurarAlquiler: typeof configurarAlquilerEsCO;
      scanQrPowerbank: typeof scanQrPowerbankEsCO;
      recibo: typeof reciboEsCO;
      alquilerActivo: typeof alquilerActivoEsCO;
      cameraPermission: typeof cameraPermissionEsCO;
      registerVerification: typeof registerVerificationEsCO;
      activeRentalBanner: typeof activeRentalBannerEsCO;
      devolverPowerbank: typeof devolverPowerbankEsCO;
      editarPerfil: typeof editarPerfilEsCO;
      soporteTecnico: typeof soporteTecnicoEsCO;
      cambiarContrasena: typeof cambiarContrasenaEsCO;
      rentalDetail: typeof rentalDetailEsCO;
      politicaPrivacidad: typeof politicaPrivacidadEsCO;
      forgotPassword: typeof forgotPasswordEsCO;
      editarTarjeta: typeof editarTarjetaEsCO;
    };
  }
}
