// The sample feeds are all dated 25 November 2026, and the server keeps only 14 days of headlines. Tests that run
// the server on the real clock serve them through this: the same times of day, dated yesterday. (Tests with their own
// clock read the files as they are.)
const fs = require('fs');
const path = require('path');

module.exports = function recentFeed(id) {
  const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toUTCString().slice(0, 16); // "Wed, 09 Dec 2026"
  return fs.readFileSync(path.join(__dirname, `${id}.xml`), 'utf8').replaceAll('Wed, 25 Nov 2026', yesterday);
};
