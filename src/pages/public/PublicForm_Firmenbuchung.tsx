import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/DatePicker';
import { lookupKey } from '@/lib/formatters';

// Empty PROXY_BASE → relative URLs (dashboard and form-proxy share the domain).
const PROXY_BASE = '';
const APP_ID = '6a26bac22cd5b0d6074d48a1';
const SUBMIT_PATH = `/rest/apps/${APP_ID}/records`;
const ALTCHA_SCRIPT_SRC = 'https://cdn.jsdelivr.net/npm/altcha/dist/altcha.min.js';

async function submitPublicForm(fields: Record<string, unknown>, captchaToken: string) {
  const res = await fetch(`${PROXY_BASE}/api${SUBMIT_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Captcha-Token': captchaToken,
    },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || 'Submission failed');
  }
  return res.json();
}


function cleanFields(fields: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (typeof value === 'object' && !Array.isArray(value) && 'key' in (value as any)) {
      cleaned[key] = (value as any).key;
    } else if (Array.isArray(value)) {
      cleaned[key] = value.map(item =>
        typeof item === 'object' && item !== null && 'key' in item ? item.key : item
      );
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export default function PublicFormFirmenbuchung() {
  const [fields, setFields] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const captchaRef = useRef<HTMLElement | null>(null);

  // Load the ALTCHA web component script once per page.
  useEffect(() => {
    if (document.querySelector(`script[src="${ALTCHA_SCRIPT_SRC}"]`)) return;
    const s = document.createElement('script');
    s.src = ALTCHA_SCRIPT_SRC;
    s.defer = true;
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    const hash = window.location.hash;
    const qIdx = hash.indexOf('?');
    if (qIdx === -1) return;
    const params = new URLSearchParams(hash.slice(qIdx + 1));
    const prefill: Record<string, any> = {};
    params.forEach((value, key) => { prefill[key] = value; });
    if (Object.keys(prefill).length) setFields(prev => ({ ...prefill, ...prev }));
  }, []);

  function readCaptchaToken(): string | null {
    const el = captchaRef.current as any;
    if (!el) return null;
    return el.value || el.getAttribute('value') || null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = readCaptchaToken();
    if (!token) {
      setError('Bitte warte auf die Spam-Prüfung und versuche es erneut.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitPublicForm(cleanFields(fields), token);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Etwas ist schiefgelaufen. Bitte versuche es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold">Vielen Dank!</h2>
          <p className="text-muted-foreground">Deine Eingabe wurde erfolgreich übermittelt.</p>
          <Button variant="outline" className="mt-4" onClick={() => { setSubmitted(false); setFields({}); }}>
            Weitere Eingabe
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Firmenbuchung — Formular</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-card rounded-xl border border-border p-6 shadow-md">
          <div className="space-y-2">
            <Label htmlFor="firmenname">Firmenname</Label>
            <Input
              id="firmenname"
              placeholder=""
              value={fields.firmenname ?? ''}
              onChange={e => setFields(f => ({ ...f, firmenname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ansprechpartner_vorname">Vorname des Ansprechpartners</Label>
            <Input
              id="ansprechpartner_vorname"
              placeholder=""
              value={fields.ansprechpartner_vorname ?? ''}
              onChange={e => setFields(f => ({ ...f, ansprechpartner_vorname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ansprechpartner_nachname">Nachname des Ansprechpartners</Label>
            <Input
              id="ansprechpartner_nachname"
              placeholder=""
              value={fields.ansprechpartner_nachname ?? ''}
              onChange={e => setFields(f => ({ ...f, ansprechpartner_nachname: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ansprechpartner_position">Position des Ansprechpartners</Label>
            <Input
              id="ansprechpartner_position"
              placeholder=""
              value={fields.ansprechpartner_position ?? ''}
              onChange={e => setFields(f => ({ ...f, ansprechpartner_position: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-Mail</Label>
            <Input
              id="email"
              type="email"
              placeholder=""
              value={fields.email ?? ''}
              onChange={e => setFields(f => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telefon">Telefon</Label>
            <Input
              id="telefon"
              value={fields.telefon ?? ''}
              onChange={e => setFields(f => ({ ...f, telefon: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="strasse">Straße</Label>
            <Input
              id="strasse"
              placeholder=""
              value={fields.strasse ?? ''}
              onChange={e => setFields(f => ({ ...f, strasse: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hausnummer">Hausnummer</Label>
            <Input
              id="hausnummer"
              placeholder=""
              value={fields.hausnummer ?? ''}
              onChange={e => setFields(f => ({ ...f, hausnummer: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="plz">PLZ</Label>
            <Input
              id="plz"
              placeholder=""
              value={fields.plz ?? ''}
              onChange={e => setFields(f => ({ ...f, plz: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ort">Ort</Label>
            <Input
              id="ort"
              placeholder=""
              value={fields.ort ?? ''}
              onChange={e => setFields(f => ({ ...f, ort: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="leistung">Gewünschte Leistung</Label>
            <div role="radiogroup" className="flex flex-wrap gap-1.5">
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.leistung) === 'wellness_liegemassage'}
                onClick={() => setFields(f => ({ ...f, leistung: (lookupKey(f.leistung) === 'wellness_liegemassage' ? undefined : 'wellness_liegemassage') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.leistung) === 'wellness_liegemassage'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                Wellness-Liegemassage 60 min (3x 20 min) – 60 €
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.leistung) === 'firmenwellnesstag'}
                onClick={() => setFields(f => ({ ...f, leistung: (lookupKey(f.leistung) === 'firmenwellnesstag' ? undefined : 'firmenwellnesstag') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.leistung) === 'firmenwellnesstag'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                Firmenwellnesstag (auf Anfrage)
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lookupKey(fields.leistung) === 'bgm_jahrespaket'}
                onClick={() => setFields(f => ({ ...f, leistung: (lookupKey(f.leistung) === 'bgm_jahrespaket' ? undefined : 'bgm_jahrespaket') as any }))}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  lookupKey(fields.leistung) === 'bgm_jahrespaket'
                    ? 'bg-foreground text-background border-foreground'
                    : 'bg-background text-foreground border-input hover:bg-accent'
                }`}
              >
                BGM-Jahrespaket (auf Anfrage)
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mitarbeiter_gesamt">Gesamtanzahl Mitarbeiter im Unternehmen</Label>
            <Input
              id="mitarbeiter_gesamt"
              type="number"
              step="any"
              min={0}
              placeholder=""
              value={fields.mitarbeiter_gesamt ?? ''}
              onChange={e => { const n = e.target.value ? Math.max(0, Number(e.target.value)) : undefined; setFields(f => ({ ...f, mitarbeiter_gesamt: n })); }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="anzahl_massagen">Anzahl zu massierender Mitarbeiter (Mindestbuchung: 3 Stunden / mind. 9 Personen bei 20 min)</Label>
            <Input
              id="anzahl_massagen"
              type="number"
              step="any"
              min={0}
              placeholder=""
              value={fields.anzahl_massagen ?? ''}
              onChange={e => { const n = e.target.value ? Math.max(0, Number(e.target.value)) : undefined; setFields(f => ({ ...f, anzahl_massagen: n })); }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gesamtdauer">Berechnete Gesamtdauer (in Minuten)</Label>
            <Input
              id="gesamtdauer"
              placeholder=""
              value={fields.gesamtdauer ?? ''}
              onChange={e => setFields(f => ({ ...f, gesamtdauer: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gesamtkosten">Geschätzte Gesamtkosten (in €)</Label>
            <Input
              id="gesamtkosten"
              placeholder=""
              value={fields.gesamtkosten ?? ''}
              onChange={e => setFields(f => ({ ...f, gesamtkosten: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="termin">Gewünschter Termin (Datum und Uhrzeit)</Label>
            <DatePicker
              id="termin"
              placeholder=""
              mode="datetime"
              value={fields.termin ?? null}
              onChange={v => setFields(f => ({ ...f, termin: v ?? undefined }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="raum_etage">Bevorzugter Raum / Etage</Label>
            <Input
              id="raum_etage"
              placeholder=""
              value={fields.raum_etage ?? ''}
              onChange={e => setFields(f => ({ ...f, raum_etage: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bemerkungen">Bemerkungen</Label>
            <Textarea
              id="bemerkungen"
              placeholder=""
              value={fields.bemerkungen ?? ''}
              onChange={e => setFields(f => ({ ...f, bemerkungen: e.target.value }))}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bestaetigung_checkbox">Ich bestätige die Buchungsanfrage und stimme der Verarbeitung meiner Daten zu.</Label>
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="bestaetigung_checkbox"
                checked={!!fields.bestaetigung_checkbox}
                onCheckedChange={(v) => setFields(f => ({ ...f, bestaetigung_checkbox: !!v }))}
              />
              <Label htmlFor="bestaetigung_checkbox" className="font-normal">Ich bestätige die Buchungsanfrage und stimme der Verarbeitung meiner Daten zu.</Label>
            </div>
          </div>

          <altcha-widget
            ref={captchaRef as any}
            challengeurl={`${PROXY_BASE}/api/_challenge?path=${encodeURIComponent(SUBMIT_PATH)}`}
            auto="onsubmit"
            hidefooter
          />

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Wird gesendet...' : 'Absenden'}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-4">
          Powered by Klar
        </p>
      </div>
    </div>
  );
}
