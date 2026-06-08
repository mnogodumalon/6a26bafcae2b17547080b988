import type { AdminUebersicht, Mitarbeiterbuchung } from './app';

export type EnrichedMitarbeiterbuchung = Mitarbeiterbuchung & {
  firmenbuchungName: string;
};

export type EnrichedAdminUebersicht = AdminUebersicht & {
  admin_firmenbuchungName: string;
  mitarbeiterbuchungenName: string;
};
