const { HLTBClient } = require('hltb-client');

const client = new HLTBClient();

async function test() {
  const games = ['The Witcher 3', 'Hollow Knight', 'Hades', 'Celeste', 'God of War'];

  for (const name of games) {
    try {
      const results = await client.search(name, { limit: 1 });
      if (results && results.length > 0) {
        const g = results[0];
        console.log(`${g.name}:`);
        console.log(`  mainStory:     ${g.completionTimes?.mainStory ?? 'N/A'}h`);
        console.log(`  mainExtra:     ${g.completionTimes?.mainExtra ?? 'N/A'}h`);
        console.log(`  completionist: ${g.completionTimes?.completionist ?? 'N/A'}h`);
        console.log(`  allStyles:     ${g.completionTimes?.allStyles ?? 'N/A'}h`);
        console.log();
      } else {
        console.log(`${name}: NOT FOUND\n`);
      }
    } catch (e) {
      console.log(`${name}: ERROR - ${e.message}\n`);
    }
  }
}

test().catch(console.error);
