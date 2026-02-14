'use server'

import { createClient } from '@/lib/supabase/server'
import { INITIAL_STATE_CREATE_USER } from '@/constants/auth-constant'
import { revalidatePath } from 'next/cache'
import { createUserSchema } from '@/validations/auth-validation'

export async function register(prevState: unknown, formData: FormData | null) {
  if (!formData) {
    return INITIAL_STATE_CREATE_USER
  }

  const parsed = createUserSchema.safeParse({
    name: formData.get('name'),
    role: 'customer',
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      errors: {
        ...parsed.error.flatten().fieldErrors,
        _form: [],
      },
    }
  }

  const supabase = await createClient()

  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(parsed.data.name)}&background=random`

  try {
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          name: parsed.data.name,
          role: parsed.data.role,
          avatar_url: defaultAvatar,
        },
      },
    })

    if (error) {
      console.error('Supabase signUp error:', error)
      return {
        status: 'error',
        errors: {
          _form: [error.message],
        },
      }
    }

    const user = data.user

    if (user) {
      // try to insert profile row
      try {
        await supabase.from('profiles').insert({
          id: user.id,
          name: parsed.data.name,
          role: parsed.data.role,
          avatar_url: defaultAvatar,
          // phone: parsed.data.photo, // REMOVED: Column does not exist
        })
      } catch (e) {
        // non-fatal: log and continue
        console.error('Insert profile error:', e)
      }
    }

    revalidatePath('/', 'layout')

    return {
      status: 'success',
      message: 'Registration successful. Please login to continue.',
    }
  } catch (e) {
    console.error('Register action error:', e)
    return {
      status: 'error',
      errors: {
        _form: ['Failed to register user'],
      },
    }
  }
}
