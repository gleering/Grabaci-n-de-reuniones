import { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useIPC';
import BaseLayout from '../layouts/BaseLayout';

interface Setting {
  key: string;
  value: string;
  category: 'api' | 'audio' | 'crm' | 'general';
  label: string;
  description: string;
}

export default function Settings(): JSX.Element {
  const { saveSettings, loadSettings } = useSettings();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAllSettings();
  }, []);

  const loadAllSettings = async () => {
    try {
      const loaded = await loadSettings();
      setSettings(loaded);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      await saveSettings(settings);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const settingCategories: Record<string, Setting[]> = {
    api: [
      {
        key: 'openai_api_key',
        value: settings.openai_api_key || '',
        category: 'api',
        label: 'OpenAI API Key',
        description: 'For AI-powered insights and suggestions',
      },
      {
        key: 'deepgram_api_key',
        value: settings.deepgram_api_key || '',
        category: 'api',
        label: 'Deepgram API Key',
        description: 'For real-time transcription',
      },
    ],
    audio: [
      {
        key: 'audio_sample_rate',
        value: settings.audio_sample_rate || '16000',
        category: 'audio',
        label: 'Audio Sample Rate (Hz)',
        description: 'Sample rate for audio capture',
      },
      {
        key: 'audio_channels',
        value: settings.audio_channels || '1',
        category: 'audio',
        label: 'Audio Channels',
        description: 'Number of audio channels to capture',
      },
    ],
    crm: [
      {
        key: 'hubspot_api_key',
        value: settings.hubspot_api_key || '',
        category: 'crm',
        label: 'HubSpot API Key',
        description: 'For CRM integration and contact sync',
      },
      {
        key: 'salesforce_username',
        value: settings.salesforce_username || '',
        category: 'crm',
        label: 'Salesforce Username',
        description: 'Your Salesforce login username',
      },
    ],
    general: [
      {
        key: 'app_theme',
        value: settings.app_theme || 'dark',
        category: 'general',
        label: 'Application Theme',
        description: 'Choose light or dark theme',
      },
      {
        key: 'analytics_enabled',
        value: settings.analytics_enabled || 'true',
        category: 'general',
        label: 'Analytics',
        description: 'Help improve the app by sending usage data',
      },
    ],
  };

  return (
    <BaseLayout title="Settings">
      <div className="max-w-2xl space-y-8">
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-100 p-4 rounded-lg">
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {saveSuccess && (
          <div className="bg-green-900 border border-green-700 text-green-100 p-4 rounded-lg">
            <p className="font-semibold">✓ Settings saved successfully</p>
          </div>
        )}

        {Object.entries(settingCategories).map(([categoryKey, categorySettings]) => (
          <section key={categoryKey} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-6 capitalize">
              {categoryKey === 'crm' ? 'CRM' : categoryKey} Settings
            </h2>

            <div className="space-y-6">
              {categorySettings.map((setting) => (
                <div key={setting.key}>
                  <label className="block text-sm font-medium mb-2">{setting.label}</label>
                  <p className="text-xs text-gray-400 mb-2">{setting.description}</p>
                  {setting.category === 'general' && setting.key === 'app_theme' ? (
                    <select
                      value={setting.value}
                      onChange={(e) => handleChange(setting.key, e.target.value)}
                      className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                    </select>
                  ) : setting.category === 'general' && setting.key === 'analytics_enabled' ? (
                    <select
                      value={setting.value}
                      onChange={(e) => handleChange(setting.key, e.target.value)}
                      className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="true">Enabled</option>
                      <option value="false">Disabled</option>
                    </select>
                  ) : (
                    <input
                      type={setting.key.includes('key') || setting.key.includes('password') ? 'password' : 'text'}
                      value={setting.value}
                      onChange={(e) => handleChange(setting.key, e.target.value)}
                      placeholder={`Enter ${setting.label.toLowerCase()}`}
                      className="w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="flex gap-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            {isSaving ? 'Saving...' : '💾 Save Settings'}
          </button>
          <button
            onClick={loadAllSettings}
            className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            🔄 Reset
          </button>
        </div>
      </div>
    </BaseLayout>
  );
}
