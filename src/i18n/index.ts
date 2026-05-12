import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import activeRentalBannerEnUS from './locales/en-US/activeRentalBanner.json';
import alquilerActivoEnUS from './locales/en-US/alquilerActivo.json';
import authEnUS from './locales/en-US/auth.json';
import cambiarContrasenaEnUS from './locales/en-US/cambiarContrasena.json';
import cameraPermissionEnUS from './locales/en-US/cameraPermission.json';
import commonEnUS from './locales/en-US/common.json';
import configurarAlquilerEnUS from './locales/en-US/configurarAlquiler.json';
import devolverPowerbankEnUS from './locales/en-US/devolverPowerbank.json';
import editarPerfilEnUS from './locales/en-US/editarPerfil.json';
import editarTarjetaEnUS from './locales/en-US/editarTarjeta.json';
import escanearEnUS from './locales/en-US/escanear.json';
import forgotPasswordEnUS from './locales/en-US/forgotPassword.json';
import homeEnUS from './locales/en-US/home.json';
import notificationsEnUS from './locales/en-US/notifications.json';
import pagosEnUS from './locales/en-US/pagos.json';
import perfilEnUS from './locales/en-US/perfil.json';
import politicaPrivacidadEnUS from './locales/en-US/politicaPrivacidad.json';
import reciboEnUS from './locales/en-US/recibo.json';
import registerVerificationEnUS from './locales/en-US/registerVerification.json';
import rentalDetailEnUS from './locales/en-US/rentalDetail.json';
import rentalHistoryEnUS from './locales/en-US/rentalHistory.json';
import scanCardEnUS from './locales/en-US/scanCard.json';
import scanQrPowerbankEnUS from './locales/en-US/scanQrPowerbank.json';
import soporteTecnicoEnUS from './locales/en-US/soporteTecnico.json';
import activeRentalBannerEsCO from './locales/es-CO/activeRentalBanner.json';
import alquilerActivoEsCO from './locales/es-CO/alquilerActivo.json';
import authEsCO from './locales/es-CO/auth.json';
import cambiarContrasenaEsCO from './locales/es-CO/cambiarContrasena.json';
import cameraPermissionEsCO from './locales/es-CO/cameraPermission.json';
import commonEsCO from './locales/es-CO/common.json';
import configurarAlquilerEsCO from './locales/es-CO/configurarAlquiler.json';
import devolverPowerbankEsCO from './locales/es-CO/devolverPowerbank.json';
import editarPerfilEsCO from './locales/es-CO/editarPerfil.json';
import editarTarjetaEsCO from './locales/es-CO/editarTarjeta.json';
import escanearEsCO from './locales/es-CO/escanear.json';
import forgotPasswordEsCO from './locales/es-CO/forgotPassword.json';
import homeEsCO from './locales/es-CO/home.json';
import notificationsEsCO from './locales/es-CO/notifications.json';
import pagosEsCO from './locales/es-CO/pagos.json';
import perfilEsCO from './locales/es-CO/perfil.json';
import politicaPrivacidadEsCO from './locales/es-CO/politicaPrivacidad.json';
import reciboEsCO from './locales/es-CO/recibo.json';
import registerVerificationEsCO from './locales/es-CO/registerVerification.json';
import rentalDetailEsCO from './locales/es-CO/rentalDetail.json';
import rentalHistoryEsCO from './locales/es-CO/rentalHistory.json';
import scanCardEsCO from './locales/es-CO/scanCard.json';
import scanQrPowerbankEsCO from './locales/es-CO/scanQrPowerbank.json';
import soporteTecnicoEsCO from './locales/es-CO/soporteTecnico.json';

export const DEFAULT_LANGUAGE = 'es-CO';
export const FALLBACK_LANGUAGE = 'es-CO';
export const DEFAULT_NAMESPACE = 'common';

export const resources = {
  'es-CO': {
    common: commonEsCO,
    auth: authEsCO,
    escanear: escanearEsCO,
    perfil: perfilEsCO,
    home: homeEsCO,
    notifications: notificationsEsCO,
    pagos: pagosEsCO,
    scanCard: scanCardEsCO,
    rentalHistory: rentalHistoryEsCO,
    configurarAlquiler: configurarAlquilerEsCO,
    scanQrPowerbank: scanQrPowerbankEsCO,
    recibo: reciboEsCO,
    alquilerActivo: alquilerActivoEsCO,
    cameraPermission: cameraPermissionEsCO,
    registerVerification: registerVerificationEsCO,
    activeRentalBanner: activeRentalBannerEsCO,
    devolverPowerbank: devolverPowerbankEsCO,
    editarPerfil: editarPerfilEsCO,
    soporteTecnico: soporteTecnicoEsCO,
    cambiarContrasena: cambiarContrasenaEsCO,
    rentalDetail: rentalDetailEsCO,
    politicaPrivacidad: politicaPrivacidadEsCO,
    forgotPassword: forgotPasswordEsCO,
    editarTarjeta: editarTarjetaEsCO,
  },
  'en-US': {
    common: commonEnUS,
    auth: authEnUS,
    escanear: escanearEnUS,
    perfil: perfilEnUS,
    home: homeEnUS,
    notifications: notificationsEnUS,
    pagos: pagosEnUS,
    scanCard: scanCardEnUS,
    rentalHistory: rentalHistoryEnUS,
    configurarAlquiler: configurarAlquilerEnUS,
    scanQrPowerbank: scanQrPowerbankEnUS,
    recibo: reciboEnUS,
    alquilerActivo: alquilerActivoEnUS,
    cameraPermission: cameraPermissionEnUS,
    registerVerification: registerVerificationEnUS,
    activeRentalBanner: activeRentalBannerEnUS,
    devolverPowerbank: devolverPowerbankEnUS,
    editarPerfil: editarPerfilEnUS,
    soporteTecnico: soporteTecnicoEnUS,
    cambiarContrasena: cambiarContrasenaEnUS,
    rentalDetail: rentalDetailEnUS,
    politicaPrivacidad: politicaPrivacidadEnUS,
    forgotPassword: forgotPasswordEnUS,
    editarTarjeta: editarTarjetaEnUS,
  },
} as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: FALLBACK_LANGUAGE,
  defaultNS: DEFAULT_NAMESPACE,
  ns: [
    'common',
    'auth',
    'escanear',
    'perfil',
    'home',
    'notifications',
    'pagos',
    'scanCard',
    'rentalHistory',
    'configurarAlquiler',
    'scanQrPowerbank',
    'recibo',
    'alquilerActivo',
    'cameraPermission',
    'registerVerification',
    'activeRentalBanner',
    'devolverPowerbank',
    'editarPerfil',
    'soporteTecnico',
    'cambiarContrasena',
    'rentalDetail',
    'politicaPrivacidad',
    'forgotPassword',
    'editarTarjeta',
  ],
  // RN does not need HTML escaping (we never inject t() into innerHTML).
  interpolation: { escapeValue: false },
  // react-i18next v17 + i18next v26 are JSON-v4 by default; setting
  // explicitly so plural/context behavior is locked even if defaults shift.
  compatibilityJSON: 'v4',
  // No Suspense fallback — resources are loaded synchronously above, so
  // Trans/useTranslation never have to wait.
  react: { useSuspense: false },
});

export default i18n;
