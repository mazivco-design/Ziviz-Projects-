/* How the browser voice should pronounce Ninjago names it does not know.
   The screen keeps the real spelling; only what is SPOKEN changes.
   Keys are compared case-insensitively, whole words only. Add a line for any name that sounds wrong. */
window.SAY_AS = {
  'nya': 'Nia',
  'pixal': 'Pixel',
  'wu': 'Woo',
  'spinjitzu': 'spin jit soo',
  'airjitzu': 'air jit soo',
  'harumi': 'ha roo mee',
  'misako': 'mee sah ko',
  'garmadon': 'Gar ma don',
  'dareth': 'Dare eth',
  'ronin': 'Row nin',
  'vex': 'Vecks',
  'borg': 'Borg',
  'zane': 'Zane',
  'kai': 'Kai',
  'jay': 'Jay',
  'cole': 'Cole',
  'lloyd': 'Loyd',
  'acronix': 'a kron icks',
  'aspheera': 'as fee ra',
  'kruncha': 'kruncha',
  'skales': 'skales',
  'pythor': 'pie thor',
  'morro': 'moro',
  'nadakhan': 'nah da kahn',
  'chen': 'chen',
  'clouse': 'klouse',
  'skylor': 'sky lor',
  'unagami': 'oo na gah mee',
  'okino': 'o kee no',
  'cyrus': 'sigh rus',
  'nindroid': 'nin droid',
  'ninjago': 'nin jah go'
};
/* turn a display name into what the voice should say */
window.sayable = function (text) {
  return String(text || '').split(/(\s+)/).map(w => {
    const k = w.toLowerCase().replace(/[^a-z']/g, '');
    return k && window.SAY_AS[k] ? window.SAY_AS[k] : w;
  }).join('');
};
