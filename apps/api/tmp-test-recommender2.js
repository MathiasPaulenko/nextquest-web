const { recommend, PRESETS } = require('@nextquest/recommender');

const candidates = [
  { id: '1', title: 'Game 2014', durationMainHours: 10, genres: [], platforms: [], addedAt: new Date('2024-01-01'), priority: 3, aggregatedRating: 80, releaseYear: 2014 },
  { id: '2', title: 'Game 2023', durationMainHours: 15, genres: [], platforms: [], addedAt: new Date('2024-01-02'), priority: 3, aggregatedRating: 85, releaseYear: 2023 },
  { id: '3', title: 'Game 2025', durationMainHours: 12, genres: [], platforms: [], addedAt: new Date('2024-01-03'), priority: 3, aggregatedRating: 90, releaseYear: 2025 },
  { id: '4', title: 'Game null', durationMainHours: 8, genres: [], platforms: [], addedAt: new Date('2024-01-04'), priority: 3, aggregatedRating: 70, releaseYear: null },
];

const user = {
  userId: 'test',
  weeklyHours: 10,
  ownedPlatforms: [],
  avoidedGenres: [],
  genreAffinity: {},
  avgCompletedDurationHours: null,
};

const preset = PRESETS.NEWEST;
console.log('Preset sortBy:', preset.sortBy);
console.log('Preset weights:', preset.weights);

try {
  const result = recommend({
    user,
    candidates,
    preset,
    recentlyPlayedGenres: [],
    excludedGameIds: [],
    now: new Date(),
  });

  console.log('\nSorted results:');
  result.forEach((r, i) => {
    const year = candidates.find(c => c.id === r.gameId)?.releaseYear ?? 'null';
    console.log(`${i + 1}. ${r.title} - releaseYear: ${year}`);
  });
} catch (e) {
  console.error('Error:', e.message);
  console.error(e.stack);
}
