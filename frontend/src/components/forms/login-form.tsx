import { z } from 'zod'
import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import axios from '@/lib/axios.ts'

const loginSchema = z
  .object({
    username: z.email(),
    password: z.string().min(1),
  })

export default function LoginForm() {
  const navigate = useNavigate()

  const { mutateAsync: loginMutation, isPending } = useMutation({
    mutationFn: async (value: z.infer<typeof loginSchema>) => {
      await axios.get('sanctum/csrf-cookie')
      const { data } = await axios.post('api/login', value)
      return data
    },
    onError: (error) => {
      console.log(error.message)
      toast.error('something wrong, please try again')
    },
    onSuccess: () => {
      toast.success('Login successful!')
      navigate({ to: '/dashboard' })
    },
  })

  const loginForm = useForm({
    defaultValues: {
      username: '',
      password: '',
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      await loginMutation(value)
      loginForm.reset()
    },
  })
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        loginForm.handleSubmit()
      }}
      className="p-6 md:p-8"
      id="signup-form"
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-3xl font-bold">Login</h1>
          <p className="text-muted-foreground text-sm text-balance">
            enter your email and password
          </p>
        </div>
        <loginForm.Field
          name="username"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel
                  className="text-xl"
                  htmlFor={field.name}
                >
                  Email or Phone
                </FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  type="email"
                  placeholder="m@example.com"
                  required
                />
                {isInvalid && (
                  <FieldError
                    errors={field.state.meta.errors}
                  />
                )}
              </Field>
            )
          }}
        />

        <Field>
          <loginForm.Field
            name="password"
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel
                    className="text-xl"
                    htmlFor={field.name}
                  >
                    Password
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    type="password"
                    placeholder="****"
                    required
                  />
                  {isInvalid && (
                    <FieldError
                      errors={field.state.meta.errors}
                    />
                  )}
                </Field>
              )
            }}
          />
        </Field>
        <Field>
          <Button type="submit">
            {isPending ? 'loading' : 'login'}
          </Button>
        </Field>
        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
          not registered?
        </FieldSeparator>

        <FieldDescription className="text-center">
          <Link to="/signup">sign up</Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  )
}
