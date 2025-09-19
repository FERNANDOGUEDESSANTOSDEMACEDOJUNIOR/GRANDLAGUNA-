"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, Eye, EyeOff, Mail, Lock } from "lucide-react"
import { authStorage } from "@/lib/auth-storage"
import { useToast } from "@/hooks/use-toast"

interface LoginFormProps {
  onLogin: () => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [activeTab, setActiveTab] = useState("login")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  // Login form state
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  })

  // Register form state
  const [registerData, setRegisterData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  // Verification state
  const [verificationData, setVerificationData] = useState({
    email: "",
    code: "",
  })

  // Password recovery state
  const [recoveryData, setRecoveryData] = useState({
    email: "",
    code: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [showVerification, setShowVerification] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [recoveryStep, setRecoveryStep] = useState<"email" | "code">("email")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      authStorage.login(loginData.username, loginData.password)
      toast({
        title: "Login realizado",
        description: "Bem-vindo ao sistema de estoque!",
      })
      onLogin()
    } catch (error) {
      toast({
        title: "Erro no login",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (registerData.password !== registerData.confirmPassword) {
        throw new Error("Senhas não coincidem")
      }

      if (registerData.password.length < 6) {
        throw new Error("Senha deve ter pelo menos 6 caracteres")
      }

      authStorage.createUser({
        name: registerData.name,
        username: registerData.username,
        email: registerData.email,
        password: registerData.password,
      })

      setVerificationData({ email: registerData.email, code: "" })
      setShowVerification(true)

      toast({
        title: "Usuário criado",
        description: "Verifique seu email para ativar a conta. Código enviado!",
      })

      // Show the verification code in console for demo
      const code = authStorage.getVerificationCode(registerData.email)
      if (code) {
        toast({
          title: "Código de verificação (DEMO)",
          description: `Use o código: ${code}`,
        })
      }
    } catch (error) {
      toast({
        title: "Erro no cadastro",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      authStorage.verifyEmail(verificationData.email, verificationData.code)
      toast({
        title: "Email verificado",
        description: "Sua conta foi ativada! Agora você pode fazer login.",
      })
      setShowVerification(false)
      setActiveTab("login")
    } catch (error) {
      toast({
        title: "Erro na verificação",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRecoveryRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      authStorage.requestPasswordReset(recoveryData.email)
      setRecoveryStep("code")
      toast({
        title: "Código enviado",
        description: "Verifique seu email para o código de recuperação.",
      })

      // Show the recovery code in console for demo
      const code = authStorage.getVerificationCode(recoveryData.email)
      if (code) {
        toast({
          title: "Código de recuperação (DEMO)",
          description: `Use o código: ${code}`,
        })
      }
    } catch (error) {
      toast({
        title: "Erro na recuperação",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (recoveryData.newPassword !== recoveryData.confirmPassword) {
        throw new Error("Senhas não coincidem")
      }

      if (recoveryData.newPassword.length < 6) {
        throw new Error("Senha deve ter pelo menos 6 caracteres")
      }

      authStorage.resetPassword(recoveryData.email, recoveryData.code, recoveryData.newPassword)
      toast({
        title: "Senha alterada",
        description: "Sua senha foi redefinida com sucesso!",
      })
      setShowRecovery(false)
      setRecoveryStep("email")
      setActiveTab("login")
    } catch (error) {
      toast({
        title: "Erro na redefinição",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (showVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Mail className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">Verificar Email</CardTitle>
            <p className="text-muted-foreground">Digite o código enviado para seu email</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerification} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={verificationData.email} disabled className="bg-muted" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Código de Verificação</Label>
                <Input
                  id="code"
                  type="text"
                  value={verificationData.code}
                  onChange={(e) => setVerificationData((prev) => ({ ...prev, code: e.target.value }))}
                  placeholder="Digite o código de 6 dígitos"
                  maxLength={6}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Verificando..." : "Verificar Email"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => setShowVerification(false)}
              >
                Voltar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showRecovery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Lock className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">{recoveryStep === "email" ? "Recuperar Senha" : "Nova Senha"}</CardTitle>
            <p className="text-muted-foreground">
              {recoveryStep === "email" ? "Digite seu email para receber o código" : "Digite o código e sua nova senha"}
            </p>
          </CardHeader>
          <CardContent>
            {recoveryStep === "email" ? (
              <form onSubmit={handleRecoveryRequest} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="recovery-email">Email</Label>
                  <Input
                    id="recovery-email"
                    type="email"
                    value={recoveryData.email}
                    onChange={(e) => setRecoveryData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="Digite seu email"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Enviando..." : "Enviar Código"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => setShowRecovery(false)}
                >
                  Voltar ao Login
                </Button>
              </form>
            ) : (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="recovery-code">Código de Recuperação</Label>
                  <Input
                    id="recovery-code"
                    type="text"
                    value={recoveryData.code}
                    onChange={(e) => setRecoveryData((prev) => ({ ...prev, code: e.target.value }))}
                    placeholder="Digite o código de 6 dígitos"
                    maxLength={6}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password">Nova Senha</Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={recoveryData.newPassword}
                    onChange={(e) => setRecoveryData((prev) => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Digite sua nova senha"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-new-password">Confirmar Nova Senha</Label>
                  <Input
                    id="confirm-new-password"
                    type="password"
                    value={recoveryData.confirmPassword}
                    onChange={(e) => setRecoveryData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirme sua nova senha"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Alterando..." : "Alterar Senha"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => {
                    setRecoveryStep("email")
                    setRecoveryData((prev) => ({ ...prev, code: "", newPassword: "", confirmPassword: "" }))
                  }}
                >
                  Voltar
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Package className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Sistema de Estoque - Obra</CardTitle>
          <p className="text-muted-foreground">Acesse ou crie sua conta</p>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="register">Criar Conta</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Usuário</Label>
                  <Input
                    id="username"
                    type="text"
                    value={loginData.username}
                    onChange={(e) => setLoginData((prev) => ({ ...prev, username: e.target.value }))}
                    placeholder="Digite seu usuário"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={loginData.password}
                      onChange={(e) => setLoginData((prev) => ({ ...prev, password: e.target.value }))}
                      placeholder="Digite sua senha"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Entrando..." : "Entrar"}
                </Button>

                <Button type="button" variant="link" className="w-full text-sm" onClick={() => setShowRecovery(true)}>
                  Esqueci minha senha
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="space-y-4">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <Input
                    id="name"
                    type="text"
                    value={registerData.name}
                    onChange={(e) => setRegisterData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Digite seu nome completo"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg-username">Usuário</Label>
                  <Input
                    id="reg-username"
                    type="text"
                    value={registerData.username}
                    onChange={(e) => setRegisterData((prev) => ({ ...prev, username: e.target.value }))}
                    placeholder="Escolha um nome de usuário"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="Digite seu email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reg-password">Senha</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData((prev) => ({ ...prev, password: e.target.value }))}
                    placeholder="Crie uma senha (mín. 6 caracteres)"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmar Senha</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={registerData.confirmPassword}
                    onChange={(e) => setRegisterData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirme sua senha"
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Criando..." : "Criar Conta"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
