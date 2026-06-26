require('dotenv').config();

async function test() {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;
  
  const tokenRes = await fetch('https://id.twitch.tv/oauth2/token?client_id=' + clientId + '&client_secret=' + clientSecret + '&grant_type=client_credentials', {method: 'POST'});
  const tokenData = await tokenRes.json();
  console.log('Token OK:', !!tokenData.access_token);
  
  const body = 'fields name,slug,first_release_date,cover.url,summary,storyline,total_rating,aggregated_rating,rating,genres.id,genres.name,platforms.id,platforms.name,game_modes.id,game_modes.name,themes.id,themes.name,player_perspectives.id,player_perspectives.name,keywords.id,keywords.name,involved_companies.company.id,involved_companies.company.name,involved_companies.developer,involved_companies.publisher,game_engines.id,game_engines.name,screenshots.id,screenshots.url,videos.id,videos.name,videos.video_id,websites.id,websites.url,websites.category,age_ratings.id,age_ratings.category,age_ratings.rating,release_dates.id,release_dates.date,release_dates.platform.id,release_dates.platform.name,release_dates.region,dlcs.id,dlcs.name,expansions.id,expansions.name,similar_games.id,similar_games.name,franchise.id,franchise.name,parent_game.id,parent_game.name,hypes,follows; where id = 2058;';
  const res = await fetch('https://api.igdb.com/v4/games', {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      'Authorization': 'Bearer ' + tokenData.access_token,
      'Content-Type': 'text/plain'
    },
    body
  });
  console.log('IGDB status:', res.status);
  const data = await res.json();
  if (data && data.length > 0) {
    const game = data[0];
    console.log('Keys:', Object.keys(game).join(', '));
    console.log('Has screenshots:', !!game.screenshots, 'count:', game.screenshots?.length);
    console.log('Has videos:', !!game.videos, 'count:', game.videos?.length);
    console.log('Has involved_companies:', !!game.involved_companies, 'count:', game.involved_companies?.length);
    console.log('Has storyline:', !!game.storyline);
  } else {
    console.log('No data');
  }
}

test().catch(err => console.error('ERROR:', err.message));
