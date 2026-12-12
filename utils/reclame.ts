import { Platform } from 'react-native';

let klaar: Promise<boolean> | null = null;

/**
 * Vraagt eenmalig EU-toestemming voor advertenties (Google UMP), daarna op iOS
 * de ATT-vraag, en start pas dan de AdMob SDK.
 * Geeft false terug als UMP zegt dat er (nog) geen advertenties mogen worden opgevraagd.
 */
export function startReclame(mod: any): Promise<boolean> {
  if (!klaar) {
    klaar = (async () => {
      let magAdvertenties = true;
      try {
        const info = await mod.AdsConsent.gatherConsent();
        magAdvertenties = info.canRequestAds;
      } catch (fout) {
        // Geen toestemmingsbericht ingesteld of offline: Google toont dan beperkte advertenties
        console.warn('[reclame] gatherConsent mislukt', fout);
      }

      if (Platform.OS === 'ios') {
        try {
          const { requestTrackingPermissionsAsync } = await import('expo-tracking-transparency');
          await requestTrackingPermissionsAsync();
        } catch (fout) {
          console.warn('[reclame] ATT-vraag mislukt', fout);
        }
      }

      if (!magAdvertenties) return false;
      await mod.default().initialize();
      return true;
    })().catch((fout) => {
      console.warn('[reclame] starten mislukt', fout);
      return false;
    });
  }
  return klaar;
}
