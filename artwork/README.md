# A question, held

One sculpture runs through the home page. Its 132 strands form a question mark, a spiral, a knot, a heart, a figure eight and a flower. At the end, six pairs of bands form the WCD emblem around the gold point of the question mark.

The site serves the finished files in [docs/assets/art](../docs/assets/art). Editing text or building the website requires no video tools.

## Rendering a new edition

The optional renderer uses a C++17 compiler with OpenMP, Embree 4 development files and FFmpeg with libx264 and libwebp. Run `bash artwork/render.sh` from the project root on Linux. Allow at least 1 GB of free disk space. The script writes its work under `output/artwork` and leaves the published files untouched.

- [sculpture.cpp](sculpture.cpp) defines the seven poses in `shape`. The function `sculpture` moves each strand between them in three dimensions. The renderer traces light, shadows and reflections in each frame.
- [sky.cpp](sky.cpp) draws the wider atmospheric background separately. This lets the film fit both portrait and landscape screens without clipping the figure.
- [render.sh](render.sh) encodes two sizes of the same 301 frames. It also packs every third frame into two sizes of a WebP image, with 11 frames per row. These are used for offline visits and when video is unavailable. Run it with `--encode-only` to reuse existing frames.

Check both directions of travel, the framing at each screen size, and the originality of any new artwork before replacing the corresponding files in `docs/assets/art`. After a change, rebuild and run the tests in the project README.
