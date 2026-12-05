
export type Block = {
  id: string
  name: string
}

export type SubZone = {
  id: string
  name: string
  blocks: Block[]
}

export type Zone = {
  id: string
  name: string
  code: string
  subZones: SubZone[]
}
