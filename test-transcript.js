const { YoutubeTranscript } = require('youtube-transcript');

async function test() {
  try {
    const url = 'https://www.youtube.com/watch?v=P6uzOxKoj4c';
    console.log(`Fetching transcript for ${url}...`);
    const transcript = await YoutubeTranscript.fetchTranscript(url);
    console.log(`Success! Found ${transcript.length} transcript lines.`);
    console.log(transcript.slice(0, 2));
  } catch (err) {
    console.error('FAILED:', err.message, err.stack);
  }
}

test();
