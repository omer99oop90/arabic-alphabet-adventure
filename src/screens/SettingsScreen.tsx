import React from 'react';
import { audioManager } from '../engine/audioManager';
import type { AudioSettings } from '../types/game';

interface SettingsScreenProps {
  settings: AudioSettings;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onChange: (next: AudioSettings) => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  canInstallPwa,
  onInstallPwa,
  onChange,
  onBack,
}) => {
  const update = (patch: Partial<AudioSettings>) => {
    const next = { ...settings, ...patch };
    onChange(next);
  };

  return (
    <div className="screen sub-screen" data-testid="screen-settings">
      <header className="sub-header">
        <button type="button" className="btn-back" onClick={onBack}>
          رجوع
        </button>
        <h2>إعدادات الصوت واللعبة</h2>
        <div className="header-spacer" />
      </header>

      <div className="settings-panel">
        <div className="setting-row">
          <div className="setting-info">
            <strong>صوت النطق والتعليمات</strong>
            <span>نطق الحروف والكلمات باللغة العربية الفصحى</span>
          </div>
          <label className="switch-label">
            <input
              type="checkbox"
              checked={settings.voiceEnabled}
              onChange={(e) => update({ voiceEnabled: e.target.checked })}
            />
            <span>{settings.voiceEnabled ? 'مفعل' : 'مغلق'}</span>
          </label>
        </div>

        <div className="setting-slider-row">
          <span>مستوى صوت النطق ({Math.round(settings.voiceVolume * 100)}%)</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.voiceVolume}
            onChange={(e) => update({ voiceVolume: Number(e.target.value) })}
          />
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong>سرعة النطق</strong>
            <span>يمكن إبطاء النطق للأطفال المبتدئين</span>
          </div>
          <div className="rate-pills">
            {[
              { val: 0.85, label: 'بطيء' },
              { val: 1.0, label: 'طبيعي' },
              { val: 1.1, label: 'سريع' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                className={`btn-chip ${settings.speechRate === opt.val ? 'active-chip' : ''}`}
                onClick={() => {
                  update({ speechRate: opt.val });
                  window.setTimeout(() => audioManager.playFeedback('welcome'), 50);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <hr className="setting-divider" />

        <div className="setting-row">
          <div className="setting-info">
            <strong>المؤثرات الصوتية</strong>
            <span>أصوات البالونات والنجاح والقطار</span>
          </div>
          <label className="switch-label">
            <input
              type="checkbox"
              checked={settings.sfxEnabled}
              onChange={(e) => update({ sfxEnabled: e.target.checked })}
            />
            <span>{settings.sfxEnabled ? 'مفعل' : 'مغلق'}</span>
          </label>
        </div>

        <div className="setting-slider-row">
          <span>مستوى المؤثرات ({Math.round(settings.sfxVolume * 100)}%)</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.sfxVolume}
            onChange={(e) => update({ sfxVolume: Number(e.target.value) })}
          />
        </div>

        <div className="setting-row">
          <div className="setting-info">
            <strong>الموسيقى الهادئة</strong>
            <span>موسيقى لطيفة في الخلفية قابلة للإيقاف</span>
          </div>
          <label className="switch-label">
            <input
              type="checkbox"
              checked={settings.musicEnabled}
              onChange={(e) => update({ musicEnabled: e.target.checked })}
            />
            <span>{settings.musicEnabled ? 'مفعل' : 'مغلق'}</span>
          </label>
        </div>

        <div className="setting-slider-row">
          <span>مستوى الموسيقى ({Math.round(settings.musicVolume * 100)}%)</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.musicVolume}
            onChange={(e) => update({ musicVolume: Number(e.target.value) })}
          />
        </div>

        <hr className="setting-divider" />

        <div className="setting-row">
          <div className="setting-info">
            <strong>التلميحات التدريجية اللطيفة</strong>
            <span>تساعد الطفل بتلميح مرئي عند التكرار دون إحباط</span>
          </div>
          <label className="switch-label">
            <input
              type="checkbox"
              checked={settings.gentleHints}
              onChange={(e) => update({ gentleHints: e.target.checked })}
            />
            <span>{settings.gentleHints ? 'مفعل' : 'مغلق'}</span>
          </label>
        </div>

        {canInstallPwa && (
          <div className="setting-row">
            <div className="setting-info">
              <strong>تثبيت اللعبة على الجهاز</strong>
              <span>لتعمل بسهولة كالتطبيقات وبدون اتصال بالإنترنت</span>
            </div>
            <button type="button" className="btn-primary" onClick={onInstallPwa}>
              تثبيت الآن
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
