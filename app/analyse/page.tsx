'use client'

import { useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Building2, Upload, ArrowLeft, Loader2, FileText, AlertCircle } from 'lucide-react'
import { UserButton } from '@clerk/nextjs'
import { WoningData, AnalyseResultaat } from '@/types/analyse'
import ResultatenPanel from '@/components/ResultatenPanel'
import AdresZoeker from '@/components/AdresZoeker'
import Papa from 'papaparse'

const DEFAULT_FORM: WoningData = {
  adres: '',
  stad: '',
  oppervlak: 0,
  bouwjaar: 2000,
  koopprijs: 0,
  huurprijs: 0,
  staat: 3,
}

export default function AnalysePage() {
  const [form, setForm] = useState<WoningData>(DEFAULT_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultaat, setResultaat] = useState<AnalyseResultaat | null>(null)
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<WoningData[] | null>(null)
  const [activeTab, setActiveTab] = useState<'handmatig' | 'csv'>('handmatig')

  const handleChange = (field: keyof WoningData, value: string | number) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleAnalyse = async () => {
    setError(null)
    setLoading(true)
    setResultaat(null)

    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Analyse mislukt')
      }

      setResultaat(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er is iets misgegaan')
    } finally {
      setLoading(false)
    }
  }

  const handleCsvUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvFile(file)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as Record<string, string>[]
        const parsed: WoningData[] = rows.map(row => ({
          adres: row.adres || row.Adres || '',
          stad: row.stad || row.Stad || '',
          oppervlak: parseFloat(row.oppervlak || row.Oppervlak || '0'),
          bouwjaar: parseInt(row.bouwjaar || row.Bouwjaar || '2000'),
          koopprijs: parseFloat(row.koopprijs || row.Koopprijs || '0'),
          huurprijs: parseFloat(row.huurprijs || row.Huurprijs || '0'),
          staat: parseInt(row.staat || row.Staat || '3'),
        }))
        setCsvData(parsed)
        if (parsed.length > 0) {
          setForm(parsed[0])
        }
      },
    })
  }, [])

  const isFormValid = form.adres && form.stad && form.oppervlak > 0 && form.koopprijs > 0 && form.huurprijs > 0

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-1">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                <span className="font-bold text-slate-900">VastgoedAI</span>
              </div>
            </div>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Nieuwe analyse</h1>
          <p className="text-slate-500">Vul de pandgegevens in en ontvang direct een AI-rapport</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'handmatig' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('handmatig')}
          >
            Handmatig invullen
          </Button>
          <Button
            variant={activeTab === 'csv' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('csv')}
            className="gap-2"
          >
            <Upload className="h-3 w-3" />
            CSV upload
          </Button>
        </div>

        {/* CSV Upload */}
        {activeTab === 'csv' && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">CSV / Excel upload</CardTitle>
              <CardDescription>
                Upload een bestand met kolommen: adres, stad, oppervlak, bouwjaar, koopprijs, huurprijs, staat
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center">
                <FileText className="h-8 w-8 text-slate-400 mx-auto mb-3" />
                <p className="text-sm text-slate-500 mb-3">Sleep een CSV-bestand hierheen of klik om te uploaden</p>
                <Input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleCsvUpload}
                  className="max-w-xs mx-auto"
                />
              </div>
              {csvData && (
                <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
                  <Badge variant="secondary" className="bg-green-50 text-green-700">
                    {csvData.length} pand{csvData.length !== 1 ? 'en' : ''} geladen
                  </Badge>
                  <span>Eerste rij ingevuld hieronder</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pandgegevens</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* BAG adres-autocomplete */}
            <div className="space-y-2">
              <p className="text-xs text-slate-500 font-medium">Of zoek automatisch op adres</p>
              <AdresZoeker
                onSelectAdres={(data) => {
                  setForm(prev => ({
                    ...prev,
                    adres: data.adres || prev.adres,
                    stad: data.stad || prev.stad,
                    oppervlak: data.oppervlak > 0 ? data.oppervlak : prev.oppervlak,
                    bouwjaar: data.bouwjaar > 0 ? data.bouwjaar : prev.bouwjaar,
                  }))
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="adres">Adres *</Label>
                <Input
                  id="adres"
                  placeholder="Hoofdstraat 1"
                  value={form.adres}
                  onChange={e => handleChange('adres', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stad">Stad *</Label>
                <Input
                  id="stad"
                  placeholder="Amsterdam"
                  value={form.stad}
                  onChange={e => handleChange('stad', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="oppervlak">Oppervlak (m²) *</Label>
                <Input
                  id="oppervlak"
                  type="number"
                  placeholder="75"
                  value={form.oppervlak || ''}
                  onChange={e => handleChange('oppervlak', parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bouwjaar">Bouwjaar</Label>
                <Input
                  id="bouwjaar"
                  type="number"
                  placeholder="1990"
                  value={form.bouwjaar || ''}
                  onChange={e => handleChange('bouwjaar', parseInt(e.target.value) || 2000)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staat">Staat (1-5)</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      onClick={() => handleChange('staat', n)}
                      className={`flex-1 h-10 rounded text-sm font-medium transition-colors ${
                        form.staat === n
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400">
                  {['', 'Zeer slecht', 'Slecht', 'Redelijk', 'Goed', 'Uitstekend'][form.staat]}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="koopprijs">Koopprijs (€) *</Label>
                <Input
                  id="koopprijs"
                  type="number"
                  placeholder="250000"
                  value={form.koopprijs || ''}
                  onChange={e => handleChange('koopprijs', parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="huurprijs">Verwachte huurprijs (€/mnd) *</Label>
                <Input
                  id="huurprijs"
                  type="number"
                  placeholder="1200"
                  value={form.huurprijs || ''}
                  onChange={e => handleChange('huurprijs', parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* Quick calc preview */}
            {form.koopprijs > 0 && form.huurprijs > 0 && (
              <div className="bg-blue-50 rounded-lg p-3 flex items-center gap-4 text-sm">
                <span className="text-blue-600 font-medium">Snel overzicht:</span>
                <span className="text-slate-600">
                  Bruto rendement: <strong>{(((form.huurprijs * 12) / form.koopprijs) * 100).toFixed(2)}%</strong>
                </span>
                <span className="text-slate-600">
                  Jaarlijkse huur: <strong>€{(form.huurprijs * 12).toLocaleString('nl-NL')}</strong>
                </span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <Button
              onClick={handleAnalyse}
              disabled={!isFormValid || loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyseren...
                </>
              ) : (
                'Analyseer dit pand'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {resultaat && (
          <div className="mt-8">
            <ResultatenPanel resultaat={resultaat} woning={form} />
          </div>
        )}
      </div>
    </div>
  )
}
