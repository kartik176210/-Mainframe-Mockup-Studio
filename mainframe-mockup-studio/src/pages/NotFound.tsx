import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-center dark:bg-neutral-950">
      <p className="text-6xl font-extrabold text-brand-500">404</p>
      <h1 className="text-xl font-bold">Page not found</h1>
      <p className="text-sm text-neutral-400">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/dashboard">
        <Button className="mt-4">Back to dashboard</Button>
      </Link>
    </div>
  );
}
