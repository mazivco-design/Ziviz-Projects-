/* The worlds of the course. A world = a name, an icon and words for every sound (same shape everywhere).
   Games never know which world they are in – they only ask for "the words of these letters". */
window.WORLDS = {
  ninjago: { id:'ninjago', name:"נינג'אגו", icon:'🥷', words: window.SOUND_WORDS,
             theme: { primary:'#d32f2f', primaryDark:'#9a0007', accent:'#ffb300', accentBg:'#fff3e0', accentBg2:'#fff8e1', accentText:'#e65100' } },
  basic:   { id:'basic',   name:'בסיסי',    icon:'🌍', words: window.BASIC_WORDS,
             theme: { primary:'#2e7d32', primaryDark:'#1b5e20', accent:'#66bb6a', accentBg:'#e8f5e9', accentBg2:'#f1f8e9', accentText:'#1b5e20',
                      ok:'#1565c0', okBg:'#bbdefb', okBg2:'#e3f2fd' } }
};
window.DEFAULT_WORLD = 'ninjago';
