import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { WoningData, AnalyseResultaat } from '@/types/analyse'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  try {
    const data: WoningData = await req.json()

    const { adres, stad, oppervlak, bouwjaar, koopprijs, huurprijs, staat } = data

    // Basic validation
    if (!adres || !stad || !oppervlak || !koopprijs || !huurprijs) {
      return NextResponse.json(
        { error: 'Verplichte velden ontbreken' },
        { status: 400 }
      )
    }

    const bruto_rendement_calc = ((huurprijs * 12) / koopprijs) * 100
    const staat_label = ['', 'Zeer slecht', 'Slecht', 'Redelijk', 'Goed', 'Uitstekend'][staat] || 'Onbekend'

    const prompt = `Je bent een expert vastgoedanalist gespecialiseerd in de Nederlandse huurmarkt. 
Analyseer het volgende pand en geef een gestructureerde analyse terug als JSON.

## Pandgegevens
- Adres: ${adres}, ${stad}
- Oppervlak: ${oppervlak} m²
- Bouwjaar: ${bouwjaar}
- Koopprijs: €${koopprijs.toLocaleString('nl-NL')}
- Verwachte huurprijs: €${huurprijs}/maand
- Staat van het pand: ${staat}/5 (${staat_label})

## Berekeningen ter referentie
- Bruto huurrendement: ${bruto_rendement_calc.toFixed(2)}%
- Jaarlijkse huur: €${(huurprijs * 12).toLocaleString('nl-NL')}

## Instructies
Geef een analyse als PURE JSON (geen markdown, geen uitleg buiten JSON) met de volgende structuur:
{
  "bruto_rendement": <getal met 1 decimaal, bijv. 5.2>,
  "netto_rendement": <getal met 1 decimaal, na aftrek ~1% onderhoud en ~5% leegstand>,
  "risicoscore": "<één van: Laag, Middel, Hoog>",
  "risico_uitleg": "<2-3 zinnen over risicofactoren: locatie, bouwjaar, staat, markt>",
  "huuradvies_min": <maandbedrag in euros gebaseerd op Nederlandse markt voor ${stad}>,
  "huuradvies_max": <maandbedrag in euros>,
  "samenvatting": "<3-4 zinnen professionele samenvatting in het Nederlands, geschreven voor een verhuurder>"
}

Houd rekening met:
- Nederlandse huurmarkt en lokale prijzen in ${stad}
- Box 3 belasting impact op netto rendement
- Staat van het pand en onderhoudsbehoefte
- Ligging en vraag in ${stad}
- Typische leegstandsrisico's voor dit type pand`

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Onverwacht response type van AI')
    }

    // Parse JSON from response
    let resultaat: AnalyseResultaat
    try {
      // Strip any markdown code blocks if present
      let jsonText = content.text.trim()
      if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
      }
      resultaat = JSON.parse(jsonText)
    } catch {
      throw new Error('AI response kon niet worden geparsd als JSON')
    }

    return NextResponse.json(resultaat)
  } catch (error) {
    console.error('Analyse fout:', error)
    const message = error instanceof Error ? error.message : 'Onbekende fout'
    return NextResponse.json(
      { error: `Analyse mislukt: ${message}` },
      { status: 500 }
    )
  }
}
