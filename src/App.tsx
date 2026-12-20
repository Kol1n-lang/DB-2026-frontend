  import React, { useState, useEffect, useRef } from 'react';
  import {
    Sparkles, Heart, X, User, Radio, FileText, Music, Settings, LogOut,
    Plus, Trash2, ChevronRight, Volume2, Play, Pause, AlertCircle, Check,
    Camera, Upload, Eye, EyeOff, ShieldAlert, CheckCircle, Flame,
    RotateCcw, SkipBack, SkipForward, Info, Globe, HelpCircle, HeartOff
  } from 'lucide-react';

  import { Genre, Artist, NewsItem, UserProfile, LogMessage } from './types';
  import {DEFAULT_GENRES, MOCK_DISCOVERY_ARTISTS, MOCK_NEWS_ITEMS, normalizeGenres} from './constants';
  import { Onboarding } from './components/Onboarding';
  import { Auth } from './components/Auth';
  import { DiscoverTab } from './components/DiscoverTab';
  import { NewsTab } from './components/NewsTab';
  import { LikesTab } from './components/LikesTab';
  import { ProfileTab } from './components/ProfileTab';

  export default function App() {
    // Config state
    const [backendUrl, setBackendUrl] = useState<string>(() => {
      // const saved = localStorage.getItem('scrapers_api_url');
      // if (saved) return saved;
      return 'https://scrapers-kol1n.mia0.amvera.tech';
    });
    const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
    const [publishNewsId, setPublishNewsId] = useState<string | null>(null);
    const [plans, setPlans] = useState<any[]>([]);
    const [plansLoading, setPlansLoading] = useState(false);
    const [likesLoaded, setLikesLoaded] = useState(false);
    const [newsCacheLoaded, setNewsCacheLoaded] = useState<boolean>(false);
    const newsAbortControllerRef = useRef<AbortController | null>(null);
    const removeLike = async (artistId: string) => {
      await makeApiRequest(`/api/v1/artists/${artistId}/like`, {
        method: "DELETE",
      });
    };

    const [simulationMode, setSimulationMode] = useState<boolean>(false);

    const [token, setToken] = useState<string | null>(() => {
      return localStorage.getItem('scrapers_token');
    });

    const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
      return localStorage.getItem('scrapers_onboarded') === 'true';
    });

    // Navigation and user States
    const [activeTab, setActiveTab] = useState<'discover' | 'news' | 'likes' | 'profile'>('discover');
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [isLoadingUser, setIsLoadingUser] = useState<boolean>(false);
    const [showConfigPanel, setShowConfigPanel] = useState<boolean>(false);
    const fetchPlans = async () => {
      setPlansLoading(true);
      try {
        const data = await makeApiRequest('/api/v1/payments/plans');
        setPlans(data);
      } catch (error) {
        addLog('Ошибка загрузки планов', 'error');
      } finally {
        setPlansLoading(false);
      }
    };
    // Discovery / Swiping Data
    const [discoveryArtists, setDiscoveryArtists] = useState<Artist[]>([]);
    const [discoveryIndex, setDiscoveryIndex] = useState<number>(0);
    const [discoveryLoading, setDiscoveryLoading] = useState<boolean>(false);
    const [swipedArtistIds, setSwipedArtistIds] = useState<string[]>(() => {
      try {
        const saved = localStorage.getItem('scrapers_swiped_artist_ids');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    });

    // Custom interactive gesture swipe variables
    const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number } | null>(null);
    const [currentDragOffset, setCurrentDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [isCurrentlyDragging, setIsCurrentlyDragging] = useState<boolean>(false);
    const [swipeAnimation, setSwipeAnimation] = useState<'like' | 'skip' | null>(null);

    // Audio Player states
    const [currentTrackUrl, setCurrentTrackUrl] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [trackProgress, setTrackProgress] = useState<number>(0);
    const [trackDuration, setTrackDuration] = useState<number>(0);
    const [trackCurrentTime, setTrackCurrentTime] = useState<number>(0);
    const [playingArtistName, setPlayingArtistName] = useState<string>('');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const lastSeekTime = useRef<number>(0);

    // Likes list
    const [myLikes, setMyLikes] = useState<Artist[]>([]);
    const [likedMe, setLikedMe] = useState<UserProfile[]>([]);
    const [likesLoading, setLikesLoading] = useState<boolean>(false);
    const [likesSubTab, setLikesSubTab] = useState<'liked' | 'liked-me'>('liked');

    // News states
    const [newsList, setNewsList] = useState<NewsItem[]>([]);
    const [newsLoading, setNewsLoading] = useState<boolean>(false);
    const [newsSubTab, setNewsSubTab] = useState<'all' | 'my'>('all');
    const [showCreateNewsModal, setShowCreateNewsModal] = useState<boolean>(false);

    // Genres
    const [genres, setGenres] = useState<Genre[]>(DEFAULT_GENRES);

    // Authenticate states
    const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
    const [nicknameInput, setNicknameInput] = useState<string>('');
    const [passwordInput, setPasswordInput] = useState<string>('');
    const [authLoading, setAuthLoading] = useState<boolean>(false);
    const [authError, setAuthError] = useState<string>('');

    // Profile forms
    const [showArtistProfileForm, setShowArtistProfileForm] = useState<boolean>(false);
    const [profileDescription, setProfileDescription] = useState<string>('');
    const [profileGenres, setProfileGenres] = useState<string[]>([]);
    const [profileSuccess, setProfileSuccess] = useState<string>('');
    const [profileError, setProfileError] = useState<string>('');
    const [profileSaving, setProfileSaving] = useState<boolean>(false);
    const [validationErrors, setValidationErrors] = useState<{description?: boolean; genres?: boolean; avatar?: boolean; audio?: boolean}>({});
    const [genreSearchQuery, setGenreSearchQuery] = useState<string>('');

    // News creation form
    const [newNewsTitle, setNewNewsTitle] = useState<string>('');
    const [newNewsContent, setNewNewsContent] = useState<string>('');
    const [newNewsSaving, setNewNewsSaving] = useState<boolean>(false);
    const [newsValidationErrors, setNewsValidationErrors] = useState<{title?: boolean; content?: boolean}>({});
    const [newsError, setNewsError] = useState<string>('');

    // Local File uploads memory holders (to match requested file handling)
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [newsImageFile, setNewsImageFile] = useState<File | null>(null);
    const [newsAudioFile, setNewsAudioFile] = useState<File | null>(null);

    // Temporary URL state fallbacks when files are mock-loaded
    const [avatarFileName, setAvatarFileName] = useState<string>('');
    const [audioFileName, setAudioFileName] = useState<string>('');
    const [newsImageFileName, setNewsImageFileName] = useState<string>('');
    const [newsAudioFileName, setNewsAudioFileName] = useState<string>('');

    // Developer activity logger
    const [logs, setLogs] = useState<{ time: string; text: string; type: 'success' | 'error' | 'info' }[]>([]);

    // Onboarding Slides (Tutorial)
    const [onboardingIndex, setOnboardingIndex] = useState<number>(0);
    const [onboardingTutorialSwipped, setOnboardingTutorialSwipped] = useState<'left' | 'right' | null>(null);

    const addLog = (text: string, type: 'success' | 'error' | 'info' = 'info') => {
      const time = new Date().toLocaleTimeString();
      setLogs(prev => [{ time, text, type }, ...prev.slice(0, 20)]);
    };

    // Configure localStorage tracking of configurations
    useEffect(() => {
      localStorage.setItem('scrapers_simulation', String(simulationMode));
      localStorage.setItem('scrapers_api_url', backendUrl);
    }, [simulationMode, backendUrl]);

    useEffect(() => {
      if (isPublishModalOpen) {
        fetchPlans();
      }
    }, [isPublishModalOpen]);
    // Audio elements management
    useEffect(() => {
      audioRef.current = new Audio();

      const onTimeUpdate = () => {
        if (audioRef.current) {
          setTrackCurrentTime(audioRef.current.currentTime);
          setTrackDuration(audioRef.current.duration || 0);
          if (audioRef.current.duration) {
            setTrackProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
          }
        }
      };

      const onEnded = () => {
        setIsPlaying(false);
        setTrackProgress(0);
      };

      audioRef.current.addEventListener('timeupdate', onTimeUpdate);
      audioRef.current.addEventListener('ended', onEnded);

      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.removeEventListener('timeupdate', onTimeUpdate);
          audioRef.current.removeEventListener('ended', onEnded);
        }
      };
    }, []);

    // Synchronize HTML5 Audio element state with React currentTrackUrl and isPlaying state
    useEffect(() => {
      if (!audioRef.current) return;

      if (!currentTrackUrl) {
        audioRef.current.pause();
        return;
      }

      const normUrl = currentTrackUrl.trim();
      // Use URL resolution to avoid comparing relative with absolute src attributes
      const resolvedSrc = audioRef.current.src ? new URL(audioRef.current.src, window.location.href).href : '';
      const resolvedTarget = new URL(normUrl, window.location.href).href;

      if (resolvedSrc !== resolvedTarget) {
        audioRef.current.src = normUrl;
        audioRef.current.load();
      }

      if (isPlaying) {
        audioRef.current.play().catch(e => {
          addLog("Ошибка воспроизведения трека: " + e.message, "error");
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }, [currentTrackUrl, isPlaying]);

    const makeApiRequest = async (path: string, options: RequestInit = {}) => {
      const isFull = path.startsWith('http');
      const url = isFull ? path : `${backendUrl}${path}`;

      const headers = new Headers(options.headers || {});

      // ✅ Проверяем, нужно ли добавлять токен
      const isPublicEndpoint = (
          path.includes('/users/login') ||
          path.includes('/users/register') ||
          path.includes('/artists/genres')
      );

      if (!isPublicEndpoint) {
        const stored = localStorage.getItem('scrapers_token');
        if (stored) {
          const cleanToken = stored.replace(/^Bearer\s+/i, '');
          headers.set('X-Access-Token', cleanToken);
        }
      }

      // Добавляем Content-Type если не FormData
      if (!(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
      }

      addLog(`Отправлен запрос: ${options.method || 'GET'} ${path}`, 'info');

      let res = await fetch(url, { ...options, headers });
      let text = await res.text();

      // Если 401 - пробуем обновить токен
      if (res.status === 401) {
        addLog('Токен истек, пробуем обновить...', 'info');

        try {
          const refreshToken = localStorage.getItem('scrapers_refresh_token');
          if (!refreshToken) {
            throw new Error('No refresh token');
          }

          const refreshRes = await fetch(`${backendUrl}/api/v1/users/refresh`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh_token: refreshToken }),
          });

          if (!refreshRes.ok) {
            throw new Error('Failed to refresh tokens');
          }

          const data = await refreshRes.json();

          const newAccessToken = `Bearer ${data.access_token}`;
          localStorage.setItem('scrapers_token', newAccessToken);
          localStorage.setItem('scrapers_refresh_token', data.refresh_token);
          setToken(newAccessToken);
          headers.set('X-Access-Token', newAccessToken);

          res = await fetch(url, { ...options, headers });
          text = await res.text();

          addLog('Токен успешно обновлен', 'success');
        } catch (refreshError) {
          addLog('Не удалось обновить токен, выполняем выход', 'error');
          localStorage.removeItem('scrapers_token');
          localStorage.removeItem('scrapers_refresh_token');
          setToken(null);
          setCurrentUser(null);
          throw new Error('Session expired');
        }
      }

      if (!res.ok) {
        throw new Error(text || `Ошибка ${res.status}: ${res.statusText}`);
      }

      const parsed = text ? JSON.parse(text) : null;
      addLog(`Успешный ответ от ${path}`, 'success');
      return parsed;
    };
    const refreshTokens = async () => {
      const refreshToken = localStorage.getItem('scrapers_refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token');
      }

      const response = await fetch(`${backendUrl}/api/v1/users/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh tokens');
      }

      const data = await response.json();

      localStorage.setItem('scrapers_token', `Bearer ${data.access_token}`);
      localStorage.setItem('scrapers_refresh_token', data.refresh_token);
      setToken(`Bearer ${data.access_token}`);

      return data;
    };

    // Obtain Genres on startup
    const getGenresList = async () => {
      try {
        if (simulationMode) {
          setGenres(DEFAULT_GENRES);
          return;
        }
        const data = await makeApiRequest('/api/v1/artists/genres');
        const list = Array.isArray(data) ? data : (Array.isArray(data?.genres) ? data.genres : []);
        const normalized = normalizeGenres(list);
        setGenres(normalized.length > 0 ? normalized : DEFAULT_GENRES);
      } catch (e) {
        addLog("Использование локальных жанров как запасного варианта", "info");
        setGenres(DEFAULT_GENRES);
      }
    };

    useEffect(() => {
      getGenresList();
    }, [simulationMode, backendUrl]);

    // Load User details
    const getMeDetails = async () => {
      if (!token) return;
      setIsLoadingUser(true);
      try {
        if (simulationMode) {
          const saved = localStorage.getItem('scrapers_sim_profile');
          if (saved) {
            const profile = JSON.parse(saved);
            setCurrentUser(profile);
            if (profile.artist) {
              setProfileDescription(profile.artist.Description || '');
              setProfileGenres((profile.artist.Genres || []).map((g: any) => g.ID));
            }
          } else {
            const initUser: UserProfile = {
              id: "u-demouser",
              nickname: "Хардбасс",
              created_at: new Date().toISOString(),
              artist: null
            };
            localStorage.setItem('scrapers_sim_profile', JSON.stringify(initUser));
            setCurrentUser(initUser);
          }
          setIsLoadingUser(false);
          return;
        }

        // Live Request
        const data = await makeApiRequest('/api/v1/users/me');
        if (data) {
          // Map to uniform fields
          const formatted: UserProfile = {
            id: data.id || data.ID,
            nickname: data.nickname || data.Nickname || "Слушатель",
            created_at: data.created_at || data.CreatedAt,
            artist: data.artist ? {
              ID: data.artist.id || data.artist.ID,
              UserID: data.artist.user_id || data.artist.UserID,
              Nickname: data.artist.nickname || data.artist.Nickname || data.nickname || "Артист",
              AvatarURL: data.artist.avatar_url || data.artist.AvatarURL || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80",
              AudioURL: data.artist.audio_url || data.artist.AudioURL || "",
              Description: data.artist.description || data.artist.Description || "",
              Genres: normalizeGenres(data.artist.genres || data.artist.Genres),
              CreatedAt: data.artist.created_at || data.artist.CreatedAt,
            } : null
          };
          setCurrentUser(formatted);
          if (formatted.artist) {
            setProfileDescription(formatted.artist.Description || '');
            setProfileGenres(formatted.artist.Genres?.map(g => g.ID) || []);
          }
        }
      } catch (e: any) {
        if (e.message?.includes('401') || e.message?.includes('unauthorized')) {
          handleLogout();
        }
      } finally {
        setIsLoadingUser(false);
      }
    };

    useEffect(() => {
      if (token) {
        getMeDetails();
      }
    }, [token, simulationMode, backendUrl]);

    // Load Recommendations / Discovery Feed
    const fetchDiscoveryFeed = async (append = false) => {
      if (!token) return;
      if (!append) {
        setDiscoveryLoading(true);
      }
      try {
        if (simulationMode) {
          const savedArtists = localStorage.getItem('scrapers_sim_artists');
          let currentPool = savedArtists ? JSON.parse(savedArtists) : MOCK_DISCOVERY_ARTISTS;

          // Remove current user
          const currentArtistId = currentUser?.artist?.ID;
          if (currentArtistId) {
            currentPool = currentPool.filter((a: Artist) => a.ID !== currentArtistId);
          }

          // Filter out already swiped artists from the pool
          currentPool = currentPool.filter((a: Artist) => !swipedArtistIds.includes(a.ID));

          if (append) {
            // Generate 2 additional mock artists as second page
            const extraMocks: Artist[] = [
              {
                ID: "sim-paged-4",
                UserID: "u-mock-paged-4",
                Nickname: "Кибер-Транс",
                AvatarURL: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80",
                AudioURL: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
                Description: "Атмосферный психоделический транс для погружения в глубины подсознания. Ищем вокалистов для записи EP.",
                Genres: [{ ID: "73ccf624-b6f5-4120-83ed-c1213354d02a", Name: "Electronic" }],
                CreatedAt: new Date().toISOString()
              },
              {
                ID: "sim-paged-5",
                UserID: "u-mock-paged-5",
                Nickname: "Влад Драм-н-Бейс",
                AvatarURL: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80",
                AudioURL: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
                Description: "Драм-н-бейс продюсер из Санкт-Петербурга. Люблю ломаные ритмы и жирные басы. Ищем вокалистов.",
                Genres: [{ ID: "73ccf624-b6f5-4120-83ed-c1213354d02a", Name: "Electronic" }, { ID: "dc134b48-b861-4b3b-b44c-74fea0919ec1", Name: "Techno" }],
                CreatedAt: new Date().toISOString()
              }
            ];

            setDiscoveryArtists(prev => {
              const existingIds = prev.map(p => p.ID);
              const filteredNew = extraMocks.filter(a => !existingIds.includes(a.ID) && !swipedArtistIds.includes(a.ID));
              if (filteredNew.length > 0) {
                addLog(`Пагинация (Симуляция): Подгруждено ${filteredNew.length} анкет`, "success");
              }
              return [...prev, ...filteredNew];
            });
          } else {
            setDiscoveryArtists(currentPool);
            setDiscoveryIndex(0);
          }
          return;
        }

        // Real Mode
        const offset = append ? discoveryArtists.length : 0;
        const res = await makeApiRequest(`/api/v1/artists/discovery?limit=15&offset=${offset}`);
        let incoming: Artist[] = [];
        if (res && Array.isArray(res.artists)) {
          incoming = res.artists;
        } else if (Array.isArray(res)) {
          incoming = res;
        }

        incoming = incoming.map((a: any) => ({
          ...a,
          Genres: normalizeGenres(a.Genres ?? a.genres)
        }));
        const currentArtistId = currentUser?.artist?.ID;
        if (currentArtistId) {
          incoming = incoming.filter(a => a.ID !== currentArtistId);
        }

        // Filter out locally recorded swipes to prevent race condition showing from cache
        incoming = incoming.filter(a => !swipedArtistIds.includes(a.ID));

        if (append) {
          setDiscoveryArtists(prev => {
            const existingIds = prev.map(p => p.ID);
            const filteredNew = incoming.filter(a => !existingIds.includes(a.ID));
            if (filteredNew.length > 0) {
              addLog(`Пагинация: Подгружено еще ${filteredNew.length} анкет с бэкенда`, "success");
            } else {
              addLog("Достигнут конец ленты на бэкенде", "info");
            }
            return [...prev, ...filteredNew];
          });
        } else {
          setDiscoveryArtists(incoming);
          setDiscoveryIndex(0);
        }
      } catch (e) {
        addLog("Ошибка при подгрузке анкет, загружены резервные анкеты", "info");
        if (!append) {
          const filteredBackup = MOCK_DISCOVERY_ARTISTS.filter(a => !swipedArtistIds.includes(a.ID));
          setDiscoveryArtists(filteredBackup);
          setDiscoveryIndex(0);
        }
      } finally {
        if (!append) {
          setDiscoveryLoading(false);
        }
      }
    };

    // Load Likes Details
    // Load Likes Details
    const fetchLikesDetails = async (force = false) => {
      if (!token) return;

      // Уже загружено — используем кэш
      if (likesLoaded && !force) {
        return;
      }

      setLikesLoading(true);

      try {
        if (simulationMode) {
          const likedIds = JSON.parse(localStorage.getItem('scrapers_sim_liked_ids') || '[]');
          const savedArtists = localStorage.getItem('scrapers_sim_artists');
          const artistsPool = savedArtists
              ? JSON.parse(savedArtists)
              : MOCK_DISCOVERY_ARTISTS;

          const filteredLikes = artistsPool.filter((a: Artist) =>
              likedIds.includes(a.ID)
          );

          setMyLikes(filteredLikes);

          const mockedLikers: Artist[] = [
            {
              ID: "art-liker-1",
              UserID: "u-liker-mock-1",
              Nickname: "DJ Boomer",
              AvatarURL: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=400&q=80",
              AudioURL: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
              Description: "Играю мощный андеграунд хаус.",
              Genres: [
                {
                  ID: "73ccf624-b6f5-4120-83ed-c1213354d02a",
                  Name: "Electronic",
                },
              ],
              CreatedAt: new Date().toISOString(),
            },
          ];

          setLikedMe(mockedLikers);
          setLikesLoaded(true);
          return;
        }

        const likesData = await makeApiRequest('/api/v1/artists/liked');
        const normalizedLikes = (Array.isArray(likesData) ? likesData : [])
            .map(a => ({ ...a, Genres: normalizeGenres(a.Genres ?? a.genres) }));
        setMyLikes(normalizedLikes);

        const likedMeData = await makeApiRequest('/api/v1/artists/liked-me');

        if (Array.isArray(likedMeData)) {
          const formattedLikers = likedMeData.map((artist: any) => {
            const normalized = { ...artist, Genres: normalizeGenres(artist.Genres ?? artist.genres) };
            return {
              id: normalized.ID,
              nickname: normalized.Nickname,
              created_at: normalized.CreatedAt,
              updated_at: normalized.UpdatedAt,
              artist: normalized,
            };
          });

          setLikedMe(formattedLikers);
        } else {
          setLikedMe([]);
        }

        // Кэш считается валидным независимо от количества элементов
        setLikesLoaded(true);

      } catch (e: any) {
        addLog(`Ошибка загрузки вкладки лайков: ${e.message}`, "error");

        setMyLikes([]);
        setLikedMe([]);

        // Если запрос упал — кэш невалиден
        setLikesLoaded(false);
      } finally {
        setLikesLoading(false);
      }
    };

    // Load News list
    const fetchNewsFeed = async () => {
      if (!token) return;
      setNewsLoading(true);
      try {
        if (simulationMode) {
          const saved = localStorage.getItem('scrapers_sim_news');
          const newsArray = saved ? JSON.parse(saved) : MOCK_NEWS_ITEMS;
          setNewsList(newsArray);
          return;
        }

        const data = await makeApiRequest('/api/v1/news?limit=20');
        if (data && Array.isArray(data.news)) {
          setNewsList(data.news);
        } else if (Array.isArray(data)) {
          setNewsList(data);
        } else {
          setNewsList([]);
        }
      } catch (e) {
        addLog("Не удалось получить новости, показаны резервные публикации", "info");
        setNewsList(MOCK_NEWS_ITEMS);
      } finally {
        setNewsLoading(false);
      }
    };

    const fetchMyNews = async () => {
      if (!token) return;
      setNewsLoading(true);
      try {
        const data = await makeApiRequest('/api/v1/news/my?limit=20');
        if (data && Array.isArray(data.news)) {
          setNewsList(data.news);
        } else {
          setNewsList([]);
        }
      } catch (e) {
        addLog("Ошибка загрузки моих новостей", "error");
        setNewsList([]);
      } finally {
        setNewsLoading(false);
      }
    };

    // Trigger data hooks according to Active Nav view
    useEffect(() => {
      if (!token) return;

      if (activeTab === 'discover') {
        if (discoveryArtists.length === 0) {
          fetchDiscoveryFeed();
        }
      } else if (activeTab === 'likes') {
        fetchLikesDetails();
      } else if (activeTab === 'news') {
        if (newsAbortControllerRef.current) {
          newsAbortControllerRef.current.abort();
        }
        newsAbortControllerRef.current = new AbortController();

        if (newsSubTab === 'all') {
          fetchNewsFeed();
        } else {
          fetchMyNews();
        }
      }
    }, [activeTab, newsSubTab, token, simulationMode, currentUser?.artist?.ID, backendUrl]);

    // Audio helper tools
    const togglePlayTrack = (url: string, artistName: string) => {
      if (!url) {
        alert("У этого артиста нет трека для воспроизведения!");
        return;
      }

      if (currentTrackUrl === url) {
        if (isPlaying) {
          audioRef.current?.pause();
          setIsPlaying(false);
          addLog(`Пауза: ${artistName}`);
        } else {
          audioRef.current?.play().catch(() => {});
          setIsPlaying(true);
          addLog(`Воспроизведение: ${artistName}`);
        }
      } else {
        setPlayingArtistName(artistName);
        setCurrentTrackUrl(url);
        setIsPlaying(true);
        addLog(`Прослушивание трека автора ${artistName}`, 'success');
      }
    };
    const handleRemoveLike = async (artistId: string) => {
      try {
        await removeLike(artistId);

        setMyLikes(prev => prev.filter(a => a.ID !== artistId));
        setSwipedArtistIds(prev => {
          const next = prev.filter(id => id !== artistId);
          localStorage.setItem('scrapers_swiped_artist_ids', JSON.stringify(next));
          return next;
        });

        addLog("Лайк удалён", "success");
      } catch (e: any) {
        addLog(`Ошибка удаления лайка: ${e.message}`, "error");
      }
    };
    const handlePublishNews = async (newsId: string, planId: string) => {
      try {
        const response = await makeApiRequest('/api/v1/payments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ news_id: newsId, plan_id: planId }),
        });

        if (response.payment_url) {
          // window.open(response.payment_url, '_blank');
          window.location.href = response.payment_url;
          addLog('Платёж создан, ссылка открыта', 'success');
        }
      } catch (error) {
        addLog('Ошибка создания платежа', 'error');
      }
    };
    // Skip Forward/Backward 10 seconds
    const handleSeekAudio = (secondsOffset: number) => {
      const now = Date.now();
      // Throttle seek actions to once per 350ms to prevent double-clicks/double-taps from triggering twice
      if (now - lastSeekTime.current < 350) return;
      lastSeekTime.current = now;

      if (audioRef.current && currentTrackUrl) {
        let targetTime = audioRef.current.currentTime + secondsOffset;
        if (targetTime < 0) targetTime = 0;
        if (targetTime > audioRef.current.duration) targetTime = audioRef.current.duration;
        audioRef.current.currentTime = targetTime;
        setTrackCurrentTime(targetTime);
        addLog(`Перемотка: ${secondsOffset > 0 ? '+' : ''}${secondsOffset} сек`);
      }
    };

    const handleTimelineScrub = (percentage: number) => {
      if (audioRef.current && currentTrackUrl && audioRef.current.duration) {
        const targetTime = (percentage / 100) * audioRef.current.duration;
        audioRef.current.currentTime = targetTime;
        setTrackCurrentTime(targetTime);
      }
    };

    // Perform Swiping Actions (Like / Skip)
    const handlePerformSwipeAction = async (targetArtist: Artist, action: 'like' | 'skip') => {
      if (swipeAnimation) return;

      setSwipeAnimation(action);

      // Save swipe event locally immediately to guarantee they are never shown again
      setSwipedArtistIds(prev => {
        const next = [...prev, targetArtist.ID];
        localStorage.setItem('scrapers_swiped_artist_ids', JSON.stringify(next));
        return next;
      });

      setTimeout(async () => {
        try {
          if (simulationMode) {
            if (action === 'like') {
              const currentLikes = JSON.parse(localStorage.getItem('scrapers_sim_liked_ids') || '[]');
              if (!currentLikes.includes(targetArtist.ID)) {
                currentLikes.push(targetArtist.ID);
                localStorage.setItem('scrapers_sim_liked_ids', JSON.stringify(currentLikes));
              }
            } else {
              const currentSkips = JSON.parse(localStorage.getItem('scrapers_sim_skipped_ids') || '[]');
              if (!currentSkips.includes(targetArtist.ID)) {
                currentSkips.push(targetArtist.ID);
                localStorage.setItem('scrapers_sim_skipped_ids', JSON.stringify(currentSkips));
              }
            }
            addLog(`Обработан свайп (Локально): ${targetArtist.Nickname} -> ${action === 'like' ? 'Лайк' : 'Скип'}`, 'success');
          } else {
            // Send request with standard token according to user instruction
            await makeApiRequest(`/api/v1/artists/${targetArtist.ID}/action`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action })
            });

            // ✅ Добавляем в лайки ТОЛЬКО при лайке
            if (action === 'like') {
              setMyLikes(prev => {
                if (prev.some(a => a.ID === targetArtist.ID)) {
                  return prev;
                }
                return [...prev, targetArtist];
              });
            }

            addLog(`Обработан свайп (Сервер): ${targetArtist.Nickname} -> ${action === 'like' ? 'Лайк' : 'Скип'}`, 'success');
          }
        } catch (e: any) {
          addLog(`Не удалось отправить свайп: ${e.message}`, 'error');
        }

        setDiscoveryIndex(prev => {
          const nextIdx = prev + 1;
          if (nextIdx === discoveryArtists.length - 1 && discoveryArtists.length > 0) {
            addLog("Листаем до предпоследней анкеты (n-1). Подгружаем следующую страницу...", "info");
            fetchDiscoveryFeed(true);
          }
          return nextIdx;
        });
        setSwipeAnimation(null);
      }, 400);
    };

    // Pointer gesture event handlers for tactile cards
    const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      // If pointer down is on/within a button or link, ignore to let button handle click/play event
      if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) {
        return;
      }
      setIsCurrentlyDragging(true);
      setDragStartPos({ x: e.clientX, y: e.clientY });
      e.currentTarget.setPointerCapture(e.pointerId);
    };

    const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isCurrentlyDragging || !dragStartPos) return;
      const diffX = e.clientX - dragStartPos.x;
      const diffY = e.clientY - dragStartPos.y;
      setCurrentDragOffset({ x: diffX, y: diffY });
    };

    const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>, artist: Artist) => {
      if (!isCurrentlyDragging) return;
      setIsCurrentlyDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);

      const threshold = 120;
      if (currentDragOffset.x > threshold) {
        handlePerformSwipeAction(artist, 'like');
      } else if (currentDragOffset.x < -threshold) {
        handlePerformSwipeAction(artist, 'skip');
      }

      setCurrentDragOffset({ x: 0, y: 0 });
      setDragStartPos(null);
    };

    // Auth submits
    const handleAuthSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError('');
      if (!nicknameInput.trim() || !passwordInput.trim()) {
        setAuthError('Введите логин и пароль!');
        return;
      }

      setAuthLoading(true);
      addLog(`Запрос аутентификации: ник=${nicknameInput}, режим=${authMode}`);

      try {
        if (simulationMode) {
          setTimeout(() => {
            const mockJwtToken = `Bearer local-simulated-jwt-token-for-${nicknameInput}`;
            localStorage.setItem('scrapers_token', mockJwtToken);
            setToken(mockJwtToken);

            const mockProfile: UserProfile = {
              id: `u-${Date.now()}`,
              nickname: nicknameInput,
              created_at: new Date().toISOString(),
              artist: null
            };
            localStorage.setItem('scrapers_sim_profile', JSON.stringify(mockProfile));
            setCurrentUser(mockProfile);

            setAuthLoading(false);
            addLog("Выполнен локальный демо-вход!", "success");
          }, 800);
          return;
        }

        // Live Backend
        if (authMode === 'login') {
          const data = await makeApiRequest('/api/v1/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nickname: nicknameInput, password: passwordInput })
          });

          if (data && data.access_token) {
            const accessToken = data.access_token; // чистый токен
            localStorage.setItem('scrapers_token', accessToken);
            setToken(accessToken);
            const newAccessToken = data.access_token; // чистый
            localStorage.setItem('scrapers_token', newAccessToken);
            setToken(newAccessToken);
            headers.set('X-Access-Token', newAccessToken);
            addLog("Авторизация на сервере пройдена успешно!", "success");
          } else {
            throw new Error("Бэкенд не вернул токен в ответе!");
          }
        } else {
          // Registration Request
          let registered = false;
          try {
            await makeApiRequest('/api/v1/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname: nicknameInput, password: passwordInput })
            });
            registered = true;
          } catch (err: any) {
            addLog("Ошибка POST /users, пробуем POST /users/register...", "info");
            await makeApiRequest('/api/v1/users/register', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname: nicknameInput, password: passwordInput })
            });
            registered = true;
          }

          if (registered) {
            addLog("Учетная запись создана. Вход в систему...", "success");
            const data = await makeApiRequest('/api/v1/users/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ nickname: nicknameInput, password: passwordInput })
            });
            if (data && data.access_token) {
              const authBearer = `Bearer ${data.access_token}`;
              localStorage.setItem('scrapers_token', authBearer);
              setToken(authBearer);
            }
          }
        }
      } catch (err: any) {
        setAuthError(err.message || 'Ошибка подключения к серверу. Убедитесь в активности бэкенда.');
      } finally {
        setAuthLoading(false);
      }
    };

    const handleLogout = () => {
      // 1. Удаляем токены
      localStorage.removeItem('scrapers_token');
      localStorage.removeItem('scrapers_refresh_token');

      // ✅ ВАЖНО: удаляем локальный список свайпов (чтобы новый акк видел всех)
      localStorage.removeItem('scrapers_swiped_artist_ids');

      // 2. Сбрасываем авторизацию и юзера
      setToken(null);
      setCurrentUser(null);

      // 3. Сбрасываем ленту
      setDiscoveryArtists([]);
      setDiscoveryIndex(0);
      setDiscoveryLoading(false);
      setSwipedArtistIds([]);

      // 4. Сбрасываем лайки и КЭШ лайков
      setMyLikes([]);
      setLikedMe([]);
      setLikesLoading(false);
      setLikesLoaded(false); // ✅ ВАЖНО

      // 5. Сбрасываем новости и КЭШ новостей
      setNewsList([]);
      setNewsLoading(false);
      setNewsCacheLoaded(false); // ✅ ВАЖНО
      setNewsSubTab('all');      // ✅ Сбрасываем подвкладку на "Общие"

      // 6. Сбрасываем форму профиля
      setProfileDescription('');
      setProfileGenres([]);
      setAvatarFile(null);
      setAudioFile(null);
      setAvatarFileName('');
      setAudioFileName('');
      setShowArtistProfileForm(false);
      setProfileSuccess('');
      setProfileError('');

      // 7. Останавливаем музыку
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
      setCurrentTrackUrl(null);
      setPlayingArtistName('');

      // 8. Сбрасываем вкладки
      setActiveTab('discover');
      setIsPublishModalOpen(false); // ✅ Закрываем модалку тарифов, если была открыта

      addLog("Сессия завершена, все данные очищены", "info");
    };

    // Create or Update Artist profile
    const handleSaveArtistProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      setProfileSuccess('');
      setProfileError('');
      setValidationErrors({});

      const errors: { description?: boolean; genres?: boolean; avatar?: boolean; audio?: boolean } = {};

      if (!profileDescription.trim()) {
        errors.description = true;
      }

      if (profileGenres.length === 0 || profileGenres.length > 3) {
        errors.genres = true;
      }

      const hasArtistProfile = !!currentUser?.artist;
      if (!hasArtistProfile) {
        if (!avatarFile) errors.avatar = true;
        if (!audioFile) errors.audio = true;
      }

      // 1. Проверка размеров файлов (до 10 МБ)
      const MAX_FILE_SIZE_MB = 10;
      const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

      if (avatarFile && avatarFile.size > MAX_FILE_SIZE_BYTES) {
        setProfileError(`Фото слишком большое! Макс размер: ${MAX_FILE_SIZE_MB} МБ.`);
        addLog(`Ошибка: фото превышает ${MAX_FILE_SIZE_MB} МБ`, "error");
        return;
      }

      if (audioFile && audioFile.size > MAX_FILE_SIZE_BYTES) {
        setProfileError(`Аудиофайл слишком большой! Макс размер: ${MAX_FILE_SIZE_MB} МБ.`);
        addLog(`Ошибка: аудио превышает ${MAX_FILE_SIZE_MB} МБ`, "error");
        return;
      }

      // 2. Проверка на заполненность полей (ошибки формы)
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        setProfileError("Пожалуйста, заполните выделенные поля анкеты!");
        addLog("Предотвращена отправка: не все поля анкеты заполнены", "error");
        return;
      }

      // 3. Включаем лоадер только когда все проверки пройдены
      setProfileSaving(true);

      try {
        if (simulationMode) {
          // Simulation Profile Updates
          setTimeout(() => {
            const loadedGenresDetails = genres.filter(g => profileGenres.includes(g.ID));
            const avatarUrlSim = avatarFile ? URL.createObjectURL(avatarFile) : (currentUser?.artist?.AvatarURL || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80");
            const audioUrlSim = audioFile ? URL.createObjectURL(audioFile) : (currentUser?.artist?.AudioURL || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");

            const updatedArtist: Artist = {
              ID: currentUser?.artist?.ID || `art-${Date.now()}`,
              UserID: currentUser?.id || "u-demouser",
              Nickname: currentUser?.nickname || "Артист",
              AvatarURL: avatarUrlSim,
              AudioURL: audioUrlSim,
              Description: profileDescription,
              Genres: loadedGenresDetails,
              CreatedAt: currentUser?.artist?.CreatedAt || new Date().toISOString()
            };

            const fullUpdatedUser = {
              ...currentUser!,
              artist: updatedArtist
            };

            localStorage.setItem('scrapers_sim_profile', JSON.stringify(fullUpdatedUser));
            setCurrentUser(fullUpdatedUser);

            const feed = localStorage.getItem('scrapers_sim_artists') ? JSON.parse(localStorage.getItem('scrapers_sim_artists')!) : MOCK_DISCOVERY_ARTISTS;
            const index = feed.findIndex((a: Artist) => a.ID === updatedArtist.ID);
            if (index !== -1) {
              feed[index] = updatedArtist;
            } else {
              feed.push(updatedArtist);
            }
            localStorage.setItem('scrapers_sim_artists', JSON.stringify(feed));

            setProfileSuccess("Профиль успешно сохранен (Режим симуляции)!");
            setProfileSaving(false);
            setShowArtistProfileForm(false);
            addLog("Анкета артиста обновлена локально", "success");
          }, 1200);
          return;
        }

        // Real server request
        const hasExistArtist = !!currentUser?.artist;
        const method = hasExistArtist ? 'PATCH' : 'POST';
        const endpoint = '/api/v1/artists';

        const formData = new FormData();
        formData.append('description', profileDescription);

        if (avatarFile) formData.append('avatar', avatarFile);
        if (audioFile) formData.append('audio', audioFile);

        formData.append('genre_ids', JSON.stringify(profileGenres));

        addLog(`Загрузка файлов на бэкенд: avatar=${avatarFile?.name || 'не выбран'}, audio=${audioFile?.name || 'не выбран'}`);

        const cleanToken = (token || '').replace(/^Bearer\s+/i, '');
        const response = await fetch(`${backendUrl}${endpoint}`, {
          method: method,
          headers: {
            'X-Access-Token': cleanToken
          },
          body: formData
        });

        const textOutput = await response.text();

        // 4. Обработка ответа сервера
        if (!response.ok) {
          let errorMsg = textOutput || `Возвращен код ошибки ${response.status}`;

          if (response.status === 413) {
            errorMsg = "Файлы слишком большие для сервера (413 Payload Too Large). Пожалуйста, загрузите файлы поменьше.";
          }

          throw new Error(errorMsg);
        }

        setProfileSuccess("Профиль успешно зарегистрирован и сохранен на S3 сервере!");
        addLog("Анкета успешно записана в базу данных", "success");
        await getMeDetails();
        setShowArtistProfileForm(false);

      } catch (err: any) {
        // 5. Обработка сетевых ошибок (Failed to fetch)
        let errorMessage = err.message;

        if (errorMessage === 'Failed to fetch' || errorMessage.includes('NetworkError')) {
          errorMessage = 'Ошибка соединения. Скорее всего, сервер отклонил запрос из-за слишком большого размера файлов, либо нет связи с интернетом.';
          addLog("Сетевая ошибка. Проверьте размер загружаемых файлов.", "error");
        } else if (errorMessage.includes('413') || errorMessage.toLowerCase().includes('too large')) {
          errorMessage = 'Файлы слишком большие. Сервер не может их принять.';
        }

        setProfileError(`Ошибка при загрузке: ${errorMessage}`);
      } finally {
        setProfileSaving(false);
      }
    };

    // Delete Artist Profile
    const handleDeleteArtistProfile = async () => {
      if (!window.confirm("Удалить анкету исполнителя? Вы больше не будете видны в ленте Musicians Matchmaker.")) return;
      try {
        if (simulationMode) {
          const copy = { ...currentUser!, artist: null };
          localStorage.setItem('scrapers_sim_profile', JSON.stringify(copy));
          setCurrentUser(copy);
          addLog("Анкета артиста ликвидирована в демо режиме", "success");
          return;
        }

        await makeApiRequest('/api/v1/artists', { method: 'DELETE' });
        addLog("Анкета успешно стерта из базы бэкенда", "success");
        await getMeDetails();
      } catch (e: any) {
        alert(`Ошибка при удалении анкеты: ${e.message}`);
      }
    };

    // Delete User Account
    const handleDeleteUserAccount = async () => {
      if (!window.confirm("Вы собираетесь полностью удалить аккаунт из системы? Это удалит профиль и очистит все данные.")) return;
      try {
        if (simulationMode) {
          localStorage.removeItem('scrapers_sim_profile');
          handleLogout();
          return;
        }

        await makeApiRequest('/api/v1/users/me', { method: 'DELETE' });
        addLog("Аккаунт пользователя удален с корнем", "success");
        handleLogout();
      } catch (e: any) {
        alert(`Ошибка при удалении аккаунта: ${e.message}`);
      }
    };

    // Create news handler
    const handlePublishNewsPost = async (e: React.FormEvent) => {
      e.preventDefault();
      setNewsValidationErrors({});
      setNewsError('');

      const errors: { title?: boolean; content?: boolean } = {};
      if (!newNewsTitle.trim()) {
        errors.title = true;
      }
      if (!newNewsContent.trim()) {
        errors.content = true;
      }

      if (Object.keys(errors).length > 0) {
        setNewsValidationErrors(errors);
        setNewsError("Пожалуйста, заполните выделенные обязательные поля новости!");
        addLog("Предотвращена отправка: не все поля новости заполнены", "error");
        return;
      }

      const currentArtistId = currentUser?.artist?.ID || currentUser?.artist?.id || "art-my";

      const MAX_FILE_SIZE_MB = 10;
      const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

      if (newsImageFile && newsImageFile.size > MAX_FILE_SIZE_BYTES) {
        setNewsError(`Фото новости слишком большое! Максимальный размер: ${MAX_FILE_SIZE_MB} МБ.`);
        addLog(`Ошибка: фото новости превышает ${MAX_FILE_SIZE_MB} МБ`, "error");
        return;
      }

      if (newsAudioFile && newsAudioFile.size > MAX_FILE_SIZE_BYTES) {
        setNewsError(`Аудио новости слишком большое! Максимальный размер: ${MAX_FILE_SIZE_MB} МБ.`);
        addLog(`Ошибка: аудио новости превышает ${MAX_FILE_SIZE_MB} МБ`, "error");
        return;
      }
      setNewNewsSaving(true);
      try {
        if (simulationMode) {
          // ... simulation code ...
          return;
        }

        // Live Request
        const formData = new FormData();
        formData.append('title', newNewsTitle);
        formData.append('content', newNewsContent);
        if (newsImageFile) {
          formData.append('image', newsImageFile);
        }
        if (newsAudioFile) {
          formData.append('audio', newsAudioFile);
        }

        const cleanToken = (token || '').replace(/^Bearer\s+/i, '');
        const response = await fetch(`${backendUrl}/api/v1/news`, {
          method: 'POST',
          headers: {
            'X-Access-Token': cleanToken
          },
          body: formData
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || `Код ошибки сервера ${response.status}`);
        }

        addLog("Новость успешно создана!", "success");
        setShowCreateNewsModal(false);
        setNewNewsTitle('');
        setNewNewsContent('');
        setNewsImageFile(null);
        setNewsAudioFile(null);
        setNewsImageFileName('');
        setNewsAudioFileName('');
        setNewsCacheLoaded(false); // ✅ сбрасываем кэш
        await fetchMyNews(true); // ✅ force = true

      } catch (err: any) {
        let errorMessage = err.message;

        if (errorMessage === 'Failed to fetch' || errorMessage.includes('NetworkError')) {
          errorMessage = 'Ошибка соединения. Скорее всего, файлы слишком большие и сервер отклонил запрос. Попробуйте загрузить файлы меньшего размера.';
          addLog("Сетевая ошибка при создании новости. Проверьте размер файлов.", "error");
        } else if (errorMessage.includes('413') || errorMessage.toLowerCase().includes('too large')) {
          errorMessage = 'Файлы слишком большие. Сервер не может их принять.';
        }

        setNewsError(errorMessage);
        alert(`Ошибка при публикации: ${errorMessage}`);
      } finally {
        setNewNewsSaving(false);
      }
    };

    // Delete news
    const handleDeleteNewsPost = async (id: number) => {
      if (!window.confirm('Удалить публикацию?')) return;

      await makeApiRequest(`/api/v1/news/${id}`, {
        method: 'DELETE'
      });

      setNewsList(prev => prev.filter(news => news.id !== id));
    };

    // Setup sample onboarding users for faster testing
    const playInteractiveOnboardingSwipe = (action: 'left' | 'right') => {
      setOnboardingTutorialSwipped(action);
      addLog(`В инструкции протестирован жест: ${action === 'right' ? 'ЛАЙК' : 'ПРОПУСТИТЬ'}`, 'info');
      setTimeout(() => {
        setOnboardingTutorialSwipped(null);
      }, 1500);
    };

    const handleApplyOnboardingCompleted = () => {
      localStorage.setItem('scrapers_onboarded', 'true');
      setHasCompletedOnboarding(true);
      addLog("Приветственная инструкция Musicians Matchmaker пройдена", "success");
    };

    // Helper selectors for dragging transforms (tactile feel)
    const calculateCardTransform = () => {
      if (isCurrentlyDragging) {
        const rot = (currentDragOffset.x / 15);
        return {
          transform: `translate3d(${currentDragOffset.x}px, ${currentDragOffset.y}px, 0) rotate(${rot}deg)`,
          transition: 'none'
        };
      }
      if (swipeAnimation === 'like') {
        return {
          transform: 'translate3d(400px, 50px, 0) rotate(15deg)',
          transition: 'all 0.35s ease-out',
          opacity: 0
        };
      }
      if (swipeAnimation === 'skip') {
        return {
          transform: 'translate3d(-400px, 50px, 0) rotate(-15deg)',
          transition: 'all 0.35s ease-out',
          opacity: 0
        };
      }
      return {
        transform: 'translate3d(0px, 0px, 0) rotate(0deg)',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      };
    };

    // Filtered news getter
    const displayedNews = newsList.filter(item => {
      if (newsSubTab === 'my') {
        // В "Моих новостях" показываем всё, что принадлежит текущему артисту (и DRAFT, и PUBLISHED)
        const currentArtistId = currentUser?.artist?.ID || currentUser?.artist?.id;
        return item.artist_id === currentArtistId;
      }

      return (item.status || '').toUpperCase() !== 'DRAFT';
    });

    return (
        <div className="min-h-screen w-full bg-neutral-950 text-neutral-100 flex items-center justify-center selection:bg-orange-500 selection:text-white relative overflow-hidden font-sans p-0 sm:p-4">

        {/* Decorative ambient SoundCloud colored auroras */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none z-0" />
        <div className="absolute bottom-20 left-0 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none z-0" />

        {/* Main Constant-Sized Device Container */}
        <div className="w-full max-w-md h-[100dvh] sm:h-[820px] bg-neutral-900 sm:border sm:border-neutral-800 sm:rounded-[40px] flex flex-col justify-between overflow-hidden relative sm:shadow-2xl sm:shadow-orange-500/5 z-10">

          {/* Header bar */}
          <header className="shrink-0 bg-neutral-900/95 border-b border-neutral-800 backdrop-blur-md px-4 py-3 shadow-md z-40">
          <div className="max-w-md mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="bg-gradient-to-tr from-orange-500 to-amber-600 p-2 rounded-xl shadow-lg shadow-orange-600/20">
                <Flame className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight font-display bg-gradient-to-r from-orange-400 via-orange-500 to-amber-300 bg-clip-text text-transparent">
                  Musicians Matchmaker
                </h1>
                <span className="text-[9px] text-neutral-400 block font-mono font-semibold tracking-wider">SOUNDCLOUD MATCHMAKER</span>
              </div>
            </div>

            {/*<div className="flex items-center space-x-2">*/}
            {/*  /!* Только настройки (опционально) *!/*/}
            {/*  <button*/}
            {/*      onClick={() => setShowConfigPanel(prev => !prev)}*/}
            {/*      className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700 transition"*/}
            {/*      title="Настройки разработчика"*/}
            {/*  >*/}
            {/*    <Settings className="w-3.5 h-3.5" />*/}
            {/*  </button>*/}
            {/*</div>*/}
          </div>

          {/* Development & Server base configuration tray */}
        {/*  {showConfigPanel && (*/}
        {/*    <div className="max-w-md mx-auto mt-2 p-3 bg-neutral-900 border border-neutral-800 rounded-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-150 relative z-50">*/}
        {/*      <div>*/}
        {/*        <div className="flex justify-between items-center mb-1">*/}
        {/*          <span className="text-xs font-semibold text-neutral-200">Адрес внешнего бэкенда:</span>*/}
        {/*          <button */}
        {/*            onClick={() => {*/}
        {/*              setBackendUrl('https://ornately-achieving-mite.cloudpub.ru');*/}
        {/*              addLog("Сброшено к основному бэкенду", "info");*/}
        {/*            }}*/}
        {/*            className="text-[9px] text-orange-500 hover:underline hover:text-orange-400 transition"*/}
        {/*          >*/}
        {/*            Сбросить на дефолт*/}
        {/*          </button>*/}
        {/*        </div>*/}
        {/*        <input*/}
        {/*          type="text"*/}
        {/*          value={backendUrl}*/}
        {/*          onChange={(e) => setBackendUrl(e.target.value)}*/}
        {/*          className="w-full text-xs bg-neutral-950 border border-neutral-800 px-2.5 py-1.5 rounded-md focus:outline-none focus:border-orange-500 font-mono text-neutral-300"*/}
        {/*          placeholder="например, http://localhost:8080"*/}
        {/*        />*/}
        {/*        <p className="text-[10px] text-neutral-400 mt-1">*/}
        {/*          Для локального запуска укажите <code className="text-orange-400">http://localhost:8080</code>*/}
        {/*        </p>*/}
        {/*      </div>*/}

        {/*      <div className="flex items-center justify-between p-2 bg-neutral-950 rounded-lg border border-neutral-800 text-xs">*/}
        {/*        <div>*/}
        {/*          <p className="text-neutral-300 font-semibold text-[11px]">Эмуляция автономной работы</p>*/}
        {/*          <p className="text-neutral-500 text-[10px]">Использует демо-базу данных. Выберите если сервер не запущен.</p>*/}
        {/*        </div>*/}
        {/*        <input*/}
        {/*          type="checkbox"*/}
        {/*          checked={simulationMode}*/}
        {/*          onChange={(e) => setSimulationMode(e.target.checked)}*/}
        {/*          className="w-4 h-4 accent-orange-500 rounded cursor-pointer"*/}
        {/*        />*/}
        {/*      </div>*/}

        {/*      /!* Quick Demo Pre-auth shortcuts *!/*/}
        {/*      {!token && (*/}
        {/*        <div className="pt-2 border-t border-neutral-800">*/}
        {/*          <span className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 block mb-1">Режим быстрого входа:</span>*/}
        {/*          <div className="grid grid-cols-2 gap-2">*/}
        {/*            <button*/}
        {/*              onClick={() => {*/}
        {/*                setNicknameInput('Хардбасс');*/}
        {/*                setPasswordInput('Хардбасс');*/}
        {/*                setAuthMode('login');*/}
        {/*                addLog("Выбран пресет 'Хардбасс'", "info");*/}
        {/*              }}*/}
        {/*              className="text-[11px] px-2 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-left rounded border border-neutral-700 text-neutral-300 transition"*/}
        {/*            >*/}
        {/*              🎹 Хардбасс*/}
        {/*            </button>*/}
        {/*            <button*/}
        {/*              onClick={() => {*/}
        {/*                setNicknameInput('Маша Акустика');*/}
        {/*                setPasswordInput('Маша123');*/}
        {/*                setAuthMode('login');*/}
        {/*                addLog("Выбран пресет 'Маша Акустика'", "info");*/}
        {/*              }}*/}
        {/*              className="text-[11px] px-2 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-left rounded border border-neutral-700 text-neutral-300 transition"*/}
        {/*            >*/}
        {/*              🎸 Маша Акустика*/}
        {/*            </button>*/}
        {/*          </div>*/}
        {/*        </div>*/}
        {/*      )}*/}

        {/*      /!* Simulated Live Console Logs *!/*/}
        {/*      <div className="pt-2 border-t border-neutral-805">*/}
        {/*        <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-neutral-400 block mb-1">*/}
        {/*          Консоль сетевых запросов (Live Logs)*/}
        {/*        </span>*/}
        {/*        <div className="bg-black/80 rounded-lg p-2 max-h-24 overflow-y-auto space-y-1 font-mono text-[9px] border border-neutral-800/80">*/}
        {/*          {logs.length === 0 ? (*/}
        {/*            <p className="text-neutral-600 text-center py-2">Логи запросов пусты...</p>*/}
        {/*          ) : (*/}
        {/*            logs.map((log, idx) => (*/}
        {/*              <div key={idx} className="flex space-x-1.5">*/}
        {/*                <span className="text-neutral-500">{log.time}</span>*/}
        {/*                <span className={*/}
        {/*                  log.type === 'success' ? 'text-emerald-400' :*/}
        {/*                  log.type === 'error' ? 'text-rose-400' : 'text-cyan-400'*/}
        {/*                }>*/}
        {/*                  {log.text}*/}
        {/*                </span>*/}
        {/*              </div>*/}
        {/*            ))*/}
        {/*          )}*/}
        {/*        </div>*/}
        {/*      </div>*/}
        {/*    </div>*/}
        {/*  )}*/}
        </header>

        {/* Primary Interaction Body */}
        <main className={`flex-1 w-full ${
          activeTab === 'discover' && token && hasCompletedOnboarding ? 'p-3 overflow-y-hidden' : 'p-4 overflow-y-auto'
        } overflow-x-hidden scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent flex flex-col min-h-0`}>

          {/* ======================================= */}
          {/* CASE A: Beautiful Instruction slides (Onboarding) */}
          {!hasCompletedOnboarding && (
            <Onboarding
              onboardingIndex={onboardingIndex}
              setOnboardingIndex={setOnboardingIndex}
              onboardingTutorialSwipped={onboardingTutorialSwipped}
              setOnboardingTutorialSwipped={setOnboardingTutorialSwipped}
              handleApplyOnboardingCompleted={handleApplyOnboardingCompleted}
            />
          )}

          {/* ======================================= */}
          {/* CASE B: Authenticate screen (Registration & Log in) */}
          {hasCompletedOnboarding && !token && (
            <>
              <Auth
                authMode={authMode}
                setAuthMode={setAuthMode}
                nicknameInput={nicknameInput}
                setNicknameInput={setNicknameInput}
                passwordInput={passwordInput}
                setPasswordInput={setPasswordInput}
                authLoading={authLoading}
                authError={authError}
                setAuthError={setAuthError}
                handleAuthSubmit={handleAuthSubmit}
              />
              {/* Simulated preset quick helpers info */}
              {/*<div className="mt-4 p-2.5 rounded-xl bg-orange-500/5 border border-orange-500/10 text-[10px] text-neutral-450 text-center">*/}
              {/*  При нерабочем внешнем бэкенде или CORS, включите <strong className="text-amber-400">«DEMO-ОФФЛАЙН»</strong> в правом верхнем меню для мгновенной симуляции!*/}
              {/*</div>*/}
            </>
          )}

          {/* ======================================= */}
          {/* CASE C: Authed Interactive Dashboard App */}
          {hasCompletedOnboarding && token && (
            <div className={activeTab === 'discover' ? "w-full h-full flex flex-col justify-between min-h-0" : "w-full space-y-4"}>

              {/* View Switching Tab Content */}

              {/* Tab 1: Discovery Swipes Screen */}
              {activeTab === 'discover' && (
                <div className="flex-1 flex flex-col justify-between min-h-0">

                  {discoveryLoading ? (
                    <div className="h-96 flex flex-col items-center justify-center space-y-3 bg-neutral-900 border border-neutral-800 rounded-3xl">
                      <span className="w-8 h-8 border-3 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
                      <p className="text-xs text-neutral-400">Ищем подходящих музыкантов вблизи...</p>
                    </div>
                  ) : discoveryIndex >= discoveryArtists.length ? (
                    <div className="h-96 flex flex-col items-center justify-center p-6 text-center bg-neutral-900 border border-neutral-800 rounded-3xl space-y-4 relative overflow-hidden">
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
                            onClick={() => {
                              // ✅ Очищаем историю свайпов, чтобы увидеть всех заново
                              localStorage.removeItem('scrapers_swiped_artist_ids');
                              setSwipedArtistIds([]);
                              setDiscoveryIndex(0); // Сбрасываем индекс на начало
                              fetchDiscoveryFeed(); // Запрашиваем заново с бэкенда
                            }}
                            className="text-xs px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold rounded-xl transition border border-neutral-700"
                        >
                          Загрузить заново
                        </button>

                        {/* Simulator additions */}
                        {simulationMode && (
                          <button
                            onClick={() => {
                              // Reset sim artists, likes, skips, and local swiped state
                              localStorage.removeItem('scrapers_sim_liked_ids');
                              localStorage.removeItem('scrapers_sim_skipped_ids');
                              localStorage.removeItem('scrapers_sim_artists');
                              localStorage.removeItem('scrapers_swiped_artist_ids');
                              setSwipedArtistIds([]);
                              setDiscoveryIndex(0);
                              addLog("Симуляционная база сброшена для повторного просмотра", "success");
                              setTimeout(() => {
                                fetchDiscoveryFeed();
                              }, 50);
                            }}
                            className="text-xs px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl transition shadow-md shadow-orange-600/10"
                          >
                            Сбросить свайпы
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    // Active card visual layout
                    (() => {
                      const activeArtist = discoveryArtists[discoveryIndex];
                      const leftThreshold = -80;
                      const rightThreshold = 80;
                      const dragX = currentDragOffset.x;

                      return (
                        <div className="flex-1 flex flex-col justify-between min-h-0 space-y-2">

                          {/* Drag Card Stack Container with high-end physical deck layered depth */}
                          <div className="flex-1 min-h-0 relative bg-neutral-950/20 p-1 rounded-3xl border border-neutral-850/50 flex flex-col justify-between">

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
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-gradient-to-tr from-orange-500 to-amber-500 text-white p-5 rounded-full border-4 border-white shadow-2xl animate-in zoom-in-50 duration-75"
                              >
                                <Heart className="w-14 h-14 fill-current text-white" />
                              </div>
                            )}
                            {dragX < -30 && (
                              <div
                                style={{ opacity: Math.min(1, (-dragX - 30) / 100) }}
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-black/80 text-red-500 p-5 rounded-full border-4 border-red-500 shadow-2xl animate-in zoom-in-50 duration-75"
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
                                  className="absolute bottom-2.5 right-2.5 p-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition shadow-lg hover:scale-105 active:scale-95 duration-100 z-30"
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
                              <div className="flex items-center gap-1.5 mb-1">
                                <h3 className="text-lg sm:text-xl font-extrabold font-display text-white leading-tight">
                                  {activeArtist.Nickname}
                                </h3>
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
                              className="p-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 transition text-red-500 border border-neutral-850 hover:border-red-500/20 shadow-md active:scale-90"
                              title="Пропустить анкету (Свайп влево)"
                            >
                              <X className="w-4.5 h-4.5" />
                            </button>

                            <button
                              onClick={() => handlePerformSwipeAction(activeArtist, 'like')}
                              className="p-2.5 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white transition shadow-md shadow-orange-600/10 active:scale-90"
                              title="Поставить Лайк (Свайп вправо)"
                            >
                              <Heart className="w-4.5 h-4.5 fill-current" />
                            </button>
                          </div>

                        </div>
                      );
                    })()
                  )}

                </div>
              )}

              {/* Tab 2: SoundCloud News List Screen */}
              {activeTab === 'news' && (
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
                        Мои новости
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
                          className="text-neutral-404 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {newsError && (
                        <div className="p-2.5 bg-rose-950/50 border border-rose-800/60 rounded-xl text-[10.5px] text-rose-300 font-medium">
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
                                accept=".mp3,.m4a,.aac,.wav,.ogg,.caf"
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
                          className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold p-2 rounded-xl text-xs transition"
                        >
                          {newNewsSaving ? 'Создаём...' : 'Создать'}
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
                        <p className="text-[10px] text-neutral-500 mt-2">
                          Только зарегистрированные авторы с анкетой могут публиковать новости. Вы можете стать им в своем профиле!
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {displayedNews.map((news) => {
                        // Lookup publisher name if mock or loaded
                        const isMyPost = currentUser?.artist && news.artist_id === (currentUser?.artist?.ID || currentUser?.artist?.id);

                        return (
                          <div key={news.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden self-start transition-all duration-300">

                            {news.image_url && (
                                <div className="aspect-video bg-neutral-950 overflow-hidden relative">
                                  <img
                                      src={news.image_url}
                                      alt={news.title}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-contain" // ← object-contain вместо object-cover
                                  />
                                {/* Circular Play action button overlaying the image, exactly like on the profile cards */}
                                {news.audio_url && (
                                  <button
                                    onClick={() => togglePlayTrack(news.audio_url, news.title)}
                                    className="absolute bottom-3 right-3 p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition shadow-lg hover:scale-105 active:scale-95 duration-100 z-30"
                                  >
                                    {isPlaying && currentTrackUrl === news.audio_url ? (
                                      <Pause className="w-4 h-4 fill-current" />
                                    ) : (
                                      <Play className="w-4 h-4 fill-current" />
                                    )}
                                  </button>
                                )}
                              </div>
                            )}

                            <div className="p-4 space-y-2">
                              <div className="flex justify-between items-start">
                                <h4 className="text-base font-bold font-display text-white">{news.title}</h4>

                                <div className="flex items-center space-x-1">
                                  {newsSubTab === "my" && isMyPost && (
                                      <button
                                          onClick={() => handleDeleteNewsPost(news.id)}
                                          className="p-1 px-2.5 bg-neutral-950 hover:bg-red-950 hover:text-red-400 text-neutral-400 rounded-lg transition border border-neutral-805"
                                          title="Удалить мою публикацию"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                  )}

                                  {/* ✅ ОРАНЖЕВАЯ КНОПКА ОПУБЛИКОВАТЬ (только для своих DRAFT новостей) */}
                                  {newsSubTab === "my" && isMyPost && news.status === 'DRAFT' && (
                                      <div className="relative group">
                                        <button
                                            onClick={() => {
                                              // Показываем модалку с планами
                                              setPublishNewsId(news.id);
                                              setIsPublishModalOpen(true);
                                            }}
                                            className="px-3 py-1 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold rounded-lg transition flex items-center space-x-1 shadow-md shadow-orange-600/20"
                                        >
                                          <Sparkles className="w-3 h-3" />
                                          <span>Опубликовать</span>
                                        </button>
                                      </div>
                                  )}

                                  {/* Статус для опубликованных */}
                                </div>
                              </div>

                              <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-wrap">
                                {news.content}
                              </p>

                              <div className="flex items-center justify-between pt-2 border-t border-neutral-850">
                                <span className="text-[10px] font-mono text-neutral-500">
                                  {new Date(news.created_at).toLocaleDateString()}
                                </span>

                                {/* If no image was given, we still show the identical play button on the right */}
                                {!news.image_url && news.audio_url && (
                                  <button
                                    onClick={() => togglePlayTrack(news.audio_url, news.title)}
                                    className="p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full transition shadow-lg hover:scale-105 active:scale-95 duration-100"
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
              )}

              {/* Tab 3: Likes and Fans Connections */}
              {activeTab === 'likes' && (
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
                              <div className="space-y-3">
                                {myLikes.map(artist => (
                                    <div key={artist.ID} className="bg-neutral-900 border border-neutral-805 p-3 rounded-2xl flex items-center space-x-3">
                                      <img
                                          src={artist.AvatarURL || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&q=80"}
                                          alt={artist.Nickname}
                                          referrerPolicy="no-referrer"
                                          className="w-12 h-12 object-cover rounded-xl"
                                      />
                                      <div className="flex-1 min-w-0">
                                        <h4 className="text-xs font-bold text-white truncate">{artist.Nickname}</h4>
                                        <p className="text-[10px] text-neutral-400 line-clamp-1">{artist.Description || ''}</p>
                                        {artist.Genres && artist.Genres.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-1">
                                              {artist.Genres.slice(0, 2).map((g: any) => (
                                                  <span key={g.ID} className="text-[8px] bg-orange-600/20 text-orange-400 px-1.5 py-0.5 rounded font-mono uppercase font-bold border border-orange-500/20">
                                          {g.Name}
                                      </span>
                                              ))}
                                            </div>
                                        )}

                                      </div>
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
                                              className="p-2 bg-orange-600 hover:bg-orange-500 text-white rounded-full transition-all"
                                          >
                                            {isPlaying && currentTrackUrl === artist.AudioURL ? (
                                                <Pause className="w-3.5 h-3.5 fill-current" />
                                            ) : (
                                                <Play className="w-3.5 h-3.5 fill-current" />
                                            )}
                                          </button>
                                      )}

                                    </div>
                                ))}
                              </div>
                          )
                      )}

                      {likesSubTab === 'liked-me' && (
                        likedMe.length === 0 ? (
                          <div className="bg-neutral-900 rounded-3xl p-6 text-center border border-neutral-800">
                            <p className="text-xs text-neutral-401">Вас еще никто не успел лайкнуть.</p>
                            <p className="text-[10px] text-neutral-500 mt-2">
                              Удостоверьтесь, что вы заполнили анкету в профиле, чтобы появиться в ленте открытий!
                            </p>
                          </div>
                        ) : (
                          likedMe.map(userItem => {
                            const art = userItem.artist;
                            return (
                              <div key={userItem.id} className="bg-neutral-900 border border-neutral-805 p-3 rounded-2xl space-y-2">
                                <div className="flex items-center space-x-3">
                                  <img
                                    src={art?.AvatarURL || "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&q=80"}
                                    alt={art?.Nickname || userItem.nickname}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-12 object-cover rounded-xl border border-neutral-800"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="text-xs font-bold text-white">{art?.Nickname || userItem.nickname}</h4>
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
                                      className="p-2 bg-orange-600 hover:bg-orange-500 text-white rounded-full transition"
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
              )}

              {/* Tab 4: My Profile & Settings Screen */}
              {activeTab === 'profile' && (
                <div className="space-y-4 animate-in fade-in duration-200">

                  {isLoadingUser ? (
                    <div className="text-center py-6 text-xs text-neutral-400">Синхронизация профиля...</div>
                  ) : (
                    <div className="space-y-4">

                      {/* User credentials Header */}
                      <div className="bg-neutral-900 p-4 rounded-2xl border border-neutral-800 relative overflow-hidden">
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
                        <div className="bg-gradient-to-tr from-neutral-900 to-neutral-850 border border-neutral-800 rounded-3xl p-6 text-center space-y-4">
                          <div className="w-14 h-14 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center mx-auto border border-orange-500/20 animate-bounce">
                            <Radio className="w-7 h-7" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-md font-bold text-white font-display">Стань своим среди своих!</h4>
                            <p className="text-xs text-neutral-350 max-w-sm mx-auto leading-relaxed">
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
                                        setPlayingArtistName(currentUser.artist.Nickname);
                                        setIsPlaying(true);
                                      }
                                    }
                                  }}
                                  className="p-2 bg-neutral-900 border border-neutral-800 hover:border-orange-500 rounded-lg text-orange-500 transition active:scale-95"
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
                                  // Populate edit fields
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
                                className="w-full bg-neutral-950 hover:bg-red-950/20 border border-neutral-855 text-red-400 hover:text-red-300 transition duration-150 py-2 rounded-xl text-xs font-semibold"
                              >
                                Удалить анкету исполнителя
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Artist Profile Settings Fields Form Panel */}
                      {showArtistProfileForm && (
                        <div className="bg-neutral-900 p-5 rounded-2xl border border-neutral-800 space-y-4">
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
                              className="text-neutral-450 hover:text-white text-xs underline"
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
                            <div className="p-2 bg-rose-950/80 border border-rose-800 rounded-xl text-[11px] text-rose-300">
                              {profileError}
                            </div>
                          )}

                          <form onSubmit={handleSaveArtistProfile} className="space-y-4 text-xs">

                            {/* 1. Description */}
                            <div>
                              <label className={`block text-[10px] uppercase font-bold mb-1 transition-colors ${validationErrors.description ? 'text-rose-405 font-bold' : 'text-neutral-400'}`}>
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
                                placeholder="Привет! Пишу треки в стиле drum labels, ищу басиста..."
                                className={`w-full bg-neutral-950 border rounded-xl p-2.5 text-xs text-white focus:outline-none transition-all ${
                                  validationErrors.description 
                                    ? 'border-red-550 bg-red-950/10 focus:border-red-500' 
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
                                <label className={`block text-[10px] uppercase font-bold mb-1 min-h-[28px] flex items-end transition-colors ${validationErrors.avatar ? 'text-rose-405 font-bold' : 'text-neutral-400'}`}>
                                  Аватар / Фото профиля (PNG/JPG)
                                </label>
                                <label className={`w-full h-12 border border-dashed rounded-xl cursor-pointer flex flex-col items-center justify-center p-2 text-center transition-all ${
                                  validationErrors.avatar
                                    ? 'border-red-500 bg-red-950/15'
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
                                  <Camera className="w-3.5 h-3.5 text-neutral-450 mb-0.5" />
                                  <span className="text-[8px] text-neutral-405 truncate w-full px-1">
                                    {avatarFileName ? avatarFileName : 'Выбрать фото'}
                                  </span>
                                </label>
                                <div className="text-[8px] text-neutral-500 mt-1 truncate min-h-[12px]">
                                  {avatarFileName ? `Выбран: ${avatarFileName}` : (currentUser?.artist?.AvatarURL && !avatarFile ? 'Загружен' : 'Не выбран')}
                                </div>
                              </div>

                              <div>
                                <label className={`block text-[10px] uppercase font-bold mb-1 min-h-[28px] flex items-end transition-colors ${validationErrors.audio ? 'text-rose-455 font-bold' : 'text-neutral-400'}`}>
                                  Аудио трек (MP3)
                                </label>
                                <label className={`w-full h-12 border border-dashed rounded-xl cursor-pointer flex flex-col items-center justify-center p-2 text-center transition-all ${
                                  validationErrors.audio
                                    ? 'border-red-500 bg-red-950/15'
                                    : 'border-neutral-850 bg-neutral-950 hover:border-orange-500'
                                }`}>
                                  <input
                                    type="file"
                                    accept=".mp3,.m4a,.aac,.wav,.ogg,.caf"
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
                                  <Upload className="w-3.5 h-3.5 text-neutral-450 mb-0.5" />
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
                              <label className={`block text-[10px] uppercase font-bold mb-1 transition-colors ${validationErrors.genres ? 'text-rose-405 font-bold' : 'text-neutral-400'}`}>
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
                                    .filter(g => (g?.Name ?? '').toLowerCase().includes((genreSearchQuery ?? '').toLowerCase()))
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
                                            : 'border-neutral-805 hover:bg-neutral-850 text-neutral-400'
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
                              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold p-2.5 rounded-xl text-xs transition active:scale-[0.99] disabled:bg-neutral-800 disabled:text-neutral-500"
                            >
                              {profileSaving ? 'Отправка данных на S3...' : 'Сохранить анкету исполнителя'}
                            </button>

                            {/* Delete profile separately */}
                            {currentUser?.artist && (
                              <button
                                type="button"
                                onClick={handleDeleteArtistProfile}
                                className="w-full bg-neutral-950 hover:bg-red-950/40 border border-neutral-850 text-red-400 hover:text-red-300 transition duration-150 p-2 rounded-xl text-xs font-semibold"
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
                            className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs py-2 px-4 rounded-xl transition font-semibold flex items-center justify-center space-x-1 border border-neutral-750"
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
                  )}

                </div>
              )}

            </div>
          )}

        </main>
          {/* Модалка выбора плана публикации */}
          {isPublishModalOpen && (
              <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                <div className="bg-neutral-900 rounded-2xl p-6 max-w-sm w-full border border-neutral-800">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Выберите тариф</h3>
                    <button
                        onClick={() => {
                          setIsPublishModalOpen(false);
                          setPublishNewsId(null);
                        }}
                        className="text-neutral-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {plansLoading ? (
                      <div className="text-center py-8 text-neutral-400">Загрузка тарифов...</div>
                  ) : (
                      <div className="space-y-3">
                        {plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => {
                                  if (publishNewsId) {
                                    handlePublishNews(publishNewsId, plan.id);
                                    setIsPublishModalOpen(false);
                                    setPublishNewsId(null);
                                  }
                                }}
                                className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-4 rounded-xl flex justify-between items-center transition border border-neutral-700 hover:border-orange-500"
                            >
                              <div className="text-left">
                                <span className="font-bold">{plan.name}</span>
                                <span className="block text-xs text-neutral-400">
                    {plan.duration_days} {plan.duration_days === 1 ? 'день' : 'дней'} публикации
                  </span>
                              </div>
                              <span className="text-xl font-bold text-orange-500">
                  {plan.price_rubles} ₽
                </span>
                            </button>
                        ))}
                      </div>
                  )}
                </div>
              </div>
          )}

        {/* ======================================= */}
        {/* Tab bar (always visible for Authed users) as requested */}
        {token && hasCompletedOnboarding && (
          <>
            {/* Bottom Floating SoundCloud Theme persistent Player container */}
            {currentTrackUrl ? (
              <div
                className="bg-neutral-956/95 backdrop-blur-md border-t border-b border-neutral-850 p-2 py-2 px-4 h-[76px] shadow-xl z-20 shrink-0 animate-in slide-in-from-bottom-2 duration-200"
                id="floating_soundcloud_track_player"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2 min-w-0">
                    <div className="p-1 px-1.5 bg-orange-500/20 rounded text-orange-500 shrink-0 animate-spin" style={{ animationDuration: '6s' }}>
                      <Radio className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[8px] uppercase font-mono tracking-wider text-orange-500 block font-semibold leading-none">СЕЙЧАС ИГРАЕТ</span>
                      <h5 className="text-[10px] font-bold text-white truncate leading-tight mt-0.5">{playingArtistName}</h5>
                    </div>
                  </div>

                  {/* 10 seconds offset controls */}
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleSeekAudio(-10);
                      }}
                      className="p-1 text-center bg-neutral-950 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition text-[12px] font-mono font-bold w-13"
                      title="Перемотать на 10 сек назад"
                    >
                      -10с
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        togglePlayTrack(currentTrackUrl, playingArtistName);
                      }}
                      className="p-1 px-1.5 bg-orange-600 text-white rounded-full transition-transform hover:scale-105 active:scale-95"
                    >
                      {isPlaying ? (
                        <Pause className="w-4.5 h-4.5 fill-current" />
                      ) : (
                        <Play className="w-4.5 h-4.5 fill-current" />
                      )}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleSeekAudio(10);
                      }}
                      className="p-1 text-center bg-neutral-950 hover:bg-neutral-800 rounded text-neutral-400 hover:text-white transition text-[12px] font-mono font-bold w-13"
                      title="Перемотать на 10 сек вперед"
                    >
                      +10с
                    </button>
                  </div>
                </div>

                {/* Scrubbing bar with elapsed / total time representation */}
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between text-[8px] font-mono text-neutral-500 leading-none">
                    <span>
                      {Math.floor(trackCurrentTime / 60)}:
                      {String(Math.floor(trackCurrentTime % 60)).padStart(2, '0')}
                    </span>
                    <span>
                      {trackDuration ? (
                        `${Math.floor(trackDuration / 60)}:${String(Math.floor(trackDuration % 60)).padStart(2, '0')}`
                      ) : (
                        '0:00'
                      )}
                    </span>
                  </div>

                  <div className="relative w-full h-6 flex items-center">
                    {/* Фоновая дорожка (серая) */}
                    <div className="absolute w-full h-1.5 rounded-full bg-[#404040] pointer-events-none" />

                    {/* Пройденная часть (белая) */}
                    <div
                        className="absolute h-1.5 rounded-full bg-white pointer-events-none transition-all duration-100"
                        style={{ width: `${trackProgress || 0}%` }}
                    />

                    {/* Ползунок */}
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={trackProgress || 0}
                        onChange={(e) => handleTimelineScrub(Number(e.target.value))}
                        className="relative w-full h-6 appearance-none cursor-pointer bg-transparent z-10"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="bg-neutral-956/95 backdrop-blur-md border-t border-b border-neutral-850 p-2.5 px-4 h-[76px] flex items-center justify-center text-center z-20 shrink-0"
                id="floating_soundcloud_track_player_placeholder"
              >
                <div className="flex items-center space-x-2 text-neutral-500 text-xs font-semibold">
                  <Music className="w-4 h-4 text-neutral-600 animate-pulse" />
                  <span>Выберите трек у любого музыканта для прослушивания 🎧</span>
                </div>
              </div>
            )}

            <nav
              className="sticky bottom-0 bg-neutral-900 border-t border-neutral-800 px-3 py-2 shrink-0 z-40 transition-all duration-300 shadow-xl"
              id="scrapers_global_tab_bar"
            >
            <div className="max-w-md mx-auto grid grid-cols-4 gap-2">

              {/* Swiper discovery tab */}
              <button
                onClick={() => {
                  setActiveTab('discover');
                }}
                className={`flex flex-col items-center py-1 transition-all rounded-xl ${
                  activeTab === 'discover' 
                    ? 'text-orange-500 bg-orange-500/5 font-bold scale-102' 
                    : 'text-neutral-405 hover:text-white'
                }`}
              >
                <Flame className="w-5 h-5 mb-0.5" />
                <span className="text-[9px] uppercase tracking-wider font-semibold">Свайпы</span>
              </button>

              {/* News feed tab */}
              <button
                onClick={() => {
                  setActiveTab('news');
                }}
                className={`flex flex-col items-center py-1 transition-all rounded-xl ${
                  activeTab === 'news' 
                    ? 'text-orange-500 bg-orange-500/5 font-bold scale-102' 
                    : 'text-neutral-405 hover:text-white'
                }`}
              >
                <FileText className="w-5 h-5 mb-0.5" />
                <span className="text-[9px] uppercase tracking-wider font-semibold">Аудио новости</span>
              </button>

              {/* My Likes list tab */}
              <button
                onClick={() => {
                  setActiveTab('likes');
                }}
                className={`flex flex-col items-center py-1 transition-all rounded-xl ${
                  activeTab === 'likes' 
                    ? 'text-orange-500 bg-orange-500/5 font-bold scale-102' 
                    : 'text-neutral-405 hover:text-white'
                }`}
              >
                <Heart className="w-5 h-5 mb-0.5" />
                <span className="text-[9px] uppercase tracking-wider font-semibold">Лайки</span>
              </button>

              {/* User credentials edit tab */}
              <button
                onClick={() => {
                  setActiveTab('profile');
                }}
                className={`flex flex-col items-center py-1 transition-all rounded-xl ${
                  activeTab === 'profile' 
                    ? 'text-orange-500 bg-orange-500/5 font-bold scale-102' 
                    : 'text-neutral-450 hover:text-white'
                }`}
              >
                <User className="w-5 h-5 mb-0.5" />
                <span className="text-[9px] uppercase tracking-wider font-semibold">Профиль</span>
              </button>

            </div>
          </nav>
        </>
      )}

        {/* Humble Footer for Unauthed or Onboarding state */}
        {(!token || !hasCompletedOnboarding) && (
          <footer className="py-4 text-center border-t border-neutral-900 bg-neutral-950 text-[10px] text-neutral-500 space-y-1">
            <p>Musicians Matchmaker App © 2026 • Ультимативная музыкальная площадка</p>
            {/*<p className="font-mono text-[9px] text-neutral-600">*/}
            {/*  Подключение: <span className="text-orange-500/70">{backendUrl}</span>*/}
            {/*</p>*/}
          </footer>
        )}

        </div> {/* Closing the Devices Chassis Container */}
      </div>
    );
  }
