import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Home(): JSX.Element {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">Sales Copilot Desktop</h1>
        <p className="text-gray-400 text-xl">Redirecting to dashboard...</p>
      </div>
    </div>
  );
}
