export const storyState = {
  trappedWorkerDecision: null,
  wilderness: {
    discoveries: new Set(),
    conversations: new Set(),
    lostTraveller: 'unstarted',
    campRested: false,
  },
  ruins: {
    discoveries: new Set(),
    memoryFragments: new Set(),
    chapterComplete: false,
    puzzles: {
      pressurePlateActive: false,
      alignmentStates: {},
      openedDoors: new Set(),
    },
  },
};
