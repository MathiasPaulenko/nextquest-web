require('dotenv').config();

async function main() {
  try {
    const res = await fetch('http://localhost:3001/api/v1/catalog/games/cmqur9xfi00g84w2gxmlocq9m/detail', {
      headers: {
        'Cookie': 'auth=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'  // dummy, will fail auth
      }
    });
    console.log('Status:', res.status);
    const data = await res.json();
    console.log('Has igdb:', !!data.igdb);
    if (data.igdb) {
      console.log('IGDB keys:', Object.keys(data.igdb).join(', '));
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

main();
