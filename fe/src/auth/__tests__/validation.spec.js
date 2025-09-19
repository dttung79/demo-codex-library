import { describe, expect, it } from 'vitest'
import { validateEmail, validatePassword } from '../validation'

describe('validation helpers', () => {
  it('rejects malformed email addresses', () => {
    expect(validateEmail('reader-example.com')).toBe('Email is invalid')
  })

  it('accepts valid email addresses', () => {
    expect(validateEmail('reader@example.com')).toBeNull()
  })

  it('requires password to be present', () => {
    expect(validatePassword('')).toBe('Password is required')
  })

  it('accepts non-empty password', () => {
    expect(validatePassword('Secret123')).toBeNull()
  })
})
