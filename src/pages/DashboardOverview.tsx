import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichMitarbeiterbuchung, enrichAdminUebersicht } from '@/lib/enrich';
import type { Firmenbuchung, BgmAnfrage, Verfuegbarkeit } from '@/types/app';
import { APP_IDS, LOOKUP_OPTIONS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { FirmenbuchungDialog } from '@/components/dialogs/FirmenbuchungDialog';
import { MitarbeiterbuchungDialog } from '@/components/dialogs/MitarbeiterbuchungDialog';
import { VerfuegbarkeitDialog } from '@/components/dialogs/VerfuegbarkeitDialog';
import { BgmAnfrageDialog } from '@/components/dialogs/BgmAnfrageDialog';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import {
  IconPlus, IconPencil, IconTrash, IconAlertCircle, IconTool, IconRefresh, IconCheck,
  IconBuilding, IconUsers, IconCalendar, IconClock, IconStar, IconBriefcase,
  IconChevronRight, IconMapPin, IconPhone, IconMail, IconEye,
} from '@tabler/icons-react';

const APPGROUP_ID = '6a26bafcae2b17547080b988';
const REPAIR_ENDPOINT = '/claude/build/repair';

export default function DashboardOverview() {
  const {
    verfuegbarkeit, firmenbuchung, bgmAnfrage, mitarbeiterbuchung, adminUebersicht,
    firmenbuchungMap, mitarbeiterbuchungMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedMitarbeiterbuchung = enrichMitarbeiterbuchung(mitarbeiterbuchung, { firmenbuchungMap });
  const enrichedAdminUebersicht = enrichAdminUebersicht(adminUebersicht, { firmenbuchungMap, mitarbeiterbuchungMap });

  // Dialog state — Firmenbuchung
  const [fbDialogOpen, setFbDialogOpen] = useState(false);
  const [editingFb, setEditingFb] = useState<Firmenbuchung | null>(null);
  const [deleteFbTarget, setDeleteFbTarget] = useState<Firmenbuchung | null>(null);

  // Dialog state — Mitarbeiterbuchung
  const [mbDialogOpen, setMbDialogOpen] = useState(false);
  const [selectedFbForMb, setSelectedFbForMb] = useState<string | null>(null);

  // Dialog state — Verfügbarkeit
  const [vfDialogOpen, setVfDialogOpen] = useState(false);
  const [editingVf, setEditingVf] = useState<Verfuegbarkeit | null>(null);
  const [deleteVfTarget, setDeleteVfTarget] = useState<Verfuegbarkeit | null>(null);

  // Dialog state — BGM-Anfrage
  const [bgmDialogOpen, setBgmDialogOpen] = useState(false);
  const [editingBgm, setEditingBgm] = useState<BgmAnfrage | null>(null);
  const [deleteBgmTarget, setDeleteBgmTarget] = useState<BgmAnfrage | null>(null);

  // View state
  const [activeTab, setActiveTab] = useState<'buchungen' | 'verfuegbarkeit' | 'bgm'>('buchungen');
  const [expandedFb, setExpandedFb] = useState<string | null>(null);

  // Derived stats
  const stats = useMemo(() => {
    const heute = new Date().toISOString().slice(0, 10);
    const offeneBuchungen = firmenbuchung.filter(fb => {
      const adminEntry = enrichedAdminUebersicht.find(a => {
        const id = extractRecordId(a.fields.admin_firmenbuchung);
        return id === fb.record_id;
      });
      const status = adminEntry?.fields.rechnungsstatus?.key;
      return !status || status === 'offen';
    });
    const kommendeTermine = firmenbuchung.filter(fb => fb.fields.termin && fb.fields.termin >= heute);
    const gesamtMitarbeiter = mitarbeiterbuchung.length;
    const offeneBgm = bgmAnfrage.length;
    return { offeneBuchungen: offeneBuchungen.length, kommendeTermine: kommendeTermine.length, gesamtMitarbeiter, offeneBgm };
  }, [firmenbuchung, enrichedAdminUebersicht, mitarbeiterbuchung, bgmAnfrage]);

  // Grouped firmenbuchung with admin info
  const buchungenMitStatus = useMemo(() => {
    return firmenbuchung.map(fb => {
      const adminEntry = enrichedAdminUebersicht.find(a => {
        const id = extractRecordId(a.fields.admin_firmenbuchung);
        return id === fb.record_id;
      });
      const mbCount = enrichedMitarbeiterbuchung.filter(m => {
        const id = extractRecordId(m.fields.firmenbuchung);
        return id === fb.record_id;
      }).length;
      return { fb, adminEntry, mbCount };
    }).sort((a, b) => {
      const ta = a.fb.fields.termin ?? '';
      const tb = b.fb.fields.termin ?? '';
      return ta.localeCompare(tb);
    });
  }, [firmenbuchung, enrichedAdminUebersicht, enrichedMitarbeiterbuchung]);

  // Verfügbarkeit sorted by date
  const verfuegbarkeitSorted = useMemo(() =>
    [...verfuegbarkeit].sort((a, b) => (a.fields.datum ?? '').localeCompare(b.fields.datum ?? '')),
    [verfuegbarkeit]
  );

  // ALL hooks before early returns ✓
  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const rechnungsstatusColor = (key: string | undefined) => {
    switch (key) {
      case 'bezahlt': return 'bg-green-100 text-green-700 border-green-200';
      case 'rechnung_erstellt': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'storniert': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200';
    }
  };

  const verfStatusColor = (key: string | undefined) => {
    switch (key) {
      case 'verfuegbar': return 'bg-green-100 text-green-700 border-green-200';
      case 'blockiert': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Offene Buchungen"
          value={String(stats.offeneBuchungen)}
          description="ohne Rechnung"
          icon={<IconBriefcase size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kommende Termine"
          value={String(stats.kommendeTermine)}
          description="ab heute"
          icon={<IconCalendar size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Mitarbeiterbuchungen"
          value={String(stats.gesamtMitarbeiter)}
          description="Gesamt"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="BGM-Anfragen"
          value={String(stats.offeneBgm)}
          description="Gesamt"
          icon={<IconStar size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 bg-muted/40 p-1 rounded-xl w-full sm:w-auto">
        {([
          { key: 'buchungen', label: 'Firmenbuchungen', icon: <IconBuilding size={15} className="shrink-0" /> },
          { key: 'verfuegbarkeit', label: 'Verfügbarkeit', icon: <IconClock size={15} className="shrink-0" /> },
          { key: 'bgm', label: 'BGM-Anfragen', icon: <IconStar size={15} className="shrink-0" /> },
        ] as const).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex-1 justify-center ${
              activeTab === tab.key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── FIRMENBUCHUNGEN TAB ── */}
      {activeTab === 'buchungen' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-semibold text-foreground">Firmenbuchungen</h2>
            <Button size="sm" onClick={() => { setEditingFb(null); setFbDialogOpen(true); }}>
              <IconPlus size={15} className="mr-1 shrink-0" />
              <span>Neue Buchung</span>
            </Button>
          </div>

          {buchungenMitStatus.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                <IconBuilding size={28} stroke={1.5} className="text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">Noch keine Buchungen</p>
                <p className="text-sm text-muted-foreground mt-0.5">Erste Firmenbuchung anlegen</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => { setEditingFb(null); setFbDialogOpen(true); }}>
                <IconPlus size={14} className="mr-1" />Buchung anlegen
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {buchungenMitStatus.map(({ fb, adminEntry, mbCount }) => {
                const isExpanded = expandedFb === fb.record_id;
                const statusKey = adminEntry?.fields.rechnungsstatus?.key;
                const statusLabel = adminEntry?.fields.rechnungsstatus?.label ?? 'Offen';
                return (
                  <div key={fb.record_id} className="bg-card border border-border rounded-2xl overflow-hidden">
                    {/* Header row */}
                    <div className="flex items-center gap-3 p-4">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <IconBuilding size={18} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-foreground truncate">
                            {fb.fields.firmenname ?? '—'}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${rechnungsstatusColor(statusKey)}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          {fb.fields.termin && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <IconCalendar size={12} className="shrink-0" />
                              {formatDate(fb.fields.termin)}
                            </span>
                          )}
                          {fb.fields.leistung?.label && (
                            <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                              {fb.fields.leistung.label}
                            </span>
                          )}
                          {mbCount > 0 && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <IconUsers size={12} className="shrink-0" />
                              {mbCount} Mitarb.
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => { setSelectedFbForMb(fb.record_id); setMbDialogOpen(true); }}
                          className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          title="Mitarbeiterbuchung hinzufügen"
                        >
                          <IconUsers size={16} />
                        </button>
                        <button
                          onClick={() => { setEditingFb(fb); setFbDialogOpen(true); }}
                          className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                          title="Bearbeiten"
                        >
                          <IconPencil size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteFbTarget(fb)}
                          className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          title="Löschen"
                        >
                          <IconTrash size={16} />
                        </button>
                        <button
                          onClick={() => setExpandedFb(isExpanded ? null : fb.record_id)}
                          className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <IconChevronRight size={16} className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {isExpanded && (
                      <div className="border-t border-border bg-muted/20 p-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(fb.fields.ansprechpartner_vorname || fb.fields.ansprechpartner_nachname) && (
                            <div className="flex items-start gap-2">
                              <IconUsers size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Ansprechpartner</p>
                                <p className="text-sm font-medium truncate">
                                  {[fb.fields.ansprechpartner_vorname, fb.fields.ansprechpartner_nachname].filter(Boolean).join(' ')}
                                  {fb.fields.ansprechpartner_position && <span className="text-muted-foreground font-normal"> · {fb.fields.ansprechpartner_position}</span>}
                                </p>
                              </div>
                            </div>
                          )}
                          {fb.fields.email && (
                            <div className="flex items-start gap-2">
                              <IconMail size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">E-Mail</p>
                                <a href={`mailto:${fb.fields.email}`} className="text-sm font-medium text-primary truncate block hover:underline">
                                  {fb.fields.email}
                                </a>
                              </div>
                            </div>
                          )}
                          {fb.fields.telefon && (
                            <div className="flex items-start gap-2">
                              <IconPhone size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Telefon</p>
                                <a href={`tel:${fb.fields.telefon}`} className="text-sm font-medium truncate block hover:underline">
                                  {fb.fields.telefon}
                                </a>
                              </div>
                            </div>
                          )}
                          {(fb.fields.strasse || fb.fields.ort) && (
                            <div className="flex items-start gap-2">
                              <IconMapPin size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Adresse</p>
                                <p className="text-sm font-medium truncate">
                                  {[fb.fields.strasse, fb.fields.hausnummer].filter(Boolean).join(' ')}
                                  {(fb.fields.plz || fb.fields.ort) && <>, {[fb.fields.plz, fb.fields.ort].filter(Boolean).join(' ')}</>}
                                </p>
                              </div>
                            </div>
                          )}
                          {fb.fields.anzahl_massagen && (
                            <div className="flex items-start gap-2">
                              <IconUsers size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Massagen</p>
                                <p className="text-sm font-medium">{fb.fields.anzahl_massagen} Personen · {fb.fields.gesamtdauer ?? '—'} Min.</p>
                              </div>
                            </div>
                          )}
                          {fb.fields.gesamtkosten && (
                            <div className="flex items-start gap-2">
                              <IconStar size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Kosten</p>
                                <p className="text-sm font-medium">{fb.fields.gesamtkosten} €</p>
                              </div>
                            </div>
                          )}
                          {fb.fields.raum_etage && (
                            <div className="flex items-start gap-2">
                              <IconMapPin size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Raum / Etage</p>
                                <p className="text-sm font-medium truncate">{fb.fields.raum_etage}</p>
                              </div>
                            </div>
                          )}
                          {adminEntry && (
                            <div className="flex items-start gap-2">
                              <IconEye size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs text-muted-foreground">Umsatz (erwartet)</p>
                                <p className="text-sm font-medium">{adminEntry.fields.erwarteter_umsatz ? `${adminEntry.fields.erwarteter_umsatz} €` : '—'}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Mitarbeiterbuchungen dieser Firma */}
                        {(() => {
                          const mbs = enrichedMitarbeiterbuchung.filter(m => extractRecordId(m.fields.firmenbuchung) === fb.record_id);
                          if (mbs.length === 0) return null;
                          return (
                            <div className="pt-2 border-t border-border/60">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Mitarbeiterbuchungen ({mbs.length})</p>
                              <div className="space-y-1.5">
                                {mbs.map(m => (
                                  <div key={m.record_id} className="flex items-center gap-2 bg-background rounded-lg px-3 py-2 border border-border/50">
                                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                      <span className="text-xs font-bold text-primary">
                                        {(m.fields.vorname ?? '?')[0]}{(m.fields.nachname ?? '?')[0]}
                                      </span>
                                    </div>
                                    <span className="text-sm font-medium min-w-0 truncate">
                                      {[m.fields.vorname, m.fields.nachname].filter(Boolean).join(' ') || '—'}
                                    </span>
                                    {m.fields.zeitslot && (
                                      <span className="text-xs text-muted-foreground shrink-0">{formatDate(m.fields.zeitslot)}</span>
                                    )}
                                    {m.fields.massagepraeferenz && m.fields.massagepraeferenz.length > 0 && (
                                      <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">
                                        {m.fields.massagepraeferenz.map(p => p.label).join(', ')}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {fb.fields.bemerkungen && (
                          <div className="pt-2 border-t border-border/60">
                            <p className="text-xs text-muted-foreground mb-1">Bemerkungen</p>
                            <p className="text-sm text-foreground">{fb.fields.bemerkungen}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── VERFÜGBARKEIT TAB ── */}
      {activeTab === 'verfuegbarkeit' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-semibold text-foreground">Verfügbarkeiten</h2>
            <Button size="sm" onClick={() => { setEditingVf(null); setVfDialogOpen(true); }}>
              <IconPlus size={15} className="mr-1 shrink-0" />
              <span>Eintrag hinzufügen</span>
            </Button>
          </div>

          {verfuegbarkeitSorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                <IconClock size={28} stroke={1.5} className="text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">Keine Verfügbarkeiten</p>
                <p className="text-sm text-muted-foreground mt-0.5">Verfügbare Zeiten eintragen</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => { setEditingVf(null); setVfDialogOpen(true); }}>
                <IconPlus size={14} className="mr-1" />Eintrag anlegen
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {verfuegbarkeitSorted.map(vf => (
                <div key={vf.record_id} className="bg-card border border-border rounded-2xl p-4 space-y-3 overflow-hidden">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {vf.fields.datum ? formatDate(vf.fields.datum) : '—'}
                      </p>
                      {(vf.fields.startzeit || vf.fields.endzeit) && (
                        <p className="text-sm text-muted-foreground">
                          {vf.fields.startzeit ?? ''}{vf.fields.startzeit && vf.fields.endzeit ? ' – ' : ''}{vf.fields.endzeit ?? ''}
                        </p>
                      )}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${verfStatusColor(vf.fields.status?.key)}`}>
                      {vf.fields.status?.label ?? 'Kein Status'}
                    </span>
                  </div>
                  {vf.fields.bemerkung && (
                    <p className="text-xs text-muted-foreground line-clamp-2">{vf.fields.bemerkung}</p>
                  )}
                  <div className="flex items-center gap-1 pt-1 border-t border-border/50">
                    <button
                      onClick={() => { setEditingVf(vf); setVfDialogOpen(true); }}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors text-xs"
                    >
                      <IconPencil size={13} className="shrink-0" />
                      <span>Bearbeiten</span>
                    </button>
                    <button
                      onClick={() => setDeleteVfTarget(vf)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors text-xs"
                    >
                      <IconTrash size={13} className="shrink-0" />
                      <span>Löschen</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── BGM-ANFRAGEN TAB ── */}
      {activeTab === 'bgm' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-semibold text-foreground">BGM-Anfragen</h2>
            <Button size="sm" onClick={() => { setEditingBgm(null); setBgmDialogOpen(true); }}>
              <IconPlus size={15} className="mr-1 shrink-0" />
              <span>Neue Anfrage</span>
            </Button>
          </div>

          {bgmAnfrage.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                <IconStar size={28} stroke={1.5} className="text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground">Keine BGM-Anfragen</p>
                <p className="text-sm text-muted-foreground mt-0.5">Betriebliches Gesundheitsmanagement Anfragen</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {bgmAnfrage.map(bgm => (
                <div key={bgm.record_id} className="bg-card border border-border rounded-2xl p-4 overflow-hidden">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <IconStar size={18} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">{bgm.fields.bgm_firmenname ?? '—'}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {[bgm.fields.bgm_vorname, bgm.fields.bgm_nachname].filter(Boolean).join(' ')}
                          </p>
                        </div>
                        {bgm.fields.bgm_paket?.label && (
                          <Badge variant="secondary" className="shrink-0 text-xs">
                            {bgm.fields.bgm_paket.label}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {bgm.fields.bgm_email && (
                          <a href={`mailto:${bgm.fields.bgm_email}`} className="text-xs text-primary hover:underline flex items-center gap-1 truncate">
                            <IconMail size={12} className="shrink-0" />
                            <span className="truncate">{bgm.fields.bgm_email}</span>
                          </a>
                        )}
                        {bgm.fields.bgm_telefon && (
                          <a href={`tel:${bgm.fields.bgm_telefon}`} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                            <IconPhone size={12} className="shrink-0" />
                            {bgm.fields.bgm_telefon}
                          </a>
                        )}
                        {bgm.fields.bgm_mitarbeiter_anzahl != null && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <IconUsers size={12} className="shrink-0" />
                            {bgm.fields.bgm_mitarbeiter_anzahl} Mitarb.
                          </span>
                        )}
                      </div>
                      {bgm.fields.bgm_nachricht && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{bgm.fields.bgm_nachricht}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => { setEditingBgm(bgm); setBgmDialogOpen(true); }}
                        className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                        title="Bearbeiten"
                      >
                        <IconPencil size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteBgmTarget(bgm)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        title="Löschen"
                      >
                        <IconTrash size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── DIALOGS ── */}
      <FirmenbuchungDialog
        open={fbDialogOpen}
        onClose={() => { setFbDialogOpen(false); setEditingFb(null); }}
        onSubmit={async (fields) => {
          if (editingFb) {
            await LivingAppsService.updateFirmenbuchungEntry(editingFb.record_id, fields);
          } else {
            await LivingAppsService.createFirmenbuchungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editingFb?.fields}
        recordId={editingFb?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Firmenbuchung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Firmenbuchung']}
      />

      <MitarbeiterbuchungDialog
        open={mbDialogOpen}
        onClose={() => { setMbDialogOpen(false); setSelectedFbForMb(null); }}
        onSubmit={async (fields) => {
          await LivingAppsService.createMitarbeiterbuchungEntry(fields);
          fetchAll();
        }}
        defaultValues={selectedFbForMb
          ? { firmenbuchung: createRecordUrl(APP_IDS.FIRMENBUCHUNG, selectedFbForMb) }
          : undefined
        }
        firmenbuchungList={firmenbuchung}
        enablePhotoScan={AI_PHOTO_SCAN['Mitarbeiterbuchung']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Mitarbeiterbuchung']}
      />

      <VerfuegbarkeitDialog
        open={vfDialogOpen}
        onClose={() => { setVfDialogOpen(false); setEditingVf(null); }}
        onSubmit={async (fields) => {
          if (editingVf) {
            await LivingAppsService.updateVerfuegbarkeitEntry(editingVf.record_id, fields);
          } else {
            await LivingAppsService.createVerfuegbarkeitEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editingVf?.fields}
        recordId={editingVf?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Verfuegbarkeit']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Verfuegbarkeit']}
      />

      <BgmAnfrageDialog
        open={bgmDialogOpen}
        onClose={() => { setBgmDialogOpen(false); setEditingBgm(null); }}
        onSubmit={async (fields) => {
          if (editingBgm) {
            await LivingAppsService.updateBgmAnfrageEntry(editingBgm.record_id, fields);
          } else {
            await LivingAppsService.createBgmAnfrageEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editingBgm?.fields}
        recordId={editingBgm?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['BgmAnfrage']}
        enablePhotoLocation={AI_PHOTO_LOCATION['BgmAnfrage']}
      />

      {/* Confirm Dialogs */}
      <ConfirmDialog
        open={!!deleteFbTarget}
        title="Firmenbuchung löschen"
        description={`Buchung von "${deleteFbTarget?.fields.firmenname ?? '—'}" wirklich löschen?`}
        onConfirm={async () => {
          if (!deleteFbTarget) return;
          await LivingAppsService.deleteFirmenbuchungEntry(deleteFbTarget.record_id);
          setDeleteFbTarget(null);
          fetchAll();
        }}
        onClose={() => setDeleteFbTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteVfTarget}
        title="Verfügbarkeit löschen"
        description="Diesen Verfügbarkeitseintrag wirklich löschen?"
        onConfirm={async () => {
          if (!deleteVfTarget) return;
          await LivingAppsService.deleteVerfuegbarkeitEntry(deleteVfTarget.record_id);
          setDeleteVfTarget(null);
          fetchAll();
        }}
        onClose={() => setDeleteVfTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteBgmTarget}
        title="BGM-Anfrage löschen"
        description={`Anfrage von "${deleteBgmTarget?.fields.bgm_firmenname ?? '—'}" wirklich löschen?`}
        onConfirm={async () => {
          if (!deleteBgmTarget) return;
          await LivingAppsService.deleteBgmAnfrageEntry(deleteBgmTarget.record_id);
          setDeleteBgmTarget(null);
          fetchAll();
        }}
        onClose={() => setDeleteBgmTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-10 w-full rounded-xl" />
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) {
            setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          }
          if (content.startsWith('[DONE]')) {
            setRepairDone(true);
            setRepairing(false);
          }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) {
            setRepairFailed(true);
          }
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte laden Sie die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" />Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktieren Sie den Support.</p>}
    </div>
  );
}
