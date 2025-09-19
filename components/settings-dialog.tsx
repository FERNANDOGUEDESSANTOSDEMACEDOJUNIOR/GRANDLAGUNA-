"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Settings, Moon, Sun, LogOut, User } from "lucide-react"
import { themeStorage, type Theme } from "@/lib/theme-storage"
import { authStorage } from "@/lib/auth-storage"
import { useToast } from "@/hooks/use-toast"

interface SettingsDialogProps {
  onLogout: () => void
}

export function SettingsDialog({ onLogout }: SettingsDialogProps) {
  const [theme, setTheme] = useState<Theme>("light")
  const [open, setOpen] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setTheme(themeStorage.getTheme())
  }, [])

  const handleThemeToggle = (checked: boolean) => {
    const newTheme: Theme = checked ? "dark" : "light"
    setTheme(newTheme)
    themeStorage.setTheme(newTheme)
    toast({
      title: "Tema alterado",
      description: `Tema ${newTheme === "dark" ? "escuro" : "claro"} ativado`,
    })
  }

  const handleLogout = () => {
    authStorage.logout()
    setOpen(false)
    toast({
      title: "Logout realizado",
      description: "Você foi desconectado do sistema",
    })
    onLogout()
  }

  const session = authStorage.getSession()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <Settings className="h-4 w-4" />
          Configurações
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configurações
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Info */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Usuário Logado</Label>
            <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
              <User className="h-4 w-4" />
              <span className="text-sm">{session?.user.name || "Usuário"}</span>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Aparência</Label>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                <span className="text-sm">Tema {theme === "dark" ? "Escuro" : "Claro"}</span>
              </div>
              <Switch checked={theme === "dark"} onCheckedChange={handleThemeToggle} />
            </div>
          </div>

          {/* Logout Button */}
          <div className="pt-4 border-t">
            <Button variant="destructive" className="w-full gap-2" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Sair do Sistema
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
