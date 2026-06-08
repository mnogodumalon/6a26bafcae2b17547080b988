import type { AdminUebersicht, Firmenbuchung, Mitarbeiterbuchung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { APP_IDS } from '@/types/app';
import { AttachmentsSection } from '@/components/AttachmentsSection';
import { Badge } from '@/components/ui/badge';
import { IconPencil, IconFileText } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface AdminUebersichtViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: AdminUebersicht | null;
  onEdit: (record: AdminUebersicht) => void;
  firmenbuchungList: Firmenbuchung[];
  mitarbeiterbuchungList: Mitarbeiterbuchung[];
}

export function AdminUebersichtViewDialog({ open, onClose, record, onEdit, firmenbuchungList, mitarbeiterbuchungList }: AdminUebersichtViewDialogProps) {
  function getFirmenbuchungDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return firmenbuchungList.find(r => r.record_id === id)?.fields.firmenname ?? '—';
  }

  function getMitarbeiterbuchungDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return mitarbeiterbuchungList.find(r => r.record_id === id)?.fields.nachname ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Admin-Übersicht anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Firmenbuchung</Label>
            <p className="text-sm">{getFirmenbuchungDisplayName(record.fields.admin_firmenbuchung)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Mitarbeiterbuchungen</Label>
            {Array.isArray(record.fields.mitarbeiterbuchungen) && record.fields.mitarbeiterbuchungen.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {record.fields.mitarbeiterbuchungen.map((url: any, i: number) => (
                  <span key={i} className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{getMitarbeiterbuchungDisplayName(url)}</span>
                ))}
              </div>
            ) : <p className="text-sm">—</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Erwarteter Umsatz (in €)</Label>
            <p className="text-sm">{record.fields.erwarteter_umsatz ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rechnungsstatus</Label>
            <Badge variant="secondary">{record.fields.rechnungsstatus?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rechnung als PDF</Label>
            {record.fields.rechnung_pdf ? (
              <div className="relative w-full rounded-lg bg-muted overflow-hidden border">
                <img src={record.fields.rechnung_pdf} alt="" className="w-full h-auto object-contain" />
              </div>
            ) : <p className="text-sm text-muted-foreground">—</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Notizen</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.admin_notizen ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Datum der Übersicht</Label>
            <p className="text-sm">{formatDate(record.fields.uebersicht_datum)}</p>
          </div>
          <div className="pt-2 border-t border-border">
            <AttachmentsSection appId={APP_IDS.ADMIN_UEBERSICHT} recordId={record.record_id} readOnly />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}