"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/login-form"
import { SettingsDialog } from "@/components/settings-dialog"
import { authStorage } from "@/lib/auth-storage"
import { themeStorage } from "@/lib/theme-storage"
import type React from "react"
import { stockStorage, type Insumo, type MovimentoEstoque } from "@/lib/stock-storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package, TrendingUp, TrendingDown, BarChart3 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function StockSystem() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [insumos, setInsumos] = useState<Insumo[]>([])
  const [movimentos, setMovimentos] = useState<MovimentoEstoque[]>([])
  const [activeTab, setActiveTab] = useState<"estoque" | "entrada" | "saida" | "relatorio" | "cadastro">("estoque")
  const { toast } = useToast()

  const [cadastroForm, setCadastroForm] = useState({
    nome: "",
    unidade: "",
    categoria: "",
    estoqueMinimo: "",
    valorUnitario: "",
  })

  const [movimentoForm, setMovimentoForm] = useState({
    insumoId: "",
    quantidade: "",
    valorUnitario: "",
    observacao: "",
    responsavel: "",
    data: new Date().toISOString().split("T")[0],
  })

  useEffect(() => {
    themeStorage.initializeTheme()
    setIsAuthenticated(authStorage.isAuthenticated())
    setIsLoading(false)

    if (authStorage.isAuthenticated()) {
      loadData()
    }
  }, [])

  const loadData = () => {
    setInsumos(stockStorage.getInsumos())
    setMovimentos(stockStorage.getMovimentos())
  }

  const handleLogin = () => {
    setIsAuthenticated(true)
    loadData()
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
  }

  const handleCadastroSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const newInsumo = stockStorage.saveInsumo({
        nome: cadastroForm.nome,
        unidade: cadastroForm.unidade,
        categoria: cadastroForm.categoria,
        estoqueMinimo: Number(cadastroForm.estoqueMinimo),
        estoqueAtual: 0,
        valorUnitario: Number(cadastroForm.valorUnitario),
      })

      setCadastroForm({
        nome: "",
        unidade: "",
        categoria: "",
        estoqueMinimo: "",
        valorUnitario: "",
      })

      loadData()
      toast({
        title: "Insumo cadastrado",
        description: `${newInsumo.nome} foi cadastrado com sucesso.`,
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao cadastrar insumo.",
        variant: "destructive",
      })
    }
  }

  const handleMovimentoSubmit = (e: React.FormEvent, tipo: "entrada" | "saida") => {
    e.preventDefault()

    if (!movimentoForm.insumoId || !movimentoForm.quantidade) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      })
      return
    }

    try {
      const quantidade = Number(movimentoForm.quantidade)
      const valorUnitario = Number(movimentoForm.valorUnitario) || 0

      stockStorage.addMovimento({
        insumoId: movimentoForm.insumoId,
        tipo,
        quantidade,
        valorUnitario,
        valorTotal: quantidade * valorUnitario,
        observacao: movimentoForm.observacao,
        responsavel: movimentoForm.responsavel,
        data: movimentoForm.data,
      })

      setMovimentoForm({
        insumoId: "",
        quantidade: "",
        valorUnitario: "",
        observacao: "",
        responsavel: "",
        data: new Date().toISOString().split("T")[0],
      })

      loadData()
      toast({
        title: `${tipo === "entrada" ? "Entrada" : "Saída"} registrada`,
        description: "Movimento registrado com sucesso.",
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao registrar movimento.",
        variant: "destructive",
      })
    }
  }

  const handleInsumoSelect = (insumoId: string, tipo: "entrada" | "saida") => {
    setMovimentoForm((prev) => ({ ...prev, insumoId: insumoId }))

    // Auto-fill valor unitario for saida with last entry value
    if (tipo === "saida" && insumoId) {
      const lastValue = stockStorage.getLastEntryValue(insumoId)
      setMovimentoForm((prev) => ({
        ...prev,
        insumoId: insumoId,
        valorUnitario: lastValue.toString(),
      }))
    }
  }

  const renderEstoque = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Estoque Atual</h2>
        <Badge variant="outline" className="text-sm">
          {insumos.length} insumos cadastrados
        </Badge>
      </div>

      <div className="grid gap-4">
        {insumos.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Nenhum insumo cadastrado</p>
            </CardContent>
          </Card>
        ) : (
          insumos
            .sort((a, b) => a.nome.localeCompare(b.nome))
            .map((insumo) => (
              <Card key={insumo.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{insumo.nome}</h3>
                      <p className="text-sm text-muted-foreground">
                        {insumo.categoria} • {insumo.unidade}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold">{insumo.estoqueAtual}</p>
                        <p className="text-sm text-muted-foreground">Mín: {insumo.estoqueMinimo}</p>
                      </div>

                      {insumo.estoqueAtual <= insumo.estoqueMinimo && (
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        )}
      </div>
    </div>
  )

  const renderMovimentoForm = (tipo: "entrada" | "saida") => (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        {tipo === "entrada" ? (
          <TrendingUp className="h-6 w-6 text-green-600" />
        ) : (
          <TrendingDown className="h-6 w-6 text-red-600" />
        )}
        <h2 className="text-2xl font-bold">{tipo === "entrada" ? "Entrada de Estoque" : "Saída de Estoque"}</h2>
      </div>

      <form onSubmit={(e) => handleMovimentoSubmit(e, tipo)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="insumo">Insumo *</Label>
            <Select value={movimentoForm.insumoId} onValueChange={(value) => handleInsumoSelect(value, tipo)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um insumo" />
              </SelectTrigger>
              <SelectContent>
                {insumos
                  .sort((a, b) => a.nome.localeCompare(b.nome))
                  .map((insumo) => (
                    <SelectItem key={insumo.id} value={insumo.id}>
                      {insumo.nome} (Estoque: {insumo.estoqueAtual})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantidade">Quantidade *</Label>
            <Input
              id="quantidade"
              type="number"
              min="0.01"
              step="0.01"
              value={movimentoForm.quantidade}
              onChange={(e) => setMovimentoForm((prev) => ({ ...prev, quantidade: e.target.value }))}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="valorUnitario">Valor Unitário (R$)</Label>
            <Input
              id="valorUnitario"
              type="number"
              min="0"
              step="0.01"
              value={movimentoForm.valorUnitario}
              onChange={(e) => setMovimentoForm((prev) => ({ ...prev, valorUnitario: e.target.value }))}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="data">Data</Label>
            <Input
              id="data"
              type="date"
              value={movimentoForm.data}
              onChange={(e) => setMovimentoForm((prev) => ({ ...prev, data: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="responsavel">Responsável</Label>
            <Input
              id="responsavel"
              value={movimentoForm.responsavel}
              onChange={(e) => setMovimentoForm((prev) => ({ ...prev, responsavel: e.target.value }))}
              placeholder="Nome do responsável"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="observacao">Observações</Label>
          <Textarea
            id="observacao"
            value={movimentoForm.observacao}
            onChange={(e) => setMovimentoForm((prev) => ({ ...prev, observacao: e.target.value }))}
            placeholder="Observações sobre o movimento"
            rows={3}
          />
        </div>

        <Button type="submit" className="w-full">
          Registrar {tipo === "entrada" ? "Entrada" : "Saída"}
        </Button>
      </form>
    </div>
  )

  const renderCadastro = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Cadastro de Insumos</h2>

      <form onSubmit={handleCadastroSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome do Insumo *</Label>
            <Input
              id="nome"
              value={cadastroForm.nome}
              onChange={(e) => setCadastroForm((prev) => ({ ...prev, nome: e.target.value }))}
              placeholder="Ex: Cimento Portland"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="unidade">Unidade *</Label>
            <Select
              value={cadastroForm.unidade}
              onValueChange={(value) => setCadastroForm((prev) => ({ ...prev, unidade: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a unidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kg">Quilograma (kg)</SelectItem>
                <SelectItem value="t">Tonelada (t)</SelectItem>
                <SelectItem value="m">Metro (m)</SelectItem>
                <SelectItem value="m²">Metro Quadrado (m²)</SelectItem>
                <SelectItem value="m³">Metro Cúbico (m³)</SelectItem>
                <SelectItem value="un">Unidade (un)</SelectItem>
                <SelectItem value="cx">Caixa (cx)</SelectItem>
                <SelectItem value="sc">Saco (sc)</SelectItem>
                <SelectItem value="l">Litro (l)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="categoria">Categoria *</Label>
            <Select
              value={cadastroForm.categoria}
              onValueChange={(value) => setCadastroForm((prev) => ({ ...prev, categoria: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cimento e Argamassa">Cimento e Argamassa</SelectItem>
                <SelectItem value="Agregados">Agregados</SelectItem>
                <SelectItem value="Aço e Ferro">Aço e Ferro</SelectItem>
                <SelectItem value="Madeira">Madeira</SelectItem>
                <SelectItem value="Elétrico">Elétrico</SelectItem>
                <SelectItem value="Hidráulico">Hidráulico</SelectItem>
                <SelectItem value="Acabamento">Acabamento</SelectItem>
                <SelectItem value="Ferramentas">Ferramentas</SelectItem>
                <SelectItem value="Outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estoqueMinimo">Estoque Mínimo *</Label>
            <Input
              id="estoqueMinimo"
              type="number"
              min="0"
              step="0.01"
              value={cadastroForm.estoqueMinimo}
              onChange={(e) => setCadastroForm((prev) => ({ ...prev, estoqueMinimo: e.target.value }))}
              placeholder="0.00"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="valorUnitario">Valor Unitário (R$) *</Label>
            <Input
              id="valorUnitario"
              type="number"
              min="0"
              step="0.01"
              value={cadastroForm.valorUnitario}
              onChange={(e) => setCadastroForm((prev) => ({ ...prev, valorUnitario: e.target.value }))}
              placeholder="0.00"
              required
            />
          </div>
        </div>

        <Button type="submit" className="w-full">
          Cadastrar Insumo
        </Button>
      </form>
    </div>
  )

  const renderRelatorio = () => {
    const totalInsumos = insumos.length
    const insumosAbaixoMinimo = insumos.filter((i) => i.estoqueAtual <= i.estoqueMinimo).length
    const valorTotalEstoque = insumos.reduce((total, insumo) => total + insumo.estoqueAtual * insumo.valorUnitario, 0)

    const movimentosRecentes = movimentos
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Relatórios</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total de Insumos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalInsumos}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Abaixo do Mínimo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{insumosAbaixoMinimo}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                R$ {valorTotalEstoque.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Movimentações Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {movimentosRecentes.length === 0 ? (
              <p className="text-muted-foreground">Nenhuma movimentação registrada</p>
            ) : (
              <div className="space-y-2">
                {movimentosRecentes.map((movimento) => {
                  const insumo = insumos.find((i) => i.id === movimento.insumoId)
                  return (
                    <div key={movimento.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        {movimento.tipo === "entrada" ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                        <div>
                          <p className="font-medium">{insumo?.nome || "Insumo não encontrado"}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(movimento.data).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {movimento.tipo === "entrada" ? "+" : "-"}
                          {movimento.quantidade}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          R$ {movimento.valorTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  const renderContent = () => {
    const hash = typeof window !== "undefined" ? window.location.hash.slice(1) : ""
    const currentTab = (hash as typeof activeTab) || "estoque"

    switch (currentTab) {
      case "cadastro":
        return renderCadastro()
      case "entrada":
        return renderMovimentoForm("entrada")
      case "saida":
        return renderMovimentoForm("saida")
      case "relatorio":
        return renderRelatorio()
      default:
        return renderEstoque()
    }
  }

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) as typeof activeTab
      if (hash && ["estoque", "entrada", "saida", "relatorio", "cadastro"].includes(hash)) {
        setActiveTab(hash)
      }
    }

    window.addEventListener("hashchange", handleHashChange)
    handleHashChange() // Set initial tab

    return () => window.removeEventListener("hashchange", handleHashChange)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="h-12 w-12 text-primary mx-auto mb-4" />
          <p>Carregando sistema...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Sistema de Estoque - Grand Laguna</h1>
          </div>
          <SettingsDialog onLogout={handleLogout} />
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 bg-card border-r min-h-[calc(100vh-4rem)]">
          <nav className="p-4 space-y-2">
            {[
              { id: "estoque", label: "Estoque", icon: Package },
              { id: "entrada", label: "Entrada", icon: TrendingUp },
              { id: "saida", label: "Saída", icon: TrendingDown },
              { id: "relatorio", label: "Relatórios", icon: BarChart3 },
              { id: "cadastro", label: "Cadastro", icon: Package },
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "default" : "ghost"}
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => {
                    setActiveTab(tab.id as typeof activeTab)
                    window.location.hash = tab.id
                  }}
                >
                  <Icon className="h-5 w-5" />
                  {tab.label}
                </Button>
              )
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <Card className="p-6">{renderContent()}</Card>
        </main>
      </div>
    </div>
  )
}
