export interface User {
  id: string
  username: string
  email: string
  password: string
  name: string
  isVerified: boolean
  verificationCode?: string
  resetCode?: string
  createdAt: string
}

export interface AuthSession {
  user: User
  isAuthenticated: boolean
  loginTime: string
}

class AuthStorage {
  private readonly USERS_KEY = "obra-stock-users"
  private readonly SESSION_KEY = "obra-stock-session"

  constructor() {
    this.initializeDefaultUser()
  }

  private initializeDefaultUser() {
    const users = this.getUsers()
    if (users.length === 0) {
      // Create default admin user
      this.createUser({
        username: "admin",
        email: "admin@obra.com",
        password: "admin123",
        name: "Administrador",
        isVerified: true,
      })
    }
  }

  private getUsers(): User[] {
    if (typeof window === "undefined") return []
    const users = localStorage.getItem(this.USERS_KEY)
    return users ? JSON.parse(users) : []
  }

  private saveUsers(users: User[]) {
    if (typeof window === "undefined") return
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users))
  }

  createUser(userData: {
    username: string
    email: string
    password: string
    name: string
    isVerified?: boolean
  }): User {
    const users = this.getUsers()

    // Check if username or email already exists
    if (users.find((u) => u.username === userData.username)) {
      throw new Error("Usuário já existe")
    }
    if (users.find((u) => u.email === userData.email)) {
      throw new Error("Email já está em uso")
    }

    const verificationCode = this.generateCode()

    const newUser: User = {
      id: Date.now().toString(),
      username: userData.username,
      email: userData.email,
      password: userData.password,
      name: userData.name,
      isVerified: userData.isVerified || false,
      verificationCode: userData.isVerified ? undefined : verificationCode,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    this.saveUsers(users)

    // Simulate sending verification email
    if (!userData.isVerified) {
      this.simulateEmailSend(userData.email, verificationCode, "verification")
    }

    return newUser
  }

  verifyEmail(email: string, code: string): boolean {
    const users = this.getUsers()
    const userIndex = users.findIndex((u) => u.email === email)

    if (userIndex === -1) {
      throw new Error("Usuário não encontrado")
    }

    const user = users[userIndex]
    if (user.verificationCode !== code) {
      throw new Error("Código de verificação inválido")
    }

    users[userIndex] = {
      ...user,
      isVerified: true,
      verificationCode: undefined,
    }

    this.saveUsers(users)
    return true
  }

  requestPasswordReset(email: string): boolean {
    const users = this.getUsers()
    const userIndex = users.findIndex((u) => u.email === email)

    if (userIndex === -1) {
      throw new Error("Email não encontrado")
    }

    const resetCode = this.generateCode()
    users[userIndex] = {
      ...users[userIndex],
      resetCode,
    }

    this.saveUsers(users)
    this.simulateEmailSend(email, resetCode, "reset")
    return true
  }

  resetPassword(email: string, code: string, newPassword: string): boolean {
    const users = this.getUsers()
    const userIndex = users.findIndex((u) => u.email === email)

    if (userIndex === -1) {
      throw new Error("Usuário não encontrado")
    }

    const user = users[userIndex]
    if (user.resetCode !== code) {
      throw new Error("Código de recuperação inválido")
    }

    users[userIndex] = {
      ...user,
      password: newPassword,
      resetCode: undefined,
    }

    this.saveUsers(users)
    return true
  }

  login(username: string, password: string): AuthSession {
    const users = this.getUsers()
    const user = users.find((u) => u.username === username && u.password === password)

    if (!user) {
      throw new Error("Usuário ou senha inválidos")
    }

    if (user.username === "admin" && !user.isVerified) {
      const userIndex = users.findIndex((u) => u.id === user.id)
      users[userIndex] = { ...user, isVerified: true }
      this.saveUsers(users)
      user.isVerified = true
    }

    if (!user.isVerified) {
      throw new Error("Email não verificado. Verifique seu email antes de fazer login.")
    }

    const session: AuthSession = {
      user,
      isAuthenticated: true,
      loginTime: new Date().toISOString(),
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(session))
    }

    return session
  }

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem(this.SESSION_KEY)
    }
  }

  getSession(): AuthSession | null {
    if (typeof window === "undefined") return null
    const session = localStorage.getItem(this.SESSION_KEY)
    return session ? JSON.parse(session) : null
  }

  isAuthenticated(): boolean {
    const session = this.getSession()
    return session?.isAuthenticated || false
  }

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  private simulateEmailSend(email: string, code: string, type: "verification" | "reset") {
    // Simulate email sending - in production, this would call an email service
    console.log(`[SIMULAÇÃO EMAIL] Para: ${email}`)
    if (type === "verification") {
      console.log(`Código de verificação: ${code}`)
      console.log("Use este código para verificar sua conta.")
    } else {
      console.log(`Código de recuperação: ${code}`)
      console.log("Use este código para redefinir sua senha.")
    }
  }

  getVerificationCode(email: string): string | null {
    const users = this.getUsers()
    const user = users.find((u) => u.email === email)
    return user?.verificationCode || user?.resetCode || null
  }
}

export const authStorage = new AuthStorage()
