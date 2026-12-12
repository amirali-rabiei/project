// وضعیت ورود کاربر
export function useAuth() {
  const user = useState('user', () => null)
  const token = useState('token', () => localStorage.getItem('token'))

  function setSession(data) {
    token.value = data.token
    user.value = data.user
    localStorage.setItem('token', data.token)
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  async function fetchUser() {
    if (!token.value) return null
    try {
      user.value = await useApi()('/auth/me')
    } catch (e) {
      if (e.status === 401) logout()
    }
    return user.value
  }

  return { user, token, setSession, logout, fetchUser }
}
