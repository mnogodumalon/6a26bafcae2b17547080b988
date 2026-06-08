import type { EnrichedAdminUebersicht, EnrichedMitarbeiterbuchung } from '@/types/enriched';
import type { AdminUebersicht, Firmenbuchung, Mitarbeiterbuchung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface MitarbeiterbuchungMaps {
  firmenbuchungMap: Map<string, Firmenbuchung>;
}

export function enrichMitarbeiterbuchung(
  mitarbeiterbuchung: Mitarbeiterbuchung[],
  maps: MitarbeiterbuchungMaps
): EnrichedMitarbeiterbuchung[] {
  return mitarbeiterbuchung.map(r => ({
    ...r,
    firmenbuchungName: resolveDisplay(r.fields.firmenbuchung, maps.firmenbuchungMap, 'firmenname'),
  }));
}

interface AdminUebersichtMaps {
  firmenbuchungMap: Map<string, Firmenbuchung>;
  mitarbeiterbuchungMap: Map<string, Mitarbeiterbuchung>;
}

export function enrichAdminUebersicht(
  adminUebersicht: AdminUebersicht[],
  maps: AdminUebersichtMaps
): EnrichedAdminUebersicht[] {
  return adminUebersicht.map(r => ({
    ...r,
    admin_firmenbuchungName: resolveDisplay(r.fields.admin_firmenbuchung, maps.firmenbuchungMap, 'firmenname'),
    mitarbeiterbuchungenName: resolveDisplay(r.fields.mitarbeiterbuchungen, maps.mitarbeiterbuchungMap, 'vorname', 'nachname'),
  }));
}
