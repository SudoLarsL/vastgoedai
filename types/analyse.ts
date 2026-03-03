export interface WoningData {
  adres: string
  stad: string
  oppervlak: number
  bouwjaar: number
  koopprijs: number
  huurprijs: number
  staat: number // 1-5
}

export interface AnalyseResultaat {
  bruto_rendement: number
  netto_rendement: number
  risicoscore: 'Laag' | 'Middel' | 'Hoog'
  risico_uitleg: string
  huuradvies_min: number
  huuradvies_max: number
  samenvatting: string
}
