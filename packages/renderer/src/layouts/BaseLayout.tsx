import React, { ReactNode } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

interface BaseLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function BaseLayout({ children, title }: BaseLayoutProps): JSX.Element {
  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-auto bg-gray-900">
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
