# Synz.dev

[Synz.dev](https://deyv.codes/) is a React and TypeScript portfolio. The homepage uses a bento layout. The [previous 3D circuit board](https://deyv.codes/v2/) is a separate Vite entry at `/v2/`. The homepage does not load the Three.js renderer.

## Run locally

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`. Vite prints the local address. Run `npm run lint` to check the source and `npm run build` to type-check and write the static site to `dist/`. Run `npm run preview` to serve the build.

Run `npm run test:visitors` to test IP deduplication, storage and the 60-second activity window. Run `npm run bento:serve` to build both pages and serve them on port 5194.

## Homepage

The bottom navigation switches between Overview, Projects and Activity. The header opens notifications and Theme Studio. Theme and read state stay in browser storage. Project art and stack labels live in [ProjectPixels.tsx](src/bento/ProjectPixels.tsx).

The [GitHub snapshot](src/bento/bento-data.json) contains public contribution data and activity for [synzcode](https://github.com/synzcode). Run `npm run refresh:github` and commit the resulting JSON to refresh the site. No GitHub credentials are needed. The displayed date is the final day in the snapshot.

## Hosting and visitor counts

Netlify builds both pages into `dist/` and serves the [visitor function](netlify/functions/visitors.mjs) at `/api/bento/visitors`. Visible homepage tabs check in every 20 seconds. A visitor is a unique IP address since tracking began. An IP is online if it checked in during the last 60 seconds. People sharing an address count together, and changing networks can count someone twice.

The function uses the platform-provided address and stores a keyed digest and last-seen time for each address in a site-wide Netlify Blobs record. The endpoint returns only totals. The record grows with unique traffic and is intended for a personal portfolio. Local Vite development and build previews use separate SQLite files in `~/.synz-bento`. Set `BENTO_DATA_DIR` to change the local storage location. Static hosting without the function cannot provide the count.

## V2 navigation

The overview opens on load and refresh. Select a chip or its label to center the camera on Synz and follow the glowing traces to About Me, Projects, Skills, Experience or Contact. The main processor also opens About Me. Scroll, swipe, or use the arrow or Page Up and Page Down keys to move between destinations. Home and Back to board return to the overview. End opens Contact.

Select a project or another detail to dive into a smaller chip within the current one. Some routes go three layers deep, such as Expertise → specialty → example project. Escape, Close and Back return one layer at a time. Escape from a section returns to the board. Select the Synz logo to return directly from any depth.

After five idle seconds, the 3D overview eases into a slow orbit around Synz. A full turn takes 72 seconds at cruising speed. Move the pointer or tap to stop the camera at the current angle. Choosing a chip starts the flight from there. The 2D view, section content and nested details stay still. Adjust the delay and speed in [orbit.ts](src/three/orbit.ts).

Drag the overview with a mouse to tilt it. Larger landscape screens also have 2D, 3D and reset controls. Pause motion stops the orbit and pulses and makes camera changes immediate. The initial setting follows the system preference for reduced motion. Sound starts muted and is synthesized locally.

## Personalize

The profile, projects, core technologies, and work history come from [portfolio-v2](https://github.com/synzcode/portfolio-v2). Edit [src/data/portfolio.ts](src/data/portfolio.ts) to update them. Resume opens a printable view and links to the original [résumé PDF](public/my-cv.pdf).

The first three projects appear on the Projects chip. View all shows the full list. Specialties refer to projects by zero-based index. The chip layouts fit nine tools and three jobs. Update the site metadata in [index.html](index.html) if you rename the portfolio.

## V2 implementation

- [App.tsx](src/App.tsx) coordinates the native viewport scroll stops, section selection and nested detail views.
- [Panels.tsx](src/components/Panels.tsx) renders the content on the chip faces through React portals.
- [layout.ts](src/three/layout.ts) places the chips and defines the curves shared by the copper traces, travelling signal and camera.
- [chamber.ts](src/three/chamber.ts) opens the main processor, lights the die and slides the gate apart toward the selected route.
- [flight.ts](src/three/flight.ts) defines the GSAP camera timelines. After descending into Synz, the camera follows behind the signal on the same curve and climbs over the destination pins for landing.
- [chip.ts](src/three/chip.ts) builds the layered processors, copper tracks, instanced electronics and moving lights. [models.ts](src/three/models.ts) manages the WebGL renderer, lighting and resource cleanup.
- [scene.ts](src/three/scene.ts) drives one perspective camera for WebGL and the CSS3D labels. The chip hit areas follow their projected positions. Without WebGL 2, the labels and controls remain usable over a static board.
- [src/styles](src/styles) contains the global, navigation, panel, compact and detail styles.

Project covers are procedural illustrations. Brand marks come from Simple Icons and interface icons from Lucide. Inter is served locally through Fontsource.
