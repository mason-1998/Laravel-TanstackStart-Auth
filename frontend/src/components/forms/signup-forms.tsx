import { z } from 'zod'
import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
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


const signupSchema = z
  .object({
    username: z.email(),
    password: z.string().min(6),
    confirm: z.string().min(1),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'password and confirm does not match',
    path: ['password'],
    when(payload) {
      return signupSchema
        .pick({ password: true, confirm: true })
        .safeParse(payload.value).success
    },
  })

export default function SignupForms() {
  const navigate = useNavigate()
  const {
    mutateAsync: signupMutation,
    isPending,
  } = useMutation({
    mutationFn: async (value: z.infer<typeof signupSchema>) => {
      await axios.get('sanctum/csrf-cookie')
      const { data } = await axios.post('api/signup', value)
      return data
    },
    onError: (error) => {
      toast.error('something went wrong')
      console.log(error.message)
    },
    onSuccess: () => {
      toast.success('Sign up successfully')
      void navigate({ to: '/dashboard'})
    }
  })

  const signupForm = useForm({
    defaultValues: {
      username: '',
      password: '',
      confirm: '',
    },
    validators: {
      onSubmit: signupSchema,
    },
    onSubmit: async ({ value }) => {
      await signupMutation(value)
      signupForm.reset()
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void signupForm.handleSubmit()
      }}
      className="p-6 md:p-8"
      id="signup-form"
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-3xl font-bold">Create New Account</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Fill the form to create a new account
          </p>
        </div>

        <signupForm.Field
          name="username"
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel className="text-xl" htmlFor={field.name}>
                  Email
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
          <Field className="grid grid-cols-2 gap-4">
            <signupForm.Field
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
            <signupForm.Field
              name="confirm"
              children={(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      className="text-xl"
                      htmlFor={field.name}
                    >
                      Confirm Password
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
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            />
          </Field>
          <FieldDescription>
            Password should be at least 6 characters
          </FieldDescription>
        </Field>
        <Field>
          <Button type="submit">
            {isPending ? 'Loading' : 'Create Account'}
          </Button>
        </Field>
        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
          Do you have an account?
        </FieldSeparator>

        <FieldDescription className="text-center">
          <Link to="/login">Sign In</Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  )
}
