import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { gebruikFacturen, gebruikGebruiker, gebruikKlanten, gebruikPakket, gebruikTransacties, gebruikUren } from './gebruikData';
import { nieuwFactuurNummer } from '../utils/factuurNummer';
import type { Klant } from '../types';

function formateerTijd(seconden: number): string {
  const u = Math.floor(seconden / 3600);
  const m = Math.floor((seconden % 3600) / 60);
  const s = seconden % 60;
  return `${String(u).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formateerDuur(minuten: number): string {
  const u = Math.floor(minuten / 60);
  const m = minuten % 60;
  if (u === 0) return `${m} min`;
  if (m === 0) return `${u} uur`;
  return `${u} uur ${m} min`;
}

function parseHHMM(s: string): number | null {
  const parts = s.trim().split(':');
  if (parts.length !== 2) return null;
  const h = parseInt(parts[0]);
  const m = parseInt(parts[1]);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function vandaag(): string {
  return new Date().toISOString().split('T')[0];
}

function isoNaarHHMM(iso: string): string {
  try {
    const date = new Date(iso);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

function formatDatumLang(d: string): string {
  try {
    const date = new Date(d + 'T12:00:00');
    return date.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' });
  } catch {
    return d;
  }
}

function datumKort(d: string): string {
  try {
    const date = new Date(d + 'T12:00:00');
    return date.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return d;
  }
}

export { formateerTijd, formateerDuur, vandaag, formatDatumLang, parseHHMM };

export function useUrenForm() {
  const router = useRouter();
  const pakket = gebruikPakket();
  const { gebruiker } = gebruikGebruiker();
  const { klanten } = gebruikKlanten();
  const { uren, toevoegen, bijwerken, verwijderen } = gebruikUren();
  const { facturen, toevoegen: factuurToevoegen } = gebruikFacturen();
  const { toevoegen: transactieToevoegen } = gebruikTransacties();

  const [timerActief, setTimerActief] = useState(false);
  const [timerStart, setTimerStart] = useState<Date | null>(null);
  const [timerSeconden, setTimerSeconden] = useState(0);
  const [timerKlantId, setTimerKlantId] = useState('');
  const [timerOmschrijving, setTimerOmschrijving] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [handmatigModal, setHandmatigModal] = useState(false);
  const [klantPickerVoor, setKlantPickerVoor] = useState<'timer' | 'handmatig' | 'edit' | null>(null);
  const [btwPickerZichtbaar, setBtwPickerZichtbaar] = useState(false);
  const [factuurModal, setFactuurModal] = useState(false);

  const [handDatum, setHandDatum] = useState(vandaag());
  const [handStart, setHandStart] = useState('');
  const [handEind, setHandEind] = useState('');
  const [handKlantId, setHandKlantId] = useState('');
  const [handOmschrijving, setHandOmschrijving] = useState('');

  const [filterKlantId, setFilterKlantId] = useState<string | null>(null);
  const [factuurUurtarief, setFactuurUurtarief] = useState('');
  const [factuurBtw, setFactuurBtw] = useState('21%');

  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState('');
  const [editDatum, setEditDatum] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEind, setEditEind] = useState('');
  const [editKlantId, setEditKlantId] = useState('');
  const [editOmschrijving, setEditOmschrijving] = useState('');
  const [editGefactureerd, setEditGefactureerd] = useState(false);

  useEffect(() => {
    if (timerActief && timerStart) {
      timerRef.current = setInterval(() => {
        setTimerSeconden(Math.floor((Date.now() - timerStart.getTime()) / 1000));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerActief, timerStart]);

  function klantNaamVan(klant: Klant | undefined): string {
    return klant?.bedrijfsnaam || klant?.contactpersoon || '';
  }

  function klantAdresVan(klant: Klant | undefined): string {
    if (!klant) return '';
    const regel1 = [klant.straat, klant.huisnummer].filter(Boolean).join(' ');
    const regel2 = [klant.postcode, klant.plaats].filter(Boolean).join(' ');
    return [regel1, regel2].filter(Boolean).join(', ');
  }

  function startTimer() {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Urenregistratie is alleen beschikbaar met een Premium abonnement.', [
        { text: 'Sluiten', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement' as any) },
      ]);
      return;
    }
    const nu = new Date();
    setTimerStart(nu);
    setTimerSeconden(0);
    setTimerActief(true);
  }

  async function stopTimer() {
    if (!timerStart) return;
    setTimerActief(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const eindTijd = new Date();
    const duurMinuten = Math.round((eindTijd.getTime() - timerStart.getTime()) / 60000);

    if (duurMinuten < 1) {
      Alert.alert('Te kort', 'De timer liep minder dan 1 minuut. Niet opgeslagen.');
      setTimerSeconden(0);
      setTimerStart(null);
      return;
    }

    const klantNaam = klantNaamVan(klanten.find(k => k.id === timerKlantId));
    await toevoegen({
      datum: timerStart.toISOString().split('T')[0],
      klantId: timerKlantId || undefined,
      klantNaam,
      omschrijving: timerOmschrijving || 'Werkzaamheden',
      startTijd: timerStart.toISOString(),
      eindTijd: eindTijd.toISOString(),
      duurMinuten,
      status: 'geregistreerd',
    });

    setTimerSeconden(0);
    setTimerStart(null);
    setTimerOmschrijving('');
    setTimerKlantId('');
  }

  async function handmatigOpslaan() {
    if (pakket === 'gratis') return;
    const startMin = parseHHMM(handStart);
    const eindMin = parseHHMM(handEind);

    if (!handDatum) { Alert.alert('Fout', 'Vul een datum in.'); return; }
    if (startMin === null) { Alert.alert('Fout', 'Vul de starttijd in als HH:MM (bijv. 09:00).'); return; }
    if (eindMin === null) { Alert.alert('Fout', 'Vul de eindtijd in als HH:MM (bijv. 17:30).'); return; }

    const duurMinuten = eindMin - startMin;
    if (duurMinuten <= 0) { Alert.alert('Fout', 'De eindtijd ligt vóór de starttijd. Nachtdiensten worden niet ondersteund — splits de registratie op in twee aparte invoeren.'); return; }

    const klantNaam = klantNaamVan(klanten.find(k => k.id === handKlantId));
    const startDate = new Date(`${handDatum}T${handStart}:00`);
    const eindDate = new Date(`${handDatum}T${handEind}:00`);

    try {
      await toevoegen({
        datum: handDatum,
        klantId: handKlantId || undefined,
        klantNaam,
        omschrijving: handOmschrijving || 'Werkzaamheden',
        startTijd: startDate.toISOString(),
        eindTijd: eindDate.toISOString(),
        duurMinuten,
        status: 'geregistreerd',
      });
    } catch {
      Alert.alert('Fout', 'Opslaan mislukt. Controleer uw verbinding en probeer opnieuw.');
      return;
    }

    setHandmatigModal(false);
    setKlantPickerVoor(null);
    setHandDatum(vandaag());
    setHandStart('');
    setHandEind('');
    setHandKlantId('');
    setHandOmschrijving('');
  }

  function openEditModal(u: any) {
    setEditId(u.id);
    setEditDatum(u.datum || vandaag());
    setEditStart(isoNaarHHMM(u.startTijd));
    setEditEind(isoNaarHHMM(u.eindTijd));
    setEditKlantId(u.klantId || '');
    setEditOmschrijving(u.omschrijving || '');
    setEditGefactureerd(u.status === 'gefactureerd');
    setEditModal(true);
  }

  async function editOpslaan() {
    const startMin = parseHHMM(editStart);
    const eindMin = parseHHMM(editEind);

    if (!editDatum) { Alert.alert('Fout', 'Vul een datum in.'); return; }
    if (startMin === null) { Alert.alert('Fout', 'Vul de starttijd in als HH:MM (bijv. 09:00).'); return; }
    if (eindMin === null) { Alert.alert('Fout', 'Vul de eindtijd in als HH:MM (bijv. 17:30).'); return; }

    const duurMinuten = eindMin - startMin;
    if (duurMinuten <= 0) { Alert.alert('Fout', 'De eindtijd ligt vóór de starttijd. Nachtdiensten worden niet ondersteund — splits de registratie op in twee aparte invoeren.'); return; }

    const klantNaam = klantNaamVan(klanten.find(k => k.id === editKlantId));
    const startDate = new Date(`${editDatum}T${editStart}:00`);
    const eindDate = new Date(`${editDatum}T${editEind}:00`);

    try {
      await bijwerken(editId, {
        datum: editDatum,
        klantId: editKlantId || null,
        klantNaam,
        omschrijving: editOmschrijving || 'Werkzaamheden',
        startTijd: startDate.toISOString(),
        eindTijd: eindDate.toISOString(),
        duurMinuten,
      });
    } catch {
      Alert.alert('Fout', 'Opslaan mislukt. Controleer uw verbinding en probeer opnieuw.');
      return;
    }

    setEditModal(false);
    setKlantPickerVoor(null);
  }

  function verwijderenBevestigen(id: string) {
    Alert.alert('Verwijderen', 'Weet u zeker dat u deze registratie wilt verwijderen?', [
      { text: 'Annuleren', style: 'cancel' },
      { text: 'Verwijderen', style: 'destructive', onPress: () => verwijderen(id) },
    ]);
  }

  function openFactuurModal() {
    if (pakket === 'gratis') {
      Alert.alert('Premium functie', 'Facturen aanmaken is alleen beschikbaar in Premium.', [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement') }
      ]);
      return;
    }
    if (ongefactureerd.length === 0) {
      Alert.alert('Geen uren', 'Er zijn geen ongefactureerde uren voor deze klant.');
      return;
    }
    setFactuurUurtarief('');
    setFactuurBtw('21%');
    setFactuurModal(true);
  }

  async function factuurAanmaken() {
    if (pakket === 'gratis') return;
    const tarief = parseFloat(factuurUurtarief.replace(',', '.'));
    if (!tarief || tarief <= 0) { Alert.alert('Fout', 'Vul een geldig uurtarief in.'); return; }

    const klant = klanten.find(k => k.id === filterKlantId);
    if (!gebruiker) return;
    const nummer = await nieuwFactuurNummer(gebruiker.uid, false);
    const nu = new Date();
    const vervaldatum = new Date(nu.getTime() + 30 * 24 * 60 * 60 * 1000);

    const regels = [...ongefactureerd]
      .sort((a: any, b: any) => (a.datum || '').localeCompare(b.datum || ''))
      .map((u: any, i: number) => ({
        id: String(i + 1),
        omschrijving: `${u.omschrijving || 'Werkzaamheden'} — ${datumKort(u.datum)}`,
        aantal: (u.duurMinuten / 60).toFixed(2),
        prijs: tarief.toFixed(2),
        btw: factuurBtw,
        eenheid: 'uur',
      }));

    const subtotaal = regels.reduce((s, r) => s + parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat((r.prijs || '0').replace(',', '.')), 0);
    let btwBedrag = 0;
    if (factuurBtw === '21%') btwBedrag = subtotaal * 0.21;
    else if (factuurBtw === '9%') btwBedrag = subtotaal * 0.09;

    await factuurToevoegen({
      factuurNummer: nummer,
      soort: 'factuur',
      datum: nu.toISOString().split('T')[0],
      vervaldatum: vervaldatum.toISOString().split('T')[0],
      klantNaam: klantNaamVan(klant),
      klantAdres: klantAdresVan(klant),
      klantKvk: klant?.kvkNummer || '',
      klantBtw: klant?.btwNummer || '',
      klantEmail: klant?.email || '',
      regels,
      notities: '',
      status: 'concept',
    });

    await transactieToevoegen({
      soort: 'inkomst',
      omschrijving: `${nummer} — ${klantNaamVan(klant) || 'Klant'}`,
      bedrag: subtotaal.toFixed(2),
      btwBedrag: btwBedrag.toFixed(2),
      datum: nu.toISOString().split('T')[0],
      categorie: 'Omzet diensten',
      btwTarief: factuurBtw,
      factuurNummer: nummer,
    });

    for (const u of ongefactureerd) {
      await bijwerken(u.id, { status: 'gefactureerd', factuurNummer: nummer });
    }

    setFactuurModal(false);
    Alert.alert('Factuur aangemaakt', `${nummer} staat klaar in Facturen.`, [{ text: 'OK' }]);
  }

  const gefilterdeUren = filterKlantId
    ? uren.filter((u: any) => u.klantId === filterKlantId)
    : uren;

  const urenPerDatum = [...gefilterdeUren]
    .sort((a: any, b: any) => (b.datum || '').localeCompare(a.datum || ''))
    .reduce((acc: Record<string, any[]>, u: any) => {
      const d = u.datum || vandaag();
      if (!acc[d]) acc[d] = [];
      acc[d].push(u);
      return acc;
    }, {});

  const ongefactureerd = filterKlantId
    ? uren.filter((u: any) => u.klantId === filterKlantId && u.status === 'geregistreerd')
    : [];

  const totaalOngefactureerdMin = ongefactureerd.reduce((s: number, u: any) => s + (u.duurMinuten || 0), 0);
  const klantenMetUren = klanten.filter(k => uren.some((u: any) => u.klantId === k.id));

  const handDuurPreview = (() => {
    const sv = parseHHMM(handStart);
    const ev = parseHHMM(handEind);
    if (sv === null || ev === null) return null;
    const d = ev - sv;
    if (d <= 0) return null;
    return formateerDuur(d);
  })();

  const timerKlant = klanten.find(k => k.id === timerKlantId);
  const filterKlant = klanten.find(k => k.id === filterKlantId);

  return {
    pakket, klanten, uren, facturen, bijwerken,
    timerActief, timerSeconden, timerKlantId, setTimerKlantId,
    timerOmschrijving, setTimerOmschrijving, timerKlant,
    handmatigModal, setHandmatigModal,
    klantPickerVoor, setKlantPickerVoor,
    btwPickerZichtbaar, setBtwPickerZichtbaar,
    factuurModal, setFactuurModal,
    handDatum, setHandDatum,
    handStart, setHandStart,
    handEind, setHandEind,
    handKlantId, setHandKlantId,
    handOmschrijving, setHandOmschrijving,
    filterKlantId, setFilterKlantId,
    filterKlant,
    factuurUurtarief, setFactuurUurtarief,
    factuurBtw, setFactuurBtw,
    editModal, setEditModal,
    editId, setEditId, editDatum, setEditDatum,
    editStart, setEditStart,
    editEind, setEditEind,
    editKlantId, setEditKlantId,
    editOmschrijving, setEditOmschrijving,
    editGefactureerd,
    gefilterdeUren, urenPerDatum,
    ongefactureerd, totaalOngefactureerdMin,
    klantenMetUren,
    handDuurPreview,
    klantNaamVan, klantAdresVan,
    startTimer, stopTimer,
    handmatigOpslaan, openEditModal, editOpslaan,
    verwijderenBevestigen, openFactuurModal, factuurAanmaken,
    verwijderen, router,
  };
}
