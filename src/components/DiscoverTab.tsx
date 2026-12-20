import React from 'react';
import { Artist } from '../types';
import { Sparkles, Heart, X, Play, Pause, Flame } from 'lucide-react';

interface DiscoverTabProps {
  discoveryLoading: boolean;
  discoveryIndex: number;
  discoveryArtists: Artist[];
  fetchDiscoveryFeed: (loadMore?: boolean) => void;
  simulationMode: boolean;
  setSwipedArtistIds: React.Dispatch<React.SetStateAction<string[]>>;
  setDiscoveryIndex: React.Dispatch<React.SetStateAction<number>>;
  addLog: (text: string, type?: 'success' | 'error' | 'info') => void;
  currentTrackUrl: string | null;
  isPlaying: boolean;
  togglePlayTrack: (url: string, title: string) => void;
  handlePerformSwipeAction: (targetArtist: Artist, action: 'like' | 'skip') => void;
  isCurrentlyDragging: boolean;
  currentDragOffset: { x: number; y: number };
  swipeAnimation: 'like' | 'skip' | null;
  handleCardPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleCardPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleCardPointerUp: (e: React.PointerEvent<HTMLDivElement>, artist: Artist) => void;
  calculateCardTransform: () => React.CSSProperties;
}

export const DiscoverTab: React.FC<DiscoverTabProps> = ({
  discoveryLoading,
  discoveryIndex,
  discoveryArtists,
  fetchDiscoveryFeed,
  simulationMode,
  setSwipedArtistIds,
  setDiscoveryIndex,
  addLog,
  currentTrackUrl,
  isPlaying,
  togglePlayTrack,
  handlePerformSwipeAction,
  isCurrentlyDragging,
  currentDragOffset,
  swipeAnimation,
  handleCardPointerDown,
  handleCardPointerMove,
  handleCardPointerUp,
  calculateCardTransform,
}) => {
  if (discoveryLoading) {
    return (
      <div className="h-[420px] flex flex-col items-center justify-center space-y-3 bg-neutral-900 border border-neutral-850 rounded-3xl animate-in fade-in duration-200">
        <span className="w-8 h-8 border-3 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
        <p className="text-xs text-neutral-400">Ищем подходящих музыкантов вблизи...</p>
      </div>
    );
  }

  if (discoveryIndex >= discoveryArtists.length) {
    return (
      <div className="h-[420px] flex flex-col items-center justify-center p-6 text-center bg-neutral-900 border border-neutral-850 rounded-3xl space-y-4 relative overflow-hidden animate-in fade-in duration-200">
        <div className="p-3 bg-orange-600/10 text-orange-500 rounded-full border border-orange-500/20 animate-bounce">
          <Sparkles className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white mb-1">Вы просмотрели всех!</h3>
          <p className="text-xs text-neutral-400 max-w-xs mx-auto">
            Рекомендации на сегодня закончились. Попробуйте обновить список или изменить параметры в профиле.
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => fetchDiscoveryFeed(false)}
            className="text-xs px-4 py-2 bg-neutral-800 hover:bg-neutral-750 text-neutral-200 font-bold rounded-xl transition border border-neutral-700"
          >
            Загрузить заново
          </button>
          
          {simulationMode && (
            <button
              onClick={() => {
                localStorage.removeItem('scrapers_sim_liked_ids');
                localStorage.removeItem('scrapers_sim_skipped_ids');
                localStorage.removeItem('scrapers_sim_artists');
                localStorage.removeItem('scrapers_swiped_artist_ids');
                setSwipedArtistIds([]);
                setDiscoveryIndex(0);
                addLog("Симуляционная база сброшена для повторного просмотра", "success");
                setTimeout(() => {
                  fetchDiscoveryFeed(false);
                }, 50);
              }}
              className="text-xs px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition shadow-md shadow-orange-600/10"
            >
              Сбросить свайпы
            </button>
          )}
        </div>
      </div>
    );
  }

  const activeArtist = discoveryArtists[discoveryIndex];
  const dragX = currentDragOffset.x;

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 space-y-2.5">
      {/* Drag Card Stack Container with high-end physical deck layered depth */}
      <div className="flex-1 min-h-[380px] relative bg-neutral-950/20 p-1 rounded-3xl border border-neutral-850/50 flex flex-col justify-between">
        
        {/* Card depth background layers (drawn before the active card so they sit behind) */}
        {discoveryIndex + 2 < discoveryArtists.length && (
          <div className="absolute inset-x-3.5 top-3.5 bottom-1.5 bg-neutral-900/40 border border-neutral-850 rounded-3xl translate-y-3.5 scale-[0.94] opacity-25 pointer-events-none transform-gpu transition-all duration-300" />
        )}
        {discoveryIndex + 1 < discoveryArtists.length && (
          <div className="absolute inset-x-2 top-2 bottom-1 bg-neutral-900/80 border border-neutral-800 rounded-3xl translate-y-1.5 scale-[0.97] opacity-65 pointer-events-none transform-gpu transition-all duration-300" />
        )}

        {/* Interactive Drag Tinder Card */}
        <div
          onPointerDown={handleCardPointerDown}
          onPointerMove={handleCardPointerMove}
          onPointerUp={(e) => handleCardPointerUp(e, activeArtist)}
          style={calculateCardTransform()}
          className={`flex-1 min-h-0 bg-neutral-900 border-2 select-none touch-none border-neutral-850 rounded-[22px] overflow-hidden shadow-2xl relative cursor-grab active:cursor-grabbing transform-gpu transition-shadow duration-150 flex flex-col justify-between ${
            isCurrentlyDragging ? 'shadow-orange-500/5 border-neutral-700' : 'hover:border-neutral-700'
          }`}
          id="active_tinder_gesture_card"
        >
          {/* 1. Genres Badge Row at the very top overlay */}
          <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap gap-1">
            {activeArtist.Genres && activeArtist.Genres.length > 0 ? (
              activeArtist.Genres.map((g) => (
                <span
                  key={g.ID}
                  className="px-2.5 py-0.5 text-[9px] uppercase font-bold tracking-wider text-white bg-gradient-to-r from-orange-600 to-amber-600 rounded-md shadow-md animate-in fade-in"
                >
                  {g.Name}
                </span>
              ))
            ) : (
              <span className="px-1.5 py-0.5 text-[8px] uppercase font-mono tracking-wider text-neutral-300 bg-neutral-950/80 rounded border border-neutral-700">
                Без жанра
              </span>
            )}
          </div>

          {/* Action drag feedback elements */}
          {dragX > 30 && (
            <div 
              style={{ opacity: Math.min(1, (dragX - 30) / 100) }} 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-gradient-to-tr from-orange-500 to-amber-500 text-white p-5 rounded-full border-4 border-white shadow-2xl animate-in zoom-in-50 duration-75 animate-pulse"
            >
              <Heart className="w-14 h-14 fill-current text-white" />
            </div>
          )}
          {dragX < -30 && (
            <div 
              style={{ opacity: Math.min(1, (-dragX - 30) / 100) }} 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-black/80 text-red-500 p-5 rounded-full border-4 border-red-500 shadow-2xl animate-in zoom-in-50 duration-75 animate-pulse"
            >
              <X className="w-14 h-14 stroke-[2.5px]" />
            </div>
          )}

          {/* Photo preview (slightly smaller and highly fluid to ensure zero overflow) */}
          <div className="relative flex-1 min-h-0 bg-neutral-950">
            <img
              src={activeArtist.AvatarURL || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80"}
              alt={activeArtist.Nickname}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500"
            />
            {/* Gradient fog on image details bottom */}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-neutral-900 to-transparent" />
            
            {/* Small Play action icon floating over image */}
            {activeArtist.AudioURL && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlayTrack(activeArtist.AudioURL, activeArtist.Nickname);
                }}
                className="absolute bottom-2.5 right-2.5 p-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition shadow-lg hover:scale-105 active:scale-95 duration-100 z-30 flex items-center justify-center"
              >
                {isPlaying && currentTrackUrl === activeArtist.AudioURL ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
              </button>
            )}
          </div>

          {/* Card bottom details with visual enhancement */}
          <div className="p-4 bg-gradient-to-b from-neutral-900 to-neutral-950 border-t border-neutral-850 shrink-0 select-none">
            <div className="flex items-center gap-1.5 mb-11">
              <h3 className="text-lg sm:text-xl font-extrabold font-display text-white leading-tight">
                {activeArtist.Nickname}
              </h3>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20 uppercase font-mono tracking-wider animate-pulse">
                PRO
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-neutral-300 leading-relaxed line-clamp-3">
              {activeArtist.Description || 'Описание отсутствует.'}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive tactile button triggers */}
      <div className="flex items-center justify-center space-x-2.5 mt-1 pb-1 shrink-0">
        <button
          onClick={() => handlePerformSwipeAction(activeArtist, 'skip')}
          className="p-2.5 rounded-full bg-neutral-900 hover:bg-neutral-850 transition text-red-500 border border-neutral-850 hover:border-red-500/20 shadow-md active:scale-90 flex items-center justify-center"
          title="Пропустить анкету (Свайп влево)"
        >
          <X className="w-4.5 h-4.5" />
        </button>
        
        <button
          onClick={() => handlePerformSwipeAction(activeArtist, 'like')}
          className="p-2.5 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white transition shadow-md shadow-orange-600/10 active:scale-90 flex items-center justify-center"
          title="Поставить Лайк (Свайп вправо)"
        >
          <Heart className="w-4.5 h-4.5 fill-current" />
        </button>
      </div>
    </div>
  );
};
