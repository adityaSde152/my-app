If the store grows beyond simple UI/presence state, split it into slices
here (e.g. `presenceSlice.js`, `callSlice.js`) and compose them in
`store/index.js` using Zustand's slice pattern. Keeping it as one file is
fine while the app is small — don't split prematurely.
