import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useOfferteForm } from '../../hooks/useOfferteForm';
import { isoNaarNl } from '../../utils/datum';
import type { OfferteRegel } from '../../types';

const BTW_OPTIES = ['21%', '9%', '0%', 'Verlegd', 'Vrijgesteld'];

export default function OffertesScherm() {
  const {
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
  } = useOfferteForm();

  return (
    <View style={stijlen.scherm}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />

      <View style={stijlen.koptekst}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={stijlen.terugTekst}>← Terug</Text>
        </TouchableOpacity>
        <Text style={stijlen.koptekstTitel}>Offertes</Text>
        <TouchableOpacity onPress={() => setNummerModalZichtbaar(true)}>
          <Text style={stijlen.instellingenKnop}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={stijlen.toevoegKnop} onPress={nieuweOfferte} activeOpacity={0.8}>
        <Text style={stijlen.toevoegKnopTekst}>+ Nieuwe offerte</Text>
      </TouchableOpacity>

      {laden ? (
        <ActivityIndicator color="#C9A84C" style={{ marginTop: 40 }} />
      ) : offertes.length === 0 ? (
        <View style={stijlen.leegScherm}>
          <Text style={stijlen.leegIcoon}>📋</Text>
          <Text style={stijlen.leegTitel}>Nog geen offertes</Text>
          <Text style={stijlen.leegTekst}>Maak uw eerste offerte aan en stuur deze naar uw klant.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {[...offertes].sort((a, b) => (b.aangemaaktOp || '').localeCompare(a.aangemaaktOp || '')).map(offerte => (
            <TouchableOpacity
              key={offerte.id}
              style={stijlen.offerteKaart}
              onPress={() => { setGeselecteerdeOfferte(offerte); setVoorbeeldZichtbaar(true); }}
              activeOpacity={0.8}>
              <View style={stijlen.offerteKaartRij}>
                <View style={{ flex: 1 }}>
                  <Text style={stijlen.offerteNummer}>{offerte.offerteNummer}</Text>
                  <Text style={stijlen.offerteKlant}>{offerte.klantNaam}</Text>
                  <Text style={stijlen.offerteDatum}>{isoNaarNl(offerte.datum)} · geldig tot {isoNaarNl(offerte.geldigTot)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <View style={[stijlen.statusBadge, { backgroundColor: (statusKleur[offerte.status] || '#888') + '22' }]}>
                    <Text style={[stijlen.statusTekst, { color: statusKleur[offerte.status] || '#888' }]}>
                      {statusLabel[offerte.status] || offerte.status}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => pdfDelen(offerte)} disabled={pdfBezig}>
                    {pdfBezig ? <ActivityIndicator color="#C9A84C" size="small" /> : <Text style={stijlen.deelKnop}>📤 Delen</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Offerte aanmaken modal */}
      <Modal visible={modalZichtbaar} animationType="slide" onRequestClose={() => setModalZichtbaar(false)}>
        <View style={stijlen.modalScherm}>
          <View style={stijlen.modalKoptekst}>
            <TouchableOpacity onPress={() => setModalZichtbaar(false)}>
              <Text style={stijlen.annuleerTekst}>Annuleren</Text>
            </TouchableOpacity>
            <Text style={stijlen.modalTitel}>Nieuwe offerte</Text>
            <TouchableOpacity onPress={offerteOpslaan} disabled={bezig}>
              {bezig ? <ActivityIndicator color="#C9A84C" size="small" /> : <Text style={stijlen.opslaanTekst}>Opslaan</Text>}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
            <Text style={stijlen.sectieLabel}>OFFERTENUMMER</Text>
            <TextInput style={stijlen.invoer} value={offerteNummer} onChangeText={setOfferteNummer} placeholderTextColor="#444" />

            <Text style={stijlen.sectieLabel}>KLANT</Text>
            <TouchableOpacity style={stijlen.klantKnop} onPress={() => { setModalZichtbaar(false); setTimeout(() => setKlantModalZichtbaar(true), 300); }}>
              <Text style={stijlen.klantKnopTekst}>{klantNaam || '+ Klant selecteren'}</Text>
            </TouchableOpacity>
            {klantNaam ? (
              <>
                <TextInput style={stijlen.invoer} placeholder="E-mail" placeholderTextColor="#444" value={klantEmail} onChangeText={setKlantEmail} keyboardType="email-address" />
                <TextInput style={stijlen.invoer} placeholder="Adres" placeholderTextColor="#444" value={klantAdres} onChangeText={setKlantAdres} />
              </>
            ) : null}

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={stijlen.sectieLabel}>DATUM</Text>
                <TextInput style={stijlen.invoer} value={datum} onChangeText={setDatum} placeholderTextColor="#444" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={stijlen.sectieLabel}>GELDIG TOT</Text>
                <TextInput style={stijlen.invoer} value={geldigTot} onChangeText={setGeldigTot} placeholderTextColor="#444" />
              </View>
            </View>

            <Text style={stijlen.sectieLabel}>REGELOMSCHRIJVING</Text>
            {regels.map((regel, index) => (
              <View key={regel.id} style={stijlen.regelKaart}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ color: '#888', fontSize: 12, fontWeight: '700' }}>Regel {index + 1}</Text>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => { setActieveRegelId(regel.id); setModalZichtbaar(false); setTimeout(() => setProductModalZichtbaar(true), 300); }}>
                      <Text style={{ color: '#C9A84C', fontSize: 12, fontWeight: '600' }}>+ Product</Text>
                    </TouchableOpacity>
                    {regels.length > 1 && (
                      <TouchableOpacity onPress={() => regelVerwijderen(regel.id)}>
                        <Text style={{ color: '#f44336', fontSize: 12, fontWeight: '600' }}>Verwijder</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                <TextInput style={stijlen.invoer} placeholder="Omschrijving" placeholderTextColor="#444" value={regel.omschrijving} onChangeText={v => regelBijwerken(regel.id, 'omschrijving', v)} />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TextInput style={[stijlen.invoer, { flex: 1 }]} placeholder="Aantal" placeholderTextColor="#444" value={regel.aantal} onChangeText={v => regelBijwerken(regel.id, 'aantal', v)} keyboardType="decimal-pad" />
                  <TextInput style={[stijlen.invoer, { flex: 2 }]} placeholder="Prijs excl. BTW" placeholderTextColor="#444" value={regel.prijs} onChangeText={v => regelBijwerken(regel.id, 'prijs', v)} keyboardType="decimal-pad" />
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#666', fontSize: 11, marginBottom: 4 }}>BTW</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {BTW_OPTIES.map(opt => (
                          <TouchableOpacity key={opt} style={[stijlen.btwOptie, regel.btw === opt && stijlen.btwOptieActief]} onPress={() => regelBijwerken(regel.id, 'btw', opt)}>
                            <Text style={[stijlen.btwOptieTekst, regel.btw === opt && { color: '#1a1a1a' }]}>{opt}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#666', fontSize: 11, marginBottom: 4 }}>Eenheid</Text>
                    <TextInput style={stijlen.invoer} placeholder="stuk" placeholderTextColor="#444" value={regel.eenheid} onChangeText={v => regelBijwerken(regel.id, 'eenheid', v)} />
                  </View>
                </View>
                <Text style={{ color: '#C9A84C', fontSize: 13, fontWeight: '700', textAlign: 'right', marginTop: 4 }}>
                  {euro(berekenRegelTotaal(regel))} excl. BTW
                </Text>
              </View>
            ))}

            <TouchableOpacity style={stijlen.regelToevoegKnop} onPress={regelToevoegen}>
              <Text style={stijlen.regelToevoegTekst}>+ Regel toevoegen</Text>
            </TouchableOpacity>

            <View style={stijlen.totaalKaart}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text style={{ color: '#888', fontSize: 13 }}>Subtotaal excl. BTW</Text>
                <Text style={{ color: '#aaa', fontSize: 13 }}>{euro(subtotaal)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={{ color: '#888', fontSize: 13 }}>BTW</Text>
                <Text style={{ color: '#aaa', fontSize: 13 }}>{euro(totaalBtw)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>Totaal incl. BTW</Text>
                <Text style={{ color: '#C9A84C', fontSize: 15, fontWeight: '800' }}>{euro(totaal)}</Text>
              </View>
            </View>

            <Text style={stijlen.sectieLabel}>NOTITIES (OPTIONEEL)</Text>
            <TextInput style={[stijlen.invoer, { height: 80 }]} placeholder="Bijv. leveringstermijn, betalingsafspraken..." placeholderTextColor="#444" value={notities} onChangeText={setNotities} multiline />
          </ScrollView>
        </View>
      </Modal>

      {/* Offerte detail/voorbeeld modal */}
      <Modal visible={voorbeeldZichtbaar} animationType="slide" onRequestClose={() => setVoorbeeldZichtbaar(false)}>
        {geselecteerdeOfferte && (
          <View style={stijlen.modalScherm}>
            <View style={stijlen.modalKoptekst}>
              <TouchableOpacity onPress={() => setVoorbeeldZichtbaar(false)}>
                <Text style={stijlen.annuleerTekst}>Sluiten</Text>
              </TouchableOpacity>
              <Text style={stijlen.modalTitel}>{geselecteerdeOfferte.offerteNummer}</Text>
              <TouchableOpacity onPress={() => pdfDelen(geselecteerdeOfferte)} disabled={pdfBezig}>
                {pdfBezig ? <ActivityIndicator color="#C9A84C" size="small" /> : <Text style={stijlen.opslaanTekst}>📤 Delen</Text>}
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
              <View style={stijlen.detailKaart}>
                <Text style={stijlen.detailLabel}>KLANT</Text>
                <Text style={stijlen.detailWaarde}>{geselecteerdeOfferte.klantNaam}</Text>
                {geselecteerdeOfferte.klantEmail ? <Text style={stijlen.detailSub}>{geselecteerdeOfferte.klantEmail}</Text> : null}
              </View>
              <View style={stijlen.detailKaart}>
                <Text style={stijlen.detailLabel}>DATUM / GELDIG TOT</Text>
                <Text style={stijlen.detailWaarde}>{isoNaarNl(geselecteerdeOfferte.datum)} → {isoNaarNl(geselecteerdeOfferte.geldigTot)}</Text>
              </View>
              <View style={stijlen.detailKaart}>
                <Text style={stijlen.detailLabel}>STATUS</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {(['concept', 'verzonden', 'geaccepteerd', 'verlopen'] as const).map(s => (
                    <TouchableOpacity key={s} style={[stijlen.statusKnop, geselecteerdeOfferte.status === s && { backgroundColor: (statusKleur[s] || '#888') + '33', borderColor: statusKleur[s] || '#888' }]}
                      onPress={async () => {
                        await bijwerken(geselecteerdeOfferte.id, { status: s });
                        setGeselecteerdeOfferte({ ...geselecteerdeOfferte, status: s });
                      }}>
                      <Text style={[stijlen.statusKnopTekst, geselecteerdeOfferte.status === s && { color: statusKleur[s] || '#888' }]}>{statusLabel[s]}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <Text style={stijlen.sectieLabel}>REGELS</Text>
              {geselecteerdeOfferte.regels?.map((r: OfferteRegel) => (
                <View key={r.id} style={stijlen.regelRij}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>{r.omschrijving}</Text>
                    <Text style={{ color: '#666', fontSize: 12 }}>{r.aantal}x · {r.btw} · per {r.eenheid}</Text>
                  </View>
                  <Text style={{ color: '#C9A84C', fontSize: 13, fontWeight: '700' }}>
                    {euro(parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat(r.prijs?.replace(',', '.') || '0'))}
                  </Text>
                </View>
              ))}

              {geselecteerdeOfferte.notities ? (
                <View style={stijlen.detailKaart}>
                  <Text style={stijlen.detailLabel}>NOTITIES</Text>
                  <Text style={stijlen.detailSub}>{geselecteerdeOfferte.notities}</Text>
                </View>
              ) : null}

              {geselecteerdeOfferte.status !== 'verlopen' && geselecteerdeOfferte.status !== 'geaccepteerd' && (
                <TouchableOpacity style={stijlen.omzettenKnop} onPress={() => omzettenNaarFactuur(geselecteerdeOfferte)} activeOpacity={0.8}>
                  <Text style={stijlen.omzettenKnopTekst}>✓ Omzetten naar factuur</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={stijlen.verwijderKnop} onPress={() => {
                Alert.alert('Verwijderen', `Offerte ${geselecteerdeOfferte.offerteNummer} verwijderen?`, [
                  { text: 'Annuleren', style: 'cancel' },
                  { text: 'Verwijderen', style: 'destructive', onPress: async () => { await verwijderen(geselecteerdeOfferte.id); setVoorbeeldZichtbaar(false); } }
                ]);
              }}>
                <Text style={stijlen.verwijderKnopTekst}>🗑️ Offerte verwijderen</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* Klant selecteren modal */}
      <Modal visible={klantModalZichtbaar} animationType="slide" onRequestClose={() => { setKlantModalZichtbaar(false); setTimeout(() => setModalZichtbaar(true), 300); }}>
        <View style={stijlen.modalScherm}>
          <View style={stijlen.modalKoptekst}>
            <TouchableOpacity onPress={() => { setKlantModalZichtbaar(false); setTimeout(() => setModalZichtbaar(true), 300); }}>
              <Text style={stijlen.annuleerTekst}>Terug</Text>
            </TouchableOpacity>
            <Text style={stijlen.modalTitel}>Klant selecteren</Text>
            <View style={{ width: 60 }} />
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {klanten.map(klant => (
              <TouchableOpacity key={klant.id} style={stijlen.klantRij} onPress={() => klantSelecteren(klant)}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>{klant.bedrijfsnaam}</Text>
                {klant.email ? <Text style={{ color: '#666', fontSize: 13 }}>{klant.email}</Text> : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>

      {/* Product selecteren modal */}
      <Modal visible={productModalZichtbaar} animationType="slide" onRequestClose={() => { setProductModalZichtbaar(false); setTimeout(() => setModalZichtbaar(true), 300); }}>
        <View style={stijlen.modalScherm}>
          <View style={stijlen.modalKoptekst}>
            <TouchableOpacity onPress={() => { setProductModalZichtbaar(false); setTimeout(() => setModalZichtbaar(true), 300); }}>
              <Text style={stijlen.annuleerTekst}>Terug</Text>
            </TouchableOpacity>
            <Text style={stijlen.modalTitel}>Product selecteren</Text>
            <View style={{ width: 60 }} />
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {producten.map(product => (
              <TouchableOpacity key={product.id} style={stijlen.klantRij} onPress={() => productSelecteren(product)}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>{product.naam}</Text>
                <Text style={{ color: '#C9A84C', fontSize: 13 }}>€ {product.prijs} · {product.btw}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Modal>

      {/* Startnummer instellen modal */}
      <Modal visible={nummerModalZichtbaar} animationType="fade" transparent onRequestClose={() => setNummerModalZichtbaar(false)}>
        <View style={stijlen.overlayAchtergrond}>
          <View style={stijlen.overlayKaart}>
            <Text style={stijlen.overlayTitel}>Offertenummer instellen</Text>
            <Text style={stijlen.overlaySub}>Voer het startnummer in voor de volgende offerte. Het wordt weergegeven als OFR0001, OFR0002, etc.</Text>
            <TextInput
              style={stijlen.invoer}
              placeholder="Bijv. 1"
              placeholderTextColor="#444"
              value={startNummerInvoer}
              onChangeText={setStartNummerInvoer}
              keyboardType="number-pad"
            />
            <Text style={{ color: '#888', fontSize: 12, marginBottom: 16 }}>
              Preview: OFR{String(parseInt(startNummerInvoer) || 1).padStart(4, '0')}
            </Text>
            <TouchableOpacity style={stijlen.omzettenKnop} onPress={startNummerInstellen}>
              <Text style={stijlen.omzettenKnopTekst}>Instellen</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setNummerModalZichtbaar(false)} style={{ marginTop: 12, alignItems: 'center' }}>
              <Text style={{ color: '#666', fontSize: 14 }}>Annuleren</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const stijlen = StyleSheet.create({
  scherm: { flex: 1, backgroundColor: '#1A1A1A' },
  koptekst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  terugTekst: { color: '#C9A84C', fontSize: 15, fontWeight: '600', width: 60 },
  koptekstTitel: { color: '#fff', fontSize: 16, fontWeight: '800' },
  instellingenKnop: { fontSize: 20, width: 60, textAlign: 'right' },
  toevoegKnop: { backgroundColor: '#FF6B00', margin: 16, padding: 14, borderRadius: 12, alignItems: 'center' },
  toevoegKnopTekst: { color: '#1A1A1A', fontSize: 15, fontWeight: '800' },
  leegScherm: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  leegIcoon: { fontSize: 48, marginBottom: 16 },
  leegTitel: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  leegTekst: { color: '#555', fontSize: 14, textAlign: 'center', lineHeight: 22 },
  offerteKaart: { backgroundColor: '#242424', borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#2a2a2a' },
  offerteKaartRij: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  offerteNummer: { color: '#fff', fontSize: 15, fontWeight: '800', marginBottom: 2 },
  offerteKlant: { color: '#aaa', fontSize: 13, marginBottom: 2 },
  offerteDatum: { color: '#555', fontSize: 12 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusTekst: { fontSize: 11, fontWeight: '700' },
  deelKnop: { color: '#C9A84C', fontSize: 12, fontWeight: '600' },
  modalScherm: { flex: 1, backgroundColor: '#1A1A1A' },
  modalKoptekst: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  annuleerTekst: { color: '#888', fontSize: 15, width: 80 },
  modalTitel: { color: '#fff', fontSize: 16, fontWeight: '800' },
  opslaanTekst: { color: '#C9A84C', fontSize: 15, fontWeight: '700', width: 80, textAlign: 'right' },
  sectieLabel: { color: '#888', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginTop: 20, marginBottom: 8 },
  invoer: { backgroundColor: '#242424', borderRadius: 10, padding: 14, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: '#333', marginBottom: 10 },
  klantKnop: { backgroundColor: '#242424', borderRadius: 10, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  klantKnopTekst: { color: '#C9A84C', fontSize: 14, fontWeight: '600' },
  regelKaart: { backgroundColor: '#1e1e1e', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#2a2a2a' },
  btwOptie: { backgroundColor: '#2a2a2a', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  btwOptieActief: { backgroundColor: '#C9A84C', borderColor: '#C9A84C' },
  btwOptieTekst: { color: '#888', fontSize: 12, fontWeight: '600' },
  regelToevoegKnop: { borderWidth: 1, borderColor: '#333', borderRadius: 10, padding: 12, alignItems: 'center', marginBottom: 16, borderStyle: 'dashed' },
  regelToevoegTekst: { color: '#555', fontSize: 14 },
  totaalKaart: { backgroundColor: '#242424', borderRadius: 12, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#2a2a2a' },
  detailKaart: { backgroundColor: '#242424', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#2a2a2a' },
  detailLabel: { color: '#888', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 6 },
  detailWaarde: { color: '#fff', fontSize: 14, fontWeight: '600' },
  detailSub: { color: '#666', fontSize: 13, marginTop: 2 },
  statusKnop: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  statusKnopTekst: { color: '#666', fontSize: 12, fontWeight: '600' },
  regelRij: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  omzettenKnop: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 24, marginBottom: 12 },
  omzettenKnopTekst: { color: '#fff', fontSize: 15, fontWeight: '800' },
  verwijderKnop: { padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#f44336' },
  verwijderKnopTekst: { color: '#f44336', fontSize: 14, fontWeight: '600' },
  klantRij: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  overlayAchtergrond: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'center', padding: 24 },
  overlayKaart: { backgroundColor: '#242424', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#2a2a2a' },
  overlayTitel: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 8 },
  overlaySub: { color: '#888', fontSize: 13, lineHeight: 20, marginBottom: 16 },
});
