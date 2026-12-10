/* The worlds of the course. A world = a name, an icon and words for every sound (same shape everywhere).
   Games never know which world they are in – they only ask for "the words of these letters". */
window.WORLDS = {
  ninjago: { id:'ninjago', name:"נינג'אגו", icon:'🥷', words: window.SOUND_WORDS },
  basic:   { id:'basic',   name:'בסיסי',    icon:'🌍', words: window.BASIC_WORDS }
};
window.DEFAULT_WORLD = 'ninjago';
