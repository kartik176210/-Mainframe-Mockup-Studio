import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { authService } from '@/lib/appwrite';
import { Spinner } from '@/components/ui/Spinner';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const userId = params.get('userId');
  const secret = params.get('secret');

  useEffect(() => {
    if (!userId || !secret) {
      setStatus('error');
      return;
    }
    authService
      .confirmVerification(userId, secret)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [userId, secret]);

  return (
    <div className="text-center">
      {status === 'loading' && (
        <>
          <Spinner className="mx-auto mb-4 h-8 w-8" />
          <p className="text-sm text-neutral-400">Verifying your email...</p>
        </>
      )}
      {status === 'success' && (
        <>
          <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-500" />
          <h2 className="text-xl font-bold">Email verified</h2>
          <p className="mt-2 text-sm text-neutral-400">Your email has been confirmed successfully.</p>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h2 className="text-xl font-bold">Verification failed</h2>
          <p className="mt-2 text-sm text-neutral-400">
            This link may have expired. You can request a new one from your profile.
          </p>
        </>
      )}
      <Link to="/dashboard" className="mt-6 inline-block text-sm font-medium text-brand-600 hover:underline">
        Go to dashboard
      </Link>
    </div>
  );
}
