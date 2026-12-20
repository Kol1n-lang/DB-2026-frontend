import React from 'react';
import { Radio, X, CheckCircle, Music, Play, Sparkles, ChevronRight, Check, Flame } from 'lucide-react';

interface OnboardingProps {
  onboardingIndex: number;
  setOnboardingIndex: React.Dispatch<React.SetStateAction<number>>;
  onboardingTutorialSwipped: 'left' | 'right' | null;
  setOnboardingTutorialSwipped: React.Dispatch<React.SetStateAction<'left' | 'right' | null>>;
  handleApplyOnboardingCompleted: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({
  onboardingIndex,
  setOnboardingIndex,
  onboardingTutorialSwipped,
  setOnboardingTutorialSwipped,
  handleApplyOnboardingCompleted,
}) => {
  const playInteractiveOnboardingSwipe = (action: 'left' | 'right') => {
    setOnboardingTutorialSwipped(action);
    setTimeout(() => {
      setOnboardingTutorialSwipped(null);
    }, 1500);
  };

  return (
    <div className="w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-250">
      {/* SoundCloud style accent bar style line */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600" />
      
      <div className="flex justify-between items-center mb-6">
        <span className="text-xs font-mono font-bold text-orange-500">ИНСТРУКЦИЯ (ШАГ {onboardingIndex + 1}/3)</span>
        <button 
          onClick={handleApplyOnboardingCompleted} 
          className="text-xs text-neutral-400 hover:text-white underline transition"
        >
          Пропустить
        </button>
      </div>

      {/* Slide content selector */}
      <div className="min-h-[350px] flex flex-col justify-between">
        {onboardingIndex === 0 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-orange-500/10 text-orange-500 rounded-2xl">
                <Radio className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-neutral-100">Интуитивные свайпы</h3>
                <p className="text-xs text-neutral-400">Изучайте анкеты местных музыкантов легким движением</p>
              </div>
            </div>

            {/* Interactive Tactile Mock Card in Instructor */}
            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 text-center relative overflow-hidden my-3">
              <div className="absolute top-2 left-2 px-2 py-0.5 bg-orange-600 text-[9px] uppercase font-bold text-white rounded-md">
                Techno
              </div>
              <div className="w-16 h-16 bg-neutral-800 rounded-full mx-auto mb-2 flex items-center justify-center border-2 border-orange-500">
                <Flame className="w-8 h-8 text-orange-500 animate-pulse" />
              </div>
              <h4 className="text-sm font-semibold mb-1">Сэмпл Музыкант</h4>
              <p className="text-[11px] text-neutral-400 px-2 line-clamp-2">Протестируйте жест, свайпнув эту мини-карточку вправо или влево прямо сейчас!</p>

              <div className="flex justify-center space-x-4 mt-3">
                <button 
                  onClick={() => playInteractiveOnboardingSwipe('left')}
                  className="p-1 px-3 bg-red-900/40 text-red-300 text-[10px] font-bold rounded-lg border border-red-700/50 hover:bg-red-800/40"
                >
                  ❌ Скип пример
                </button>
                <button 
                  onClick={() => playInteractiveOnboardingSwipe('right')}
                  className="p-1 px-3 bg-emerald-990/40 text-emerald-300 text-[10px] font-bold rounded-lg border border-emerald-700/50 hover:bg-emerald-800/40"
                >
                  ❤️ Лайк пример
                </button>
              </div>

              {/* Drag interactive micro states output */}
              {onboardingTutorialSwipped === 'right' && (
                <div className="absolute inset-0 bg-emerald-950/95 flex flex-col items-center justify-center text-emerald-300 animate-in fade-in zoom-in-105 duration-100">
                  <CheckCircle className="w-8 h-8 mb-1" />
                  <span className="text-xs font-bold text-white">ВЫ ЛАЙКНУЛИ!</span>
                  <span className="text-[10px] text-emerald-400">Свайп направо отправляет Лайк</span>
                </div>
              )}
              {onboardingTutorialSwipped === 'left' && (
                <div className="absolute inset-0 bg-red-950/95 flex flex-col items-center justify-center text-red-300 animate-in fade-in zoom-in-105 duration-100">
                  <X className="w-8 h-8 mb-1" />
                  <span className="text-xs font-bold text-white">ВЫ ПРОПУСТИЛИ!</span>
                  <span className="text-[10px] text-red-400">Свайп налево пропускает анкету</span>
                </div>
              )}
            </div>

            <p className="text-xs text-neutral-450 leading-relaxed">
              Каждая карточка содержит реальную музыку автора. Жанры всегда отображаются <strong className="text-orange-400">сверху анкеты</strong>, так проще сразу понять стилистику человека!
            </p>
          </div>
        )}

        {onboardingIndex === 1 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-orange-500/10 text-orange-500 rounded-2xl">
                <Music className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-neutral-100">Продвинутый плеер</h3>
                <p className="text-xs text-neutral-400">Слушайте треки с полноценным управлением</p>
              </div>
            </div>

            <div className="py-2.5 px-4 bg-neutral-950 rounded-2xl border border-neutral-800 text-center">
              <p className="text-xs text-neutral-400 mb-2">Наш плеер имеет встроенные кнопки перемотки на 10 секунд:</p>
              <div className="flex items-center justify-center space-x-3 my-2">
                <div className="p-2 bg-neutral-800 text-neutral-400 text-xs rounded-xl font-bold font-mono">
                  -10с
                </div>
                <div className="p-3 bg-orange-600 text-white rounded-full">
                  <Play className="w-5 h-5 fill-current" />
                </div>
                <div className="p-2 bg-neutral-800 text-neutral-400 text-xs rounded-xl font-bold font-mono">
                  +10с
                </div>
              </div>
              <span className="text-[10px] text-neutral-500 font-mono">Управляйте проигрыванием треков незамедлительно</span>
            </div>

            <p className="text-xs text-neutral-450 leading-relaxed">
              Никаких безликих анкет! Каждому артисту в нашей экосистеме настоятельно рекомендуется привязать свою музыкальную демку.
            </p>
          </div>
        )}

        {onboardingIndex === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-orange-500/10 text-orange-500 rounded-2xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-neutral-100">Исполнитель или слушатель?</h3>
                <p className="text-xs text-neutral-400">Занимайте любую сторону или обе сразу</p>
              </div>
            </div>

            <div className="p-3 bg-neutral-950 rounded-2xl border border-neutral-800 space-y-2">
              <div className="flex items-center space-x-2 text-xs text-neutral-300">
                <div className="w-5 h-5 bg-orange-500/20 text-orange-400 rounded-full flex items-center justify-center font-bold font-mono">1</div>
                <span>Просматривайте ленту и находите коллаборации</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-neutral-300">
                <div className="w-5 h-5 bg-orange-500/20 text-orange-400 rounded-full flex items-center justify-center font-bold font-mono">2</div>
                <span>Публикуйте новости с изображениями и треками</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-neutral-300">
                <div className="w-5 h-5 bg-orange-500/20 text-orange-400 rounded-full flex items-center justify-center font-bold font-mono">3</div>
                <span>Создайте свою анкету исполнителя за пару кликов</span>
              </div>
            </div>

            <p className="text-xs text-neutral-450 leading-relaxed">
              Нажав кнопку «Продолжить», вы мгновенно переместитесь на экран авторизации, где сможете войти под своим аккаунтом или создать новый!
            </p>
          </div>
        )}

        {/* Back & Forward Button controls */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-neutral-800">
          <button
            onClick={() => setOnboardingIndex(prev => Math.max(0, prev - 1))}
            disabled={onboardingIndex === 0}
            className={`text-xs px-2.5 py-1.5 rounded-lg border transition ${
              onboardingIndex === 0 
                ? 'border-transparent text-neutral-600 cursor-not-allowed' 
                : 'border-neutral-800 hover:bg-neutral-800 text-neutral-300'
            }`}
          >
            Назад
          </button>

          {onboardingIndex < 2 ? (
            <button
              onClick={() => setOnboardingIndex(prev => Math.min(2, prev + 1))}
              className="bg-orange-600 hover:bg-orange-500 text-xs px-4 py-2 rounded-xl text-white font-bold transition flex items-center space-x-1"
            >
              <span>Далее</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleApplyOnboardingCompleted}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-xs px-5 py-2 rounded-xl text-white font-bold transition-all shadow-md shadow-orange-600/30 font-display flex items-center space-x-1"
            >
              <span>Начать Использование</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
