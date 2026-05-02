import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.bg.canvas,
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
});

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>MOLTECH</Text>
      <Text style={styles.subtitle}>Color de marca: {theme.colors.bg.brand}</Text>
    </View>
  );
}
