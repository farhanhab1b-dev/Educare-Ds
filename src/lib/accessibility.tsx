import { useState, useContext, createContext, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface AccessibilitySettings {
  largeButtons: boolean;
  highContrast: boolean;
  slowAnimations: boolean;
  voiceGuidance: boolean;
  noClutter: boolean;
  fontSize: 'normal' | 'large' | 'extra-large';
  animationSpeed: 'normal' | 'slow' | 'slowest';
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSetting: (key: keyof AccessibilitySettings, value: any) => void;
  reset: () => void;
}

export const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    largeButtons: false,
    highContrast: false,
    slowAnimations: false,
    voiceGuidance: false,
    noClutter: false,
    fontSize: 'normal',
    animationSpeed: 'normal',
  });

  const updateSetting = (key: keyof AccessibilitySettings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    localStorage.setItem(
      'accessibility-settings',
      JSON.stringify({ ...settings, [key]: value })
    );
  };

  const reset = () => {
    setSettings({
      largeButtons: false,
      highContrast: false,
      slowAnimations: false,
      voiceGuidance: false,
      noClutter: false,
      fontSize: 'normal',
      animationSpeed: 'normal',
    });
    localStorage.removeItem('accessibility-settings');
  };

  return (
    <AccessibilityContext.Provider value={{ settings, updateSetting, reset }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
};

export const AccessibilityPanel = () => {
  const { settings, updateSetting, reset } = useAccessibility();

  return (
    <motion.div
      className={`fixed bottom-6 right-6 z-50 ${
        settings.highContrast
          ? 'bg-black border-4 border-yellow-400'
          : 'bg-white border-4 border-blue-500'
      } rounded-2xl p-6 shadow-2xl max-w-md`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <h3
        className={`font-bold text-lg mb-4 ${
          settings.highContrast ? 'text-yellow-400' : 'text-blue-600'
        }`}
      >
        ♿ Accessibility
      </h3>

      <div
        className="space-y-3"
        style={{
          fontSize: settings.fontSize === 'extra-large' ? '18px' : settings.fontSize === 'large' ? '16px' : '14px',
        }}
      >
        {/* Large Buttons */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.largeButtons}
            onChange={(e) => updateSetting('largeButtons', e.target.checked)}
            className="w-6 h-6"
          />
          <span className={settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}>
            📏 Large Buttons
          </span>
        </label>

        {/* High Contrast */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.highContrast}
            onChange={(e) => updateSetting('highContrast', e.target.checked)}
            className="w-6 h-6"
          />
          <span className={settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}>
            🔆 High Contrast
          </span>
        </label>

        {/* Slow Animations */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.slowAnimations}
            onChange={(e) => updateSetting('slowAnimations', e.target.checked)}
            className="w-6 h-6"
          />
          <span className={settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}>
            🐢 Slow Animations
          </span>
        </label>

        {/* Voice Guidance */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.voiceGuidance}
            onChange={(e) => updateSetting('voiceGuidance', e.target.checked)}
            className="w-6 h-6"
          />
          <span className={settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}>
            🎤 Voice Guide
          </span>
        </label>

        {/* No Clutter */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.noClutter}
            onChange={(e) => updateSetting('noClutter', e.target.checked)}
            className="w-6 h-6"
          />
          <span className={settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}>
            🎯 Simple Mode
          </span>
        </label>

        {/* Font Size Selector */}
        <div>
          <label className={`block mb-2 ${settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}`}>
            Text Size:
          </label>
          <select
            value={settings.fontSize}
            onChange={(e) => updateSetting('fontSize', e.target.value)}
            className={`w-full p-2 rounded-lg border-2 ${
              settings.highContrast
                ? 'bg-yellow-100 border-yellow-400'
                : 'bg-gray-100 border-gray-300'
            }`}
          >
            <option value="normal">Normal (14px)</option>
            <option value="large">Large (16px)</option>
            <option value="extra-large">Extra Large (18px)</option>
          </select>
        </div>

        {/* Animation Speed Selector */}
        <div>
          <label className={`block mb-2 ${settings.highContrast ? 'text-yellow-300' : 'text-gray-700'}`}>
            Animation Speed:
          </label>
          <select
            value={settings.animationSpeed}
            onChange={(e) => updateSetting('animationSpeed', e.target.value)}
            className={`w-full p-2 rounded-lg border-2 ${
              settings.highContrast
                ? 'bg-yellow-100 border-yellow-400'
                : 'bg-gray-100 border-gray-300'
            }`}
          >
            <option value="normal">Normal</option>
            <option value="slow">Slow</option>
            <option value="slowest">Slowest</option>
          </select>
        </div>
      </div>

      {/* Reset Button */}
      <Button
        onClick={reset}
        className={`w-full mt-4 ${
          settings.highContrast
            ? 'bg-yellow-400 text-black hover:bg-yellow-500'
            : 'bg-blue-500 text-white hover:bg-blue-600'
        } font-bold py-3 px-4 rounded-lg text-base`}
      >
        🔄 Reset
      </Button>
    </motion.div>
  );
};

// Helper to get animation duration based on settings
export const getAnimationDuration = (settings: AccessibilitySettings) => {
  if (settings.animationSpeed === 'slowest') return 2;
  if (settings.animationSpeed === 'slow') return 1.5;
  return 0.5;
};

// Helper to apply accessibility styles
export const getAccessibleButtonClass = (settings: AccessibilitySettings) => {
  let classes = 'rounded-2xl font-bold transition-all';

  if (settings.largeButtons) {
    classes += ' h-24 text-3xl px-8';
  } else {
    classes += ' h-16 text-xl px-6';
  }

  if (settings.highContrast) {
    classes += ' bg-black text-yellow-300 border-4 border-yellow-300';
  }

  return classes;
};

export default {
  AccessibilityProvider,
  useAccessibility,
  AccessibilityPanel,
  getAnimationDuration,
  getAccessibleButtonClass,
};
