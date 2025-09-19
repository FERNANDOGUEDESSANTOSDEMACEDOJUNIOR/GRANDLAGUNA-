"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Package, Plus, Minus, BarChart3, Settings, Menu, X } from "lucide-react"

interface StockLayoutProps {
  children: React.ReactNode
}

export type TabType = "estoque" | "entrada" | "saida" | "relatorio" | "cadastro"

export default function StockLayout({ children }: StockLayoutProps) {
  const [activeTab, setActiveTab] = useState<TabType>("estoque")
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const tabs = [
    { id: "estoque" as TabType, label: "Estoque", icon: Package },
    { id: "entrada" as TabType, label: "Entrada", icon: Plus },
    { id: "saida" as TabType, label: "Saída", icon: Minus },
    { id: "relatorio" as TabType, label: "Relatórios", icon: BarChart3 },
    { id: "cadastro" as TabType, label: "Cadastro", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="flex h-16 items-center px-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <div className="flex items-center gap-2 ml-2 md:ml-0">
            <Package className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Sistema de Estoque - Obra</h1>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transform transition-transform duration-200 ease-in-out
          md:relative md:translate-x-0 md:z-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        >
          <div className="flex flex-col h-full pt-16 md:pt-0">
            <nav className="flex-1 px-4 py-6 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    className="w-full justify-start gap-3 h-12"
                    onClick={() => {
                      setActiveTab(tab.id)
                      setSidebarOpen(false)
                    }}
                  >
                    <Icon className="h-5 w-5" />
                    {tab.label}
                  </Button>
                )
              })}
            </nav>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Card className="p-6">
            {/* Content will be rendered based on active tab */}
            <div data-tab={activeTab}>{children}</div>
          </Card>
        </main>
      </div>
    </div>
  )
}
