// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Verfuegbarkeit {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    datum?: string; // Format: YYYY-MM-DD oder ISO String
    startzeit?: string;
    endzeit?: string;
    status?: LookupValue;
    bemerkung?: string;
  };
}

export interface Firmenbuchung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    firmenname?: string;
    ansprechpartner_vorname?: string;
    ansprechpartner_nachname?: string;
    ansprechpartner_position?: string;
    email?: string;
    telefon?: string;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    leistung?: LookupValue;
    mitarbeiter_gesamt?: number;
    anzahl_massagen?: number;
    gesamtdauer?: string;
    gesamtkosten?: string;
    termin?: string; // Format: YYYY-MM-DD oder ISO String
    raum_etage?: string;
    bemerkungen?: string;
    bestaetigung_checkbox?: boolean;
  };
}

export interface BgmAnfrage {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    bgm_firmenname?: string;
    bgm_vorname?: string;
    bgm_nachname?: string;
    bgm_email?: string;
    bgm_telefon?: string;
    bgm_mitarbeiter_anzahl?: number;
    bgm_paket?: LookupValue;
    bgm_nachricht?: string;
  };
}

export interface Mitarbeiterbuchung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    nachname?: string;
    mitarbeiter_email?: string;
    firmenbuchung?: string; // applookup -> URL zu 'Firmenbuchung' Record
    zeitslot?: string; // Format: YYYY-MM-DD oder ISO String
    massagepraeferenz?: LookupValue[];
    vorname?: string;
    gesundheitshinweis?: boolean;
  };
}

export interface AdminUebersicht {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    admin_firmenbuchung?: string; // applookup -> URL zu 'Firmenbuchung' Record
    mitarbeiterbuchungen?: string;
    erwarteter_umsatz?: string;
    rechnungsstatus?: LookupValue;
    rechnung_pdf?: string;
    admin_notizen?: string;
    uebersicht_datum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export const APP_IDS = {
  VERFUEGBARKEIT: '6a26bab99437fa5a1ecc381a',
  FIRMENBUCHUNG: '6a26bac22cd5b0d6074d48a1',
  BGM_ANFRAGE: '6a26bac9f2b9e804ebca5b70',
  MITARBEITERBUCHUNG: '6a26bacc6254dd2ba53cffd1',
  ADMIN_UEBERSICHT: '6a26bacf77cd0481b64e465c',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'verfuegbarkeit': {
    status: [{ key: "verfuegbar", label: "Verfügbar" }, { key: "blockiert", label: "Blockiert" }],
  },
  'firmenbuchung': {
    leistung: [{ key: "wellness_liegemassage", label: "Wellness-Liegemassage 60 min (3x 20 min) – 60 €" }, { key: "firmenwellnesstag", label: "Firmenwellnesstag (auf Anfrage)" }, { key: "bgm_jahrespaket", label: "BGM-Jahrespaket (auf Anfrage)" }],
  },
  'bgm_anfrage': {
    bgm_paket: [{ key: "bgm_jahrespaket", label: "BGM-Jahrespaket" }, { key: "firmenwellnesstag", label: "Firmenwellnesstag" }],
  },
  'mitarbeiterbuchung': {
    massagepraeferenz: [{ key: "nacken_schultern", label: "Nacken / Schultern" }, { key: "ruecken", label: "Rücken" }, { key: "arme", label: "Arme" }],
  },
  'admin_uebersicht': {
    rechnungsstatus: [{ key: "offen", label: "Offen" }, { key: "rechnung_erstellt", label: "Rechnung erstellt" }, { key: "bezahlt", label: "Bezahlt" }, { key: "storniert", label: "Storniert" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'verfuegbarkeit': {
    'datum': 'date/date',
    'startzeit': 'string/text',
    'endzeit': 'string/text',
    'status': 'lookup/radio',
    'bemerkung': 'string/textarea',
  },
  'firmenbuchung': {
    'firmenname': 'string/text',
    'ansprechpartner_vorname': 'string/text',
    'ansprechpartner_nachname': 'string/text',
    'ansprechpartner_position': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'leistung': 'lookup/select',
    'mitarbeiter_gesamt': 'number',
    'anzahl_massagen': 'number',
    'gesamtdauer': 'string/text',
    'gesamtkosten': 'string/text',
    'termin': 'date/datetimeminute',
    'raum_etage': 'string/text',
    'bemerkungen': 'string/textarea',
    'bestaetigung_checkbox': 'bool',
  },
  'bgm_anfrage': {
    'bgm_firmenname': 'string/text',
    'bgm_vorname': 'string/text',
    'bgm_nachname': 'string/text',
    'bgm_email': 'string/email',
    'bgm_telefon': 'string/tel',
    'bgm_mitarbeiter_anzahl': 'number',
    'bgm_paket': 'lookup/radio',
    'bgm_nachricht': 'string/textarea',
  },
  'mitarbeiterbuchung': {
    'nachname': 'string/text',
    'mitarbeiter_email': 'string/email',
    'firmenbuchung': 'applookup/select',
    'zeitslot': 'date/datetimeminute',
    'massagepraeferenz': 'multiplelookup/checkbox',
    'vorname': 'string/text',
    'gesundheitshinweis': 'bool',
  },
  'admin_uebersicht': {
    'admin_firmenbuchung': 'applookup/select',
    'mitarbeiterbuchungen': 'multipleapplookup/select',
    'erwarteter_umsatz': 'string/text',
    'rechnungsstatus': 'lookup/select',
    'rechnung_pdf': 'file',
    'admin_notizen': 'string/textarea',
    'uebersicht_datum': 'date/date',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateVerfuegbarkeit = StripLookup<Verfuegbarkeit['fields']>;
export type CreateFirmenbuchung = StripLookup<Firmenbuchung['fields']>;
export type CreateBgmAnfrage = StripLookup<BgmAnfrage['fields']>;
export type CreateMitarbeiterbuchung = StripLookup<Mitarbeiterbuchung['fields']>;
export type CreateAdminUebersicht = StripLookup<AdminUebersicht['fields']>;