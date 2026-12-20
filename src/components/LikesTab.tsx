import React from 'react';
import { Artist, UserProfile } from '../types';
import {Play, Pause, HeartOff} from 'lucide-react';

interface LikesTabProps {
  likesSubTab: 'liked' | 'liked-me';
  setLikesSubTab: React.Dispatch<React.SetStateAction<'liked' | 'liked-me'>>;
  myLikes: Artist[];
  likedMe: UserProfile[];
  likesLoading: boolean;
  setActiveTab: (tab: 'discover' | 'news' | 'likes' | 'profile') => void;
  togglePlayTrack: (url: string, title: string) => void;
  isPlaying: boolean;
  currentTrackUrl: string | null;
  handleRemoveLike: (artistId: string) => void;
}

export const LikesTab: React.FC<LikesTabProps> = ({
  likesSubTab,
  setLikesSubTab,
  myLikes,
  likedMe,
  likesLoading,
  setActiveTab,
  togglePlayTrack,
  isPlaying,
  currentTrackUrl,
  handleRemoveLike,
}) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      
      {/* Likes list switches */}
      <div className="flex space-x-1 bg-neutral-900 p-1 rounded-xl">
        <button
          onClick={() => setLikesSubTab('liked')}
          className={`flex-1 text-xs py-2 rounded-lg transition font-semibold flex items-center justify-center space-x-1.5 ${
            likesSubTab === 'liked' ? 'bg-orange-600 text-white font-bold' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <span>Мои Лайки</span>
          <span className="px-1.5 py-0.5 bg-neutral-950 rounded text-[9px] text-orange-400 font-bold font-mono">
            {myLikes.length}
          </span>
        </button>
        <button
          onClick={() => setLikesSubTab('liked-me')}
          className={`flex-1 text-xs py-2 rounded-lg transition font-semibold flex items-center justify-center space-x-1.5 ${
            likesSubTab === 'liked-me' ? 'bg-orange-600 text-white font-bold' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <span>Лайкнули меня</span>
          <span className="px-1.5 py-0.5 bg-neutral-950 rounded text-[9px] text-orange-400 font-bold font-mono">
            {likedMe.length}
          </span>
        </button>
      </div>

      {likesLoading ? (
        <div className="text-center py-12 text-xs text-neutral-400">Загрузка взаимодействий...</div>
      ) : (
        <div className="space-y-3">
          
          {likesSubTab === 'liked' && (
            myLikes.length === 0 ? (
              <div className="bg-neutral-900 rounded-3xl p-6 text-center border border-neutral-800">
                <p className="text-xs text-neutral-400">Вы пока никого не лайкнули.</p>
                <button onClick={() => setActiveTab('discover')} className="text-xs text-orange-500 hover:underline mt-2 font-semibold">
                  Перейти в ленту свайпов →
                </button>
              </div>
            ) : (
              myLikes.map(artist => (
                <div key={artist.ID} className="bg-neutral-900 border border-neutral-850 p-3 rounded-2xl flex items-center space-x-3 shadow">
                  <img
                    src={artist.AvatarURL || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&q=80"}
                    alt={artist.Nickname}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 object-cover rounded-xl"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{artist.Nickname}</h4>
                    <p className="text-[10px] text-neutral-400 line-clamp-1">{artist.Description}</p>

                    {/* Display genres list carefully */}
                    <div className="flex flex-wrap gap-1 mt-1">
                      {artist.Genres?.slice(0, 2).map(g => (
                        <span key={g.ID} className="text-[8px] bg-orange-600/20 text-orange-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold border border-orange-500/20">
                          {g.Name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">

                    <button
                        onClick={() => handleRemoveLike(artist.ID)}
                        className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-full transition"
                        title="Убрать лайк"
                    >
                      <HeartOff className="w-4 h-4" />
                    </button>

                    {artist.AudioURL && (
                        <button
                            onClick={() => togglePlayTrack(artist.AudioURL, artist.Nickname)}
                            className="p-2 bg-orange-600 hover:bg-orange-500 text-white rounded-full transition"
                        >
                          {isPlaying && currentTrackUrl === artist.AudioURL ? (
                              <Pause className="w-3.5 h-3.5 fill-current" />
                          ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                        </button>
                    )}

                  </div>
                </div>
              ))
            )
          )}

          {likesSubTab === 'liked-me' && (
            likedMe.length === 0 ? (
              <div className="bg-neutral-900 rounded-3xl p-6 text-center border border-neutral-800">
                <p className="text-xs text-neutral-400">Вас еще никто не успел лайкнуть.</p>
                <p className="text-[10px] text-neutral-500 mt-2 font-sans leading-relaxed">
                  Удостоверьтесь, что вы заполнили анкету в профиле, чтобы появиться в ленте открытий!
                </p>
              </div>
            ) : (
              likedMe.map(userItem => {
                const art = userItem.artist;
                return (
                  <div key={userItem.id} className="bg-neutral-900 border border-neutral-850 p-3 rounded-2xl space-y-2 shadow">
                    <div className="flex items-center space-x-3">
                      <img
                        src={art?.AvatarURL || "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&q=80"}
                        alt={art?.Nickname || userItem.nickname}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 object-cover rounded-xl border border-neutral-800"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{art?.Nickname || userItem.nickname}</h4>
                        <p className="text-[10px] text-neutral-400 line-clamp-1">{art?.Description || 'Слушатель оценил ваш стиль!'}</p>
                        {art?.Genres && art.Genres.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {art.Genres.slice(0, 2).map(g => (
                              <span key={g.ID} className="text-[8px] bg-orange-600/20 text-orange-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold border border-orange-500/20">
                                {g.Name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {art?.AudioURL && (
                        <button
                          onClick={() => togglePlayTrack(art.AudioURL, art.Nickname)}
                          className="p-2 bg-orange-600 hover:bg-orange-500 text-white rounded-full transition flex items-center justify-center shrink-0"
                        >
                          {isPlaying && currentTrackUrl === art.AudioURL ? (
                            <Pause className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )
          )}

        </div>
      )}

    </div>
  );
};
