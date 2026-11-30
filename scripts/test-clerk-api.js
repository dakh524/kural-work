const https = require('https');

https.get('https://joint-parrot-5766.clerk.accounts.dev/v1/client?_clerk_js_version=5.128.3', {
  headers: {
    'Origin': 'http://localhost:3000',
    'User-Agent': 'Mozilla/5.0'
  }
}, (res) => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    console.log('Client status:', res.statusCode);
    try {
      const json = JSON.parse(body);
      console.log('Client keys:', Object.keys(json));
      if (json.errors) console.log('Errors:', json.errors);
    } catch(e) {
      console.log('Body:', body.slice(0, 300));
    }
  });
});
