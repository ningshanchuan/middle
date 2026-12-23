# Cart coast: media and model provenance

## Local photograph

- File: `Bouncing_ball_strobe_edit.jpg` (299,711 bytes; 1,800 × 1,159).
- File page: https://commons.wikimedia.org/wiki/File:Bouncing_ball_strobe_edit.jpg
- Original download: https://upload.wikimedia.org/wikipedia/commons/3/3c/Bouncing_ball_strobe_edit.jpg
- Photographer: MichaelMaggs. Edit: Richard Bartz.
- License: CC BY-SA 3.0, https://creativecommons.org/licenses/by-sa/3.0/
- The downloaded file is unchanged. The page offers a reversible CSS detail crop.
- Verified on 2026-12-22: attribution, dimensions, byte count, license and 25 flashes/second.
- Source states the edited photograph has a blackened background, crop, and adjusted levels, saturation and contrast.

## Official external video

- Universitat Politècnica de València (verified official YouTube channel).
- Title: “Video analysis of friction | | UPV”.
- YouTube ID: `_-1AGstGn4g`.
- https://www.youtube.com/watch?v=_-1AGstGn4g
- Published 2024-08-31. Authors: Víctor Jesús Gómez Hernández and Pilar Candelas Valiente.
- Publisher metadata identifies Tracker calibration and tracking, with a speed-dependent viscous-friction model.
- Link-out only. No frames, thumbnails, audio or experimental data are copied.
- Title, uploader, date and subject verified through indexed YouTube metadata. Full playback and captions were not checked.

## Original model films

`A.mp4`, `B.mp4`, `C.mp4` are original, silent synthetic animations. They are not recordings of physical experiments. Each is 1,200 × 400 pixels, H.264, 121 frames at 30 fps (about 4.03 seconds). The film frame carries “MODEL / 模拟 · 30 fps”.

The original SVG scene, cart, ruler and animations were made for Genius Classroom. They use no third-party artwork. The webpage redraws the same underlying model frame by frame. Calibration and marker overlays are independent measurement tools, so changing a mark never changes the underlying film.

- Ruler: 500 image pixels/meter; ruler zero at image coordinate x = 100.
- Mass: 0.50 kg.
- Constant acceleration during the push: release velocity divided by 0.40 s.
- Release: frame 12, time 0.40 s.
- Release velocities A/B/C: 1.10 / 1.05 / 1.15 m/s.
- Coasting acceleration magnitudes A/B/C: 0.40 / 0.36 / 0.44 m/s².
- Position during push: ½ × (release velocity / 0.40) × t².
- Position after release: release position + v × elapsed time − ½ × acceleration magnitude × elapsed time².
- Clamp elapsed coasting time at v/a; the cart stays at rest afterward.
- Automatic marks: positions rounded to the nearest image pixel every six frames (0.20 s).
- Velocities: consecutive marked position differences divided by 0.20 s; plotted at interval midpoints.
- Fit: ordinary least squares of velocity against midpoint time; at least three intervals.
- Reference window: frames 12–72, wholly coasting in all three films.
- Reference forces: approximately 0.200 / 0.180 / 0.220 N; spread about 0.040 N.
- Withhold resistance for a window including the push, stopping/rest, or a nonnegative slope.
- Model assumptions: level track; fixed side-on camera; ruler in the marker plane; nearly constant total horizontal resistance while coasting; no reverse motion. Weight and support balance vertically.
- Repeated synthetic runs illustrate reporting a range. They do not establish uncertainty, statistical confidence, or the behavior of real equipment. Total resistance cannot be separated into rolling and air components from this record alone.

## Teaching and standards sources

- Vernier, *Frictional Slowing*: https://www.vernier.com/experiment/pva-13_frictional-slowing/ (method reference; real cart with a dragging pad).
- Georgia official standards browser: https://case.georgiastandards.org/27a08dc6-416e-11e7-ba71-02bd89fdd987/5e8c52d4-416e-11e7-b4dc-5f02f5e82ea1
- Georgia S8P3a: interpreting speed, distance, velocity and acceleration patterns. S8P3b: explaining balanced and unbalanced forces. Numerical fitting is supplied by the tool; it is not represented as a required calculation in these standards.
- Chinese alignment: 人教版物理八年级上册《机械运动》；八年级下册《运动和力》.
- Build plan row: task 344 `plan.tsv`, batch 96, order 4, `cart-coast-drag-calibration`. The named section was not present in the accompanying `plan.md`; the TSV row supplied the detailed goals, interaction, media and quiz topics.

## Independent review (863p, 2026-12-22)

- Rechecked the photograph's original dimensions, attribution, title, 25 flashes/second and CC BY-SA 3.0 license against the Commons record. Added its title to the visible credit; the image file remains unchanged.
- Reopened the Vernier method reference and the official Georgia standards application. The latter serves a JavaScript shell; S8P3a/b wording was cross-checked against Georgia's published Grade 8 science standards.
- Physics reference: OpenStax, *Physics*, §4.3, Newton's Second Law of Motion: https://openstax.org/books/physics/pages/4-3-newtons-second-law-of-motion . Used to check net force, acceleration and force magnitude. The exhibit treats the cart as a point mass; wheel rotation is omitted, so the reported force is an effective resistance within this model.
- The UPV title, ID and viscous-resistance subject still match indexed YouTube publisher metadata. Full external video playback, audio and captions remain for the content PC to verify. No external video was embedded or copied.
- Browser verification decoded and sought all three local 1,200 × 400 MP4s; each reports 4.033333 seconds. The MP4 files and their source positions were not changed.
- All three runs remain synthetic demonstrations. Physical repeat footage is still unavailable; their range cannot establish real experimental uncertainty.
