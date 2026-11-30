const http = require('http');

http.get('http://localhost:3000/sign-in', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('HTTP status:', res.statusCode);
    const scripts = body.match(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi) || [];
    console.log('All scripts count:', scripts.length);
    scripts.forEach(s => {
      if (s.toLowerCase().includes('clerk')) {
        console.log('CLERK SCRIPT:', s);
      }
    });

    const matches = body.match(/https:\/\/[^"'\s]+clerk[^"'\s]+/gi) || [];
    console.log('Clerk URLs count:', matches.length);
    const unique = Array.from(new Set(matches));
    console.log('Unique Clerk URLs:', unique);
  });
});
