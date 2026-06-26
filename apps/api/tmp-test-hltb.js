const { HowLongToBeatService } = require('howlongtobeat');

const hltb = new HowLongToBeatService();

async function test() {
  const games = ['The Witcher 3', 'Hollow Knight', 'Hades', 'Celeste', 'God of War'];

  for (const name of games) {
    try {
      const results = await hltb.search(name);
      if (results && results.length > 0) {
        const g = results[0];
        console.log(`${g.name}:`);
        console.log(`  mainStory:      ${g.gameplayMain}h`);
        console.log(`  mainExtra:      ${g.gameplayMainExtra}h`);
        console.log(`  completionist:  ${g.gameplayCompletionist}h`);
        console.log(`  allStyles:      ${g.gameplayCompletionist}h`);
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
