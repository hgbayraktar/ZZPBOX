import { isoNaarNl } from './datum';
import { escHtml } from './pdfUtils';
import type { OfferteRegel } from '../types';

export function offerteHtml(offerte: any, bedrijf: any): string {
  const euro = (b: number) => `€ ${b.toFixed(2).replace('.', ',')}`;

  function berekenRegel(r: OfferteRegel): number {
    return parseFloat((r.aantal || '0').replace(',', '.')) * parseFloat(r.prijs?.replace(',', '.') || '0');
  }

  function berekenBtw(r: OfferteRegel): number {
    const sub = berekenRegel(r);
    if (r.btw === '21%') return sub * 0.21;
    if (r.btw === '9%') return sub * 0.09;
    return 0;
  }

  const subtotaal = offerte.regels?.reduce((s: number, r: OfferteRegel) => s + berekenRegel(r), 0) || 0;
  const totaalBtw = offerte.regels?.reduce((s: number, r: OfferteRegel) => s + berekenBtw(r), 0) || 0;
  const totaal = subtotaal + totaalBtw;

  const regelsHtml = offerte.regels?.map((r: OfferteRegel) => `
    <tr>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0;">
        <div style="font-weight: 600; color: #1a1a1a;">${escHtml(r.omschrijving)}</div>
        <div style="font-size: 11px; color: #888; margin-top: 2px;">BTW ${escHtml(r.btw)} — per ${escHtml(r.eenheid)}</div>
      </td>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0; text-align: center; color: #555;">${escHtml(r.aantal)}</td>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0; text-align: right; color: #555;">${euro(parseFloat(r.prijs?.replace(',', '.') || '0'))}</td>
      <td style="padding: 10px 8px; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: 600; color: #1a1a1a;">${euro(berekenRegel(r))}</td>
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
        .offerte-blok { text-align: right; }
        .offerte-label { font-size: 10px; font-weight: 800; letter-spacing: 2px; color: #C9A84C; margin-bottom: 4px; }
        .offerte-nummer { font-size: 24px; font-weight: 900; color: #1a1a1a; }
        .scheidingslijn-goud { border: none; border-top: 2px solid #C9A84C; margin: 24px 0; }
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
        .totaal-rij.hoofd { background: #1a1a1a; color: #fff; padding: 14px 16px; border-radius: 10px; margin-top: 8px; font-size: 15px; font-weight: 800; }
        .totaal-rij.hoofd span:last-child { color: #C9A84C; font-size: 18px; }
        .geldigheid { background: #fff8e8; border: 1px solid #C9A84C; border-radius: 10px; padding: 18px; margin-top: 16px; }
        .geldigheid-titel { font-size: 11px; font-weight: 800; letter-spacing: 1.5px; color: #C9A84C; margin-bottom: 8px; }
        .geldigheid-info { color: #555; font-size: 13px; line-height: 1.7; }
        .notities { background: #f8f8f8; border-radius: 10px; padding: 18px; margin-top: 24px; }
        .notities-label { font-size: 10px; font-weight: 800; letter-spacing: 1.5px; color: #888; margin-bottom: 8px; }
        .notities-tekst { color: #555; font-size: 13px; line-height: 1.6; }
        .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #f0f0f0; display: flex; justify-content: space-between; }
        .footer-links { color: #aaa; font-size: 11px; line-height: 1.8; }
        .footer-rechts { color: #C9A84C; font-size: 11px; font-weight: 700; }
        .status-badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; }
      </style>
    </head>
    <body>
      <div class="pagina">
        <div class="header">
          <div>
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
          <div class="offerte-blok">
            <div class="offerte-label">OFFERTE</div>
            <div class="offerte-nummer">${escHtml(offerte.offerteNummer)}</div>
            <div style="margin-top: 8px; font-size: 11px; color: #888; font-weight: 600;">
              ${offerte.status === 'geaccepteerd' ? '✓ Geaccepteerd' : offerte.status === 'verzonden' ? '📤 Verzonden' : offerte.status === 'verlopen' ? '⏰ Verlopen' : '📝 Concept'}
            </div>
          </div>
        </div>
        <hr class="scheidingslijn-goud">
        <div class="datum-rij">
          <div class="datum-item"><label>DATUM</label><span>${isoNaarNl(offerte.datum)}</span></div>
          <div class="datum-item"><label>GELDIG TOT</label><span>${isoNaarNl(offerte.geldigTot)}</span></div>
          <div class="datum-item"><label>NUMMER</label><span>${escHtml(offerte.offerteNummer)}</span></div>
        </div>
        <div class="klant-sectie">
          <div class="klant-label">OFFERTE VOOR</div>
          <div class="klant-naam">${escHtml(offerte.klantNaam)}</div>
          <div class="klant-info">
            ${offerte.klantAdres ? escHtml(offerte.klantAdres) + '<br>' : ''}
            ${offerte.klantEmail ? escHtml(offerte.klantEmail) + '<br>' : ''}
            ${offerte.klantKvk ? 'KvK: ' + escHtml(offerte.klantKvk) + '<br>' : ''}
            ${offerte.klantBtw ? 'BTW: ' + escHtml(offerte.klantBtw) : ''}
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
          <div class="totaal-rij"><span>Subtotaal excl. BTW</span><span>${euro(subtotaal)}</span></div>
          <div class="totaal-rij"><span>BTW</span><span>${euro(totaalBtw)}</span></div>
          <div class="totaal-rij hoofd"><span>TOTAAL INCL. BTW</span><span>${euro(totaal)}</span></div>
        </div>
        <div class="geldigheid">
          <div class="geldigheid-titel">GELDIGHEID</div>
          <div class="geldigheid-info">
            Deze offerte is geldig tot <strong>${isoNaarNl(offerte.geldigTot)}</strong>.<br>
            Bij akkoord kunt u contact opnemen via ${escHtml(bedrijf.email) || 'ons e-mailadres'}.
          </div>
        </div>
        ${offerte.notities ? `
        <div class="notities">
          <div class="notities-label">NOTITIES</div>
          <div class="notities-tekst">${escHtml(offerte.notities)}</div>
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
