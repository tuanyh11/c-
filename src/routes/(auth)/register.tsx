import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { registerApi } from '#/services/authApi'
import type { RegisterForm } from '#/types'

export const Route = createFileRoute('/(auth)/register')({ component: RegisterPage })

function RegisterPage() {
  const navigate = useNavigate()

  return (
    <div className="auth-page">
      <div className="auth-bg-orb orb-1" />
      <div className="auth-bg-orb orb-2" />
      <div className="auth-card">
        <h1 className="auth-title">ChatApp</h1>
        <p className="auth-subtitle">Create a new account</p>

        <RegisterFormComponent onSuccess={() => navigate({ to: '/login' })} />

        <div className="auth-switch">
          <span>Already have an account? </span>
          <Link to="/login" className="auth-link">Login</Link>
        </div>
      </div>
    </div>
  )
}

function RegisterFormComponent({ onSuccess }: { onSuccess: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
    defaultValues: { name: '', email: '', password: '' }
  })

  const onSubmit = async (data: RegisterForm) => {
    try {
      await registerApi(data)
      onSuccess()
    } catch (err) {
      console.error('Register failed:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
      <div className="form-group">
        <label className="form-label">Display name</label>
        <input
          {...register('name', { required: 'Name is required' })}
          type="text"
          className="form-input"
          placeholder="Enter your name"
        />
        {errors.name && <p className="form-error">{errors.name.message}</p>}
      </div>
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
          {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
          type="password"
          className="form-input"
          placeholder="••••••••"
        />
        {errors.password && <p className="form-error">{errors.password.message}</p>}
      </div>
      <button type="submit" className="submit-btn auth-submit" disabled={isSubmitting}>
        {isSubmitting ? <span className="spinner" /> : 'Register'}
      </button>
    </form>
  )
}
