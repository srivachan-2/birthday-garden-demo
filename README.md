# Birthday Garden

An interactive 3D birthday card built with React, Three.js, React Three Fiber and Vite. Walk through a flower garden, enter a typography scene, explore a star field and discover four gifts beneath a tree.

## Local preview

Use Node.js 22 and run `npm ci`, then `npm run dev`. Open the URL printed by Vite in a WebGL-capable browser. The universe and tree scenes load Three.js from jsDelivr and require internet access.

## Explore

- Walk with W and S, turn with A and D, or drag to look around. On a touch screen, swipe with two fingers to walk.
- Use Skip garden to go straight to the next scene.
- The soundtrack and media galleries use illustrative cards. No personal tracks, photos or videos are included.
- In Gift 04, tap the four animals from left to right. Enter **bloom** to see the seasonal timeline and open the floating letter.

The demo code is visible in the browser. It is a puzzle, not access control. All demo content is public.

## Development

- Sample copy and cards are in `src/content.js` and `src/wishes.txt`.
- The garden generates flower textures at runtime in `her-garden/src/blooms.js`.
- Run `npm run test:animal-code` to check the puzzle.
- Run `npm run build` to produce the static site in `dist`. On Vercel, use the Vite preset. No environment variables or server functions are needed.

See CREDITS.md for the scene credits.
