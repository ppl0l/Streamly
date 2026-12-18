import bcrypt from 'bcryptjs';
import { getDbPool, initDatabase } from './db.js';

export async function seedDatabase() {
  const pool = await getDbPool();

  try {

    const [existingMovies]: any = await pool.query('SELECT COUNT(*) as cnt FROM movies');
    if (existingMovies[0] && existingMovies[0].cnt > 0) {
      console.log('[Seed] Database already initialized. Preserving existing movies and user data.');
      return;
    }

    console.log('[Seed] Seeding genres in English...');
    const genres = [
      { name: 'Sci-Fi', slug: 'sci-fi', icon: 'Rocket' },
      { name: 'Action', slug: 'action', icon: 'Flame' },
      { name: 'Drama', slug: 'drama', icon: 'Theater' },
      { name: 'Comedy', slug: 'comedy', icon: 'Smile' },
      { name: 'Thriller', slug: 'thriller', icon: 'Eye' },
      { name: 'Fantasy', slug: 'fantasy', icon: 'Sparkles' },
      { name: 'Crime', slug: 'crime', icon: 'ShieldAlert' },
      { name: 'Animation', slug: 'animation', icon: 'Film' },
      { name: 'Series', slug: 'series', icon: 'Tv' },
    ];

    for (const g of genres) {
      await pool.query('INSERT IGNORE INTO genres (name, slug, icon) VALUES (?, ?, ?)', [g.name, g.slug, g.icon]);
    }

    console.log('[Seed] Seeding 15 Movies & 10 Series with authentic English posters and full episode lists...');

    const sampleStreams = [
      'https://vjs.zencdn.net/v/oceans.mp4',
      'https://media.w3.org/2010/05/sintel/trailer.mp4',
      'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      'https://www.w3schools.com/html/mov_bbb.mp4',
    ];

    const moviesData = [

      {
        kinopoisk_id: 258687,
        imdb_id: 'tt0816692',
        title: 'Interstellar',
        original_title: 'Interstellar',
        description: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft along with a team of researchers through a wormhole to find a new home for mankind.',
        year: 2014,
        duration_minutes: 169,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/rAiYTsqJJR9KP8qq0ME0vXrRAZ5.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/zSWdZVtXT7E',
        rating: 8.7,
        genres: ['sci-fi', 'drama'],
      },
      {
        kinopoisk_id: 447301,
        imdb_id: 'tt1375666',
        title: 'Inception',
        original_title: 'Inception',
        description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.',
        year: 2010,
        duration_minutes: 148,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/YoHD9XEInc0',
        rating: 8.7,
        genres: ['sci-fi', 'action', 'thriller'],
      },
      {
        kinopoisk_id: 111543,
        imdb_id: 'tt0468569',
        title: 'The Dark Knight',
        original_title: 'The Dark Knight',
        description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        year: 2008,
        duration_minutes: 152,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg',
        video_url: sampleStreams[2],
        trailer_url: 'https://www.youtube-nocookie.com/embed/EXeTwQWrcwY',
        rating: 8.5,
        genres: ['action', 'thriller', 'drama'],
      },
      {
        kinopoisk_id: 4540126,
        imdb_id: 'tt15239678',
        title: 'Dune: Part Two',
        original_title: 'Dune: Part Two',
        description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between love and the fate of the universe, he endeavors to prevent a terrible future.',
        year: 2024,
        duration_minutes: 166,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s520c2q.jpg',
        video_url: sampleStreams[3],
        trailer_url: 'https://www.youtube-nocookie.com/embed/Way9Dexny3w',
        rating: 8.2,
        genres: ['sci-fi', 'action', 'drama'],
      },
      {
        kinopoisk_id: 4664634,
        imdb_id: 'tt15398776',
        title: 'Oppenheimer',
        original_title: 'Oppenheimer',
        description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
        year: 2023,
        duration_minutes: 180,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/uYPbbksJxIg',
        rating: 8.1,
        genres: ['drama', 'thriller'],
      },
      {
        kinopoisk_id: 361,
        imdb_id: 'tt0137523',
        title: 'Fight Club',
        original_title: 'Fight Club',
        description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
        year: 1999,
        duration_minutes: 139,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/qtRKdVHc-cE',
        rating: 8.7,
        genres: ['thriller', 'drama'],
      },
      {
        kinopoisk_id: 342,
        imdb_id: 'tt0110912',
        title: 'Pulp Fiction',
        original_title: 'Pulp Fiction',
        description: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
        year: 1994,
        duration_minutes: 154,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg',
        video_url: sampleStreams[2],
        trailer_url: 'https://www.youtube-nocookie.com/embed/s7EdQ4FqbhY',
        rating: 8.7,
        genres: ['comedy', 'drama', 'thriller'],
      },
      {
        kinopoisk_id: 301,
        imdb_id: 'tt0133093',
        title: 'The Matrix',
        original_title: 'The Matrix',
        description: 'When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.',
        year: 1999,
        duration_minutes: 136,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/7u3XmlizLYvsW2L44IeQeTz8579.jpg',
        video_url: sampleStreams[3],
        trailer_url: 'https://www.youtube-nocookie.com/embed/vKQi3bBA1y8',
        rating: 8.5,
        genres: ['sci-fi', 'action'],
      },
      {
        kinopoisk_id: 474,
        imdb_id: 'tt0172495',
        title: 'Gladiator',
        original_title: 'Gladiator',
        description: 'A former Roman General sets out to exact vengeance against the corrupt emperor who murdered his family and sent him into slavery.',
        year: 2000,
        duration_minutes: 155,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/Ar7ocv9c25xVvD60qV1W1E4i9Wj.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/owK1qxDselE',
        rating: 8.6,
        genres: ['action', 'drama'],
      },
      {
        kinopoisk_id: 326,
        imdb_id: 'tt0111161',
        title: 'The Shawshank Redemption',
        original_title: 'The Shawshank Redemption',
        description: 'A banker convicted of uxoricide forms a friendship over a quarter of a century with a hardened convict, while maintaining his innocence and trying to remain hopeful through simple compassion.',
        year: 1994,
        duration_minutes: 142,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/PLl99DlL6b4',
        rating: 9.1,
        genres: ['drama'],
      },
      {
        kinopoisk_id: 325,
        imdb_id: 'tt0068646',
        title: 'The Godfather',
        original_title: 'The Godfather',
        description: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.',
        year: 1972,
        duration_minutes: 175,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/3bhkrj58Vtu7enYsRolD1fZdja1.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/tmU7GeKVybMWFButWEGl2M4GeiP.jpg',
        video_url: sampleStreams[2],
        trailer_url: 'https://www.youtube-nocookie.com/embed/sY1S349g3gU',
        rating: 9.2,
        genres: ['crime', 'drama'],
      },
      {
        kinopoisk_id: 328,
        imdb_id: 'tt0120737',
        title: 'The Lord of the Rings',
        original_title: 'The Lord of the Rings: The Fellowship of the Ring',
        description: 'A meek Hobbit from the Shire and eight companions set out on a journey to destroy the powerful One Ring and save Middle-earth from the Dark Lord Sauron.',
        year: 2001,
        duration_minutes: 178,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/x2RS3uTcsJJ9IfjNPcgDmukoEcQ.jpg',
        video_url: sampleStreams[3],
        trailer_url: 'https://www.youtube-nocookie.com/embed/V75dMMW-qqc',
        rating: 8.8,
        genres: ['fantasy', 'action', 'drama'],
      },
      {
        kinopoisk_id: 370,
        imdb_id: 'tt0245429',
        title: 'Spirited Away',
        original_title: 'Sen to Chihiro no kamikakushi',
        description: 'During her family move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches and spirits, where humans are changed into beasts.',
        year: 2001,
        duration_minutes: 125,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/bSXfSemFtIkVJmOTyYs69JaezYl.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/ByXuk9QqQkk',
        rating: 8.6,
        genres: ['animation', 'fantasy'],
      },
      {
        kinopoisk_id: 1227958,
        imdb_id: 'tt9362722',
        title: 'Across the Spider-Verse',
        original_title: 'Spider-Man: Across the Spider-Verse',
        description: 'Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.',
        year: 2023,
        duration_minutes: 140,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/cqGjhVJWtEg',
        rating: 8.7,
        genres: ['animation', 'action', 'sci-fi'],
      },
      {
        kinopoisk_id: 1043758,
        imdb_id: 'tt6751668',
        title: 'Parasite',
        original_title: 'Gisaengchung',
        description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
        year: 2019,
        duration_minutes: 132,
        type: 'movie',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/hiKmpISNe6dsBlJ43FYCIGNMqwt.jpg',
        video_url: sampleStreams[2],
        trailer_url: 'https://www.youtube-nocookie.com/embed/5xH0hhJLEEQ',
        rating: 8.5,
        genres: ['thriller', 'drama'],
      },


      {
        kinopoisk_id: 1118138,
        imdb_id: 'tt8111088',
        title: 'The Mandalorian',
        original_title: 'The Mandalorian',
        description: 'The travels of a lone bounty hunter in the outer reaches of the galaxy, far from the authority of the New Republic, protecting a mysterious young foundling named Grogu.',
        year: 2019,
        duration_minutes: 40,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/sWgBv7LV2PRoQgkxwlibdGXKz1S.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/9zcbqSxdsRMZWHYtyCd1nXPr2xq.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/aOC8E8z_ifA',
        rating: 8.0,
        genres: ['sci-fi', 'action', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Chapter 1: The Mandalorian', duration_minutes: 39, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Chapter 2: The Child', duration_minutes: 32, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Chapter 3: The Sin', duration_minutes: 37, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Chapter 4: Sanctuary', duration_minutes: 41, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Chapter 5: The Gunslinger', duration_minutes: 35, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'Chapter 6: The Prisoner', duration_minutes: 43, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Chapter 7: The Reckoning', duration_minutes: 41, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'Chapter 8: Redemption', duration_minutes: 48, video_url: sampleStreams[3] },
        ]
      },
      {
        kinopoisk_id: 915196,
        imdb_id: 'tt4574334',
        title: 'Stranger Things',
        original_title: 'Stranger Things',
        description: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.',
        year: 2016,
        duration_minutes: 50,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/56v2KjBlU4XaOv9rVYEQypROD7P.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/b9EkMc79ZSU',
        rating: 8.3,
        genres: ['sci-fi', 'thriller', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Chapter One: The Vanishing of Will Byers', duration_minutes: 49, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Chapter Two: The Weirdo on Maple Street', duration_minutes: 55, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Chapter Three: Holly, Jolly', duration_minutes: 52, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Chapter Four: The Body', duration_minutes: 50, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Chapter Five: The Flea and the Acrobat', duration_minutes: 53, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'Chapter Six: The Monster', duration_minutes: 47, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Chapter Seven: The Bathtub', duration_minutes: 42, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'Chapter Eight: The Upside Down', duration_minutes: 55, video_url: sampleStreams[3] },
        ]
      },
      {
        kinopoisk_id: 404900,
        imdb_id: 'tt0903747',
        title: 'Breaking Bad',
        original_title: 'Breaking Bad',
        description: 'A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student in order to secure his family financial future.',
        year: 2008,
        duration_minutes: 47,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
        video_url: sampleStreams[2],
        trailer_url: 'https://www.youtube-nocookie.com/embed/HhesaQXLuRY',
        rating: 8.9,
        genres: ['thriller', 'drama', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Pilot', duration_minutes: 58, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Cat in the Bag...', duration_minutes: 48, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: '...And the Bag in the River', duration_minutes: 48, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Cancer Man', duration_minutes: 48, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Gray Matter', duration_minutes: 48, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'Crazy Handful of Nothin', duration_minutes: 48, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'A No-Rough-Stuff-Type Deal', duration_minutes: 48, video_url: sampleStreams[2] },
        ]
      },
      {
        kinopoisk_id: 464963,
        imdb_id: 'tt0944947',
        title: 'Game of Thrones',
        original_title: 'Game of Thrones',
        description: 'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns after being dormant for millennia.',
        year: 2011,
        duration_minutes: 55,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/2OMB0ynKlyIenMJWI2Dy9IWT4c.jpg',
        video_url: sampleStreams[3],
        trailer_url: 'https://www.youtube-nocookie.com/embed/KPLWWIOCOOQ',
        rating: 9.0,
        genres: ['fantasy', 'drama', 'action', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Winter Is Coming', duration_minutes: 62, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'The Kingsroad', duration_minutes: 56, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Lord Snow', duration_minutes: 58, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Cripples, Bastards, and Broken Things', duration_minutes: 56, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'The Wolf and the Lion', duration_minutes: 55, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'A Golden Crown', duration_minutes: 53, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'You Win or You Die', duration_minutes: 58, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'The Pointy End', duration_minutes: 59, video_url: sampleStreams[3] },
        ]
      },
      {
        kinopoisk_id: 839458,
        imdb_id: 'tt3581920',
        title: 'The Last of Us',
        original_title: 'The Last of Us',
        description: 'After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity last hope.',
        year: 2023,
        duration_minutes: 58,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/u3bZgnGQ9T01sWNhyveQz0wH0Hl.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/uLtkt8BonwM',
        rating: 7.7,
        genres: ['sci-fi', 'drama', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'When Youre Lost in the Darkness', duration_minutes: 81, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Infected', duration_minutes: 53, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Long, Long Time', duration_minutes: 75, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Please Hold to My Hand', duration_minutes: 45, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Endure and Survive', duration_minutes: 59, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'Kin', duration_minutes: 59, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Left Behind', duration_minutes: 56, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'When We Are in Need', duration_minutes: 51, video_url: sampleStreams[3] },
        ]
      },
      {
        kinopoisk_id: 1227803,
        imdb_id: 'tt8762206',
        title: 'Chernobyl',
        original_title: 'Chernobyl',
        description: 'In April 1986, an explosion at the Chernobyl nuclear power plant in the Soviet Union becomes one of the world worst man-made catastrophes.',
        year: 2019,
        duration_minutes: 60,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/s9APLXM9Ei8',
        rating: 9.3,
        genres: ['drama', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: '1:23:45', duration_minutes: 59, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Please Remain Calm', duration_minutes: 65, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Open Wide, O Earth', duration_minutes: 62, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'The Happiness of All Mankind', duration_minutes: 65, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Vichnaya Pamyat', duration_minutes: 72, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'The Trial Aftermath', duration_minutes: 58, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Declassified Archives', duration_minutes: 54, video_url: sampleStreams[2] },
        ]
      },
      {
        kinopoisk_id: 1318873,
        imdb_id: 'tt11126994',
        title: 'Arcane',
        original_title: 'Arcane',
        description: 'Set in utopian Piltover and the oppressed underground of Zaun, the story follows the origins of two iconic League champions-and the power that will tear them apart.',
        year: 2021,
        duration_minutes: 42,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg',
        video_url: sampleStreams[2],
        trailer_url: 'https://www.youtube-nocookie.com/embed/fXmAurh012s',
        rating: 9.0,
        genres: ['animation', 'action', 'sci-fi', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Welcome to the Playground', duration_minutes: 43, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Some Mysteries Are Better Left Unsolved', duration_minutes: 44, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'The Base Violence Necessary for Change', duration_minutes: 44, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Happy Progress Day!', duration_minutes: 40, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Everybody Wants to Be My Enemy', duration_minutes: 40, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'When These Walls Come Tumbling Down', duration_minutes: 41, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'The Boy Saviour', duration_minutes: 39, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'Oil and Water', duration_minutes: 39, video_url: sampleStreams[3] },
        ]
      },
      {
        kinopoisk_id: 762838,
        imdb_id: 'tt2442560',
        title: 'Peaky Blinders',
        original_title: 'Peaky Blinders',
        description: 'A gangster family epic set in 1900s England, centering on a gang who sew razor blades in the peaks of their caps, and their fierce boss Tommy Shelby.',
        year: 2013,
        duration_minutes: 58,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/vUUqzWa2LnHIVqkaKVlVGkVcZIW.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/vUUqzWa2LnHIVqkaKVlVGkVcZIW.jpg',
        video_url: sampleStreams[3],
        trailer_url: 'https://www.youtube-nocookie.com/embed/oVzVdvGIC7U',
        rating: 8.8,
        genres: ['crime', 'drama', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Episode 1', duration_minutes: 57, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'Episode 2', duration_minutes: 58, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Episode 3', duration_minutes: 55, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'Episode 4', duration_minutes: 58, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Episode 5', duration_minutes: 57, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'Episode 6', duration_minutes: 55, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Episode 7', duration_minutes: 59, video_url: sampleStreams[2] },
        ]
      },
      {
        kinopoisk_id: 1318855,
        imdb_id: 'tt11198330',
        title: 'House of the Dragon',
        original_title: 'House of the Dragon',
        description: 'An internal succession contest within House Targaryen at the height of its power, 172 years before the birth of Daenerys Targaryen.',
        year: 2022,
        duration_minutes: 60,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/1X4h40fcB4WWUmIBK0auT4zRBAV.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/1X4h40fcB4WWUmIBK0auT4zRBAV.jpg',
        video_url: sampleStreams[0],
        trailer_url: 'https://www.youtube-nocookie.com/embed/DotnJ7tTA34',
        rating: 8.4,
        genres: ['fantasy', 'drama', 'action', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'The Heirs of the Dragon', duration_minutes: 66, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'The Rogue Prince', duration_minutes: 54, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Second of His Name', duration_minutes: 63, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'King of the Narrow Sea', duration_minutes: 62, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'We Light the Way', duration_minutes: 60, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'The Princess and the Queen', duration_minutes: 68, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Driftmark', duration_minutes: 59, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'The Lord of the Tides', duration_minutes: 67, video_url: sampleStreams[3] },
        ]
      },
      {
        kinopoisk_id: 1115318,
        imdb_id: 'tt9140554',
        title: 'Loki',
        original_title: 'Loki',
        description: 'The mercurial villain Loki resumes his role as the God of Mischief in a new series that takes place after the events of Avengers: Endgame.',
        year: 2021,
        duration_minutes: 50,
        type: 'series',
        poster_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/kEl2t3OhXc3Zb9FBh1AuYzRTgZp.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/kEl2t3OhXc3Zb9FBh1AuYzRTgZp.jpg',
        video_url: sampleStreams[1],
        trailer_url: 'https://www.youtube-nocookie.com/embed/nW948Va-l10',
        rating: 8.2,
        genres: ['sci-fi', 'action', 'fantasy', 'series'],
        episodes: [
          { season_number: 1, episode_number: 1, title: 'Glorious Purpose', duration_minutes: 51, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 2, title: 'The Variant', duration_minutes: 54, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 3, title: 'Lamentis', duration_minutes: 42, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 4, title: 'The Nexus Event', duration_minutes: 48, video_url: sampleStreams[3] },
          { season_number: 1, episode_number: 5, title: 'Journey Into Mystery', duration_minutes: 49, video_url: sampleStreams[0] },
          { season_number: 1, episode_number: 6, title: 'For All Time. Always.', duration_minutes: 54, video_url: sampleStreams[1] },
          { season_number: 1, episode_number: 7, title: 'Ouroboros', duration_minutes: 47, video_url: sampleStreams[2] },
          { season_number: 1, episode_number: 8, title: 'Glorious Purpose Refound', duration_minutes: 56, video_url: sampleStreams[3] },
        ]
      }
    ];

    for (let i = 0; i < moviesData.length; i++) {
      const m = moviesData[i];
      const movieVideoUrl = m.imdb_id
        ? `https://vidsrc.to/embed/movie/${m.imdb_id}`
        : 'https://vjs.zencdn.net/v/oceans.mp4';

      const [res]: any = await pool.query(
        `INSERT INTO movies (kinopoisk_id, imdb_id, title, original_title, description, year, duration_minutes, type, poster_url, backdrop_url, video_url, trailer_url, rating)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [m.kinopoisk_id, m.imdb_id, m.title, m.original_title, m.description, m.year, m.duration_minutes, m.type, m.poster_url, m.backdrop_url, movieVideoUrl, m.trailer_url, m.rating]
      );
      const movieId = res.insertId;


      for (const slug of m.genres) {
        const [gRes]: any = await pool.query('SELECT id FROM genres WHERE slug = ?', [slug]);
        if (gRes.length > 0) {
          await pool.query('INSERT IGNORE INTO movie_genres (movie_id, genre_id) VALUES (?, ?)', [movieId, gRes[0].id]);
        }
      }


      if (m.episodes) {
        for (const ep of m.episodes) {
          const epVideoUrl = m.imdb_id
            ? `https://vidsrc.to/embed/tv/${m.imdb_id}/${ep.season_number}/${ep.episode_number}`
            : 'https://vjs.zencdn.net/v/oceans.mp4';

          await pool.query(
            `INSERT INTO episodes (movie_id, season_number, episode_number, title, duration_minutes, video_url)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [movieId, ep.season_number, ep.episode_number, ep.title, ep.duration_minutes, epVideoUrl]
          );
        }
      }
    }

    console.log('[Seed] Seeding 5 demo users and realistic community reviews...');
    const demoUsers = [
      { username: 'alex_cinema', email: 'alex@streamly.io', role: 'viewer' },
      { username: 'sarah_m', email: 'sarah@streamly.io', role: 'viewer' },
      { username: 'michael_b', email: 'michael@streamly.io', role: 'viewer' },
      { username: 'elena_k', email: 'elena@streamly.io', role: 'viewer' },
      { username: 'david_film', email: 'david@streamly.io', role: 'viewer' },
    ];

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const userMap: Record<string, number> = {};

    for (const u of demoUsers) {
      await pool.query(
        'INSERT IGNORE INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [u.username, u.email, passwordHash, u.role]
      );
      const [uRows]: any = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', [u.username]);
      if (uRows.length > 0) {
        userMap[u.username] = uRows[0].id;
      }
    }

    const reviewsToSeed = [
      {
        movieTitle: 'Inception',
        username: 'alex_cinema',
        rating: 10,
        text: 'An absolute masterpiece of modern cinema. The visual effects, concept, and Hans Zimmer score are unparalleled.',
      },
      {
        movieTitle: 'Inception',
        username: 'sarah_m',
        rating: 9,
        text: 'Mind-bending from start to finish. Gets even better on repeat viewings.',
      },
      {
        movieTitle: 'Interstellar',
        username: 'michael_b',
        rating: 10,
        text: 'Emotionally devastating and scientifically awe-inspiring. One of Christopher Nolan’s very best works.',
      },
      {
        movieTitle: 'Interstellar',
        username: 'david_film',
        rating: 9,
        text: 'The docking scene alone is worth watching this a dozen times. Breathtaking soundtrack.',
      },
      {
        movieTitle: 'The Dark Knight',
        username: 'alex_cinema',
        rating: 10,
        text: 'Heath Ledger’s performance as the Joker remains unmatched. The gold standard of comic book films.',
      },
      {
        movieTitle: 'The Dark Knight',
        username: 'elena_k',
        rating: 9,
        text: 'Gritty, grounded, and intensely thrilling from the opening bank heist to the final frame.',
      },
      {
        movieTitle: 'Dune: Part Two',
        username: 'david_film',
        rating: 9,
        text: 'Breathtaking cinematography, massive scale, and epic storytelling. Denis Villeneuve is at the top of his craft.',
      },
      {
        movieTitle: 'Oppenheimer',
        username: 'michael_b',
        rating: 9,
        text: 'A masterclass in tension, sound design, and historical storytelling. Cillian Murphy gave the performance of a lifetime.',
      },
      {
        movieTitle: 'Fight Club',
        username: 'sarah_m',
        rating: 10,
        text: 'A timeless cult classic with razor-sharp satire, incredible twists, and unforgettable acting.',
      },
      {
        movieTitle: 'Breaking Bad',
        username: 'sarah_m',
        rating: 10,
        text: 'The greatest television drama ever made. Bryan Cranston and Aaron Paul deliver career-defining performances.',
      },
      {
        movieTitle: 'Breaking Bad',
        username: 'michael_b',
        rating: 10,
        text: 'Flawless character development and relentless tension across all 5 seasons. Nothing comes close.',
      },
      {
        movieTitle: 'Stranger Things',
        username: 'elena_k',
        rating: 9,
        text: 'Captivating 80s nostalgia, lovable characters, and suspenseful supernatural mystery that keeps you hooked.',
      },
      {
        movieTitle: 'Stranger Things',
        username: 'david_film',
        rating: 8,
        text: 'Great atmospheric vibes, retro soundtrack, and compelling pacing throughout.',
      },
      {
        movieTitle: 'The Last of Us',
        username: 'alex_cinema',
        rating: 10,
        text: 'Sets a new standard for video game adaptations. Pedro Pascal and Bella Ramsey are extraordinary.',
      },
      {
        movieTitle: 'Game of Thrones',
        username: 'elena_k',
        rating: 9,
        text: 'Unrivaled epic fantasy world-building, political intrigue, and battle sequences.',
      },
      {
        movieTitle: 'The Mandalorian',
        username: 'david_film',
        rating: 8,
        text: 'Space Western done right. Pedro Pascal and Grogu make a legendary duo.',
      },
      {
        movieTitle: 'Pulp Fiction',
        username: 'alex_cinema',
        rating: 10,
        text: 'Quentin Tarantino at his absolute peak. The dialogue is pure cinematic poetry.',
      },
      {
        movieTitle: 'The Matrix',
        username: 'michael_b',
        rating: 9,
        text: 'Revolutionary sci-fi action that redefined cinema. Still holds up brilliantly.',
      },
      {
        movieTitle: 'Across the Spider-Verse',
        username: 'sarah_m',
        rating: 9,
        text: 'A visual triumph and masterwork of animation. Every single frame is a work of art.',
      },
      {
        movieTitle: 'Parasite',
        username: 'elena_k',
        rating: 10,
        text: 'Brilliant, shocking social thriller. Perfectly deserved every Oscar it won.',
      },
    ];

    for (const rev of reviewsToSeed) {
      const uId = userMap[rev.username];
      if (!uId) continue;
      const [mRows]: any = await pool.query('SELECT id FROM movies WHERE title = ? LIMIT 1', [rev.movieTitle]);
      if (mRows.length === 0) continue;
      const mId = mRows[0].id;

      await pool.query(
        'INSERT IGNORE INTO reviews (movie_id, user_id, rating, text) VALUES (?, ?, ?, ?)',
        [mId, uId, rev.rating, rev.text]
      );
    }


    const [reviewedMovies]: any = await pool.query('SELECT DISTINCT movie_id FROM reviews');
    for (const rm of reviewedMovies) {
      const [stats]: any = await pool.query(
        'SELECT AVG(rating) as avg_rating FROM reviews WHERE movie_id = ?',
        [rm.movie_id]
      );
      if (stats[0].avg_rating) {
        const newAvg = parseFloat(parseFloat(stats[0].avg_rating).toFixed(1));
        await pool.query('UPDATE movies SET rating = ? WHERE id = ?', [newAvg, rm.movie_id]);
      }
    }

    console.log('[Seed] Database initialization, 25 titles, 5 users, and community reviews completed successfully!');
  } catch (err: any) {
    console.error('[Seed] Error during seeding:', err.message);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  initDatabase().then(() => seedDatabase()).then(() => process.exit(0));
}
