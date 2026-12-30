export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/

export function validateRegisterForm({ fullName, username, email, password, confirmPassword }) {
  const errors = {}

  if (!fullName || fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }

  if (!username || !USERNAME_REGEX.test(username.trim())) {
    errors.username = 'Username must be 3–20 characters (letters, numbers, underscore).'
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function validateLoginForm({ identifier, password }) {
  const errors = {}
  if (!identifier || !identifier.trim()) {
    errors.identifier = 'Enter your email address or username.'
  }
  if (!password) {
    errors.password = 'Please enter your password.'
  }
  return errors
}

export function validateProfileForm({ fullName, username }) {
  const errors = {}
  if (!fullName || fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }
  if (!username || !USERNAME_REGEX.test(username.trim())) {
    errors.username = 'Username must be 3–20 characters (letters, numbers, underscore).'
  }
  return errors
}

export function validatePasswordChange({ currentPassword, newPassword, confirmPassword, storedPassword }) {
  const errors = {}
  if (!currentPassword || currentPassword !== storedPassword) {
    errors.currentPassword = 'Current password is incorrect.'
  }
  if (!newPassword || newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters.'
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'New password must differ from current password.'
  }
  if (confirmPassword !== newPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}

export function getPasswordStrength(password = '') {
  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) return { label: 'Weak', color: 'bg-rose-500', percent: 25 }
  if (score <= 3) return { label: 'Fair', color: 'bg-amber-400', percent: 60 }
  return { label: 'Strong', color: 'bg-cyan-400', percent: 100 }
}
