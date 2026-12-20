import { Genre, Artist, NewsItem } from './types';

export const DEFAULT_GENRES: Genre[] = [
  { ID: "6c04db42-3515-44b3-b9db-2fea95cd117a", Name: "Alternative" },
  { ID: "3c403182-25e4-4529-876d-b58089c78a69", Name: "Blues" },
  { ID: "65e5acf7-e41f-4e3f-b467-124c4d1ffd9b", Name: "Classical" },
  { ID: "86d35c27-7ba1-484f-b4fa-acc6f22e122a", Name: "Electronic" },
  { ID: "c2b9f477-85c7-4539-b071-a507494983a0", Name: "Hip Hop" },
  { ID: "1504774f-a1e7-4bd5-ba03-539755a0fb50", Name: "Pop" },
  { ID: "50eabeb0-9564-4a01-9244-1a629924f05a", Name: "Rock" },
  { ID: "35908d6a-551b-4928-ae4c-a85801882af5", Name: "Techno" }
];


export function normalizeGenres(raw: any): Genre[] {
  if (!Array.isArray(raw)) return [];
  return raw
      .filter(Boolean)
      .map((g: any) => ({
        ID:   g.ID   ?? g.id   ?? g.genre_id ?? g.GenreID ?? '',
        Name: g.Name ?? g.name ?? g.title    ?? g.GenreName ?? '',
      }))
      .filter(g => g.ID && g.Name);
}

export const MOCK_DISCOVERY_ARTISTS: Artist[] = [
  {
    ID: "art-mock-1",
    UserID: "u-mock-1",
    Nickname: "Борузня",
    AvatarURL: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&q=80",
    AudioURL: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    Description: "Создаю атмосферный синтвейв и неоновые саундтреки для ночных поездок. Ищу вокалиста для нового альбома в стиле 80-х.",
    Genres: [{ ID: "73ccf624-b6f5-4120-83ed-c1213354d02a", Name: "Electronic" }, { ID: "dc134b48-b861-4b3b-b44c-74fea0919ec1", Name: "Techno" }],
    CreatedAt: "2026-06-17T03:03:17Z"
  },
  {
    ID: "art-mock-2",
    UserID: "u-mock-2",
    Nickname: "Маша Акустика",
    AvatarURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&q=80",
    AudioURL: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    Description: "Пишу нежные акустические баллады под гитару и укулеле. Буду рада коллаборациям с хорошим битмейкером/аранжировщиком.",
    Genres: [{ ID: "4a8580af-d4be-44da-8645-13cf7d270362", Name: "Acoustic" }],
    CreatedAt: "2026-06-18T05:12:00Z"
  },
  {
    ID: "art-mock-3",
    UserID: "u-mock-3",
    Nickname: "Хардбасс DJ",
    AvatarURL: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&q=80",
    AudioURL: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    Description: "Максимальный кач, русская электронная школа. Ищу рэпера или MC для убойного фита.",
    Genres: [{ ID: "dc134b48-b861-4b3b-b44c-74fea0919ec1", Name: "Techno" }],
    CreatedAt: "2026-06-17T03:00:33Z"
  }
];

export const MOCK_NEWS_ITEMS: NewsItem[] = [
  {
    id: "news-mock-1",
    artist_id: "art-mock-1",
    title: "Новый сингл 'Neon Night' заряжает!",
    content: "Рады представить новый сингл! Сведение делали полностью своими силами на домашней студии. Трек доступен для прослушивания. Качает нереально, зацените!",
    image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80",
    audio_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    created_at: "2026-06-19T14:12:07Z"
  },
  {
    id: "news-mock-2",
    artist_id: "art-mock-2",
    title: "Аудио новости.",
    content: "Слушайте свежий выпуск еженедельного дайджеста новостей! Здесь мы обсуждаем новые музыкальные релизы на Musicians Matchmaker, делимся советами по оформлению анкет и анонсируем крутые хакатоны для авторов.",
    image_url: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=600&q=80",
    audio_url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    created_at: "2026-06-18T10:05:00Z"
  }
];
