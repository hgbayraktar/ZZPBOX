import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useUrenForm, formateerTijd, formateerDuur, vandaag, formatDatumLang, parseHHMM } from '../../hooks/useUrenForm';

const BTW_OPTIES = ['21%', '9%', '0%', 'Vrijgesteld'];

export default function UrenScherm() {
  const {
    pakket, klanten, uren,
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
    editId, editDatum, setEditDatum,
    editStart, setEditStart,
    editEind, setEditEind,
    editKlantId, setEditKlantId,
    editOmschrijving, setEditOmschrijving,
    editGefactureerd,
    urenPerDatum, ongefactureerd, totaalOngefactureerdMin,
    klantenMetUren, handDuurPreview,
    klantNaamVan,
    startTimer, stopTimer,
    handmatigOpslaan, openEditModal, editOpslaan,
    verwijderenBevestigen, openFactuurModal, factuurAanmaken,
    router,
  } = useUrenForm();

  function renderKlantPickerInline(voor: 'handmatig' | 'edit') {
    if (klantPickerVoor !== voor) return null;
    return (
      <View style={s.inlinePickerOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setKlantPickerVoor(null)} />
        <View style={s.klantPickerSheet}>
          <View style={s.klantPickerHeader}>
            <Text style={s.klantPickerTitel}>Klant selecteren</Text>
            <TouchableOpacity onPress={() => setKlantPickerVoor(null)}>
              <Text style={s.modalAnnuleer}>Sluiten</Text>
            </TouchableOpacity>
          </View>
          <ScrollView>
            <TouchableOpacity
              style={s.klantRij}
              onPress={() => {
                if (voor === 'handmatig') setHandKlantId('');
                else setEditKlantId('');
                setKlantPickerVoor(null);
              }}>
              <Text style={s.klantRijTekst}>Geen klant</Text>
            </TouchableOpacity>
            {klanten.map(k => (
              <TouchableOpacity
                key={k.id}
                style={s.klantRij}
                onPress={() => {
                  if (voor === 'handmatig') setHandKlantId(k.id);
                  else setEditKlantId(k.id);
                  setKlantPickerVoor(null);
                }}>
                <Text style={s.klantRijTekst}>{klantNaamVan(k)}</Text>
                {k.contactpersoon ? <Text style={s.klantRijOndertekst}>{k.contactpersoon}</Text> : null}
              </TouchableOpacity>
            ))}
            {klanten.length === 0 && (
              <Text style={{ color: '#555', textAlign: 'center', marginTop: 40, marginBottom: 40 }}>
                Nog geen klanten aangemaakt
              </Text>
            )}
          </ScrollView>
        </View>
      </View>
    );
  }

  return (
    <View style={s.scherm}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.terugKnop}>
          <Text style={s.terugTekst}>← Terug</Text>
        </TouchableOpacity>
        <Text style={s.headerTitel}>Urenregistratie</Text>
        <TouchableOpacity
          style={s.plusKnop}
          onPress={() => {
            if (pakket === 'gratis') {
              Alert.alert('Premium functie', 'Urenregistratie is alleen beschikbaar met Premium.', [
                { text: 'Sluiten', style: 'cancel' },
                { text: 'Upgraden', onPress: () => router.push('/(tabs)/abonnement' as any) },
              ]);
              return;
            }
            setHandmatigModal(true);
          }}>
          <Text style={s.plusTekst}>+ Handmatig</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scrollInhoud} showsVerticalScrollIndicator={false}>

        {/* Timer kaart */}
        <View style={[s.timerKaart, timerActief && s.timerKaartActief]}>
          {!timerActief ? (
            <>
              <Text style={s.timerLabel}>TIMER</Text>
              <Text style={s.timerDisplay}>00:00:00</Text>
              <TouchableOpacity
                style={s.klantKiezer}
                onPress={() => setKlantPickerVoor('timer')}>
                <Text style={s.klantKiezerTekst}>
                  {timerKlant ? klantNaamVan(timerKlant) : '👤 Klant selecteren (optioneel)'}
                </Text>
              </TouchableOpacity>
              <TextInput
                style={s.omschrijvingInvoer}
                placeholder="Omschrijving van de werkzaamheden"
                placeholderTextColor="#444"
                value={timerOmschrijving}
                onChangeText={setTimerOmschrijving}
                editable={pakket !== 'gratis'}
              />
              <TouchableOpacity style={s.startKnop} onPress={startTimer} activeOpacity={0.8}>
                <Text style={s.startKnopTekst}>▶ Start Timer</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={s.timerLabel}>BEZIG MET WERKEN</Text>
              <Text style={s.timerDisplayActief}>{formateerTijd(timerSeconden)}</Text>
              {timerKlant && <Text style={s.timerKlantNaam}>{klantNaamVan(timerKlant)}</Text>}
              {timerOmschrijving ? <Text style={s.timerOmschrijving}>{timerOmschrijving}</Text> : null}
              <TouchableOpacity style={s.stopKnop} onPress={stopTimer} activeOpacity={0.8}>
                <Text style={s.stopKnopTekst}>■ Stop & Opslaan</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Premium gate hint */}
        {pakket === 'gratis' && (
          <TouchableOpacity
            style={s.premiumBanner}
            onPress={() => router.push('/(tabs)/abonnement' as any)}
            activeOpacity={0.8}>
            <Text style={s.premiumBannerTekst}>🔒 Urenregistratie is een Premium functie — Upgraden</Text>
          </TouchableOpacity>
        )}

        {/* Filter tabs */}
        {klantenMetUren.length > 0 && (
          <>
            <Text style={s.sectieTitel}>FILTER OP KLANT</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRij}>
              <TouchableOpacity
                style={[s.filterTab, !filterKlantId && s.filterTabActief]}
                onPress={() => setFilterKlantId(null)}>
                <Text style={[s.filterTabTekst, !filterKlantId && s.filterTabTekstActief]}>Alle</Text>
              </TouchableOpacity>
              {klantenMetUren.map(k => (
                <TouchableOpacity
                  key={k.id}
                  style={[s.filterTab, filterKlantId === k.id && s.filterTabActief]}
                  onPress={() => setFilterKlantId(filterKlantId === k.id ? null : k.id)}>
                  <Text style={[s.filterTabTekst, filterKlantId === k.id && s.filterTabTekstActief]}>
                    {klantNaamVan(k)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* Factuur aanmaken knop */}
        {filterKlantId && ongefactureerd.length > 0 && (
          <TouchableOpacity style={s.factuurKnop} onPress={openFactuurModal} activeOpacity={0.8}>
            <View>
              <Text style={s.factuurKnopTitel}>📄 Factuur aanmaken voor {klantNaamVan(filterKlant)}</Text>
              <Text style={s.factuurKnopOndertitel}>
                {ongefactureerd.length} registraties · {formateerDuur(totaalOngefactureerdMin)} ongefactureerd
              </Text>
            </View>
            <Text style={s.factuurKnopPijl}>→</Text>
          </TouchableOpacity>
        )}

        {/* Uren lijst */}
        {Object.keys(urenPerDatum).length === 0 ? (
          <View style={s.legeKaart}>
            <Text style={s.leegIcoon}>⏱️</Text>
            <Text style={s.leegTekst}>Nog geen uren geregistreerd</Text>
            <Text style={s.leegOndertekst}>
              {pakket === 'gratis'
                ? 'Upgrade naar Premium om te beginnen'
                : 'Start de timer of voeg handmatig uren toe'}
            </Text>
          </View>
        ) : (
          Object.entries(urenPerDatum).map(([datum, entries]) => {
            const dagTotaal = (entries as any[]).reduce((s, u) => s + (u.duurMinuten || 0), 0);
            return (
              <View key={datum} style={s.dagGroep}>
                <View style={s.dagHeader}>
                  <Text style={s.dagDatum}>{formatDatumLang(datum)}</Text>
                  <Text style={s.dagTotaal}>{formateerDuur(dagTotaal)}</Text>
                </View>
                {(entries as any[]).map((u: any) => (
                  <TouchableOpacity
                    key={u.id}
                    style={s.urenKaart}
                    onPress={() => openEditModal(u)}
                    onLongPress={() => verwijderenBevestigen(u.id)}
                    activeOpacity={0.8}>
                    <View style={[s.urenBalk, { backgroundColor: u.status === 'gefactureerd' ? '#444' : '#C9A84C' }]} />
                    <View style={s.urenInhoud}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.urenOmschrijving}>{u.omschrijving}</Text>
                        {u.klantNaam ? <Text style={s.urenKlant}>{u.klantNaam}</Text> : null}
                      </View>
                      <View style={s.urenRechts}>
                        <Text style={s.urenDuur}>{formateerDuur(u.duurMinuten || 0)}</Text>
                        <View style={[s.statusChip, u.status === 'gefactureerd' && s.statusChipGefactureerd]}>
                          <Text style={[s.statusTekst, u.status === 'gefactureerd' && s.statusTekstGefactureerd]}>
                            {u.status === 'gefactureerd' ? `${u.factuurNummer}` : 'Ongefactureerd'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            );
          })
        )}

        <Text style={s.tipTekst}>Tik om te bewerken · Houd ingedrukt om te verwijderen</Text>

      </ScrollView>

      {/* === Bewerken modal === */}
      <Modal visible={editModal} animationType="slide" presentationStyle="pageSheet">
        <View style={s.modalScherm}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => { setEditModal(false); setKlantPickerVoor(null); }}>
              <Text style={s.modalAnnuleer}>Annuleren</Text>
            </TouchableOpacity>
            <Text style={s.modalTitel}>Registratie bewerken</Text>
            <TouchableOpacity onPress={editOpslaan}>
              <Text style={s.modalOpslaan}>Opslaan</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={s.modalInhoud}>
            {editGefactureerd && (
              <View style={s.gewarschuwd}>
                <Text style={s.gewaarschuwd_tekst}>
                  ⚠️ Deze registratie is al gefactureerd ({(uren.find((u: any) => u.id === editId) as any)?.factuurNummer}). Bewerken heeft geen invloed op de bestaande factuur.
                </Text>
              </View>
            )}

            <Text style={s.veldLabel}>DATUM</Text>
            <TextInput
              style={s.veld}
              placeholder="JJJJ-MM-DD (bijv. 2026-06-26)"
              placeholderTextColor="#444"
              value={editDatum}
              onChangeText={setEditDatum}
              keyboardType="numbers-and-punctuation"
            />

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={s.veldLabel}>STARTTIJD</Text>
                <TextInput
                  style={s.veld}
                  placeholder="09:00"
                  placeholderTextColor="#444"
                  value={editStart}
                  onChangeText={setEditStart}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.veldLabel}>EINDTIJD</Text>
                <TextInput
                  style={s.veld}
                  placeholder="17:30"
                  placeholderTextColor="#444"
                  value={editEind}
                  onChangeText={setEditEind}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>

            {(() => {
              const sv = parseHHMM(editStart);
              const ev = parseHHMM(editEind);
              if (sv === null || ev === null) return null;
              const d = ev - sv;
              if (d <= 0) return null;
              return (
                <View style={s.duurPreview}>
                  <Text style={s.duurPreviewTekst}>⏱ {formateerDuur(d)}</Text>
                </View>
              );
            })()}

            <Text style={s.veldLabel}>KLANT (OPTIONEEL)</Text>
            <TouchableOpacity
              style={s.veld}
              onPress={() => setKlantPickerVoor('edit')}>
              <Text style={{ color: editKlantId ? '#fff' : '#444', fontSize: 15 }}>
                {editKlantId ? (klantNaamVan(klanten.find(k => k.id === editKlantId)) || 'Klant') : 'Selecteer een klant'}
              </Text>
            </TouchableOpacity>

            <Text style={s.veldLabel}>OMSCHRIJVING</Text>
            <TextInput
              style={[s.veld, { minHeight: 80, textAlignVertical: 'top' }]}
              placeholder="Wat heeft u gedaan?"
              placeholderTextColor="#444"
              value={editOmschrijving}
              onChangeText={setEditOmschrijving}
              multiline
            />
          </ScrollView>

          {/* Klant picker inline — geen nested Modal */}
          {renderKlantPickerInline('edit')}
        </View>
      </Modal>

      {/* === Handmatig toevoegen modal === */}
      <Modal visible={handmatigModal} animationType="slide" presentationStyle="pageSheet">
        <View style={s.modalScherm}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => { setHandmatigModal(false); setKlantPickerVoor(null); }}>
              <Text style={s.modalAnnuleer}>Annuleren</Text>
            </TouchableOpacity>
            <Text style={s.modalTitel}>Uren toevoegen</Text>
            <TouchableOpacity onPress={handmatigOpslaan}>
              <Text style={s.modalOpslaan}>Opslaan</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={s.modalInhoud}>
            <Text style={s.veldLabel}>DATUM</Text>
            <TextInput
              style={s.veld}
              placeholder="JJJJ-MM-DD (bijv. 2026-06-26)"
              placeholderTextColor="#444"
              value={handDatum}
              onChangeText={setHandDatum}
              keyboardType="numbers-and-punctuation"
            />

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={s.veldLabel}>STARTTIJD</Text>
                <TextInput
                  style={s.veld}
                  placeholder="09:00"
                  placeholderTextColor="#444"
                  value={handStart}
                  onChangeText={setHandStart}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.veldLabel}>EINDTIJD</Text>
                <TextInput
                  style={s.veld}
                  placeholder="17:30"
                  placeholderTextColor="#444"
                  value={handEind}
                  onChangeText={setHandEind}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>

            {handDuurPreview && (
              <View style={s.duurPreview}>
                <Text style={s.duurPreviewTekst}>⏱ {handDuurPreview}</Text>
              </View>
            )}

            <Text style={s.veldLabel}>KLANT (OPTIONEEL)</Text>
            <TouchableOpacity
              style={s.veld}
              onPress={() => setKlantPickerVoor('handmatig')}>
              <Text style={{ color: handKlantId ? '#fff' : '#444', fontSize: 15 }}>
                {handKlantId ? (klantNaamVan(klanten.find(k => k.id === handKlantId)) || 'Klant') : 'Selecteer een klant'}
              </Text>
            </TouchableOpacity>

            <Text style={s.veldLabel}>OMSCHRIJVING</Text>
            <TextInput
              style={[s.veld, { minHeight: 80, textAlignVertical: 'top' }]}
              placeholder="Wat heeft u gedaan?"
              placeholderTextColor="#444"
              value={handOmschrijving}
              onChangeText={setHandOmschrijving}
              multiline
            />
          </ScrollView>

          {/* Klant picker inline — geen nested Modal */}
          {renderKlantPickerInline('handmatig')}
        </View>
      </Modal>

      {/* === Klant picker voor timer (geen parent modal, dus gewone Modal is OK) === */}
      <Modal visible={klantPickerVoor === 'timer'} animationType="fade" transparent>
        <View style={s.klantPickerOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setKlantPickerVoor(null)} />
          <View style={s.klantPickerSheet}>
            <View style={s.klantPickerHeader}>
              <Text style={s.klantPickerTitel}>Klant selecteren</Text>
              <TouchableOpacity onPress={() => setKlantPickerVoor(null)}>
                <Text style={s.modalAnnuleer}>Sluiten</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              <TouchableOpacity
                style={s.klantRij}
                onPress={() => {
                  setTimerKlantId('');
                  setKlantPickerVoor(null);
                }}>
                <Text style={s.klantRijTekst}>Geen klant</Text>
              </TouchableOpacity>
              {klanten.map(k => (
                <TouchableOpacity
                  key={k.id}
                  style={s.klantRij}
                  onPress={() => {
                    setTimerKlantId(k.id);
                    setKlantPickerVoor(null);
                  }}>
                  <Text style={s.klantRijTekst}>{klantNaamVan(k)}</Text>
                  {k.contactpersoon ? <Text style={s.klantRijOndertekst}>{k.contactpersoon}</Text> : null}
                </TouchableOpacity>
              ))}
              {klanten.length === 0 && (
                <Text style={{ color: '#555', textAlign: 'center', marginTop: 40, marginBottom: 40 }}>
                  Nog geen klanten aangemaakt
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* === Factuur aanmaken modal === */}
      <Modal visible={factuurModal} animationType="slide" presentationStyle="pageSheet">
        <View style={s.modalScherm}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => { setFactuurModal(false); setBtwPickerZichtbaar(false); }}>
              <Text style={s.modalAnnuleer}>Annuleren</Text>
            </TouchableOpacity>
            <Text style={s.modalTitel}>Factuur aanmaken</Text>
            <TouchableOpacity onPress={factuurAanmaken}>
              <Text style={s.modalOpslaan}>Aanmaken</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={s.modalInhoud}>
            <View style={s.samenvattingKaart}>
              <Text style={s.samenvattingKlant}>{klantNaamVan(filterKlant) || 'Klant'}</Text>
              <Text style={s.samenvattingUren}>
                {formateerDuur(totaalOngefactureerdMin)} · {ongefactureerd.length} registraties
              </Text>
              <Text style={s.samenvattingDecimaal}>
                = {(totaalOngefactureerdMin / 60).toFixed(2).replace('.', ',')} uur
              </Text>
            </View>

            <Text style={s.veldLabel}>UURTARIEF (€)</Text>
            <TextInput
              style={s.veld}
              placeholder="bijv. 85,00"
              placeholderTextColor="#444"
              value={factuurUurtarief}
              onChangeText={setFactuurUurtarief}
              keyboardType="decimal-pad"
            />

            <Text style={s.veldLabel}>BTW</Text>
            <TouchableOpacity style={s.veld} onPress={() => setBtwPickerZichtbaar(true)}>
              <Text style={{ color: '#fff', fontSize: 15 }}>{factuurBtw}</Text>
            </TouchableOpacity>

            {factuurUurtarief ? (() => {
              const tarief = parseFloat(factuurUurtarief.replace(',', '.'));
              if (!tarief) return null;
              const uren = totaalOngefactureerdMin / 60;
              const sub = uren * tarief;
              let btw = 0;
              if (factuurBtw === '21%') btw = sub * 0.21;
              else if (factuurBtw === '9%') btw = sub * 0.09;
              const totaal = sub + btw;
              const euro = (b: number) => `€ ${b.toFixed(2).replace('.', ',')}`;
              return (
                <View style={s.totaalKaart}>
                  <View style={s.totaalRij}>
                    <Text style={s.totaalLabel}>Subtotaal</Text>
                    <Text style={s.totaalWaarde}>{euro(sub)}</Text>
                  </View>
                  <View style={s.totaalRij}>
                    <Text style={s.totaalLabel}>BTW ({factuurBtw})</Text>
                    <Text style={s.totaalWaarde}>{euro(btw)}</Text>
                  </View>
                  <View style={[s.totaalRij, { borderTopWidth: 1, borderTopColor: '#333', paddingTop: 12 }]}>
                    <Text style={[s.totaalLabel, { color: '#C9A84C', fontWeight: '700' }]}>Totaal</Text>
                    <Text style={[s.totaalWaarde, { color: '#C9A84C', fontWeight: '800', fontSize: 18 }]}>{euro(totaal)}</Text>
                  </View>
                </View>
              );
            })() : null}

            <Text style={s.factuurInfoTekst}>
              Na het aanmaken kunt u de factuur vinden en versturen via het Facturen scherm.
            </Text>
          </ScrollView>

          {/* BTW picker inline — geen nested Modal */}
          {btwPickerZichtbaar && (
            <View style={s.inlinePickerOverlay}>
              <Pressable style={StyleSheet.absoluteFill} onPress={() => setBtwPickerZichtbaar(false)} />
              <View style={[s.klantPickerSheet, { paddingBottom: 20 }]}>
                <View style={s.klantPickerHeader}>
                  <Text style={s.klantPickerTitel}>BTW selecteren</Text>
                  <TouchableOpacity onPress={() => setBtwPickerZichtbaar(false)}>
                    <Text style={s.modalAnnuleer}>Sluiten</Text>
                  </TouchableOpacity>
                </View>
                {BTW_OPTIES.map(opt => (
                  <TouchableOpacity
                    key={opt}
                    style={[s.klantRij, factuurBtw === opt && { backgroundColor: '#1e1a0e' }]}
                    onPress={() => { setFactuurBtw(opt); setBtwPickerZichtbaar(false); }}>
                    <Text style={[s.klantRijTekst, factuurBtw === opt && { color: '#C9A84C', fontWeight: '700' }]}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      </Modal>

    </View>
  );
}

const s = StyleSheet.create({
  scherm: { flex: 1, backgroundColor: '#1A1A1A' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  terugKnop: { width: 80 },
  terugTekst: { color: '#C9A84C', fontSize: 15 },
  headerTitel: { color: '#fff', fontSize: 17, fontWeight: '700' },
  plusKnop: { width: 80, alignItems: 'flex-end' },
  plusTekst: { color: '#C9A84C', fontSize: 14, fontWeight: '600' },

  scrollInhoud: { padding: 20, paddingBottom: 60 },

  timerKaart: { backgroundColor: '#242424', borderRadius: 20, padding: 24, marginBottom: 16, borderWidth: 1, borderColor: '#333', alignItems: 'center', gap: 14 },
  timerKaartActief: { borderColor: '#4CAF50', backgroundColor: '#1a2a1a' },
  timerLabel: { color: '#666', fontSize: 11, fontWeight: '700', letterSpacing: 2 },
  timerDisplay: { color: '#444', fontSize: 48, fontWeight: '200', letterSpacing: 4, fontVariant: ['tabular-nums'] },
  timerDisplayActief: { color: '#4CAF50', fontSize: 52, fontWeight: '700', letterSpacing: 4, fontVariant: ['tabular-nums'] },
  timerKlantNaam: { color: '#C9A84C', fontSize: 16, fontWeight: '600' },
  timerOmschrijving: { color: '#888', fontSize: 14 },
  klantKiezer: { width: '100%', backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#333', borderRadius: 10, padding: 14 },
  klantKiezerTekst: { color: '#888', fontSize: 15 },
  omschrijvingInvoer: { width: '100%', backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#333', borderRadius: 10, padding: 14, color: '#fff', fontSize: 15 },
  startKnop: { backgroundColor: '#4CAF50', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 40 },
  startKnopTekst: { color: '#fff', fontSize: 16, fontWeight: '700' },
  stopKnop: { backgroundColor: '#f44336', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 40 },
  stopKnopTekst: { color: '#fff', fontSize: 16, fontWeight: '700' },

  premiumBanner: { backgroundColor: '#1e1a0e', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#3a2e0a', alignItems: 'center' },
  premiumBannerTekst: { color: '#C9A84C', fontSize: 14, fontWeight: '600' },

  sectieTitel: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 10, marginTop: 4 },
  filterRij: { marginBottom: 16 },
  filterTab: { backgroundColor: '#242424', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8, borderWidth: 1, borderColor: '#333' },
  filterTabActief: { backgroundColor: '#C9A84C', borderColor: '#C9A84C' },
  filterTabTekst: { color: '#888', fontSize: 13, fontWeight: '600' },
  filterTabTekstActief: { color: '#1A1A1A' },

  factuurKnop: { backgroundColor: '#1e2a1e', borderRadius: 14, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#2a4a2a', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  factuurKnopTitel: { color: '#4CAF50', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  factuurKnopOndertitel: { color: '#666', fontSize: 13 },
  factuurKnopPijl: { color: '#4CAF50', fontSize: 22, fontWeight: '300' },

  dagGroep: { marginBottom: 20 },
  dagHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  dagDatum: { color: '#888', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  dagTotaal: { color: '#C9A84C', fontSize: 12, fontWeight: '700' },

  urenKaart: { flexDirection: 'row', backgroundColor: '#242424', borderRadius: 12, marginBottom: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#2a2a2a' },
  urenBalk: { width: 4 },
  urenInhoud: { flex: 1, flexDirection: 'row', padding: 14, alignItems: 'center', gap: 12 },
  urenOmschrijving: { color: '#fff', fontSize: 14, fontWeight: '600', marginBottom: 2 },
  urenKlant: { color: '#666', fontSize: 12 },
  urenRechts: { alignItems: 'flex-end', gap: 6 },
  urenDuur: { color: '#fff', fontSize: 15, fontWeight: '700' },
  statusChip: { backgroundColor: '#1e2a1e', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusChipGefactureerd: { backgroundColor: '#2a2a2a' },
  statusTekst: { color: '#4CAF50', fontSize: 10, fontWeight: '700' },
  statusTekstGefactureerd: { color: '#555' },

  legeKaart: { backgroundColor: '#242424', borderRadius: 16, padding: 40, alignItems: 'center', borderWidth: 1, borderColor: '#2a2a2a', gap: 10 },
  leegIcoon: { fontSize: 40 },
  leegTekst: { color: '#666', fontSize: 15, fontWeight: '600' },
  leegOndertekst: { color: '#444', fontSize: 13, textAlign: 'center' },

  tipTekst: { color: '#333', fontSize: 12, textAlign: 'center', marginTop: 16 },
  gewarschuwd: { backgroundColor: '#2a2000', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#554400' },
  gewaarschuwd_tekst: { color: '#C9A84C', fontSize: 13, lineHeight: 20 },

  modalScherm: { flex: 1, backgroundColor: '#1A1A1A' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  modalTitel: { color: '#fff', fontSize: 17, fontWeight: '700' },
  modalAnnuleer: { color: '#888', fontSize: 16, width: 80 },
  modalOpslaan: { color: '#C9A84C', fontSize: 16, fontWeight: '700', width: 80, textAlign: 'right' },
  modalInhoud: { padding: 20 },

  veldLabel: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 8, marginTop: 20 },
  veld: { backgroundColor: '#242424', borderRadius: 12, padding: 15, color: '#fff', fontSize: 15, borderWidth: 1, borderColor: '#333' },

  duurPreview: { backgroundColor: '#1e2a1e', borderRadius: 10, padding: 12, marginTop: 8, alignItems: 'center' },
  duurPreviewTekst: { color: '#4CAF50', fontSize: 15, fontWeight: '700' },

  // Inline picker overlay — absolute over parent modal, geen nested <Modal>
  inlinePickerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end', zIndex: 10 },

  // Klant picker voor timer — staat buiten een modal, dus gewone Modal is OK
  klantPickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  klantPickerSheet: { backgroundColor: '#1A1A1A', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%', width: '100%', paddingHorizontal: 20, paddingBottom: 40 },
  klantPickerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#2a2a2a', marginBottom: 4 },
  klantPickerTitel: { color: '#fff', fontSize: 17, fontWeight: '700' },

  klantRij: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  klantRijTekst: { color: '#fff', fontSize: 16 },
  klantRijOndertekst: { color: '#555', fontSize: 13, marginTop: 2 },

  samenvattingKaart: { backgroundColor: '#242424', borderRadius: 14, padding: 20, marginBottom: 8, borderWidth: 1, borderColor: '#333', alignItems: 'center', gap: 4 },
  samenvattingKlant: { color: '#C9A84C', fontSize: 18, fontWeight: '700' },
  samenvattingUren: { color: '#888', fontSize: 14 },
  samenvattingDecimaal: { color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 4 },

  totaalKaart: { backgroundColor: '#242424', borderRadius: 14, padding: 18, marginTop: 16, borderWidth: 1, borderColor: '#333', gap: 10 },
  totaalRij: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totaalLabel: { color: '#888', fontSize: 14 },
  totaalWaarde: { color: '#fff', fontSize: 15, fontWeight: '600' },

  factuurInfoTekst: { color: '#444', fontSize: 13, textAlign: 'center', marginTop: 24, lineHeight: 20 },
});
