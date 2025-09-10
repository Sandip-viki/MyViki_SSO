const fs = require('fs');
const path = require('path');

const bookmarksFile = path.join(__dirname, '../../news/bookmarks.json');

const readBookmarks = () => {
  try {
    return JSON.parse(fs.readFileSync(bookmarksFile, 'utf8'));
  } catch {
    return [];
  }
};

const writeBookmarks = (bookmarks) => {
  fs.writeFileSync(bookmarksFile, JSON.stringify(bookmarks, null, 2));
};

module.exports = { readBookmarks, writeBookmarks };