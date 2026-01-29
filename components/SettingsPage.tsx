import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 ${
      checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
    }`}
  >
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);


interface SettingsPageProps {
    theme: string;
    onToggleTheme: () => void;
    onClearAllChats: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ theme, onToggleTheme, onClearAllChats }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 animate-slide-in-fade-in">
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Appearance Section */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 px-1">Appearance</h2>
          <div className="bg-gray-100 dark:bg-[#1E1F20] rounded-xl p-4 flex items-center justify-between">
            <div>
                <label htmlFor="dark-mode-toggle" className="font-medium text-gray-800 dark:text-gray-200">Dark Mode</label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Toggles between light and dark themes.</p>
            </div>
            <ToggleSwitch checked={theme === 'dark'} onChange={onToggleTheme} />
          </div>
        </div>

        {/* Data Management Section */}
        <div>
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 px-1">Data Management</h2>
          <div className="bg-gray-100 dark:bg-[#1E1F20] rounded-xl p-4">
            <button
              onClick={onClearAllChats}
              className="w-full text-left p-2 rounded-md font-medium text-red-600 dark:text-red-500 hover:bg-red-500/10 transition-colors"
            >
              Clear All Chat History
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 px-2">
              This will permanently delete all your conversations. This action cannot be undone.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;