/* Extra content for the reading games: Hebrew meanings of the reading words, and one short story per group.
   Stories use the group's words plus a few sight words (a, the, I, is, on, in, has, and, can). */
window.WORD_HE = {
  pan:'מחבת', pen:'עט', bag:'תיק', nap:'תנומה', egg:'ביצה',
  cat:'חתול', hat:'כובע', bat:'עטלף', map:'מפה', ham:'נקניק', bed:'מיטה', net:'רשת', ten:'עשר', hen:'תרנגולת', cap:'כובע מצחייה', can:'פחית', man:'איש', dad:'אבא', sad:'עצוב', tent:'אוהל', hand:'יד', nest:'קן', cab:'מונית', stamp:'בול',
  pig:'חזיר', fan:'מניפה', frog:'צפרדע', kid:'ילד', hot:'חם', top:'למעלה', pot:'סיר', mop:'מגב', rat:'עכברוש', red:'אדום', sit:'לשבת', win:'לנצח', wind:'רוח', milk:'חלב', ink:'דיו', drop:'טיפה', crab:'סרטן', grin:'חיוך', swim:'לשחות', dog:'כלב',
  sun:'שמש', bus:'אוטובוס', cup:'כוס', bug:'חרק', hug:'חיבוק', jam:'ריבה', jet:'מטוס סילון', jug:'כד', box:'קופסה', six:'שש', fox:'שועל', van:'טנדר', vet:'וטרינר', yes:'כן', lip:'שפה', leg:'רגל', lamp:'מנורה', log:'בול עץ', plug:'תקע', drum:'תוף', jump:'לקפוץ', nut:'אגוז', yell:'לצעוק', golf:'גולף',
  ship:'אונייה', shop:'חנות', fish:'דג', dish:'צלחת', shell:'צדף', chip:"צ'יפס", chop:'לקצוץ', rich:'עשיר', bath:'אמבטיה', moth:'עש', thin:'רזה', quiz:'חידון', zip:'רוכסן', zap:'זאפ!', buzz:'זמזום', jazz:"ג'אז", graph:'גרף', brush:'מברשת', chess:'שחמט',
  duck:'ברווז', sock:'גרב', rock:'סלע', kick:'בעיטה', lock:'מנעול', king:'מלך', ring:'טבעת', sing:'לשיר', wing:'כנף', pink:'ורוד', drink:'משקה', bank:'בנק', sink:'כיור', whip:'שוט', catch:'לתפוס', match:'התאמה', witch:'מכשפה', badge:'תג', bridge:'גשר', fudge:'פאדג׳', judge:'שופט'
};
/* a story = title + sentences; each sentence has its words (for the ladder) and an emoji */
window.STORIES = {
  1: { title:'My bag', s:[ { t:'I have a pen.', e:'🖊️' }, { t:'I have a bag.', e:'🎒' }, { t:'Nap, nap, nap!', e:'😴' } ] },
  2: { title:'Ten hens', s:[ { t:'Ten hens and a cat.', e:'🐔' }, { t:'The cat has a hat.', e:'🎩' }, { t:'Dad has a map.', e:'🗺️' } ] },
  3: { title:'The frog', s:[ { t:'A frog on a log.', e:'🐸' }, { t:'A pig in a wig? No!', e:'🐷' }, { t:'The dog can swim.', e:'🐶' } ] },
  4: { title:'The sun is up', s:[ { t:'The sun is up.', e:'☀️' }, { t:'A bug on a cup.', e:'🐛' }, { t:'Jump, jump, jump!', e:'🤸' } ] },
  5: { title:'Fish and chips', s:[ { t:'A fish on a dish.', e:'🐟' }, { t:'Chips in the shop.', e:'🍟' }, { t:'Zip! Zap! Buzz!', e:'🐝' } ] },
  6: { title:'The king', s:[ { t:'The king has a ring.', e:'👑' }, { t:'A duck on a rock.', e:'🦆' }, { t:'Catch the duck!', e:'🥎' } ] }
};
