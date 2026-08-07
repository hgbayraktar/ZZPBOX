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
  gebruikPakket,
  gebruikProducten,
  gebruikTransacties,
} from './gebruikData';
import { nieuwFactuurNummer, setFactuurStartNummer } from '../utils/factuurNummer';
import { isoNaarNl, nlNaarIso, vandaagNl, vandaagPlusDagen } from '../utils/datum';
import { factuurHtml } from '../utils/factuurPdf';
import type { Factuur, FactuurRegel } from '../types';

export function useFactuurForm() {
  const router = useRouter();
  const pakket = gebruikPakket();
  const { gebruiker } = gebruikGebruiker();
  const { facturen, laden, toevoegen, bijwerken, verwijderen } = gebruikFacturen();
  const { klanten } = gebruikKlanten();
  const { producten } = gebruikProducten();
  const { bedrijf } = gebruikBedrijf();
  const { toevoegen: transactieToevoegen } = gebruikTransacties();

  const [actieveTab, setActieveTab] = useState<'facturen' | 'debiteuren'>('facturen');
  const [modalZichtbaar, setModalZichtbaar] = useState(false);
  const [voorbeeldZichtbaar, setVoorbeeldZichtbaar] = useState(false);
  const [geselecteerdeFactuur, setGeselecteerdeFactuur] = useState<any>(null);
  const [klantModalZichtbaar, setKlantModalZichtbaar] = useState(false);
  const [productModalZichtbaar, setProductModalZichtbaar] = useState(false);
  const [actieveRegelId, setActieveRegelId] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const [pdfBezig, setPdfBezig] = useState(false);
  const [exportBezig, setExportBezig] = useState(false);
  const [exportModalZichtbaar, setExportModalZichtbaar] = useState(false);
  const [vanDatum, setVanDatum] = useState('');
  const [totDatum, setTotDatum] = useState('');
  const [isCreditnota, setIsCreditnota] = useState(false);
  const [origineelFactuurNummer, setOrigineelFactuurNummer] = useState('');
  const [nummerModalZichtbaar, setNummerModalZichtbaar] = useState(false);
  const [startNummerInvoer, setStartNummerInvoer] = useState('1');
  const [factuurNummer, setFactuurNummer] = useState('');
  const [klantNaam, setKlantNaam] = useState('');
  const [klantEmail, setKlantEmail] = useState('');
  const [klantAdres, setKlantAdres] = useState('');
  const [klantKvk, setKlantKvk] = useState('');
  const [klantBtw, setKlantBtw] = useState('');
  const [datum, setDatum] = useState(vandaagNl());
  const [vervaldatum, setVervaldatum] = useState(() => isoNaarNl(vandaagPlusDagen(30)));
  const [regels, setRegels] = useState<FactuurRegel[]>([
    { id: '1', omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk' }
  ]);
  const [notities, setNotities] = useState('');

  async function nieuweFactuur() {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Facturen aanmaken is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    if (!gebruiker) return;
    setIsCreditnota(false);
    setOrigineelFactuurNummer('');
    setKlantNaam(''); setKlantEmail(''); setKlantAdres('');
    setKlantKvk(''); setKlantBtw(''); setNotities('');
    setRegels([{ id: '1', omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk' }]);
    const nummer = await nieuwFactuurNummer(gebruiker.uid, false);
    setFactuurNummer(nummer);
    setModalZichtbaar(true);
  }

  async function nieuweCreditnota(factuur: any) {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Creditnota aanmaken is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    if (!gebruiker) return;
    setIsCreditnota(true);
    setOrigineelFactuurNummer(factuur.factuurNummer);
    setKlantNaam(factuur.klantNaam || '');
    setKlantEmail(factuur.klantEmail || '');
    setKlantAdres(factuur.klantAdres || '');
    setKlantKvk(factuur.klantKvk || '');
    setKlantBtw(factuur.klantBtw || '');
    setNotities(`Creditnota voor factuur ${factuur.factuurNummer}`);
    setRegels(factuur.regels?.map((r: FactuurRegel) => ({ ...r, id: Date.now().toString() + r.id })) || [
      { id: '1', omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk' }
    ]);
    setVoorbeeldZichtbaar(false);
    const nummer = await nieuwFactuurNummer(gebruiker.uid, true);
    setFactuurNummer(nummer);
    setModalZichtbaar(true);
  }

  function klantSelecteren(klant: any) {
    setKlantNaam(klant.bedrijfsnaam || klant.contactpersoon || '');
    setKlantEmail(klant.email || '');
    const regel1 = [klant.straat, klant.huisnummer].filter(Boolean).join(' ');
    const regel2 = [klant.postcode, klant.plaats].filter(Boolean).join(' ');
    setKlantAdres([regel1, regel2].filter(Boolean).join(', '));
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
    setRegels([...regels, {
      id: Date.now().toString(),
      omschrijving: '', aantal: '1', prijs: '', btw: '21%', eenheid: 'stuk'
    }]);
  }

  function regelBijwerken(id: string, veld: keyof FactuurRegel, waarde: string) {
    setRegels(regels.map(r => r.id === id ? { ...r, [veld]: waarde } : r));
  }

  function regelVerwijderen(id: string) {
    if (regels.length === 1) return;
    setRegels(regels.filter(r => r.id !== id));
  }

  function berekenRegelTotaal(regel: FactuurRegel): number {
    return parseFloat((regel.aantal || '0').replace(',', '.')) * parseFloat(regel.prijs?.replace(',', '.') || '0');
  }

  function berekenBtw(regel: FactuurRegel): number {
    const sub = berekenRegelTotaal(regel);
    if (regel.btw === '21%') return sub * 0.21;
    if (regel.btw === '9%') return sub * 0.09;
    return 0;
  }

  function euro(b: number) {
    return `€ ${b.toFixed(2).replace('.', ',')}`;
  }

  const subtotaal = regels.reduce((s, r) => s + berekenRegelTotaal(r), 0);
  const totaalBtw = regels.reduce((s, r) => s + berekenBtw(r), 0);
  const totaal = subtotaal + totaalBtw;

  async function factuurOpslaan() {
    if (pakket === 'gratis') return;
    if (!klantNaam || regels.some(r => !r.omschrijving || !r.prijs)) {
      Alert.alert('Verplichte velden', 'Vul klantnaam en alle regelomschrijvingen en prijzen in.');
      return;
    }
    setBezig(true);
    try {
      await toevoegen({
        factuurNummer, klantNaam, klantEmail, klantAdres,
        klantKvk, klantBtw, datum: nlNaarIso(datum), vervaldatum: nlNaarIso(vervaldatum),
        regels, status: isCreditnota ? 'creditnota' : 'concept',
        soort: isCreditnota ? 'creditnota' : 'factuur',
        notities,
        origineelFactuurNummer: isCreditnota ? origineelFactuurNummer : null,
      });

      const btwBedrag21 = regels.filter(r => r.btw === '21%').reduce((s, r) => s + berekenBtw(r), 0);
      const btwBedrag9 = regels.filter(r => r.btw === '9%').reduce((s, r) => s + berekenBtw(r), 0);
      const totaalBtwBedrag = btwBedrag21 + btwBedrag9;
      const btwTarief = btwBedrag21 > 0 && btwBedrag9 > 0 ? 'Gemengd' : btwBedrag21 > 0 ? '21%' : btwBedrag9 > 0 ? '9%' : '0%';

      await transactieToevoegen({
        omschrijving: isCreditnota
          ? `Creditnota ${factuurNummer} — ${klantNaam}`
          : `Factuur ${factuurNummer} — ${klantNaam}`,
        bedrag: subtotaal.toFixed(2),
        soort: isCreditnota ? 'uitgave' : 'inkomst',
        categorie: isCreditnota ? 'Overige kosten' : 'Omzet diensten',
        datum: nlNaarIso(datum),
        btwTarief,
        btwBedrag: totaalBtwBedrag.toFixed(2),
        factuurNummer,
      });

      setModalZichtbaar(false);
      Alert.alert(
        'Opgeslagen',
        isCreditnota
          ? `Creditnota ${factuurNummer} is aangemaakt.`
          : `Factuur ${factuurNummer} is aangemaakt en als inkomst geregistreerd.`
      );
    } catch {
      Alert.alert('Fout', 'Kon factuur niet opslaan. Probeer opnieuw.');
    } finally {
      setBezig(false);
    }
  }

  async function statusBijwerken(id: string, nieuwStatus: Factuur['status']) {
    try {
      await bijwerken(id, { status: nieuwStatus });
      if (geselecteerdeFactuur?.id === id) {
        setGeselecteerdeFactuur({ ...geselecteerdeFactuur, status: nieuwStatus });
      }
    } catch {
      Alert.alert('Fout', 'Status kon niet worden bijgewerkt. Probeer opnieuw.');
    }
  }

  async function pdfDelenVanFactuur(factuur: any) {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'PDF delen is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    setPdfBezig(true);
    try {
      const html = factuurHtml(factuur, bedrijf, null);
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      const deelbaar = await Sharing.isAvailableAsync();
      if (deelbaar) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Factuur ${factuur.factuurNummer} delen`,
          UTI: 'com.adobe.pdf',
        });
      } else {
        Alert.alert('Niet beschikbaar', 'Delen is niet beschikbaar op dit apparaat.');
      }
    } catch {
      Alert.alert('Fout', 'Kon PDF niet aanmaken. Probeer opnieuw.');
    } finally {
      setPdfBezig(false);
    }
  }

  async function pdfAfdrukken(factuur: any) {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Afdrukken is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    setPdfBezig(true);
    try {
      const html = factuurHtml(factuur, bedrijf, null);
      await Print.printAsync({ html });
    } catch {
      Alert.alert('Fout', 'Kon factuur niet afdrukken.');
    } finally {
      setPdfBezig(false);
    }
  }

  function snelPeriodeFacturen(type: 'deze-maand' | 'vorige-maand' | 'kwartaal' | 'jaar') {
    const nu = new Date();
    const j = nu.getFullYear();
    const m = nu.getMonth();
    if (type === 'deze-maand') {
      setVanDatum(`${j}-${String(m + 1).padStart(2, '0')}-01`);
      setTotDatum(`${j}-${String(m + 1).padStart(2, '0')}-${new Date(j, m + 1, 0).getDate()}`);
    } else if (type === 'vorige-maand') {
      const vm = m === 0 ? 11 : m - 1;
      const vj = m === 0 ? j - 1 : j;
      setVanDatum(`${vj}-${String(vm + 1).padStart(2, '0')}-01`);
      setTotDatum(`${vj}-${String(vm + 1).padStart(2, '0')}-${new Date(vj, vm + 1, 0).getDate()}`);
    } else if (type === 'kwartaal') {
      const kw = Math.floor(m / 3);
      setVanDatum(`${j}-${String(kw * 3 + 1).padStart(2, '0')}-01`);
      setTotDatum(`${j}-${String(kw * 3 + 3).padStart(2, '0')}-${new Date(j, kw * 3 + 3, 0).getDate()}`);
    } else {
      setVanDatum(`${j}-01-01`);
      setTotDatum(`${j}-12-31`);
    }
  }

  async function alleFacturenExporteren() {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Exporteren is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    if (!vanDatum || !totDatum) {
      Alert.alert('Selecteer periode', 'Vul een begin- en einddatum in.');
      return;
    }
    const gefilterd = [...facturen]
      .filter(f => {
        const d = nlNaarIso(f.datum);
        return d >= vanDatum && d <= totDatum;
      })
      .sort((a, b) => nlNaarIso(b.datum).localeCompare(nlNaarIso(a.datum)));

    if (gefilterd.length === 0) {
      Alert.alert('Geen facturen', 'Er zijn geen facturen in deze periode.');
      return;
    }
    setExportBezig(true);
    try {
      const alleHtml = gefilterd
        .map(f => factuurHtml(f, bedrijf, null))
        .join('<div style="page-break-after: always;"></div>');
      const volledigeHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8">
        <style>body { margin: 0; }</style></head>
        <body>${alleHtml}</body></html>`;
      const { uri } = await Print.printToFileAsync({ html: volledigeHtml, base64: false });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
      setExportModalZichtbaar(false);
    } catch {
      Alert.alert('Fout', 'Kon facturen niet exporteren.');
    } finally {
      setExportBezig(false);
    }
  }

  function berekenDebiteuren() {
    const klantMap: Record<string, {
      naam: string;
      facturen: any[];
      totaalGefactureerd: number;
      totaalBetaald: number;
      openstaand: number;
    }> = {};

    facturen
      .filter(f => f.soort !== 'creditnota')
      .forEach(f => {
        const totaalF = f.regels?.reduce((s: number, r: FactuurRegel) =>
          s + berekenRegelTotaal(r) + berekenBtw(r), 0) || 0;
        if (!klantMap[f.klantNaam]) {
          klantMap[f.klantNaam] = {
            naam: f.klantNaam,
            facturen: [],
            totaalGefactureerd: 0,
            totaalBetaald: 0,
            openstaand: 0,
          };
        }
        klantMap[f.klantNaam].facturen.push(f);
        klantMap[f.klantNaam].totaalGefactureerd += totaalF;
        if (f.status === 'betaald') {
          klantMap[f.klantNaam].totaalBetaald += totaalF;
        }
      });

    facturen
      .filter(f => f.soort === 'creditnota')
      .forEach(f => {
        const creditBedrag = f.regels?.reduce((s: number, r: FactuurRegel) =>
          s + berekenRegelTotaal(r) + berekenBtw(r), 0) || 0;
        if (klantMap[f.klantNaam]) {
          klantMap[f.klantNaam].totaalGefactureerd -= creditBedrag;
        }
      });

    Object.values(klantMap).forEach(k => {
      k.openstaand = k.totaalGefactureerd - k.totaalBetaald;
    });

    return Object.values(klantMap).sort((a, b) => b.openstaand - a.openstaand);
  }

  function statusKleur(status: string): string {
    if (status === 'betaald') return '#4CAF50';
    if (status === 'verzonden') return '#003DA5';
    if (status === 'creditnota') return '#f44336';
    return '#888';
  }

  function statusLabel(status: string): string {
    if (status === 'betaald') return '✓ Betaald';
    if (status === 'verzonden') return '📤 Verzonden';
    if (status === 'creditnota') return '↩ Creditnota';
    return '📝 Concept';
  }

  async function startNummerInstellen() {
    const num = parseInt(startNummerInvoer);
    if (isNaN(num) || num < 1) {
      Alert.alert('Ongeldig nummer', 'Voer een geldig startnummer in (minimaal 1).');
      return;
    }
    if (!gebruiker) return;
    try {
      await setFactuurStartNummer(gebruiker.uid, num);
      setNummerModalZichtbaar(false);
      Alert.alert('Ingesteld', `Volgende factuur krijgt nummer ${num}.`);
    } catch {
      Alert.alert('Fout', 'Kon startnummer niet instellen.');
    }
  }

  const debiteuren = berekenDebiteuren();
  const alleFacturen = [...facturen].sort((a, b) => (b.aangemaaktOp || '').localeCompare(a.aangemaaktOp || ''));

  return {
    // data
    pakket, laden, klanten, producten, bedrijf,
    facturen: alleFacturen,
    debiteuren,
    // tab
    actieveTab, setActieveTab,
    // modal visibility
    modalZichtbaar, setModalZichtbaar,
    voorbeeldZichtbaar, setVoorbeeldZichtbaar,
    klantModalZichtbaar, setKlantModalZichtbaar,
    productModalZichtbaar, setProductModalZichtbaar,
    nummerModalZichtbaar, setNummerModalZichtbaar,
    exportModalZichtbaar, setExportModalZichtbaar,
    // selected
    geselecteerdeFactuur, setGeselecteerdeFactuur,
    actieveRegelId, setActieveRegelId,
    // loading flags
    bezig, pdfBezig, exportBezig,
    // export dates
    vanDatum, setVanDatum,
    totDatum, setTotDatum,
    // form fields
    factuurNummer, setFactuurNummer,
    klantNaam, setKlantNaam,
    klantEmail, setKlantEmail,
    klantAdres, setKlantAdres,
    klantKvk, setKlantKvk,
    klantBtw, setKlantBtw,
    datum, setDatum,
    vervaldatum, setVervaldatum,
    regels, setRegels,
    notities, setNotities,
    isCreditnota, setIsCreditnota,
    origineelFactuurNummer, setOrigineelFactuurNummer,
    startNummerInvoer, setStartNummerInvoer,
    // computed
    subtotaal, totaalBtw, totaal,
    // helpers
    euro, berekenRegelTotaal, berekenBtw, statusKleur, statusLabel,
    // actions
    nieuweFactuur, nieuweCreditnota,
    klantSelecteren, productSelecteren,
    regelToevoegen, regelBijwerken, regelVerwijderen,
    factuurOpslaan, statusBijwerken,
    pdfDelenVanFactuur, pdfAfdrukken,
    snelPeriodeFacturen, alleFacturenExporteren,
    startNummerInstellen,
    verwijderen,
    router,
  };
}
