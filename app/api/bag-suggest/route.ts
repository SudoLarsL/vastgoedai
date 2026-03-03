import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')
  if (!q || q.length < 2) {
    return NextResponse.json([])
  }

  try {
    const url = `https://api.pdok.nl/bzk/locatieserver/search/v3_1/suggest?q=${encodeURIComponent(q)}&fq=type:adres&rows=8`
    const res = await fetch(url, { next: { revalidate: 0 } })
    if (!res.ok) throw new Error(`PDOK suggest error: ${res.status}`)

    const data = await res.json()
    const docs: Array<{ id: string; weergavenaam: string }> =
      data?.response?.docs?.map((doc: { id: string; weergavenaam: string }) => ({
        id: doc.id,
        weergavenaam: doc.weergavenaam,
      })) ?? []

    return NextResponse.json(docs)
  } catch (err) {
    console.error('bag-suggest error:', err)
    return NextResponse.json([], { status: 500 })
  }
}
