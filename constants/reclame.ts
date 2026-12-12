import { Platform } from 'react-native';

// AdMob-advertentie-eenheden. Een lege waarde betekent: dit type advertentie wordt (nog) niet getoond.
const EENHEDEN = {
  ios: {
    banner: 'ca-app-pub-1924459116813725/1234639356',
    tussen: 'ca-app-pub-1924459116813725/1181401799',
    beloning: 'ca-app-pub-1924459116813725/6243970872',
  },
  android: {
    banner: 'ca-app-pub-1924459116813725/6431125719',
    tussen: 'ca-app-pub-1924459116813725/1756116860',
    beloning: 'ca-app-pub-1924459116813725/4438120526',
  },
};

export type ReclameSoort = 'banner' | 'tussen' | 'beloning';

export function reclameEenheid(soort: ReclameSoort): string {
  return (Platform.OS === 'ios' ? EENHEDEN.ios : EENHEDEN.android)[soort];
}
