import React, { useState } from 'react';
import { AvatarArt } from '../art/Mascots';
import { getTotalStars } from '../engine/storage';
import type { AvatarId, ChildProfile } from '../types/game';

interface ProfileSelectorProps {
  profiles: ChildProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (nameAr: string, avatar: AvatarId) => void;
  onBack: () => void;
}

const AVATARS: { id: AvatarId; labelAr: string }[] = [
  { id: 'fox', labelAr: 'لبيب الثعلب' },
  { id: 'owl', labelAr: 'نجمة البومة' },
  { id: 'lion', labelAr: 'أسد الشجاع' },
  { id: 'rabbit', labelAr: 'أرنوب السريع' },
  { id: 'butterfly', labelAr: 'فراشة الربيع' },
  { id: 'dolphin', labelAr: 'دلفين البحر' },
];

export const ProfileSelectorScreen: React.FC<ProfileSelectorProps> = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onCreateProfile,
  onBack,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>('lion');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateProfile(nameInput.trim() || 'بطل جديد', selectedAvatar);
    setNameInput('');
  };

  return (
    <div className="screen sub-screen" data-testid="screen-profiles">
      <header className="sub-header">
        <button type="button" className="btn-back" onClick={onBack}>
          رجوع
        </button>
        <h2>اختر ملف المغامر</h2>
        <div className="header-spacer" />
      </header>

      <div className="profiles-grid">
        {profiles.map((p) => {
          const isActive = p.id === activeProfileId;
          const stars = getTotalStars(p);
          const completedCount = Object.values(p.levels).filter((l) => l.completed).length;
          return (
            <button
              key={p.id}
              type="button"
              className={`profile-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectProfile(p.id)}
              data-testid={`profile-card-${p.id}`}
            >
              <AvatarArt avatar={p.avatar} size={76} />
              <strong>{p.nameAr}</strong>
              <span>★ {stars} نجمة • {completedCount}/50 مرحلة</span>
              {isActive && <span className="active-pill">المغامر الحالي</span>}
            </button>
          );
        })}
      </div>

      <form className="new-profile-box" onSubmit={handleCreate}>
        <h3>إضافة مغامر جديد (دون تسجيل أو كلمة مرور)</h3>
        <div className="avatar-picker">
          {AVATARS.map((av) => (
            <button
              key={av.id}
              type="button"
              className={`avatar-opt ${selectedAvatar === av.id ? 'selected' : ''}`}
              onClick={() => setSelectedAvatar(av.id)}
            >
              <AvatarArt avatar={av.id} size={52} />
              <span>{av.labelAr}</span>
            </button>
          ))}
        </div>

        <div className="create-row">
          <input
            type="text"
            className="kid-input"
            placeholder="اسم البطل (اختياري)..."
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={20}
            data-testid="input-profile-name"
          />
          <button type="submit" className="btn-primary" data-testid="btn-create-profile">
            ابدأ اللعب
          </button>
        </div>
      </form>
    </div>
  );
};
