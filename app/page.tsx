'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Building2, 
  TrendingUp, 
  Shield, 
  Zap, 
  ChevronRight,
  CheckCircle2,
  BarChart3,
  FileSpreadsheet
} from 'lucide-react'
import { UserButton, SignedIn, SignedOut } from '@clerk/nextjs'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-blue-600" />
              <span className="font-bold text-xl text-slate-900">VastgoedAI</span>
              <Badge variant="secondary" className="text-xs">Beta</Badge>
            </div>
            <div className="flex items-center gap-4">
              <SignedIn>
                <Link href="/analyse">
                  <Button variant="outline" size="sm">Dashboard</Button>
                </Link>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
              <SignedOut>
                <Link href="/sign-in">
                  <Button variant="ghost" size="sm">Inloggen</Button>
                </Link>
                <Link href="/analyse">
                  <Button size="sm">Probeer gratis</Button>
                </Link>
              </SignedOut>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <Badge className="mb-4 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50">
          🏠 AI-gedreven vastgoedanalyse
        </Badge>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
          Analyseer elk pand in{' '}
          <span className="text-blue-600">30 seconden</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-8">
          Vul de gegevens in, klik op analyseren en ontvang direct een professioneel 
          rendement- en risicorapport. Geen spreadsheets, geen rekenwerk.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/analyse">
            <Button size="lg" className="gap-2 px-8">
              Probeer gratis <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="gap-2">
            Bekijk voorbeeld
          </Button>
        </div>
        <p className="text-sm text-slate-400 mt-4">Geen creditcard nodig · Gratis te gebruiken</p>
      </section>

      {/* Stats */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-3 gap-6 text-center">
          {[
            { value: '30s', label: 'Analyse tijd' },
            { value: '100%', label: 'AI-gedreven' },
            { value: 'NL', label: 'Marktspecifiek' },
          ].map((stat) => (
            <div key={stat.label} className="p-4">
              <div className="text-3xl font-bold text-blue-600">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Alles wat je nodig hebt</h2>
            <p className="text-slate-600">Professionele analyse, direct beschikbaar</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: TrendingUp,
                title: 'Rendement',
                desc: 'Bruto én netto huurrendement berekend op basis van actuele marktdata',
                color: 'text-green-600',
                bg: 'bg-green-50',
              },
              {
                icon: Shield,
                title: 'Risicoscore',
                desc: 'Laag, Middel of Hoog — met uitleg over locatie, staat en markt',
                color: 'text-orange-600',
                bg: 'bg-orange-50',
              },
              {
                icon: BarChart3,
                title: 'Huuradvies',
                desc: 'Bandbreedte voor de huurprijs gebaseerd op vergelijkbare woningen',
                color: 'text-blue-600',
                bg: 'bg-blue-50',
              },
              {
                icon: FileSpreadsheet,
                title: 'CSV Upload',
                desc: 'Meerdere panden tegelijk analyseren via Excel of CSV export',
                color: 'text-purple-600',
                bg: 'bg-purple-50',
              },
            ].map((feature) => (
              <Card key={feature.title} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className={`w-10 h-10 ${feature.bg} rounded-lg flex items-center justify-center mb-4`}>
                    <feature.icon className={`h-5 w-5 ${feature.color}`} />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-500">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Zo werkt het</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Vul gegevens in', desc: 'Adres, oppervlak, koopprijs, verwachte huur en staat van het pand' },
              { step: '2', title: 'Klik op Analyseer', desc: 'Onze AI analyseert het pand op basis van honderden datapunten' },
              { step: '3', title: 'Ontvang rapport', desc: 'Rendement, risicoscore, huuradvies en een heldere samenvatting' },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">{item.title}</h3>
                  <p className="text-sm text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USPs */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">
                Waarom VastgoedAI?
              </h2>
              <p className="text-blue-100 mb-6">
                Gebouwd voor Nederlandse verhuurders en makelaars die tijd willen besparen 
                en betere beslissingen willen maken.
              </p>
              <div className="space-y-3">
                {[
                  'Nederlandse markt en regelgeving',
                  'Gebaseerd op Claude AI (Anthropic)',
                  'Gratis voor particuliere verhuurders',
                  'Geen technische kennis nodig',
                ].map((usp) => (
                  <div key={usp} className="flex items-center gap-2 text-white">
                    <CheckCircle2 className="h-5 w-5 text-blue-200 flex-shrink-0" />
                    <span>{usp}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center">
              <Zap className="h-24 w-24 text-blue-200 mx-auto mb-4" />
              <Link href="/analyse">
                <Button size="lg" variant="secondary" className="gap-2">
                  Start nu gratis <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Building2 className="h-4 w-4 text-blue-600" />
            <span className="font-semibold text-slate-900">VastgoedAI</span>
          </div>
          <p className="text-sm text-slate-400">
            © 2025 VastgoedAI · Gebouwd voor Nederlandse verhuurders
          </p>
        </div>
      </footer>
    </div>
  )
}
