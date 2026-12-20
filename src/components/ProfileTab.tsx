import React from 'react';
import { Genre, UserProfile } from '../types';
import { Radio, User, Music, Settings, Camera, Upload, LogOut, Play, Pause } from 'lucide-react';

interface ProfileTabProps {
  isLoadingUser: boolean;
  currentUser: UserProfile | null;
  showArtistProfileForm: boolean;
  setShowArtistProfileForm: (val: boolean) => void;
  profileSuccess: string;
  setProfileSuccess: (val: string) => void;
  profileError: string;
  setProfileError: (val: string) => void;
  profileDescription: string;
  setProfileDescription: (val: string) => void;
  profileGenres: string[];
  setProfileGenres: React.Dispatch<React.SetStateAction<string[]>>;
  validationErrors: { description?: boolean; avatar?: boolean; audio?: boolean; genres?: boolean };
  setValidationErrors: React.Dispatch<React.SetStateAction<{ description?: boolean; avatar?: boolean; audio?: boolean; genres?: boolean }>>;
  setAvatarFile: (val: File | null) => void;
  avatarFileName: string;
  setAvatarFileName: (val: string) => void;
  avatarFile: File | null;
  setAudioFile: (val: File | null) => void;
  audioFileName: string;
  setAudioFileName: (val: string) => void;
  audioFile: File | null;
  addLog: (text: string, type?: 'success' | 'error' | 'info') => void;
  genres: Genre[];
  genreSearchQuery: string;
  setGenreSearchQuery: (val: string) => void;
  profileSaving: boolean;
  handleSaveArtistProfile: (e: React.FormEvent) => void;
  handleDeleteArtistProfile: () => void;
  handleLogout: () => void;
  handleDeleteUserAccount: () => void;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  currentTrackUrl: string | null;
  setCurrentTrackUrl: (val: string | null) => void;
  setPlayingArtistName: (val: string) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  isLoadingUser,
  currentUser,
  showArtistProfileForm,
  setShowArtistProfileForm,
  profileSuccess,
  setProfileSuccess,
  profileError,
  setProfileError,
  profileDescription,
  setProfileDescription,
  profileGenres,
  setProfileGenres,
  validationErrors,
  setValidationErrors,
  setAvatarFile,
  avatarFileName,
  setAvatarFileName,
  avatarFile,
  setAudioFile,
  audioFileName,
  setAudioFileName,
  audioFile,
  addLog,
  genres,
  genreSearchQuery,
  setGenreSearchQuery,
  profileSaving,
  handleSaveArtistProfile,
  handleDeleteArtistProfile,
  handleLogout,
  handleDeleteUserAccount,
  isPlaying,
  setIsPlaying,
  currentTrackUrl,
  setCurrentTrackUrl,
  setPlayingArtistName,
}) => {
  if (isLoadingUser) {
    return (
      <div className="text-center py-12 text-xs text-neutral-400">Синхронизация профиля...</div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      
      {/* User credentials Header */}
      <div className="bg-neutral-900 p-4 rounded-2xl border border-neutral-800 relative overflow-hidden shadow">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-600/10 rounded-full blur-xl" />
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-neutral-950 text-orange-500 rounded-xl font-display font-bold">
            🔑
          </div>
          <div>
            <p className="text-[10px] text-neutral-400 tracking-wider">ВОШЕЛ КАК ПОЛЬЗОВАТЕЛЬ</p>
            <h4 className="text-base font-bold text-white">{currentUser?.nickname}</h4>
          </div>
        </div>

        {/* Display current user status */}
        <div className="mt-3 bg-neutral-950 rounded-xl p-2 px-3 border border-neutral-850 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-neutral-400">СТАТУС ИСПОЛНИТЕЛЯ:</span>
            <span className="text-xs font-semibold block text-neutral-200">
              {currentUser?.artist ? '✅ АНКЕТА ОПУБЛИКОВАНА' : '❌ НЕТ ВЫЛОЖЕННОЙ АНКЕТЫ'}
            </span>
          </div>
          {currentUser?.artist && (
            <span className="text-[9px] bg-orange-600/25 text-orange-300 font-bold px-2 py-0.5 rounded uppercase font-mono">
              ЛЕНТА
            </span>
          )}
        </div>
      </div>

      {/* Conditional Display: If user does not have an artist profile, show creative Banner and button! */}
      {!currentUser?.artist && !showArtistProfileForm && (
        <div className="bg-gradient-to-tr from-neutral-900 to-neutral-850 border border-neutral-800 rounded-3xl p-6 text-center space-y-4 shadow-lg">
          <div className="w-14 h-14 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center mx-auto border border-orange-500/20 animate-bounce">
            <Radio className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h4 className="text-md font-bold text-white font-display">Стань своим среди своих!</h4>
            <p className="text-xs text-neutral-300 max-w-sm mx-auto leading-relaxed">
              Слушатели увидят твое фото в ленте, оценят твое творчество и смогут подписаться. Загрузи свой лучший трек прямо в наше S3 облако.
            </p>
          </div>
          <button
            onClick={() => {
              setShowArtistProfileForm(true);
              setProfileDescription('');
              setProfileGenres([]);
              setProfileSuccess('');
              setProfileError('');
            }}
            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition duration-150 shadow-md shadow-orange-600/15"
          >
            Создать свой профиль артиста
          </button>
        </div>
      )}

      {/* NEW PREVIEW STATE FOR EXISTING ARTIST PROFILE */}
      {currentUser?.artist && !showArtistProfileForm && (
        <div className="bg-neutral-900 rounded-3xl border border-neutral-800 overflow-hidden shadow-xl animate-in fade-in duration-200">
          {/* Avatar Image Banner with orange soundwave cover */}
          <div className="relative h-44 bg-neutral-950 overflow-hidden">
            {currentUser.artist.AvatarURL ? (
              <img 
                src={currentUser.artist.AvatarURL} 
                alt="Аватар анкеты" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-neutral-950 to-neutral-900 text-neutral-600">
                <User className="w-12 h-12 mb-1" />
                <span className="text-[10px] font-mono">НЕТ ФОТОГРАФИИ</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-905 via-transparent to-black/30" />
            <div className="absolute bottom-3 left-3 right-3">
              <h3 className="text-lg font-bold text-white drop-shadow-md">
                {currentUser.artist.Nickname || currentUser.nickname}
              </h3>
              
              {/* Genres Row */}
              <div className="flex flex-wrap gap-1 mt-1.5">
                {currentUser.artist.Genres && currentUser.artist.Genres.map((g: any) => (
                  <span key={g.ID || g.id} className="text-[8px] bg-orange-600 text-white font-bold px-1.5 py-0.5 rounded uppercase">
                    {g.Name}
                  </span>
                ))}
                {(!currentUser.artist.Genres || currentUser.artist.Genres.length === 0) && (
                  <span className="text-[8px] bg-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded">
                    Без жанров
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Description content */}
          <div className="p-4 space-y-4">
            <div>
              <span className="text-[10px] font-mono text-neutral-500 uppercase block mb-1">О себе</span>
              <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-950/50 p-3 rounded-xl border border-neutral-850 whitespace-pre-wrap">
                {currentUser.artist.Description || "Описание отсутствует."}
              </p>
            </div>

            {/* Music Player widget if they have a track */}
            {currentUser.artist.AudioURL && (
              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850 flex items-center justify-between">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500 shrink-0">
                    <Music className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-neutral-400 font-semibold truncate leading-tight">Ваш трек-визитка</p>
                    <p className="text-[8px] text-neutral-500 truncate font-mono">
                      {(currentUser.artist.AudioURL.substring(currentUser.artist.AudioURL.lastIndexOf('/') + 1)) || "audio.mp3"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser.artist?.AudioURL) {
                      if (currentTrackUrl === currentUser.artist.AudioURL) {
                        setIsPlaying(!isPlaying);
                      } else {
                        setCurrentTrackUrl(currentUser.artist.AudioURL);
                        setPlayingArtistName(currentUser.artist.Nickname || currentUser.nickname);
                        setIsPlaying(true);
                      }
                    }
                  }}
                  className="p-2 bg-neutral-900 border border-neutral-800 hover:border-orange-500 rounded-lg text-orange-500 transition active:scale-95 flex items-center justify-center"
                >
                  {isPlaying && currentTrackUrl === currentUser.artist.AudioURL ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                </button>
              </div>
            )}

            {/* Action Buttons to open Edit or delete profiles */}
            <div className="space-y-2 pt-1 border-t border-neutral-850">
              <button
                type="button"
                onClick={() => {
                  setProfileDescription(currentUser.artist?.Description || '');
                  setProfileGenres((currentUser.artist?.Genres || []).map((g: any) => g.ID || g.id || ''));
                  setAvatarFile(null);
                  setAudioFile(null);
                  setAvatarFileName('');
                  setAudioFileName('');
                  setShowArtistProfileForm(true);
                  setProfileSuccess('');
                  setProfileError('');
                }}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition duration-150 flex items-center justify-center space-x-1.5 shadow-md shadow-orange-600/10"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Редактировать анкету артиста</span>
              </button>
              
              <button
                type="button"
                onClick={handleDeleteArtistProfile}
                className="w-full bg-neutral-950 hover:bg-neutral-900 hover:text-red-300 border border-neutral-850 text-red-400 transition duration-150 py-2 rounded-xl text-xs font-semibold"
              >
                Удалить анкету исполнителя
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Artist Profile Settings Fields Form Panel */}
      {showArtistProfileForm && (
        <div className="bg-neutral-900 p-5 rounded-2xl border border-neutral-850 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-850">
            <h4 className="text-xs font-bold text-orange-500 uppercase font-mono">
              {currentUser?.artist ? 'Редактировать анкету артиста' : 'Создание анкеты артиста'}
            </h4>
            <button 
              type="button"
              onClick={() => {
                setShowArtistProfileForm(false);
                setProfileSuccess('');
                setProfileError('');
              }}
              className="text-neutral-400 hover:text-white text-xs underline"
            >
              Отмена
            </button>
          </div>

          {profileSuccess && (
            <div className="p-2 bg-emerald-950/80 border border-emerald-800 rounded-xl text-[11px] text-emerald-300">
              {profileSuccess}
            </div>
          )}
          {profileError && (
            <div className="p-2 bg-rose-955/80 border border-rose-805 rounded-xl text-[11px] text-rose-300">
              {profileError}
            </div>
          )}

          <form onSubmit={handleSaveArtistProfile} className="space-y-4 text-xs">
            
            {/* 1. Description */}
            <div>
              <label className={`block text-[10px] uppercase font-bold mb-1 transition-colors ${validationErrors.description ? 'text-rose-400 font-bold' : 'text-neutral-400'}`}>
                Рассказ о себе / Ограничения коллабораций
              </label>
              <textarea
                rows={3}
                value={profileDescription}
                onChange={(e) => {
                  setProfileDescription(e.target.value);
                  if (validationErrors.description) {
                    setValidationErrors(p => ({ ...p, description: false }));
                  }
                }}
                placeholder="Привет! Пишу треки в стиле drum layers, ищу басиста..."
                className={`w-full bg-neutral-950 border rounded-xl p-2.5 text-xs text-white focus:outline-none transition-all ${
                  validationErrors.description 
                    ? 'border-red-500 bg-red-950/10 focus:border-red-500' 
                    : 'border-neutral-800 focus:border-orange-500'
                }`}
              />
              {validationErrors.description && (
                <span className="text-[9px] text-red-400 mt-1 block">⚠️ Заполните рассказ о себе</span>
              )}
            </div>

            {/* 2. Audio & Photos Files inputs with true S3 upload representation */}
            <div className="grid grid-cols-2 gap-3 text-neutral-350">
              
              <div>
                <label className={`block text-[10px] uppercase font-bold mb-1 min-h-[28px] flex items-end transition-colors ${validationErrors.avatar ? 'text-rose-400 font-bold' : 'text-neutral-400'}`}>
                  Аватар / Фото профиля (PNG/JPG)
                </label>
                <label className={`w-full h-12 border border-dashed rounded-xl cursor-pointer flex flex-col items-center justify-center p-2 text-center transition-all ${
                  validationErrors.avatar
                    ? 'border-red-500 bg-red-955/15'
                    : 'border-neutral-850 bg-neutral-950 hover:border-orange-500'
                }`}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setAvatarFile(file);
                        setAvatarFileName(file.name);
                        addLog(`Выбрано фото для анкеты: ${file.name}`);
                        if (validationErrors.avatar) {
                          setValidationErrors(p => ({ ...p, avatar: false }));
                        }
                      }
                    }}
                    className="hidden"
                  />
                  <Camera className="w-3.5 h-3.5 text-neutral-400 mb-0.5" />
                  <span className="text-[8px] text-neutral-400 truncate w-full px-1">
                    {avatarFileName ? avatarFileName : 'Выбрать фото'}
                  </span>
                </label>
                <div className="text-[8px] text-neutral-500 mt-1 truncate min-h-[12px]">
                  {avatarFileName ? `Выбран: ${avatarFileName}` : (currentUser?.artist?.AvatarURL && !avatarFile ? 'Загружен' : 'Не выбран')}
                </div>
              </div>

              <div>
                <label className={`block text-[10px] uppercase font-bold mb-1 min-h-[28px] flex items-end transition-colors ${validationErrors.audio ? 'text-rose-450 font-bold' : 'text-neutral-400'}`}>
                  Аудио трек (MP3)
                </label>
                <label className={`w-full h-12 border border-dashed rounded-xl cursor-pointer flex flex-col items-center justify-center p-2 text-center transition-all ${
                  validationErrors.audio
                    ? 'border-red-500 bg-red-955/15'
                    : 'border-neutral-850 bg-neutral-950 hover:border-orange-500'
                }`}>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setAudioFile(file);
                        setAudioFileName(file.name);
                        addLog(`Выбран трек для анкеты: ${file.name}`);
                        if (validationErrors.audio) {
                          setValidationErrors(p => ({ ...p, audio: false }));
                        }
                      }
                    }}
                    className="hidden"
                  />
                  <Upload className="w-3.5 h-3.5 text-neutral-400 mb-0.5" />
                  <span className="text-[8px] text-neutral-400 truncate w-full px-1">
                    {audioFileName ? audioFileName : 'Загрузить трек'}
                  </span>
                </label>
                <div className="text-[8px] text-neutral-500 mt-1 truncate min-h-[12px]">
                  {audioFileName ? `Выбран: ${audioFileName}` : (currentUser?.artist?.AudioURL && !audioFile ? 'Загружен' : 'Не выбран')}
                </div>
              </div>

            </div>

            {/* 3. Genres Selection list */}
            <div>
              <label className={`block text-[10px] uppercase font-bold mb-1 transition-colors ${validationErrors.genres ? 'text-rose-400 font-bold' : 'text-neutral-400'}`}>
                Выберите ваши музыкальные жанры (выбрано {profileGenres.length} из 3):
              </label>
              
              {/* Genres Search input */}
              <input
                type="text"
                placeholder="Поиск музыкального жанра..."
                value={genreSearchQuery}
                onChange={(e) => setGenreSearchQuery(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-850 rounded-xl p-2 px-3 text-[10px] text-white focus:outline-none focus:border-orange-500 mb-1.5"
              />

              <div className="max-h-24 overflow-y-auto grid grid-cols-2 gap-1.5 p-2 bg-neutral-950 rounded-xl border border-neutral-850">
                {genres
                  .filter(g => g.Name.toLowerCase().includes(genreSearchQuery.toLowerCase()))
                  .map(g => {
                    const selected = profileGenres.includes(g.ID);
                    return (
                      <button
                        key={g.ID}
                        type="button"
                        onClick={() => {
                          setProfileGenres(prev => {
                            let updated;
                            if (prev.includes(g.ID)) {
                              updated = prev.filter(x => x !== g.ID);
                            } else {
                              if (prev.length >= 3) {
                                addLog("Вы не можете выбрать более 3 жанров!", "info");
                                return prev;
                              }
                              updated = [...prev, g.ID];
                            }
                            if (validationErrors.genres && updated.length > 0) {
                              setValidationErrors(p => ({ ...p, genres: false }));
                            }
                            return updated;
                          });
                        }}
                        className={`p-1 px-2 text-[10px] text-left rounded-lg transition-all flex items-center space-x-1.5 border ${
                          selected 
                            ? 'bg-orange-600/20 text-orange-400 border-orange-500/50 font-bold' 
                            : 'border-neutral-800 hover:bg-neutral-850 text-neutral-400'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span className="truncate">{g.Name}</span>
                      </button>
                    );
                  })}
              </div>
              {validationErrors.genres && (
                <span className="text-[9px] text-red-400 mt-1 block">⚠️ Обязательно выберите от 1 до 3 музыкальных жанров</span>
              )}
            </div>

            {/* Submit button profile */}
            <button
              type="submit"
              disabled={profileSaving}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold p-2.5 rounded-xl text-xs transition active:scale-[0.99] disabled:bg-neutral-800 disabled:text-neutral-500 flex items-center justify-center"
            >
              {profileSaving ? 'Отправка данных на S3...' : 'Сохранить анкету исполнителя'}
            </button>

            {/* Delete profile separately */}
            {currentUser?.artist && (
              <button
                type="button"
                onClick={handleDeleteArtistProfile}
                className="w-full bg-neutral-950 hover:bg-red-950/40 border border-neutral-850 text-red-400 hover:text-red-350 transition duration-150 p-2 rounded-xl text-xs font-semibold"
              >
                Удалить анкету артиста
              </button>
            )}

          </form>
        </div>
      )}

      {/* Exit and Destructive Account Area */}
      <div className="bg-neutral-900/60 p-4 rounded-2xl border border-neutral-850 text-center space-y-3">
        <div className="flex md:flex-row flex-col justify-center gap-2">
          <button
            onClick={handleLogout}
            className="flex-1 bg-neutral-800 hover:bg-neutral-750 text-neutral-300 text-xs py-2 px-4 rounded-xl transition font-semibold flex items-center justify-center space-x-1 border border-neutral-750"
          >
            <LogOut className="w-4 h-4 text-neutral-400" />
            <span>Выйти из аккаунта</span>
          </button>

          <button
            onClick={handleDeleteUserAccount}
            className="flex-1 bg-red-950/40 hover:bg-red-900/20 text-red-400 hover:text-red-300 text-xs py-2 px-4 rounded-xl transition font-semibold border border-red-900/30"
          >
            Ликвидировать аккаунт
          </button>
        </div>
      </div>

    </div>
  );
};
