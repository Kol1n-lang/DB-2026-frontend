import React from 'react';
import { NewsItem, UserProfile } from '../types';
import { Plus, X, Trash2, Play, Pause } from 'lucide-react';

interface NewsTabProps {
  currentUser: UserProfile | null;
  newsSubTab: 'all' | 'my';
  setNewsSubTab: React.Dispatch<React.SetStateAction<'all' | 'my'>>;
  showCreateNewsModal: boolean;
  setShowCreateNewsModal: React.Dispatch<React.SetStateAction<boolean>>;
  newsError: string;
  setNewsError: (val: string) => void;
  newsValidationErrors: { title?: boolean; content?: boolean };
  setNewsValidationErrors: React.Dispatch<React.SetStateAction<{ title?: boolean; content?: boolean }>>;
  handlePublishNewsPost: (e: React.FormEvent) => void;
  newNewsTitle: string;
  setNewNewsTitle: (val: string) => void;
  newNewsContent: string;
  setNewNewsContent: (val: string) => void;
  newsImageFileName: string;
  setNewsImageFileName: (val: string) => void;
  setNewsImageFile: (val: File | null) => void;
  newsAudioFileName: string;
  setNewsAudioFileName: (val: string) => void;
  setNewsAudioFile: (val: File | null) => void;
  newNewsSaving: boolean;
  newsLoading: boolean;
  displayedNews: NewsItem[];
  togglePlayTrack: (url: string, title: string) => void;
  isPlaying: boolean;
  currentTrackUrl: string | null;
  handleDeleteNewsPost: (id: string) => void;
}

export const NewsTab: React.FC<NewsTabProps> = ({
  currentUser,
  newsSubTab,
  setNewsSubTab,
  showCreateNewsModal,
  setShowCreateNewsModal,
  newsError,
  setNewsError,
  newsValidationErrors,
  setNewsValidationErrors,
  handlePublishNewsPost,
  newNewsTitle,
  setNewNewsTitle,
  newNewsContent,
  setNewNewsContent,
  newsImageFileName,
  setNewsImageFileName,
  setNewsImageFile,
  newsAudioFileName,
  setNewsAudioFileName,
  setNewsAudioFile,
  newNewsSaving,
  newsLoading,
  displayedNews,
  togglePlayTrack,
  isPlaying,
  currentTrackUrl,
  handleDeleteNewsPost,
}) => {
  return (
    <div className="space-y-4">
      
      {/* News controls tabs */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
        <div className="flex space-x-1 bg-neutral-900 p-1 rounded-xl">
          <button
            onClick={() => setNewsSubTab('all')}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all font-semibold ${
              newsSubTab === 'all' ? 'bg-orange-600 text-white font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Общие новости
          </button>
          <button
            onClick={() => setNewsSubTab('my')}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all font-semibold ${
              newsSubTab === 'my' ? 'bg-orange-600 text-white font-bold' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Мои публикации
          </button>
        </div>

        {currentUser?.artist && (
          <button
            onClick={() => setShowCreateNewsModal(true)}
            className="bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Создать</span>
          </button>
        )}
      </div>

      {/* News Create Modal */}
      {showCreateNewsModal && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4 animate-in zoom-in-95 duration-100">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-850">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Создать новостной пост артиста</h3>
            <button 
              onClick={() => {
                setShowCreateNewsModal(false);
                setNewsError('');
                setNewsValidationErrors({});
              }} 
              className="text-neutral-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {newsError && (
            <div className="p-2.5 bg-rose-950/50 border border-rose-800/60 rounded-xl text-[10.5px] text-rose-300 font-medium font-sans">
              ⚠️ {newsError}
            </div>
          )}

          <form onSubmit={handlePublishNewsPost} className="space-y-3">
            <div>
              <label className={`block text-[10px] uppercase font-bold mb-1 transition-colors ${newsValidationErrors.title ? 'text-rose-450 font-bold' : 'text-neutral-400'}`}>Заголовок</label>
              <input
                type="text"
                value={newNewsTitle}
                onChange={(e) => {
                  setNewNewsTitle(e.target.value);
                  if (newsValidationErrors.title) {
                    setNewsValidationErrors(prev => ({ ...prev, title: false }));
                  }
                }}
                placeholder="Пример: Премьера моего альбома!"
                className={`w-full bg-neutral-950 border text-xs text-white p-2 rounded-xl focus:outline-none transition-all ${
                  newsValidationErrors.title 
                    ? 'border-red-500 bg-red-950/10 focus:border-red-500' 
                    : 'border-neutral-800 focus:border-orange-500'
                }`}
              />
            </div>

            <div>
              <label className={`block text-[10px] uppercase font-bold mb-1 transition-colors ${newsValidationErrors.content ? 'text-rose-450 font-bold' : 'text-neutral-400'}`}>Текст поста</label>
              <textarea
                rows={3}
                value={newNewsContent}
                onChange={(e) => {
                  setNewNewsContent(e.target.value);
                  if (newsValidationErrors.content) {
                    setNewsValidationErrors(prev => ({ ...prev, content: false }));
                  }
                }}
                placeholder="Расскажите подробности..."
                className={`w-full bg-neutral-950 border text-xs text-white p-2 rounded-xl focus:outline-none transition-all ${
                  newsValidationErrors.content 
                    ? 'border-red-500 bg-red-950/10 focus:border-red-500' 
                    : 'border-neutral-800 focus:border-orange-500'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* News Image upload selector */}
              <div>
                <label className="block text-[10px] text-neutral-400 uppercase font-bold mb-1">Фото новости</label>
                <label className="w-full h-10 border border-dashed border-neutral-800 bg-neutral-950 rounded-xl hover:border-orange-500 cursor-pointer flex flex-col items-center justify-center p-1 text-center transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setNewsImageFile(f);
                        setNewsImageFileName(f.name);
                      }
                    }}
                    className="hidden"
                  />
                  <span className="text-[9px] text-neutral-400 truncate w-full px-1">
                    {newsImageFileName ? `📸 ${newsImageFileName}` : 'Загрузить фото'}
                  </span>
                </label>
              </div>

              {/* News Audio upload selector */}
              <div>
                <label className="block text-[10px] text-neutral-400 uppercase font-bold mb-1">Вложить аудио</label>
                <label className="w-full h-10 border border-dashed border-neutral-800 bg-neutral-950 rounded-xl hover:border-orange-500 cursor-pointer flex flex-col items-center justify-center p-1 text-center transition">
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setNewsAudioFile(f);
                        setNewsAudioFileName(f.name);
                      }
                    }}
                    className="hidden"
                  />
                  <span className="text-[9px] text-neutral-400 truncate w-full px-1">
                    {newsAudioFileName ? `🎵 ${newsAudioFileName}` : 'Прикрепить трек'}
                  </span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={newNewsSaving}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold p-2 rounded-xl text-xs transition flex items-center justify-center"
            >
              {newNewsSaving ? 'Опубликовываем...' : 'Опубликовать'}
            </button>
          </form>
        </div>
      )}

      {/* News stream output */}
      {newsLoading ? (
        <div className="text-center py-12 text-xs text-neutral-400">Получение последних событий...</div>
      ) : displayedNews.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 text-center">
          <p className="text-xs text-neutral-400">В этой категории публикаций пока нет.</p>
          {newsSubTab === 'my' && !currentUser?.artist && (
            <p className="text-[10px] text-neutral-500 mt-2 font-sans leading-relaxed">
              Только зарегистрированные авторы с анкемой могут публиковать новости. Вы можете стать им в своем профиле!
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {displayedNews.map((news) => {
            const isMyPost = currentUser?.artist && news.artist_id === (currentUser?.artist?.ID || currentUser?.artist?.id);

            return (
              <div key={news.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden transition-all duration-300 shadow-lg">
                
                {news.image_url && (
                  <div className="h-44 bg-neutral-950 overflow-hidden relative">
                    <img
                      src={news.image_url}
                      alt={news.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {news.audio_url && (
                      <button
                        onClick={() => togglePlayTrack(news.audio_url, news.title)}
                        className="absolute bottom-3 right-3 p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition shadow-lg hover:scale-105 active:scale-95 duration-100 z-30 flex items-center justify-center"
                      >
                        {isPlaying && currentTrackUrl === news.audio_url ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current text-white" />
                        )}
                      </button>
                    )}
                  </div>
                )}

                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="text-base font-bold font-display text-white">{news.title}</h4>
                    
                    <div className="flex items-center space-x-1">
                      {isMyPost && (
                        <button
                          onClick={() => handleDeleteNewsPost(news.id)}
                          className="p-1 px-2.5 bg-neutral-950 hover:bg-red-950 hover:text-red-400 text-neutral-404 rounded-lg transition border border-neutral-800 flex items-center justify-center"
                          title="Удалить мою публикацию"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-wrap">
                    {news.content}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-850">
                    <span className="text-[10px] font-mono text-neutral-500">
                      {new Date(news.created_at).toLocaleDateString()}
                    </span>

                    {!news.image_url && news.audio_url && (
                      <button
                        onClick={() => togglePlayTrack(news.audio_url, news.title)}
                        className="p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition shadow-lg hover:scale-105 active:scale-95 duration-100 flex items-center justify-center"
                      >
                        {isPlaying && currentTrackUrl === news.audio_url ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
