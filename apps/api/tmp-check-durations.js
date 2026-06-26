const Database = require('better-sqlite3');
const db = new Database('./dev.db');

const games = db.prepare(`
  SELECT title, durationMainHours, durationExtraHours, duration100Hours
  FROM Game
  WHERE durationMainHours IS NOT NULL OR durationExtraHours IS NOT NULL OR duration100Hours IS NOT NULL
  ORDER BY title
`).all();

console.log(`Total games with any duration: ${games.length}\n`);

let withAllThree = 0;
let withOnlyMain = 0;
let withMainAndExtra = 0;
let withMainAnd100 = 0;

for (const g of games.slice(0, 20)) {
  const hasMain = g.durationMainHours !== null;
  const hasExtra = g.durationExtraHours !== null;
  const has100 = g.duration100Hours !== null;

  if (hasMain && hasExtra && has100) withAllThree++;
  else if (hasMain && !hasExtra && !has100) withOnlyMain++;
  else if (hasMain && hasExtra && !has100) withMainAndExtra++;
  else if (hasMain && !hasExtra && has100) withMainAnd100++;

  console.log(`${g.title}:`);
  console.log(`  Main: ${g.durationMainHours ?? 'null'}`);
  console.log(`  Extra: ${g.durationExtraHours ?? 'null'}`);
  console.log(`  100%: ${g.duration100Hours ?? 'null'}`);
  console.log();
}

console.log('--- Summary ---');
console.log(`With all 3: ${withAllThree}`);
console.log(`Only main: ${withOnlyMain}`);
console.log(`Main + Extra: ${withMainAndExtra}`);
console.log(`Main + 100%: ${withMainAnd100}`);
console.log(`Total checked: ${games.length}`);

db.close();
