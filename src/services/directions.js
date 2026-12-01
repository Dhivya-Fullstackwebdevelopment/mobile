import { Linking } from 'react-native';

/** The only distinct outcomes we ever report. Launching an app is NOT proof that navigation started. */
export const DIRECTION_TEXT = {
  maps_opened: 'Maps app opened at the demo location. (Navigation has not been verified.)',
  browser_fallback_opened: 'No Maps app handled the request, so the browser fallback was opened.',
  could_not_open: 'Could not open directions. Your sandbox order is unaffected.',
};

/**
 * Supported Android geo: intent first, safe HTTPS Maps link as fallback. No location permission needed.
 * Returns 'maps_opened' | 'browser_fallback_opened' | 'could_not_open'. Never touches orders.
 */
export async function openDirections({ latitude, longitude, label }) {
  const geo = `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(label || 'Restaurant')})`;
  try {
    await Linking.openURL(geo);
    return 'maps_opened';
  } catch {
    try {
      await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`);
      return 'browser_fallback_opened';
    } catch {
      return 'could_not_open';
    }
  }
}
