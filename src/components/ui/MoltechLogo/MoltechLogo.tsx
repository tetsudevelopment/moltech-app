import { Image, StyleSheet } from 'react-native';

interface MoltechLogoProps {
  width?: number;
  height?: number;
}

const DEFAULT_WIDTH = 240;
const DEFAULT_HEIGHT = 80;

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
  },
});

/**
 * MOLTECH brand logo. Loads the PNG asset and renders contained.
 * The asset is transparent — caller is responsible for the background.
 */
export function MoltechLogo({ width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT }: MoltechLogoProps) {
  return (
    <Image
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      source={require('@assets/images/moltech-logo.png')}
      style={[styles.image, { width, height }]}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="MOLTECH"
    />
  );
}
