import { useEffect, useState } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { reclameEenheid } from '../constants/reclame';
import { startReclame } from '../utils/reclame';

let BannerAdComp: any = null;
let BannerAdSizeConst: any = null;
let bannerId: string | null = null;
let laadPromise: Promise<boolean> | null = null;

// AdMob pas na het opstarten laden: een statische import kan bij het starten crashen
function laadAdMob(): Promise<boolean> {
  if (!laadPromise) {
    laadPromise = new Promise<boolean>((resolve) => {
      setTimeout(async () => {
        try {
          const mod = await import('react-native-google-mobile-ads');
          if (!(await startReclame(mod))) return resolve(false);
          BannerAdComp = mod.BannerAd;
          BannerAdSizeConst = mod.BannerAdSize;
          bannerId = __DEV__ ? mod.TestIds.BANNER : reclameEenheid('banner');
          resolve(true);
        } catch (fout) {
          console.warn('[reclame] AdMob laden mislukt', fout);
          resolve(false);
        }
      }, 1500);
    });
  }
  return laadPromise;
}

export function ReclameBanner({ style }: { style?: StyleProp<ViewStyle> }) {
  const [klaar, setKlaar] = useState(false);

  useEffect(() => {
    let actief = true;
    laadAdMob().then((ok) => {
      if (ok && actief) setKlaar(true);
    });
    return () => {
      actief = false;
    };
  }, []);

  if (!klaar || !BannerAdComp || !bannerId) return null;

  const BannerAd = BannerAdComp;
  return (
    <View style={style}>
      <BannerAd
        unitId={bannerId}
        size={BannerAdSizeConst.BANNER}
        onAdFailedToLoad={(fout: unknown) => console.warn('[reclame] banner niet geladen', fout)}
      />
    </View>
  );
}
