import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert } from 'react-native';
import {
  gebruikBedrijf,
  gebruikFacturen,
  gebruikGebruiker,
  gebruikKlanten,
  gebruikOffertes,
  gebruikPakket,
  gebruikProducten,
  gebruikTransacties,
} from './gebruikData';
import { nieuwFactuurNummer, nieuwOfferteNummer, setOfferteStartNummer } from '../utils/factuurNummer';
import { isoNaarNl, nlNaarIso, vandaagIso, vandaagNl, vandaagPlusDagen } from '../utils/datum';
import { offerteHtml } from '../utils/offertePdf';
import type { OfferteRegel } from '../types';

export function useOfferteForm() {
  const router = useRouter();
  const pakket = gebruikPakket();
  const { offertes, laden, toevoegen, bijwerken, verwijderen } = gebruikOffertes();
  const { gebruiker } = gebruikGebruiker();
  const { facturen, toevoegen: factuurToevoegen } = gebruikFacturen();
  const { klanten } = gebruikKlanten();
  const { producten } = gebruikProducten();
  const { bedrijf } = gebruikBedrijf();
  const { toevoegen: transactieToevoegen } = gebruikTransacties();

  const [modalZichtbaar, setModalZichtbaar] = useState(false);
  const [voorbeeldZichtbaar, setVoorbeeldZichtbaar] = useState(false);
  const [geselecteerdeOfferte, setGeselecteerdeOfferte] = useState<any>(null);
  const [klantModalZichtbaar, setKlantModalZichtbaar] = useState(false);
  const [productModalZichtbaar, setProductModalZichtbaar] = useState(false);
  const [actieveRegelId, setActieveRegelId] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const [pdfBezig, setPdfBezig] = useState(false);
  const [nummerModalZichtbaar, setNummerModalZichtbaar] = useState(false);
  const [startNummerInvoer, setStartNummerInvoer] = useState('1');
  const [offerteNummer, setOfferteNummer] = useState('');
  const [klantNaam, setKlantNaam] = useState('');
  const [klantEmail, setKlantEmail] = useState('');
  const [klantAdres, setKlantAdres] = useState('');
  const [klantKvk, setKlantKvk] = useState('');
  const [klantBtw, setKlantBtw] = useState('');
  const [datum, setDatum] = useState(vandaagNl());
  const [geldigTot, setGeldigTot] = useState(() => isoNaarNl(vandaagPlusDagen(30)));
  const [regels, setRegels] = useState<OfferteRegel[]>([
    { id: '1', omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk' }
  ]);
  const [notities, setNotities] = useState('');

  async function nieuweOfferte() {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Offertes aanmaken is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    if (!gebruiker) return;
    setKlantNaam(''); setKlantEmail(''); setKlantAdres('');
    setKlantKvk(''); setKlantBtw(''); setNotities('');
    setDatum(vandaagNl());
    setGeldigTot(isoNaarNl(vandaagPlusDagen(30)));
    setRegels([{ id: '1', omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk' }]);
    const nummer = await nieuwOfferteNummer(gebruiker.uid);
    setOfferteNummer(nummer);
    setModalZichtbaar(true);
  }

  async function startNummerInstellen() {
    const num = parseInt(startNummerInvoer);
    if (isNaN(num) || num < 1) {
      Alert.alert('Ongeldig nummer', 'Voer een geldig startnummer in (minimaal 1).');
      return;
    }
    if (!gebruiker) return;
    try {
      await setOfferteStartNummer(gebruiker.uid, num);
      setNummerModalZichtbaar(false);
      Alert.alert('Ingesteld', `Volgende offerte begint bij OFR${String(num).padStart(4, '0')}.`);
    } catch {
      Alert.alert('Fout', 'Kon startnummer niet instellen.');
    }
  }

  function klantSelecteren(klant: any) {
    setKlantNaam(klant.bedrijfsnaam || klant.contactpersoon || '');
    setKlantEmail(klant.email || '');
    const adresRegel1 = [klant.straat, klant.huisnummer].filter(Boolean).join(' ');
    const adresRegel2 = [klant.postcode, klant.plaats].filter(Boolean).join(' ');
    setKlantAdres([adresRegel1, adresRegel2].filter(Boolean).join(', '));
    setKlantKvk(klant.kvkNummer || '');
    setKlantBtw(klant.btwNummer || '');
    setKlantModalZichtbaar(false);
    setTimeout(() => setModalZichtbaar(true), 300);
  }

  function productSelecteren(product: any) {
    if (!actieveRegelId) return;
    setRegels(regels.map(r =>
      r.id === actieveRegelId
        ? { ...r, omschrijving: product.naam, prijs: product.prijs, btw: product.btw, eenheid: product.eenheid }
        : r
    ));
    setProductModalZichtbaar(false);
    setTimeout(() => setModalZichtbaar(true), 300);
    setActieveRegelId(null);
  }

  function regelToevoegen() {
    setRegels([...regels, { id: Date.now().toString(), omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk' }]);
  }

  function regelBijwerken(id: string, veld: keyof OfferteRegel, waarde: string) {
    setRegels(regels.map(r => r.id === id ? { ...r, [veld]: waarde } : r));
  }

  function regelVerwijderen(id: string) {
    if (regels.length === 1) return;
    setRegels(regels.filter(r => r.id !== id));
  }

  function berekenRegelTotaal(regel: OfferteRegel): number {
    return parseFloat((regel.aantal || '0').replace(',', '.')) * parseFloat(regel.prijs?.replace(',', '.') || '0');
  }

  function berekenBtw(regel: OfferteRegel): number {
    const sub = berekenRegelTotaal(regel);
    if (regel.btw === '21%') return sub * 0.21;
    if (regel.btw === '9%') return sub * 0.09;
    return 0;
  }

  function euro(b: number) { return `€ ${b.toFixed(2).replace('.', ',')}`; }

  const subtotaal = regels.reduce((s, r) => s + berekenRegelTotaal(r), 0);
  const totaalBtw = regels.reduce((s, r) => s + berekenBtw(r), 0);
  const totaal = subtotaal + totaalBtw;

  async function offerteOpslaan() {
    if (pakket === 'gratis') return;
    if (!klantNaam || regels.some(r => !r.omschrijving || !r.prijs)) {
      Alert.alert('Verplichte velden', 'Vul klantnaam en alle regelomschrijvingen en prijzen in.');
      return;
    }
    setBezig(true);
    try {
      await toevoegen({ offerteNummer, klantNaam, klantEmail, klantAdres, klantKvk, klantBtw, datum: nlNaarIso(datum), geldigTot: nlNaarIso(geldigTot), regels, status: 'concept', notities });
      setModalZichtbaar(false);
      Alert.alert('Opgeslagen', `Offerte ${offerteNummer} is aangemaakt.`);
    } catch {
      Alert.alert('Fout', 'Kon offerte niet opslaan. Probeer opnieuw.');
    } finally {
      setBezig(false);
    }
  }

  async function omzettenNaarFactuur(offerte: any) {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Facturen aanmaken is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    Alert.alert(
      'Omzetten naar factuur',
      `Weet u zeker dat u offerte ${offerte.offerteNummer} wilt omzetten naar een factuur?`,
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Omzetten', onPress: async () => {
            try {
              if (!gebruiker) return;
              const factuurNr = await nieuwFactuurNummer(gebruiker.uid, false);
              const vandaag = vandaagIso();
              const vervaldatum = vandaagPlusDagen(30);
              const regelsVoorFactuur = offerte.regels?.map((r: OfferteRegel) => ({ ...r, id: Date.now().toString() + r.id })) || [];

              await factuurToevoegen({
                factuurNummer: factuurNr,
                klantNaam: offerte.klantNaam,
                klantEmail: offerte.klantEmail,
                klantAdres: offerte.klantAdres,
                klantKvk: offerte.klantKvk,
                klantBtw: offerte.klantBtw,
                datum: vandaag,
                vervaldatum,
                regels: regelsVoorFactuur,
                status: 'concept',
                soort: 'factuur',
                notities: `Omgezet vanuit offerte ${offerte.offerteNummer}`,
                origineelFactuurNummer: null,
              });

              const regelsBtw21 = regelsVoorFactuur.filter((r: OfferteRegel) => r.btw === '21%');
              const regelsBtw9 = regelsVoorFactuur.filter((r: OfferteRegel) => r.btw === '9%');
              const btw21 = regelsBtw21.reduce((s: number, r: OfferteRegel) => s + parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat(r.prijs?.replace(',', '.') || '0') * 0.21, 0);
              const btw9 = regelsBtw9.reduce((s: number, r: OfferteRegel) => s + parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat(r.prijs?.replace(',', '.') || '0') * 0.09, 0);
              const totaalBtwBedrag = btw21 + btw9;
              const subtotaalBedrag = regelsVoorFactuur.reduce((s: number, r: OfferteRegel) => s + parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat(r.prijs?.replace(',', '.') || '0'), 0);

              await transactieToevoegen({
                omschrijving: `Factuur ${factuurNr} — ${offerte.klantNaam}`,
                bedrag: subtotaalBedrag.toFixed(2),
                soort: 'inkomst',
                categorie: 'Omzet diensten',
                datum: vandaag,
                btwTarief: btw21 > 0 && btw9 > 0 ? 'Gemengd' : btw21 > 0 ? '21%' : btw9 > 0 ? '9%' : '0%',
                btwBedrag: totaalBtwBedrag.toFixed(2),
                factuurNummer: factuurNr,
              });

              await bijwerken(offerte.id, { status: 'geaccepteerd' });
              setVoorbeeldZichtbaar(false);
              Alert.alert('✅ Gelukt!', `Factuur ${factuurNr} is aangemaakt. U vindt deze in het facturen overzicht.`);
            } catch {
              Alert.alert('Fout', 'Kon offerte niet omzetten. Probeer opnieuw.');
            }
          }
        }
      ]
    );
  }

  async function pdfDelen(offerte: any) {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'PDF delen is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    setPdfBezig(true);
    try {
      const html = offerteHtml(offerte, bedrijf);
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      const deelbaar = await Sharing.isAvailableAsync();
      if (deelbaar) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Offerte ${offerte.offerteNummer} delen`,
          UTI: 'com.adobe.pdf',
        });
        if (offerte.status === 'concept') {
          await bijwerken(offerte.id, { status: 'verzonden' });
          if (geselecteerdeOfferte?.id === offerte.id) {
            setGeselecteerdeOfferte({ ...geselecteerdeOfferte, status: 'verzonden' });
          }
        }
      } else {
        Alert.alert('Niet beschikbaar', 'Delen is niet beschikbaar op dit apparaat.');
      }
    } catch {
      Alert.alert('Fout', 'Kon PDF niet aanmaken.');
    } finally {
      setPdfBezig(false);
    }
  }

  const statusKleur: Record<string, string> = {
    concept: '#888',
    verzonden: '#003DA5',
    geaccepteerd: '#4CAF50',
    verlopen: '#f44336',
  };

  const statusLabel: Record<string, string> = {
    concept: '📝 Concept',
    verzonden: '📤 Verzonden',
    geaccepteerd: '✓ Geaccepteerd',
    verlopen: '⏰ Verlopen',
  };

  return {
    pakket, laden, klanten, producten, bedrijf,
    offertes, facturen,
    modalZichtbaar, setModalZichtbaar,
    voorbeeldZichtbaar, setVoorbeeldZichtbaar,
    geselecteerdeOfferte, setGeselecteerdeOfferte,
    klantModalZichtbaar, setKlantModalZichtbaar,
    productModalZichtbaar, setProductModalZichtbaar,
    nummerModalZichtbaar, setNummerModalZichtbaar,
    actieveRegelId, setActieveRegelId,
    bezig, pdfBezig,
    startNummerInvoer, setStartNummerInvoer,
    offerteNummer, setOfferteNummer,
    klantNaam, setKlantNaam,
    klantEmail, setKlantEmail,
    klantAdres, setKlantAdres,
    klantKvk, setKlantKvk,
    klantBtw, setKlantBtw,
    datum, setDatum,
    geldigTot, setGeldigTot,
    regels, setRegels,
    notities, setNotities,
    subtotaal, totaalBtw, totaal,
    euro, berekenRegelTotaal, berekenBtw,
    statusKleur, statusLabel,
    nieuweOfferte, startNummerInstellen,
    klantSelecteren, productSelecteren,
    regelToevoegen, regelBijwerken, regelVerwijderen,
    offerteOpslaan, omzettenNaarFactuur, pdfDelen,
    bijwerken, verwijderen, router,
  };
}
