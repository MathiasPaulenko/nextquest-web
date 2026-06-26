async function test() {
  try {
    const res = await fetch('http://localhost:3001/api/v1/recommend?preset=NEWEST', {
      headers: {
        'Cookie': 'connect.sid=test',
      },
    });
    const text = await res.text();
    console.log('Status:', res.status);
    if (res.status === 200) {
      const data = JSON.parse(text);
      console.log('Games returned:', data.length);
      data.forEach((g, i) => {
        console.log(`${i + 1}. ${g.title} - ${g.releaseYear}`);
      });
    } else {
      console.log('Error:', text.substring(0, 500));
    }
  } catch (e) {
    console.log('Fetch error:', e.message);
  }
}

test();
