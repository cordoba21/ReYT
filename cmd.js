fetch('http://localhost:3000/api/summarize', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({url: 'https://www.youtube.com/watch?v=P6uzOxKoj4c'})
}).then(r => r.text()).then(console.log).catch(console.error);
