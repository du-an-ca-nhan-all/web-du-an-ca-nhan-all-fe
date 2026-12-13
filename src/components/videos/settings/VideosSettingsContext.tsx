import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_VIDEOS_SETTINGS,
  loadVideosManageSettings,
  saveVideosManageSettings,
  type VideoImageDisplayMode,
  type VideosManageSettings,
} from './videosDisplaySettings';

interface VideosSettingsContextValue {
  settings: VideosManageSettings;
  setImageDisplayMode: (mode: VideoImageDisplayMode) => void;
  setCustomFakeImageUrl: (url: string) => void;
  toggleImageDisplayMode: () => void;
  resetSettings: () => void;
}

const VideosSettingsContext = createContext<VideosSettingsContextValue>({
  settings: DEFAULT_VIDEOS_SETTINGS,
  setImageDisplayMode: () => undefined,
  setCustomFakeImageUrl: () => undefined,
  toggleImageDisplayMode: () => undefined,
  resetSettings: () => undefined,
});

export function VideosSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<VideosManageSettings>(() =>
    loadVideosManageSettings()
  );

  useEffect(() => {
    saveVideosManageSettings(settings);
  }, [settings]);

  const setImageDisplayMode = useCallback((mode: VideoImageDisplayMode) => {
    setSettings((prev) => (prev.imageDisplayMode === mode ? prev : { ...prev, imageDisplayMode: mode }));
  }, []);

  const setCustomFakeImageUrl = useCallback((url: string) => {
    setSettings((prev) => (prev.customFakeImageUrl === url ? prev : { ...prev, customFakeImageUrl: url }));
  }, []);

  const toggleImageDisplayMode = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      imageDisplayMode: prev.imageDisplayMode === 'fake' ? 'original' : 'fake',
    }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_VIDEOS_SETTINGS);
  }, []);

  const value = useMemo<VideosSettingsContextValue>(
    () => ({
      settings,
      setImageDisplayMode,
      setCustomFakeImageUrl,
      toggleImageDisplayMode,
      resetSettings,
    }),
    [settings, setImageDisplayMode, setCustomFakeImageUrl, toggleImageDisplayMode, resetSettings]
  );

  return (
    <VideosSettingsContext.Provider value={value}>
      {children}
    </VideosSettingsContext.Provider>
  );
}

export function useVideosSettings(): VideosSettingsContextValue {
  return useContext(VideosSettingsContext);
}
