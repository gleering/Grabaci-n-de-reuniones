interface HeaderProps {
  title?: string;
}

export default function Header({ title }: HeaderProps): JSX.Element {
  return (
    <header className="bg-gray-800 border-b border-gray-700 px-8 py-4 flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold">{title || 'Sales Copilot Desktop'}</h1>
        <p className="text-gray-400 text-sm">AI-powered sales assistant for video calls</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">Application v0.1.0</p>
          <p className="text-xs text-gray-400">MVP Phase</p>
        </div>
      </div>
    </header>
  );
}
