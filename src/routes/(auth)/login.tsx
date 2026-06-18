import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { loginApi } from '#/services/authApi'
import type { LoginForm } from '#/types'

export const Route = createFileRoute('/(auth)/login')({ component: LoginPage })

function LoginPage() {
  const navigate = useNavigate()

  return (
    <div className="auth-page">
      <div className="auth-bg-orb orb-1" />
      <div className="auth-bg-orb orb-2" />
      <div className="auth-card">
        <h1 className="auth-title">ChatApp</h1>
        <p className="auth-subtitle">Login to your account</p>

        <LoginFormComponent onSuccess={() => navigate({ to: '/' })} />

        <div className="auth-switch">
          <span>Don't have an account? </span>
          <Link to="/register" className="auth-link">Register now</Link>
        </div>
      </div>
    </div>
  )
}

function LoginFormComponent({ onSuccess }: { onSuccess: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      await loginApi(data)
      onSuccess()
    } catch (err) {
      console.error('Login failed:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
      <div className="form-group">
        <label className="form-label">Email</label>
        <input
          {...register('email', { required: 'Email is required' })}
          type="email"
          className="form-input"
          placeholder="your@email.com"
        />
        {errors.email && <p className="form-error">{errors.email.message}</p>}
      </div>
      <div className="form-group">
        <label className="form-label">Password</label>
        <input
          {...register('password', { required: 'Password is required' })}
          type="password"
          className="form-input"
          placeholder="••••••••"
        />
        {errors.password && <p className="form-error">{errors.password.message}</p>}
      </div>
      <button type="submit" className="submit-btn auth-submit" disabled={isSubmitting}>
        {isSubmitting ? <span className="spinner" /> : 'Login'}
      </button>
    </form>
  )
}