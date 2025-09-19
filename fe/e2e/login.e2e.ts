import { expect, test } from '@playwright/test'

test.describe('Login flow', () => {
  test('reader happy path redirects to reader dashboard', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[name="email"]', 'tungreader@gmail.com')
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL('/reader/home')
    await expect(page.getByRole('heading', { name: /welcome reader/i })).toBeVisible()
  })

  test('failed login shows inline error', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[name="email"]', 'tungreader@gmail.com')
    await page.fill('input[name="password"]', 'WrongPass')
    await page.click('button[type="submit"]')

    await expect(page.getByRole('alert')).toHaveText(/email or password is incorrect/i)
    await expect(page).toHaveURL('/login')
  })

  test('session persists after reload for librarian', async ({ page }) => {
    await page.goto('/login')

    await page.fill('input[name="email"]', 'tunglib@gmail.com')
    await page.fill('input[name="password"]', 'Password123!')
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL('/librarian/dashboard')
    await page.reload()
    await expect(page).toHaveURL('/librarian/dashboard')
  })
})
