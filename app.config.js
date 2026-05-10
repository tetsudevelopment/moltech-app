const config = ({ config: existingConfig }) => {
  return {
    ...existingConfig,
    name: 'MOLTECH',
    slug: 'moltech',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'moltech',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
    },
    android: {
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: 'com.moltech.app',
      // TEMPORARY: foregroundImage reuses icon.png (which already has a
      // white background) on top of a white adaptiveIcon background.
      // Android's circular/squircle mask will render acceptably but the
      // logo edges will read flat. Replace foregroundImage with a
      // dedicated adaptive-icon asset (transparent PNG, symbol only) as
      // soon as it is available.
      adaptiveIcon: {
        foregroundImage: './assets/images/icon.png',
        backgroundColor: '#FFFFFF',
      },
      config: {
        googleMaps: {
          apiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY ?? 'MISSING_API_KEY',
        },
      },
      permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'CAMERA'],
    },
    web: {
      output: 'static',
    },
    plugins: [
      'expo-router',
      'expo-secure-store',
      '@sentry/react-native',
      [
        'expo-camera',
        {
          cameraPermission: 'MOLTECH necesita acceso a tu cámara para escanear tarjetas.',
        },
      ],
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission:
            'MOLTECH necesita tu ubicación para mostrarte estaciones cercanas.',
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      ...(existingConfig?.extra ?? {}),
      eas: {
        projectId: existingConfig?.extra?.eas?.projectId ?? '5d072359-5506-48b4-bc70-1bdc9c1a9484',
      },
    },
  };
};

module.exports = config;
