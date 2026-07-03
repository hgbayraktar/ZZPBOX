import { nlNaarIso, isoNaarNl, vandaagIso, vandaagPlusDagen, vandaagNl } from '../utils/datum';

describe('nlNaarIso', () => {
  it('converteert D-M-YYYY naar YYYY-MM-DD', () => {
    expect(nlNaarIso('1-3-2024')).toBe('2024-03-01');
    expect(nlNaarIso('31-12-2025')).toBe('2025-12-31');
    expect(nlNaarIso('5-6-2026')).toBe('2026-06-05');
  });

  it('geeft al-ISO terug ongewijzigd', () => {
    expect(nlNaarIso('2024-03-01')).toBe('2024-03-01');
  });

  it('geeft lege string terug bij undefined', () => {
    expect(nlNaarIso(undefined)).toBe('');
    expect(nlNaarIso('')).toBe('');
  });
});

describe('isoNaarNl', () => {
  it('converteert YYYY-MM-DD naar D-M-YYYY', () => {
    expect(isoNaarNl('2024-03-01')).toBe('1-3-2024');
    expect(isoNaarNl('2025-12-31')).toBe('31-12-2025');
    expect(isoNaarNl('2026-06-05')).toBe('5-6-2026');
  });

  it('geeft al-NL string terug ongewijzigd', () => {
    expect(isoNaarNl('1-3-2024')).toBe('1-3-2024');
  });

  it('geeft lege string terug bij undefined', () => {
    expect(isoNaarNl(undefined)).toBe('');
    expect(isoNaarNl('')).toBe('');
  });
});

describe('nlNaarIso + isoNaarNl roundtrip', () => {
  it('converteert heen en terug correct', () => {
    const nl = '15-8-2026';
    expect(isoNaarNl(nlNaarIso(nl))).toBe(nl);

    const iso = '2026-08-15';
    expect(nlNaarIso(isoNaarNl(iso))).toBe(iso);
  });
});

describe('vandaagIso', () => {
  it('geeft een geldige ISO datum terug', () => {
    expect(vandaagIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('vandaagPlusDagen', () => {
  it('voegt dagen toe aan vandaag', () => {
    const vandaag = new Date();
    const verwacht = new Date(vandaag);
    verwacht.setDate(verwacht.getDate() + 30);
    const verwachtIso = verwacht.toISOString().split('T')[0];
    expect(vandaagPlusDagen(30)).toBe(verwachtIso);
  });

  it('werkt met 0 dagen', () => {
    expect(vandaagPlusDagen(0)).toBe(vandaagIso());
  });
});

describe('vandaagNl', () => {
  it('geeft vandaag in NL formaat terug', () => {
    expect(vandaagNl()).toBe(isoNaarNl(vandaagIso()));
    expect(vandaagNl()).toMatch(/^\d{1,2}-\d{1,2}-\d{4}$/);
  });
});
