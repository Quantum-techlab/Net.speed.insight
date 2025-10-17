'use server';

import { auth } from '@/lib/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { z } from 'zod';
import { redirect } from 'next/navigation';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function handleSignUp(
  _prevState: { error: string } | undefined,
  formData: FormData
) {
  const data = Object.fromEntries(formData);
  const parsed = signupSchema.safeParse(data);

  if (!parsed.success) {
    const errorMessages = parsed.error.errors.map((e) => e.message).join(', ');
    return { error: errorMessages };
  }

  const { email, password } = parsed.data;

  try {
    await createUserWithEmailAndPassword(auth, email, password);
  } catch (error: any) {
    return { error: error.message };
  }

  redirect('/');
}

export async function handleSignIn(
    _prevState: { error: string } | undefined,
    formData: FormData
) {
  const data = Object.fromEntries(formData);
  const parsed = loginSchema.safeParse(data);

  if (!parsed.success) {
    return { error: 'Invalid email or password.' };
  }

  const { email, password } = parsed.data;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error: any) {
    if (error.code === 'auth/invalid-credential') {
        return { error: 'Invalid email or password.' };
    }
    return { error: 'An unexpected error occurred. Please try again.' };
  }

  redirect('/');
}

export async function handleSignOut() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
  }
  redirect('/login');
}
