const https = require('https');

function check(url) {
  https.get(url, (res) => {
    console.log(url, '-->', res.statusCode, res.headers.location || '');
  });
}

check('https://joint-parrot-5766.clerk.accounts.dev/npm/@clerk/clerk-js@5/dist/clerk.browser.js');
check('https://joint-parrot-5766.clerk.accounts.dev/npm/@clerk/clerk-js@6/dist/clerk.browser.js');
