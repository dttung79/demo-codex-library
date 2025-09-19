import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from '../LoginForm'

describe('LoginForm', () => {
  it('disables submit while submitting and shows loader text', async () => {
    const user = userEvent.setup()
    const handleSubmit = vi.fn()

    render(<LoginForm onSubmit={handleSubmit} isSubmitting />)

    const button = screen.getByRole('button', { name: /signing in…/i })
    expect(button).toBeDisabled()

    await user.click(button)
    expect(handleSubmit).not.toHaveBeenCalled()
  })

  it('renders error message when provided', () => {
    render(<LoginForm onSubmit={vi.fn()} errorMessage="Invalid login" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid login')
  })
})
