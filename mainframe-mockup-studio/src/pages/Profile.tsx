import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { authService } from '@/lib/appwrite';
import { logActivity } from '@/hooks/useActivityLog';

const nameSchema = z.object({ name: z.string().min(2, 'Name must be at least 2 characters') });
type NameForm = z.infer<typeof nameSchema>;

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  });
type PasswordForm = z.infer<typeof passwordSchema>;

export default function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const initials = (user?.name || user?.email || '?')
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const nameForm = useForm<NameForm>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: user?.name ?? '' },
  });

  const passwordForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onUpdateName = async (values: NameForm) => {
    try {
      await authService.updateName(values.name);
      await refreshUser();
      await logActivity(user?.$id ?? '', 'account_updated', { field: 'name' });
      toast.success('Name updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update name');
    }
  };

  const onUpdatePassword = async (values: PasswordForm) => {
    try {
      await authService.updatePassword(values.newPassword, values.oldPassword);
      passwordForm.reset();
      toast.success('Password updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update password');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await authService.deleteCurrentAccount();
      await logout();
      toast.success('Account deletion requested. You have been signed out.');
      navigate('/login');
    } catch {
      toast.error('Could not process account deletion');
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="mt-1 text-neutral-400">Manage your account and preferences.</p>

      <Card className="mt-6">
        <CardContent className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-200">
            {initials}
          </div>
          <div>
            <p className="font-semibold">{user?.name || 'Unnamed user'}</p>
            <p className="text-sm text-neutral-400">{user?.email}</p>
            <p className="mt-1 text-xs text-neutral-400">
              {user?.emailVerification ? 'Email verified' : 'Email not verified'}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
            Display name
          </h2>
          <form onSubmit={nameForm.handleSubmit(onUpdateName)} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input {...nameForm.register('name')} error={nameForm.formState.errors.name?.message} />
            </div>
            <Button type="submit" isLoading={nameForm.formState.isSubmitting}>
              Save
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
            Change password
          </h2>
          <form onSubmit={passwordForm.handleSubmit(onUpdatePassword)} className="flex flex-col gap-3">
            <Input
              type="password"
              label="Current password"
              {...passwordForm.register('oldPassword')}
              error={passwordForm.formState.errors.oldPassword?.message}
            />
            <Input
              type="password"
              label="New password"
              {...passwordForm.register('newPassword')}
              error={passwordForm.formState.errors.newPassword?.message}
            />
            <Button type="submit" isLoading={passwordForm.formState.isSubmitting} className="self-start">
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
            Theme
          </h2>
          <div className="flex gap-3">
            <button
              onClick={() => setTheme('light')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium ${theme === 'light' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-neutral-200 dark:border-neutral-700'}`}
            >
              <Sun className="h-4 w-4" /> Light
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium ${theme === 'dark' ? 'border-brand-500 bg-brand-950/40 text-brand-300' : 'border-neutral-200 dark:border-neutral-700'}`}
            >
              <Moon className="h-4 w-4" /> Dark
            </button>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4 border-red-200 dark:border-red-900/50">
        <CardContent>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-red-500">
            Danger zone
          </h2>
          <p className="mb-4 text-sm text-neutral-400">
            Permanently delete your account and all associated projects, images, and data.
          </p>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            Delete account
          </Button>
        </CardContent>
      </Card>

      <Modal isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete account" size="sm">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-neutral-500">
            Type <strong>DELETE</strong> to confirm. This cannot be undone.
          </p>
          <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={deleteConfirmText !== 'DELETE'}
              onClick={handleDeleteAccount}
            >
              Delete my account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
