import { isoNaarNl } from './datum';
import { escHtml } from './pdfUtils';
import type { FactuurRegel } from '../types';

export function factuurHtml(factuur: any, bedrijf: any, logo: string | null): string {
  const euro = (b: number) => `€ ${b.toFixed(2).replace('.', ',')}`;

  function berekenRegel(r: FactuurRegel): number {
    return parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat(r.prijs?.replace(',', '.') || '0');
  }

  function berekenBtw(r: FactuurRegel): number {
    const sub = berekenRegel(r);
    if (r.btw === '21%') return sub * 0.21;
    if (r.btw === '9%') return sub * 0.09;
    return 0;
  }

  const subtotaal = factuur.regels?.reduce((s: number, r: FactuurRegel) => s + berekenRegel(r), 0) || 0;
  const totaalBtw = factuur.regels?.reduce((s: number, r: FactuurRegel) => s + berekenBtw(r), 0) || 0;
  const totaal = subtotaal + totaalBtw;
  const isCredit = factuur.soort === 'creditnota';

  const regelsHtml = factuur.regels?.map((r: FactuurRegel) => `
    <tr>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0;">
        <div style="font-weight: 600; color: #1a1a1a;">${escHtml(r.omschrijving)}</div>
        <div style="font-size: 11px; color: #888; margin-top: 2px;">BTW ${escHtml(r.btw)} — per ${escHtml(r.eenheid)}</div>
      </td>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0; text-align: center; color: #555;">${escHtml(r.aantal)}</td>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0; text-align: right; color: #555;">${euro(parseFloat(r.prijs?.replace(',', '.') || '0'))}</td>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: 600; color: #1a1a1a;">${isCredit ? '-' : ''}${euro(berekenRegel(r))}</td>
    </tr>
  `).join('') || '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; background: #fff; color: #1a1a1a; font-size: 13px; }
        .pagina { max-width: 794px; margin: 0 auto; padding: 48px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
        .bedrijf-naam { font-size: 22px; font-weight: 800; color: #1a1a1a; margin-bottom: 6px; }
        .bedrijf-info { color: #888; font-size: 12px; line-height: 1.8; }
        .factuur-blok { text-align: right; }
        .factuur-label { font-size: 10px; font-weight: 800; letter-spacing: 2px; color: ${isCredit ? '#f44336' : '#C9A84C'}; margin-bottom: 4px; }
        .factuur-nummer { font-size: 24px; font-weight: 900; color: #1a1a1a; }
        .scheidingslijn-goud { border: none; border-top: 2px solid ${isCredit ? '#f44336' : '#C9A84C'}; margin: 24px 0; }
        .datum-rij { display: flex; gap: 40px; margin-bottom: 24px; }
        .datum-item label { font-size: 10px; font-weight: 700; letter-spacing: 1px; color: #888; display: block; margin-bottom: 4px; }
        .datum-item span { font-size: 13px; font-weight: 600; color: #1a1a1a; }
        .klant-sectie { background: #f8f8f8; border-radius: 10px; padding: 18px; margin-bottom: 32px; }
        .klant-label { font-size: 10px; font-weight: 800; letter-spacing: 1.5px; color: #888; margin-bottom: 8px; }
        .klant-naam { font-size: 15px; font-weight: 800; color: #1a1a1a; margin-bottom: 4px; }
        .klant-info { color: #666; font-size: 12px; line-height: 1.7; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        thead { background: #1a1a1a; }
        thead th { padding: 12px 8px; text-align: left; color: #fff; font-size: 11px; font-weight: 700; }
        thead th:not(:first-child) { text-align: center; }
        thead th:last-child { text-align: right; }
        .totaal-blok { margin-left: auto; width: 280px; }
        .totaal-rij { display: flex; justify-content: space-between; padding: 7px 0; color: #555; font-size: 13px; }
        .totaal-rij.hoofd { background: ${isCredit ? '#f44336' : '#1a1a1a'}; color: #fff; padding: 14px 16px; border-radius: 10px; margin-top: 8px; font-size: 15px; font-weight: 800; }
        .totaal-rij.hoofd span:last-child { color: ${isCredit ? '#fff' : '#C9A84C'}; font-size: 18px; }
        .credit-banner { background: #fff0f0; border: 2px solid #f44336; border-radius: 10px; padding: 14px 18px; margin-bottom: 24px; }
        .credit-banner-titel { color: #f44336; font-weight: 800; font-size: 13px; margin-bottom: 4px; }
        .credit-banner-tekst { color: #888; font-size: 12px; }
        .betaling { background: #fff8e8; border: 1px solid #C9A84C; border-radius: 10px; padding: 18px; margin-top: 16px; }
        .betaling-titel { font-size: 11px; font-weight: 800; letter-spacing: 1.5px; color: #C9A84C; margin-bottom: 8px; }
        .betaling-info { color: #555; font-size: 13px; line-height: 1.7; }
        .notities { background: #f8f8f8; border-radius: 10px; padding: 18px; margin-top: 24px; }
        .notities-label { font-size: 10px; font-weight: 800; letter-spacing: 1.5px; color: #888; margin-bottom: 8px; }
        .notities-tekst { color: #555; font-size: 13px; line-height: 1.6; }
        .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #f0f0f0; display: flex; justify-content: space-between; }
        .footer-links { color: #aaa; font-size: 11px; line-height: 1.8; }
        .footer-rechts { color: #C9A84C; font-size: 11px; font-weight: 700; }
        .status-badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; }
        .status-concept { background: #f0f0f0; color: #888; }
        .status-verzonden { background: #e8eef8; color: #003DA5; }
        .status-betaald { background: #e8f5e9; color: #4CAF50; }
        .status-creditnota { background: #fff0f0; color: #f44336; }
      </style>
    </head>
    <body>
      <div class="pagina">
        <div class="header">
          <div>
            ${logo ? `<img src="${logo}" class="logo" />` : ''}
            <div class="bedrijf-naam">${escHtml(bedrijf.bedrijfsnaam) || 'Bedrijfsnaam'}</div>
            <div class="bedrijf-info">
              ${bedrijf.naamEigenaar ? escHtml(bedrijf.naamEigenaar) + '<br>' : ''}
              ${bedrijf.straat ? escHtml(bedrijf.straat) + ' ' + escHtml(bedrijf.huisnummer) + '<br>' : ''}
              ${bedrijf.postcode ? escHtml(bedrijf.postcode) + ' ' + escHtml(bedrijf.plaats) + '<br>' : ''}
              ${bedrijf.kvkNummer ? 'KvK: ' + escHtml(bedrijf.kvkNummer) + '<br>' : ''}
              ${bedrijf.btwNummer ? 'BTW: ' + escHtml(bedrijf.btwNummer) + '<br>' : ''}
              ${bedrijf.email ? escHtml(bedrijf.email) + '<br>' : ''}
              ${bedrijf.telefoon ? escHtml(bedrijf.telefoon) + '<br>' : ''}
              ${bedrijf.website ? escHtml(bedrijf.website) : ''}
            </div>
          </div>
          <div class="factuur-blok">
            <div class="factuur-label">${isCredit ? 'CREDITNOTA' : 'FACTUUR'}</div>
            <div class="factuur-nummer">${escHtml(factuur.factuurNummer)}</div>
            <div style="margin-top: 8px;">
              <span class="status-badge status-${isCredit ? 'creditnota' : (factuur.status || 'concept')}">
                ${isCredit ? '↩ Creditnota' : factuur.status === 'betaald' ? '✓ Betaald' : factuur.status === 'verzonden' ? '📤 Verzonden' : '📝 Concept'}
              </span>
            </div>
          </div>
        </div>
        ${isCredit ? `
        <div class="credit-banner">
          <div class="credit-banner-titel">↩ CREDITNOTA</div>
          <div class="credit-banner-tekst">Dit is een creditnota${factuur.origineelFactuurNummer ? ' voor factuur ' + escHtml(factuur.origineelFactuurNummer) : ''}. Het bedrag wordt gecrediteerd aan de klant.</div>
        </div>` : ''}
        <hr class="scheidingslijn-goud">
        <div class="datum-rij">
          <div class="datum-item"><label>DATUM</label><span>${isoNaarNl(factuur.datum)}</span></div>
          <div class="datum-item"><label>VERVALDATUM</label><span>${isoNaarNl(factuur.vervaldatum)}</span></div>
          <div class="datum-item"><label>NUMMER</label><span>${factuur.factuurNummer}</span></div>
        </div>
        <div class="klant-sectie">
          <div class="klant-label">FACTUUR AAN</div>
          <div class="klant-naam">${escHtml(factuur.klantNaam)}</div>
          <div class="klant-info">
            ${factuur.klantAdres ? escHtml(factuur.klantAdres) + '<br>' : ''}
            ${factuur.klantEmail ? escHtml(factuur.klantEmail) + '<br>' : ''}
            ${factuur.klantKvk ? 'KvK: ' + escHtml(factuur.klantKvk) + '<br>' : ''}
            ${factuur.klantBtw ? 'BTW: ' + escHtml(factuur.klantBtw) : ''}
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 45%;">Omschrijving</th>
              <th style="width: 10%; text-align: center;">Aantal</th>
              <th style="width: 20%; text-align: right;">Prijs excl. BTW</th>
              <th style="width: 25%; text-align: right;">Totaal excl. BTW</th>
            </tr>
          </thead>
          <tbody>${regelsHtml}</tbody>
        </table>
        <div class="totaal-blok">
          <div class="totaal-rij"><span>Subtotaal excl. BTW</span><span>${isCredit ? '-' : ''}${euro(subtotaal)}</span></div>
          <div class="totaal-rij"><span>BTW</span><span>${isCredit ? '-' : ''}${euro(totaalBtw)}</span></div>
          <div class="totaal-rij hoofd"><span>${isCredit ? 'TE CREDITEREN' : 'TOTAAL INCL. BTW'}</span><span>${isCredit ? '-' : ''}${euro(totaal)}</span></div>
        </div>
        ${!isCredit && bedrijf.iban ? `
        <div class="betaling">
          <div class="betaling-titel">BETALINGSINFORMATIE</div>
          <div class="betaling-info">
            IBAN: <strong>${bedrijf.iban}</strong><br>
            ${bedrijf.banknaam ? 'Bank: ' + bedrijf.banknaam + '<br>' : ''}
            Onder vermelding van: <strong>${factuur.factuurNummer}</strong><br>
            Uiterlijk voor: <strong>${isoNaarNl(factuur.vervaldatum)}</strong>
          </div>
        </div>` : ''}
        ${factuur.notities ? `
        <div class="notities">
          <div class="notities-label">NOTITIES</div>
          <div class="notities-tekst">${escHtml(factuur.notities)}</div>
        </div>` : ''}
        <div class="footer">
          <div class="footer-links">${escHtml(bedrijf.bedrijfsnaam)}<br>${escHtml(bedrijf.email)}<br>${escHtml(bedrijf.website)}</div>
          <div class="footer-rechts">Gemaakt met ZZPBox</div>
        </div>
      </div>
    </body>
    </html>
  `;
}
