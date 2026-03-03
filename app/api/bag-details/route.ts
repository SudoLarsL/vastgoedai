import { NextRequest, NextResponse } from 'next/server'

interface PdokLookupDoc {
  id: string
  weergavenaam: string
  postcode?: string
  huisnummer?: number
  woonplaatsnaam?: string
  straatnaam?: string
}

interface BagVerblijfsobject {
  oppervlakte?: number
  pandIdentificaties?: string[]
  links?: Array<{ rel: string; href: string }>
}

interface BagPand {
  oorspronkelijkBouwjaar?: number
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'id is verplicht' }, { status: 400 })
  }

  try {
    // Stap 1: PDOK lookup → postcode, huisnummer, woonplaatsnaam, straatnaam
    const lookupUrl = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/lookup?id=${encodeURIComponent(id)}`
    const lookupRes = await fetch(lookupUrl, { next: { revalidate: 0 } })
    if (!lookupRes.ok) throw new Error(`PDOK lookup error: ${lookupRes.status}`)
    const lookupData = await lookupRes.json()

    const doc: PdokLookupDoc = lookupData?.response?.docs?.[0]
    if (!doc) throw new Error('Geen resultaat van PDOK lookup')

    const postcode = doc.postcode ?? ''
    const huisnummer = doc.huisnummer ?? 0
    const stad = doc.woonplaatsnaam ?? ''
    const straatnaam = doc.straatnaam ?? ''
    const adres = straatnaam && huisnummer ? `${straatnaam} ${huisnummer}` : doc.weergavenaam

    // Stap 2: BAG OGC verblijfsobject → oppervlakte + pandIdentificatie
    let oppervlak = 0
    let pandId: string | null = null

    if (postcode && huisnummer) {
      const bagUrl = `https://api.pdok.nl/lv/bag/ogc/v1_0/collections/verblijfsobjecten/items?postcode=${encodeURIComponent(postcode)}&huisnummer=${huisnummer}&limit=1&f=json`
      const bagRes = await fetch(bagUrl, { next: { revalidate: 0 } })
      if (bagRes.ok) {
        const bagData = await bagRes.json()
        const feature = bagData?.features?.[0]
        if (feature) {
          const props: BagVerblijfsobject = feature.properties ?? {}
          oppervlak = props.oppervlakte ?? 0

          // Haal pandId op uit pandIdentificaties of links
          if (props.pandIdentificaties && props.pandIdentificaties.length > 0) {
            pandId = props.pandIdentificaties[0]
          } else if (props.links) {
            const pandLink = props.links.find(l => l.rel === 'pand')
            if (pandLink) {
              // Haal pand-id uit de URL: .../panden/{id}
              const match = pandLink.href.match(/panden\/([^/?]+)/)
              if (match) pandId = match[1]
            }
          }
        }
      }
    }

    // Stap 3: BAG OGC pand → oorspronkelijkBouwjaar
    let bouwjaar = 0
    if (pandId) {
      const pandUrl = `https://api.pdok.nl/lv/bag/ogc/v1_0/collections/panden/items/${encodeURIComponent(pandId)}?f=json`
      const pandRes = await fetch(pandUrl, { next: { revalidate: 0 } })
      if (pandRes.ok) {
        const pandData = await pandRes.json()
        const props: BagPand = pandData?.properties ?? {}
        bouwjaar = props.oorspronkelijkBouwjaar ?? 0
      }
    }

    return NextResponse.json({
      adres,
      stad,
      postcode,
      oppervlak,
      bouwjaar,
    })
  } catch (err) {
    console.error('bag-details error:', err)
    return NextResponse.json({ error: 'Ophalen BAG-gegevens mislukt' }, { status: 500 })
  }
}
