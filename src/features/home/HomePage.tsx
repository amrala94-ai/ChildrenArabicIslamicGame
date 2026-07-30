import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfileStore } from '@/stores/profileStore';
import { AVATAR_OPTIONS } from '@/services/profiles/types';
import { Button } from '@/components/ui';
import { UserPlus, Play, Shuffle } from 'lucide-react';
import { CATEGORY_META } from '@/lib/constants';

export default function HomePage() {
  const navigate = useNavigate();
  const { profiles, activeProfileId, addProfile, setActiveProfile } = useProfileStore();
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState(AVATAR_OPTIONS[0].id);

  const activeProfile = profiles.find((p) => p.id === activeProfileId);

  const handleAddProfile = () => {
    if (newName.trim()) {
      addProfile(newName.trim(), newAvatar);
      setNewName('');
      setNewAvatar(AVATAR_OPTIONS[0].id);
      setShowAddProfile(false);
    }
  };

  // No profiles yet — show profile creation
  if (profiles.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="text-6xl mb-4">🌟</div>
        <h1 className="text-3xl font-extrabold text-ink mb-2">تعلم العربية</h1>
        <p className="text-lg text-ink/50 mb-6">!مرحباً بك في رحلة تعلم اللغة العربية</p>

        {showAddProfile ? (
          <div className="bg-white rounded-card p-6 shadow-sm w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4">أضف طفلاً</h2>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم الطفل"
              className="w-full px-4 py-3 rounded-xl border-2 border-cloud text-right mb-4 text-lg focus:border-honey outline-none transition-colors"
              dir="rtl"
            />
            <p className="text-sm text-ink/50 mb-2">اختر شخصية:</p>
            <div className="grid grid-cols-6 gap-2 mb-4">
              {AVATAR_OPTIONS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setNewAvatar(a.id)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
                    newAvatar === a.id
                      ? 'bg-honey/20 ring-2 ring-honey scale-110'
                      : 'bg-cloud hover:bg-honey/10'
                  }`}
                >
                  {a.emoji}
                </button>
              ))}
            </div>
            <Button onClick={handleAddProfile} disabled={!newName.trim()} className="w-full">
              <UserPlus className="w-5 h-5" />
              ابدأ التعلم
            </Button>
          </div>
        ) : (
          <Button onClick={() => setShowAddProfile(true)} size="lg">
            <UserPlus className="w-5 h-5" />
            أضف طفلاً للبدء
          </Button>
        )}
      </div>
    );
  }

  // Has profiles — show main menu
  return (
    <div className="min-h-screen p-6">
      {/* Profile Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <span className="text-3xl">
            {AVATAR_OPTIONS.find((a) => a.id === activeProfile?.avatarId)?.emoji ?? '⭐'}
          </span>
          <div>
            <p className="text-lg font-bold text-ink">{activeProfile?.name}</p>
            <p className="text-sm text-ink/40">
              {activeProfile?.totalStars ?? 0} نجمة
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          {profiles.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveProfile(p.id)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
                p.id === activeProfileId
                  ? 'bg-honey/20 ring-2 ring-honey'
                  : 'bg-cloud opacity-60 hover:opacity-100'
              }`}
              title={p.name}
            >
              {AVATAR_OPTIONS.find((a) => a.id === p.avatarId)?.emoji ?? '⭐'}
            </button>
          ))}
          <button
            onClick={() => setShowAddProfile(true)}
            className="w-12 h-12 rounded-xl bg-cloud flex items-center justify-center text-xl hover:bg-honey/10 transition-all"
          >
            <UserPlus className="w-5 h-5 text-ink/40" />
          </button>
        </div>
      </div>

      {/* Add Profile Modal */}
      {showAddProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 backdrop-blur-sm">
          <div className="bg-white rounded-card p-6 shadow-xl max-w-sm w-full mx-4">
            <h2 className="text-xl font-bold mb-4">أضف طفلاً جديداً</h2>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم الطفل"
              className="w-full px-4 py-3 rounded-xl border-2 border-cloud text-right mb-4 text-lg focus:border-honey outline-none transition-colors"
              dir="rtl"
            />
            <div className="grid grid-cols-6 gap-2 mb-4">
              {AVATAR_OPTIONS.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setNewAvatar(a.id)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all ${
                    newAvatar === a.id
                      ? 'bg-honey/20 ring-2 ring-honey scale-110'
                      : 'bg-cloud hover:bg-honey/10'
                  }`}
                >
                  {a.emoji}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddProfile} disabled={!newName.trim()} className="flex-1">
                إضافة
              </Button>
              <Button variant="ghost" onClick={() => setShowAddProfile(false)}>
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl font-extrabold text-ink mb-4 text-center">
        !هيا نتعلم العربية
      </h1>

      {/* Randomizer Button */}
      <div className="max-w-md mx-auto mb-6">
        <button
          onClick={() => navigate('/play/random-mix')}
          className="w-full bg-gradient-to-r from-coral via-berry to-ocean text-white rounded-card p-5 shadow-md hover:shadow-lg hover:-translate-y-1 transition-all text-center cursor-pointer"
        >
          <div className="flex items-center justify-center gap-3">
            <Shuffle className="w-7 h-7" />
            <span className="text-xl font-extrabold">اللعبة العشوائية</span>
          </div>
          <p className="text-sm opacity-80 mt-1">أسئلة متنوعة من جميع الألعاب!</p>
        </button>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
        {(Object.keys(CATEGORY_META) as Array<keyof typeof CATEGORY_META>).map((key) => {
          const meta = CATEGORY_META[key];
          const emoji =
            key === 'letters' ? '📚' :
            key === 'numbers' ? '🔢' :
            key === 'words-saying' ? '🎤' :
            key === 'words-hearing' ? '👂' :
            key === 'reading' ? '📖' : '🕌';
          return (
            <button
              key={key}
              onClick={() => navigate(`/categories/${key}`)}
              className="bg-white rounded-card p-5 shadow-sm border border-cloud/50 hover:shadow-md hover:-translate-y-1 transition-all text-center cursor-pointer"
            >
              <div className="text-4xl mb-2">{emoji}</div>
              <h3 className="text-base font-bold text-ink">{meta.title}</h3>
            </button>
          );
        })}
      </div>

      {/* Progress Button */}
      <div className="text-center mt-6">
        <Button variant="ghost" onClick={() => navigate('/progress')}>
          <Play className="w-4 h-4" />
          تقدم {activeProfile?.name}
        </Button>
      </div>
    </div>
  );
}
