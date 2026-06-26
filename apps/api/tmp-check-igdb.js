require('dotenv').config({ path: './.env' });

async function getToken(clientId, clientSecret) {
  const url = `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;
  const res = await fetch(url, { method: 'POST' });
  const data = await res.json();
  return data.access_token;
}

async function checkIGDB() {
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.log('Missing IGDB_CLIENT_ID or IGDB_CLIENT_SECRET');
    return;
  }

  const token = await getToken(clientId, clientSecret);
  console.log('Token acquired\n');

  const games = ['The Witcher 3', 'Hollow Knight', 'Elden Ring', 'Hades', 'Celeste', 'God of War', 'Red Dead Redemption 2'];

  for (const title of games) {
    const body = `search "${title.replace(/"/g, '\\"')}"; fields name,time_to_beat.normally,time_to_beat.hastily,time_to_beat.completely; limit 1;`;
    
    const res = await fetch('https://api.igdb.com/v4/games', {
      method: 'POST',
      headers: {
        'Client-ID': clientId,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'text/plain',
      },
      body,
    });

    const data = await res.json();
    if (data.length > 0) {
      const g = data[0];
      console.log(`${g.name}:`);
      console.log(`  normally:   ${g.time_to_beat?.normally ?? 'null'}`);
      console.log(`  hastily:    ${g.time_to_beat?.hastily ?? 'null'}`);
      console.log(`  completely: ${g.time_to_beat?.completely ?? 'null'}`);
      console.log();
    } else {
      console.log(`${title}: NOT FOUND\n`);
    }
  }
}

checkIGDB().catch(console.error);
