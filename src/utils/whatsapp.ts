import { Linking } from 'react-native';

export async function openWhatsApp(phoneNumber: string, message: string): Promise<void> {
  const sanitized = phoneNumber.replace('+', '');
  const encoded = encodeURIComponent(message);
  const nativeUrl = `whatsapp://send?phone=${sanitized}&text=${encoded}`;
  const fallbackUrl = `https://wa.me/${sanitized}?text=${encoded}`;

  try {
    const canOpen = await Linking.canOpenURL(nativeUrl);
    if (canOpen) {
      await Linking.openURL(nativeUrl);
      return;
    }
    await Linking.openURL(fallbackUrl);
  } catch {
    // Last-resort: still try the universal link so the user is not stranded
    // when canOpenURL throws (e.g. iOS without LSApplicationQueriesSchemes).
    await Linking.openURL(fallbackUrl);
  }
}
