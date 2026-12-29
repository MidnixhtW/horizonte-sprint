/* cv09 Deck: la aplicación, page side. The app's preload offers window.HZhost; this build puts the code that
   uses it into the page, so the page works the same whether the app ran it first or not:
     - at start the save file from the app is offered to the game's own loader, which takes the newer save;
     - every write of the save is handed to the app two seconds later, to be kept as a plain file;
     - sleep, wake, lock, unlock, blur, focus and "save now" arrive as a window event:
         window.addEventListener('hz:host', e => e.detail.type)   'suspend' | 'resume' | 'lock' | 'unlock' | 'blur' | 'focus' | 'save'
   With no window.HZhost (a browser, or the app started the old way) the code returns at its first line.

   The code itself is page() in cv09_preload.js: one copy for the app and for the page. No page anchors. */
const ID = 'cv09', MARK = '<meta name="cv09" content="applied">';
const { page } = require('./cv09_preload.js');

const anchors = [];

function patch(html, o) {
  if (html.includes(MARK)) throw new Error(ID + ' already applied');
  const code = '(' + page.toString() + ')();';
  o.early(ID, code);
  o.log.bytes = code.length;
  return html;
}

module.exports = { patch, anchors, MARK };
