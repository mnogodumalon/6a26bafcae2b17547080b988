import type { Mitarbeiterbuchung, Firmenbuchung } from '@/types/app';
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
import { IconPencil } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface MitarbeiterbuchungViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Mitarbeiterbuchung | null;
  onEdit: (record: Mitarbeiterbuchung) => void;
  firmenbuchungList: Firmenbuchung[];
}

export function MitarbeiterbuchungViewDialog({ open, onClose, record, onEdit, firmenbuchungList }: MitarbeiterbuchungViewDialogProps) {
  function getFirmenbuchungDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return firmenbuchungList.find(r => r.record_id === id)?.fields.firmenname ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mitarbeiterbuchung anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachname</Label>
            <p className="text-sm">{record.fields.nachname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">E-Mail</Label>
            <p className="text-sm">{record.fields.mitarbeiter_email ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Firmenbuchung</Label>
            <p className="text-sm">{getFirmenbuchungDisplayName(record.fields.firmenbuchung)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gewünschter Zeitslot (Datum und Uhrzeit)</Label>
            <p className="text-sm">{formatDate(record.fields.zeitslot)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Massagepräferenz (optional)</Label>
            <p className="text-sm">{Array.isArray(record.fields.massagepraeferenz) ? record.fields.massagepraeferenz.map((v: any) => v?.label ?? v).join(', ') : '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Vorname</Label>
            <p className="text-sm">{record.fields.vorname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ich habe keine akuten Verletzungen oder medizinischen Kontraindikationen, die einer Massage entgegenstehen.</Label>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
              record.fields.gesundheitshinweis ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
            }`}>
              {record.fields.gesundheitshinweis ? 'Ja' : 'Nein'}
            </span>
          </div>
          <div className="pt-2 border-t border-border">
            <AttachmentsSection appId={APP_IDS.MITARBEITERBUCHUNG} recordId={record.record_id} readOnly />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}