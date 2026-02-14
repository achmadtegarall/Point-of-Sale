"use client";

import FormInput from '@/components/common/form-input';
import FormSelect from '@/components/common/form-select';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { INITIAL_CREATE_USER_FORM, INITIAL_STATE_CREATE_USER, ROLE_LIST } from '@/constants/auth-constant';
import { CreateUserForm, loginSchemaForm, createUserSchema } from '@/validations/auth-validation';
import { zodResolver } from '@hookform/resolvers/zod';
import { startTransition, useEffect, useActionState } from 'react';
import { useForm } from 'react-hook-form';
import { register } from '../action';
// import { useActionState } from 'react-action-state-hook'; // Removed to maintain consistency
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

// Note: project already uses useActionState helper in login; if unavailable adjust accordingly.
export default function Register() {
  const form = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: INITIAL_CREATE_USER_FORM,
  });

  const [state, action, isPending] = useActionState(register, INITIAL_STATE_CREATE_USER as any)

  const onSubmit = form.handleSubmit((data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, String(value));
    });

    startTransition(() => action(formData));
  });

  useEffect(() => {
    if (state?.status === 'error') {
      toast.error('Register failed', { description: state.errors?._form?.[0] })
      // reset action state
      startTransition(() => action(null))
    }

    if (state?.status === 'success') {
      toast.success('Registration successful', {
        description: state.message || 'Please login to continue.',
      })
      // reset form
      form.reset()
      startTransition(() => action(null))
    }
  }, [state])

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Create account</CardTitle>
        <CardDescription>Register to access the app</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4">
            <FormInput form={form} name="name" label="Name" placeholder="Full name" />
            <FormInput form={form} type="email" name="email" label="Email" placeholder="Enter your email" />
            <FormInput form={form} type="password" name="password" label="Password" placeholder="******" />
            <FormInput form={form} type="password" name="confirmPassword" label="Confirm Password" placeholder="******" />
            <div className="flex items-center justify-between">
              <Button type="submit">{isPending ? <Loader2 className="animate-spin" /> : 'Register'}</Button>
              <Link href="/login" className="text-sm text-muted-foreground hover:underline">Already have an account? Login</Link>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
