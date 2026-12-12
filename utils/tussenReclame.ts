/**
 * Tussenadvertentie (volledig scherm) voor gratis gebruikers, alleen op een natuurlijk
 * rustpunt: nadat een actie klaar is, nooit tijdens het invullen.
 * Blokkeert de app nooit: bij een fout, time-out of ontbrekende eenheid gaat alles gewoon door.
 */
import { reclameEenheid } from '../constants/reclame';
import { startReclame } from './reclame';

const MIN_TUSSENPOOS_MS = 3 * 60 * 1000;
const LAAD_TIMEOUT_MS = 8000;

let laatsteGetoond = 0;

export async function toonTussenReclame(): Promise<void> {
  if (Date.now() - laatsteGetoond < MIN_TUSSENPOOS_MS) return;
  try {
    const mod = await import('react-native-google-mobile-ads');
    const eenheid = __DEV__ ? mod.TestIds.INTERSTITIAL : reclameEenheid('tussen');
    if (!eenheid) return;
    if (!(await startReclame(mod))) return;

    const advertentie = mod.InterstitialAd.createForAdRequest(eenheid);
    await new Promise<void>((resolve) => {
      const afmelders: (() => void)[] = [];
      let klaar = false;
      const einde = () => {
        if (klaar) return;
        klaar = true;
        clearTimeout(timer);
        afmelders.forEach((af) => af());
        resolve();
      };
      const timer = setTimeout(einde, LAAD_TIMEOUT_MS);

      afmelders.push(
        advertentie.addAdEventListener(mod.AdEventType.LOADED, () => {
          clearTimeout(timer);
          laatsteGetoond = Date.now();
          advertentie.show().catch(einde);
        }),
        advertentie.addAdEventListener(mod.AdEventType.CLOSED, einde),
        advertentie.addAdEventListener(mod.AdEventType.ERROR, (fout: unknown) => {
          console.warn('[reclame] tussenadvertentie niet geladen', fout);
          einde();
        })
      );
      advertentie.load();
    });
  } catch (fout) {
    console.warn('[reclame] tussenadvertentie mislukt', fout);
  }
}
