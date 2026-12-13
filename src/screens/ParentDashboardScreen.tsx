import React, { useState } from 'react';
import { LETTERS, LETTER_BY_ID } from '../data/letters';
import {
  getSkillPillarSummary,
  getTopConfusionPairs,
  getWeakLetters,
} from '../engine/adaptiveEngine';
import { getTotalStars } from '../engine/storage';
import type { ChildProfile, SkillPillar } from '../types/game';

interface ParentDashboardProps {
  profile: ChildProfile;
  onStartAdaptivePractice: (weakLetterIds: string[]) => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
  onResetProfile: () => void;
  onBack: () => void;
}

export const ParentDashboardScreen: React.FC<ParentDashboardProps> = ({
  profile,
  onStartAdaptivePractice,
  onExportBackup,
  onImportBackup,
  onResetProfile,
  onBack,
}) => {
  const [unlockedGate, setUnlockedGate] = useState(false);
  const [gateAnswer, setGateAnswer] = useState('');
  const [gateError, setGateError] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!unlockedGate) {
    return (
      <div className="screen sub-screen" data-testid="screen-parent-gate">
        <header className="sub-header">
          <button type="button" className="btn-back" onClick={onBack}>
            رجوع
          </button>
          <h2>بوابة ولي الأمر</h2>
          <div className="header-spacer" />
        </header>

        <form
          className="parent-gate-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (gateAnswer.trim() === '7' || gateAnswer.trim() === '٧') {
              setUnlockedGate(true);
              setGateError(false);
            } else {
              setGateError(true);
            }
          }}
        >
          <h3>للكبار فقط</h3>
          <p>يرجى الإجابة للتحقق والدخول إلى لوحة متابعة تقدم الطفل:</p>
          <div className="gate-math">٣ + ٤ = ؟</div>
          <input
            type="text"
            inputMode="numeric"
            className="kid-input"
            value={gateAnswer}
            onChange={(e) => setGateAnswer(e.target.value)}
            placeholder="أدخل الناتج (7)"
            data-testid="input-parent-gate"
          />
          {gateError && <span className="gate-error">يرجى المحاولة مرة أخرى (٣ + ٤ = ٧)</span>}
          <button type="submit" className="btn-primary" data-testid="btn-unlock-parent">
            دخول للوحة المتابعة
          </button>
        </form>
      </div>
    );
  }

  const weakLetters = getWeakLetters(profile);
  const confusionPairs = getTopConfusionPairs(profile);
  const skills = getSkillPillarSummary(profile);
  const totalStars = getTotalStars(profile);
  const completedLevels = Object.values(profile.levels).filter((l) => l.completed).length;
  const masteredLetters = Object.values(profile.letterStats).filter(
    (s) => s.status === 'mastered'
  ).length;
  const minutesPlayed = Math.max(1, Math.round(profile.totalPlayTimeMs / 60000));

  const handleDownloadJson = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arabic-alphabet-backup-${profile.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('تم تنزيل نسخة احتياطية من التقدم.');
  };

  const handleUploadJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result ?? ''));
      setStatusMsg(ok ? 'تم استيراد التقدم بنجاح!' : 'تعذر قراءة ملف النسخة الاحتياطية.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="screen sub-screen" data-testid="screen-parent">
      <header className="sub-header">
        <button type="button" className="btn-back" onClick={onBack}>
          رجوع
        </button>
        <h2>لوحة متابعة ولي الأمر — {profile.nameAr}</h2>
        <div className="header-spacer" />
      </header>

      <div className="parent-grid">
        <section className="parent-kpi-row">
          <div className="kpi-card">
            <strong>{masteredLetters} / 28</strong>
            <span>حروف مُتقنة تماماً</span>
          </div>
          <div className="kpi-card">
            <strong>{completedLevels} / 50</strong>
            <span>مراحل مكتملة</span>
          </div>
          <div className="kpi-card">
            <strong>{totalStars} / 150</strong>
            <span>مجموع النجوم</span>
          </div>
          <div className="kpi-card">
            <strong>{minutesPlayed} د</strong>
            <span>وقت التعلم الفعلي</span>
          </div>
        </section>

        <section className="parent-card">
          <h3>تحليل المهارات الخمس</h3>
          <div className="skills-bars">
            {(Object.keys(skills) as SkillPillar[]).map((pillar) => (
              <div key={pillar} className="skill-bar-row">
                <div className="skill-bar-head">
                  <span>{skills[pillar].labelAr}</span>
                  <span>{skills[pillar].percent}% ({skills[pillar].practicedCount} حرف)</span>
                </div>
                <div className="skill-track">
                  <div className="skill-fill" style={{ width: `${skills[pillar].percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="parent-card">
          <h3>التشخيص الذكي: الحروف التي تحتاج تدريباً</h3>
          {weakLetters.length === 0 ? (
            <p className="empty-diag">لا توجد حروف متعثرة مسجلة بعد — استمر في اللعب!</p>
          ) : (
            <div className="weak-list">
              {weakLetters.slice(0, 8).map((st) => {
                const def = LETTER_BY_ID[st.letterId];
                const acc = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
                return (
                  <div key={st.letterId} className="weak-pill">
                    <span className="arabic-glyph">{def?.char}</span>
                    <div>
                      <strong>{def?.nameAr}</strong>
                      <small>دقة {acc}% • أخطاء: {st.errors}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {confusionPairs.length > 0 && (
            <div className="confusion-box">
              <h4>الخلط المتكرر بين الحروف المتشابهة:</h4>
              <ul>
                {confusionPairs.map((pair, idx) => (
                  <li key={idx}>
                    يخلط بين <strong>{LETTER_BY_ID[pair.targetId]?.char}</strong> و{' '}
                    <strong>{LETTER_BY_ID[pair.confusedWithId]?.char}</strong> ({pair.count} مرات)
                  </li>
                ))}
              </ul>
            </div>
          )}

          {weakLetters.length > 0 && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => onStartAdaptivePractice(weakLetters.slice(0, 6).map((w) => w.letterId))}
            >
              تشغيل تمرين ذكي مخصص للحروف الصعبة
            </button>
          )}
        </section>

        <section className="parent-card parent-card-wide">
          <h3>خريطة أداء الحروف الـ ٢٨ التفصيلية</h3>
          <div className="parent-heatmap">
            {LETTERS.map((l) => {
              const st = profile.letterStats[l.id];
              const acc = st && st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : 0;
              const avgSec =
                st && st.attempts > 0 ? (st.totalResponseMs / st.attempts / 1000).toFixed(1) : '—';
              return (
                <div key={l.id} className={`heatmap-cell status-${st?.status ?? 'unseen'}`}>
                  <span className="arabic-glyph">{l.char}</span>
                  <small>{st?.attempts ? `${acc}%` : 'جديد'}</small>
                  <small>{avgSec}ث</small>
                </div>
              );
            })}
          </div>
        </section>

        <section className="parent-card parent-card-wide">
          <h3>النسخ الاحتياطي وإدارة البيانات</h3>
          <div className="backup-actions">
            <button type="button" className="btn-secondary" onClick={handleDownloadJson}>
              تصدير التقدم (JSON)
            </button>
            <label className="btn-chip upload-label">
              استيراد نسخة احتياطية
              <input type="file" accept="application/json" hidden onChange={handleUploadJson} />
            </label>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                onResetProfile();
                setStatusMsg('تمت إعادة تعيين تقدم هذا الملف.');
              }}
            >
              إعادة تعيين التقدم
            </button>
          </div>
          {statusMsg && <p className="status-toast">{statusMsg}</p>}
        </section>
      </div>
    </div>
  );
};
