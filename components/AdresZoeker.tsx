'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Loader2, MapPin } from 'lucide-react'

interface Suggestie {
  id: string
  weergavenaam: string
}

interface AdresData {
  adres: string
  stad: string
  oppervlak: number
  bouwjaar: number
  postcode?: string
}

interface AdresZoekerProps {
  onSelectAdres: (data: AdresData) => void
}

export default function AdresZoeker({ onSelectAdres }: AdresZoekerProps) {
  const [query, setQuery] = useState('')
  const [suggesties, setSuggesties] = useState<Suggestie[]>([])
  const [open, setOpen] = useState(false)
  const [loadingSuggest, setLoadingSuggest] = useState(false)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const fetchSuggesties = useCallback(async (q: string) => {
    if (q.length < 4) {
      setSuggesties([])
      setOpen(false)
      return
    }
    setLoadingSuggest(true)
    try {
      const res = await fetch(`/api/bag-suggest?q=${encodeURIComponent(q)}`)
      const data: Suggestie[] = await res.json()
      setSuggesties(data)
      setOpen(data.length > 0)
    } catch {
      setSuggesties([])
    } finally {
      setLoadingSuggest(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      fetchSuggesties(query)
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, fetchSuggesties])

  // Sluit dropdown bij klik buiten component
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = async (suggestie: Suggestie) => {
    setOpen(false)
    setQuery(suggestie.weergavenaam)
    setLoadingDetails(true)
    try {
      const res = await fetch(`/api/bag-details?id=${encodeURIComponent(suggestie.id)}`)
      const data: AdresData & { error?: string } = await res.json()
      if (!data.error) {
        onSelectAdres(data)
      }
    } catch {
      // stille fout — gebruiker kan handmatig invullen
    } finally {
      setLoadingDetails(false)
    }
  }

  const isLoading = loadingSuggest || loadingDetails

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <Input
          placeholder="Adres zoeken..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => suggesties.length > 0 && setOpen(true)}
          className="pl-9 pr-9"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 animate-spin" />
        )}
      </div>

      {open && suggesties.length > 0 && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-md overflow-hidden">
          {suggesties.map((s, i) => (
            <button
              key={s.id}
              className={`w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 transition-colors flex items-center gap-2 ${
                i < suggesties.length - 1 ? 'border-b border-slate-100' : ''
              }`}
              onMouseDown={e => {
                e.preventDefault() // voorkom blur voor click
                handleSelect(s)
              }}
            >
              <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate text-slate-700">{s.weergavenaam}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
