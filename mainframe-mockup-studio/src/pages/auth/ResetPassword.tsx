import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authService } from '@/lib/appwrite';

const schema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type FormValues = z.infer<typeof schema>;

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const userId = params.get('userId');
  const secret = params.get('secret');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  if (!userId || !secret) {
    return (
      <div className="text-center">
        <AlertTriangle className="mx-auto mb-4 h-10 w-10 text-amber-500" />
        <h2 className="text-xl font-bold">Invalid or expired link</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Please request a new password reset link.
        </p>
        <Link to="/forgot-password" className="mt-6 inline-block text-sm font-medium text-brand-600 hover:underline">
          Request new link
        </Link>
      </div>
    );
  }

  const onSubmit = async (values: FormValues) => {
    try {
      await authService.confirmPasswordRecovery(userId, secret, values.password);
      toast.success('Password updated. Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not reset password');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold">Reset your password</h2>
      <p className="mt-1 text-sm text-neutral-400">Choose a new password for your account.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4">
        <Input label="New password" type="password" {...register('password')} error={errors.password?.message} />
        <Input label="Confirm password" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Reset password
        </Button>
      </form>
    </div>
  );
}
