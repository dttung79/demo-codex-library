const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  if (!emailPattern.test(email)) {
    return 'Email is invalid'
  }
  return null
}

export function validatePassword(password) {
  if (!password || password.trim().length === 0) {
    return 'Password is required'
  }
  return null
}
