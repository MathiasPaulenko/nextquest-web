async function test() {
  try {
    const res = await fetch('http://localhost:3001/api/v1/recommend?preset=HIGHEST_SCORE', {
      headers: { Cookie: 'connect.sid=test' }
    });
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Body:', text.substring(0, 1000));
  } catch (e) {
    console.log('Error:', e.message);
  }
}

test();
