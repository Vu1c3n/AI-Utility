// Everything Edith says. She only knows what the bells told her and what she could see from her own window.
export const CALL = {
  hello:
    'Hollin Moss? Edith. The fog is down to my steps and I can’t see my own signals. Ring me 2, 1 the moment each train is past you with its lamp, would you? It’s all I’ve got to go on tonight.',
  warning:
    'Edith again. That goods has just gone by me and I never saw a lamp on the back of it. Could be the fog. You’ve been quick with me all night, so I’d sooner say it. Look hard.',
};
const lateness = (n) =>
  n ? ` ${n} ${n === 1 ? 'minute' : 'minutes'} lost over the whole shift.` : ' Every train that ran was right time.';
export const END = {
  saved: {
    title: 'No lamp. You stopped the line.',
    text: (tr, late, fa) =>
      `They found two wagons and a brake van standing in the fog a mile out, where the coupling had parted. The express was still at Harrow Moor with its doors open. ${tr >= 3 ? 'Edith walked the line herself to tell you. She brought cake.' : tr >= 1 ? 'Edith rang once more, just to say good night.' : 'Edith wrote one word in her book: thanks.'}${lateness(late)}${fa ? ` The ${fa === 1 ? 'false alarm' : 'false alarms'} nobody mentions.` : ''}`,
  },
  'late-save': {
    title: 'You told her it was clear, then thought again.',
    text: (_tr, late, _fa, { moving }) =>
      `${moving ? 'Your 6 beats reached Harrow Moor with the express already moving. Her starter went back to danger in the driver’s face and he stopped a coach length past it.' : 'Your 6 beats reached Harrow Moor while the express was still standing there. Edith had her hand on the lever to let him go.'} The lost wagons were a mile ahead of him.${lateness(late)}`,
  },
  relieved: {
    title: 'A relief signaller took your chair.',
    text: (_tr, late, fa) =>
      `You stopped the line ${fa} times for trains that had their lamps. The third time, the inspector drove out to the box himself. Later that night a goods went by with no lamp on it, and someone else had to see it.${lateness(late)}`,
  },
  'near-miss': {
    title: 'Forty yards.',
    text: (_tr, late, _fa, { told }) =>
      `You rang 2, 1 for a goods with no lamp on it. Half of it was still out there. The fireman of the express saw a shape in the fog and they stopped forty yards short. Nobody was hurt. ${told ? 'Edith had told you she never saw a lamp.' : 'Edith never saw a lamp either. She had wondered whether to ring you.'}`,
  },
  quiet: { title: 'A quiet night.', text: (tr, late) => `Every train came through whole.${lateness(late)}` },
};
