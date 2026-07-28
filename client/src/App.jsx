import { useState } from "react"

const API_URL = import.meta.env.VITE_API_URL;

const initialForm = {
  username: "",
  email: "",
  password: ""
}

function App() {
  const [mode, setMode] = useState("register")
  const [form, setForm] = useState(initialForm)
  const [message, setMessage] = useState("")
  const [refreshToken, setRefreshToken] = useState("")

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const callApi = async (path, body) => {
    setMessage("")
    try {
   const res = await fetch(`${API_URL}/api/auth/${path} `, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'include'
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.message || "Request failed")
        return null
      }
      return data
    } catch (error) {
      setMessage("Network error")
      return null
    }
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    const data = await callApi("register", {
      username: form.username,
      email: form.email,
      password: form.password
    })
    if (data) {
      setMessage("Registration successful")
      setForm(initialForm)
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    const data = await callApi("login", {
      email: form.email,
      password: form.password
    })
    if (data) {
      setMessage("Login successful")
      setForm(initialForm)
    }
  }

  const handleRefresh = async (event) => {
    event.preventDefault()
    const data = await callApi("refresh")
    if (data) {
      setMessage("Access token refreshed")
    }
  }

  const handleLogout = async (event) => {
    event.preventDefault()
    await callApi("logout")
    setForm(initialForm)
    setMessage("Logged out")
  }

  return (
    <div className="app-shell">
      <header>
        <h1>GenAI Auth</h1>
        <nav>
          <button type="button" onClick={() => setMode("register")}>Register</button>
          <button type="button" onClick={() => setMode("login")}>Login</button>
          <button type="button" onClick={() => setMode("refresh")}>Refresh</button>
          <button type="button" onClick={() => setMode("logout")}>Logout</button>
        </nav>
      </header>

      <main>
        {mode === "register" && (
          <form onSubmit={handleRegister} className="card">
            <h2>Register</h2>
            <label>
              Username
              <input name="username" value={form.username} onChange={handleChange} />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={handleChange} />
            </label>
            <button type="submit">Register</button>
          </form>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="card">
            <h2>Login</h2>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={handleChange} />
            </label>
            <button type="submit">Login</button>
          </form>
        )}

        {mode === "refresh" && (
          <form onSubmit={handleRefresh} className="card">
            <h2>Refresh Access Token</h2>
            <p>The refresh token is stored as an httpOnly cookie and will be sent automatically.</p>
            <button type="submit">Refresh</button>
          </form>
        )}

        {mode === "logout" && (
          <form onSubmit={handleLogout} className="card">
            <h2>Logout</h2>
            <p>Click logout to clear the refresh token cookie on the server.</p>
            <button type="submit">Logout</button>
          </form>
        )}

        <section className="status-card">
          <h2>Status</h2>
          <p>{message || "Ready"}</p>
        </section>
      </main>
    </div>
  )
}

export default App
