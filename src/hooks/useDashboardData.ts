import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Verfuegbarkeit, Firmenbuchung, BgmAnfrage, Mitarbeiterbuchung, AdminUebersicht } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [verfuegbarkeit, setVerfuegbarkeit] = useState<Verfuegbarkeit[]>([]);
  const [firmenbuchung, setFirmenbuchung] = useState<Firmenbuchung[]>([]);
  const [bgmAnfrage, setBgmAnfrage] = useState<BgmAnfrage[]>([]);
  const [mitarbeiterbuchung, setMitarbeiterbuchung] = useState<Mitarbeiterbuchung[]>([]);
  const [adminUebersicht, setAdminUebersicht] = useState<AdminUebersicht[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [verfuegbarkeitData, firmenbuchungData, bgmAnfrageData, mitarbeiterbuchungData, adminUebersichtData] = await Promise.all([
        LivingAppsService.getVerfuegbarkeit(),
        LivingAppsService.getFirmenbuchung(),
        LivingAppsService.getBgmAnfrage(),
        LivingAppsService.getMitarbeiterbuchung(),
        LivingAppsService.getAdminUebersicht(),
      ]);
      setVerfuegbarkeit(verfuegbarkeitData);
      setFirmenbuchung(firmenbuchungData);
      setBgmAnfrage(bgmAnfrageData);
      setMitarbeiterbuchung(mitarbeiterbuchungData);
      setAdminUebersicht(adminUebersichtData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [verfuegbarkeitData, firmenbuchungData, bgmAnfrageData, mitarbeiterbuchungData, adminUebersichtData] = await Promise.all([
          LivingAppsService.getVerfuegbarkeit(),
          LivingAppsService.getFirmenbuchung(),
          LivingAppsService.getBgmAnfrage(),
          LivingAppsService.getMitarbeiterbuchung(),
          LivingAppsService.getAdminUebersicht(),
        ]);
        setVerfuegbarkeit(verfuegbarkeitData);
        setFirmenbuchung(firmenbuchungData);
        setBgmAnfrage(bgmAnfrageData);
        setMitarbeiterbuchung(mitarbeiterbuchungData);
        setAdminUebersicht(adminUebersichtData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  const firmenbuchungMap = useMemo(() => {
    const m = new Map<string, Firmenbuchung>();
    firmenbuchung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [firmenbuchung]);

  const mitarbeiterbuchungMap = useMemo(() => {
    const m = new Map<string, Mitarbeiterbuchung>();
    mitarbeiterbuchung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [mitarbeiterbuchung]);

  return { verfuegbarkeit, setVerfuegbarkeit, firmenbuchung, setFirmenbuchung, bgmAnfrage, setBgmAnfrage, mitarbeiterbuchung, setMitarbeiterbuchung, adminUebersicht, setAdminUebersicht, loading, error, fetchAll, firmenbuchungMap, mitarbeiterbuchungMap };
}