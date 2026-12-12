/**
 * "Bekijk een advertentie voor extra invoeren": gratis gebruikers die hun daglimiet bereiken
 * kunnen een beloningsadvertentie bekijken voor BONUS_PER_ADVERTENTIE extra invoeren vandaag
 * (maximaal MAX_PER_DAG keer per dag). De bonus telt ook mee voor de maandlimiet.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { reclameEenheid } from '../constants/reclame';
import { startReclame } from './reclame';

export const BONUS_PER_ADVERTENTIE = 2;
export const MAX_PER_DAG = 2;
const LAAD_TIMEOUT_MS = 10000;

const dagSleutel = (dag: string) => `reclameBonus:dag:${dag}`;
const maandSleutel = (maand: string) => `reclameBonus:maand:${maand}`;

/** Aantal keer dat vandaag een beloningsadvertentie is bekeken. */
export async function bekekenVandaag(dag: string): Promise<number> {
  return parseInt((await AsyncStorage.getItem(dagSleutel(dag))) ?? '0', 10) || 0;
}

/** Extra invoeren die vandaag en deze maand met advertenties zijn verdiend. */
export async function verdiendeBonus(dag: string, maand: string): Promise<{ dag: number; maand: number }> {
  const vandaag = await bekekenVandaag(dag);
  const dezeMaand = parseInt((await AsyncStorage.getItem(maandSleutel(maand))) ?? '0', 10) || 0;
  return { dag: vandaag * BONUS_PER_ADVERTENTIE, maand: dezeMaand * BONUS_PER_ADVERTENTIE };
}

/** Of er een beloningsadvertentie beschikbaar is voor dit platform. */
export function beloningBeschikbaar(): boolean {
  return __DEV__ || !!reclameEenheid('beloning');
}

async function bewaarBeloning(dag: string, maand: string): Promise<void> {
  const vandaag = await bekekenVandaag(dag);
  const dezeMaand = parseInt((await AsyncStorage.getItem(maandSleutel(maand))) ?? '0', 10) || 0;
  await AsyncStorage.multiSet([
    [dagSleutel(dag), String(vandaag + 1)],
    [maandSleutel(maand), String(dezeMaand + 1)],
  ]);
}

/** Toont een beloningsadvertentie. Geeft true als de beloning is verdiend en opgeslagen. */
export async function toonBeloningReclame(dag: string, maand: string): Promise<boolean> {
  try {
    if ((await bekekenVandaag(dag)) >= MAX_PER_DAG) return false;
    const mod = await import('react-native-google-mobile-ads');
    const eenheid = __DEV__ ? mod.TestIds.REWARDED : reclameEenheid('beloning');
    if (!eenheid) return false;
    if (!(await startReclame(mod))) return false;

    const advertentie = mod.RewardedAd.createForAdRequest(eenheid);
    const verdiend = await new Promise<boolean>((resolve) => {
      const afmelders: (() => void)[] = [];
      let beloond = false;
      let klaar = false;
      const einde = () => {
        if (klaar) return;
        klaar = true;
        clearTimeout(timer);
        afmelders.forEach((af) => af());
        resolve(beloond);
      };
      const timer = setTimeout(einde, LAAD_TIMEOUT_MS);

      afmelders.push(
        advertentie.addAdEventListener(mod.RewardedAdEventType.LOADED, () => {
          clearTimeout(timer);
          advertentie.show().catch(einde);
        }),
        advertentie.addAdEventListener(mod.RewardedAdEventType.EARNED_REWARD, () => {
          beloond = true;
        }),
        advertentie.addAdEventListener(mod.AdEventType.CLOSED, einde),
        advertentie.addAdEventListener(mod.AdEventType.ERROR, (fout: unknown) => {
          console.warn('[reclame] beloningsadvertentie niet geladen', fout);
          einde();
        })
      );
      advertentie.load();
    });

    if (verdiend) await bewaarBeloning(dag, maand);
    return verdiend;
  } catch (fout) {
    console.warn('[reclame] beloningsadvertentie mislukt', fout);
    return false;
  }
}
