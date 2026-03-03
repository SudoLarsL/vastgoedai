'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  Euro, 
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  XCircle
} from 'lucide-react'
import { AnalyseResultaat, WoningData } from '@/types/analyse'

interface Props {
  resultaat: AnalyseResultaat
  woning: WoningData
}

const risicoConfig = {
  Laag: {
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-200',
    badge: 'bg-green-100 text-green-800',
    icon: CheckCircle2,
    progress: 25,
    progressColor: 'bg-green-500',
  },
  Middel: {
    color: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    badge: 'bg-orange-100 text-orange-800',
    icon: AlertTriangle,
    progress: 55,
    progressColor: 'bg-orange-500',
  },
  Hoog: {
    color: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-200',
    badge: 'bg-red-100 text-red-800',
    icon: XCircle,
    progress: 85,
    progressColor: 'bg-red-500',
  },
}

const rendementColor = (pct: number) => {
  if (pct >= 6) return 'text-green-600'
  if (pct >= 4) return 'text-blue-600'
  return 'text-orange-600'
}

export default function ResultatenPanel({ resultaat, woning }: Props) {
  const risico = risicoConfig[resultaat.risicoscore] || risicoConfig.Middel
  const RisicoIcon = risico.icon

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-xl font-bold text-slate-900">Analyse resultaten</h2>
        <Badge variant="secondary" className="text-xs">
          {woning.adres}, {woning.stad}
        </Badge>
      </div>

      {/* Rendement cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
              <TrendingUp className="h-4 w-4" />
              Bruto huurrendement
            </div>
            <div className={`text-4xl font-bold ${rendementColor(resultaat.bruto_rendement)}`}>
              {resultaat.bruto_rendement.toFixed(1)}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Jaarlijkse huur ÷ koopprijs
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
              <TrendingDown className="h-4 w-4" />
              Netto huurrendement
            </div>
            <div className={`text-4xl font-bold ${rendementColor(resultaat.netto_rendement)}`}>
              {resultaat.netto_rendement.toFixed(1)}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Na onderhoud (~1%) en leegstand (~5%)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Risicoscore */}
      <Card className={`border ${risico.border} ${risico.bg} shadow-sm`}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <Shield className={`h-5 w-5 ${risico.color}`} />
              <span className="font-semibold text-slate-900">Risicoscore</span>
            </div>
            <span className={`text-sm font-bold px-3 py-1 rounded-full ${risico.badge}`}>
              {resultaat.risicoscore}
            </span>
          </div>
          <div className="mb-3">
            <Progress 
              value={risico.progress} 
              className="h-2"
            />
          </div>
          <p className={`text-sm ${risico.color}`}>{resultaat.risico_uitleg}</p>
        </CardContent>
      </Card>

      {/* Huuradvies */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-3">
            <Euro className="h-4 w-4" />
            Huurprijsadvies
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">Minimum</div>
              <div className="text-2xl font-bold text-slate-700">
                €{resultaat.huuradvies_min.toLocaleString('nl-NL')}
              </div>
            </div>
            <div className="text-slate-300 text-2xl font-light">—</div>
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">Maximum</div>
              <div className="text-2xl font-bold text-slate-700">
                €{resultaat.huuradvies_max.toLocaleString('nl-NL')}
              </div>
            </div>
            <div className="ml-4 text-sm text-slate-400">
              <div>per maand</div>
              <div className="text-xs mt-1">
                Jij: €{woning.huurprijs.toLocaleString('nl-NL')}/mnd
              </div>
              {woning.huurprijs < resultaat.huuradvies_min && (
                <Badge variant="secondary" className="text-xs mt-1 bg-green-50 text-green-700">
                  Ruimte om te verhogen
                </Badge>
              )}
              {woning.huurprijs > resultaat.huuradvies_max && (
                <Badge variant="secondary" className="text-xs mt-1 bg-orange-50 text-orange-700">
                  Boven marktwaarde
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Samenvatting */}
      <Card className="border-0 shadow-sm bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 text-slate-300 text-sm mb-3">
            <MessageSquare className="h-4 w-4" />
            AI-samenvatting
          </div>
          <p className="text-slate-100 leading-relaxed">{resultaat.samenvatting}</p>
          <p className="text-xs text-slate-500 mt-3">
            Gegenereerd door Claude AI · Niet-bindend advies
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
