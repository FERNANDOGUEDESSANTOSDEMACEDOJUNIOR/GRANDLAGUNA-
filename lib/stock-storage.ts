export interface Insumo {
  id: string
  nome: string
  unidade: string
  categoria: string
  estoqueMinimo: number
  estoqueAtual: number
  valorUnitario: number
  createdAt: string
  updatedAt: string
}

export interface MovimentoEstoque {
  id: string
  insumoId: string
  tipo: "entrada" | "saida"
  quantidade: number
  valorUnitario: number
  valorTotal: number
  observacao: string
  responsavel: string
  data: string
  createdAt: string
}

class StockStorage {
  private readonly INSUMOS_KEY = "obra_insumos"
  private readonly MOVIMENTOS_KEY = "obra_movimentos"

  // Insumos methods
  getInsumos(): Insumo[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.INSUMOS_KEY)
    return data ? JSON.parse(data) : []
  }

  saveInsumo(insumo: Omit<Insumo, "id" | "createdAt" | "updatedAt">): Insumo {
    const insumos = this.getInsumos()
    const newInsumo: Insumo = {
      ...insumo,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    insumos.push(newInsumo)
    localStorage.setItem(this.INSUMOS_KEY, JSON.stringify(insumos))
    return newInsumo
  }

  updateInsumo(id: string, updates: Partial<Insumo>): Insumo | null {
    const insumos = this.getInsumos()
    const index = insumos.findIndex((i) => i.id === id)

    if (index === -1) return null

    insumos[index] = {
      ...insumos[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }

    localStorage.setItem(this.INSUMOS_KEY, JSON.stringify(insumos))
    return insumos[index]
  }

  deleteInsumo(id: string): boolean {
    const insumos = this.getInsumos()
    const filtered = insumos.filter((i) => i.id !== id)

    if (filtered.length === insumos.length) return false

    localStorage.setItem(this.INSUMOS_KEY, JSON.stringify(filtered))
    return true
  }

  // Movimentos methods
  getMovimentos(): MovimentoEstoque[] {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(this.MOVIMENTOS_KEY)
    return data ? JSON.parse(data) : []
  }

  addMovimento(movimento: Omit<MovimentoEstoque, "id" | "createdAt">): MovimentoEstoque {
    const movimentos = this.getMovimentos()
    const newMovimento: MovimentoEstoque = {
      ...movimento,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }

    movimentos.push(newMovimento)
    localStorage.setItem(this.MOVIMENTOS_KEY, JSON.stringify(movimentos))

    // Update stock quantity
    this.updateEstoque(movimento.insumoId, movimento.tipo, movimento.quantidade)

    return newMovimento
  }

  private updateEstoque(insumoId: string, tipo: "entrada" | "saida", quantidade: number) {
    const insumos = this.getInsumos()
    const insumo = insumos.find((i) => i.id === insumoId)

    if (!insumo) return

    if (tipo === "entrada") {
      insumo.estoqueAtual += quantidade
    } else {
      insumo.estoqueAtual = Math.max(0, insumo.estoqueAtual - quantidade)
    }

    insumo.updatedAt = new Date().toISOString()
    localStorage.setItem(this.INSUMOS_KEY, JSON.stringify(insumos))
  }

  getMovimentosByInsumo(insumoId: string): MovimentoEstoque[] {
    return this.getMovimentos().filter((m) => m.insumoId === insumoId)
  }

  getMovimentosByPeriod(startDate: string, endDate: string): MovimentoEstoque[] {
    return this.getMovimentos().filter((m) => m.data >= startDate && m.data <= endDate)
  }

  getLastEntryValue(insumoId: string): number {
    const movimentos = this.getMovimentos()
    const entradas = movimentos
      .filter((m) => m.insumoId === insumoId && m.tipo === "entrada")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return entradas.length > 0 ? entradas[0].valorUnitario : 0
  }
}

export const stockStorage = new StockStorage()
