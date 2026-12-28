# Industrial catalog sample

Own sample for industrial product sites, not a client job. `node build.mjs` turns `content/products.json` into `docs/`. Dimensions are example numbers. The spec sheet is encrypted in the page (AES-GCM, password "sample"), as a demonstration; a real site checks access on the server.

3D: `model/shackle.js` holds our own geometry (three.js, MIT licence in `docs/model/`). `bash model/bundle.sh` writes `docs/model/shackle.min.js`. A product with `"model"` in `content/products.json` gets the 3D figure. The still picture `docs/model/shackle.webp` shows without WebGL, without scripts, or when less motion is wished.
