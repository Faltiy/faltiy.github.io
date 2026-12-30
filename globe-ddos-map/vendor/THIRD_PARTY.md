# Third-party libraries

## globe.gl

- **File:** `globe.gl@2.46.2.min.js`
- **Version:** 2.46.2
- **Source:** https://unpkg.com/globe.gl@2.46.2/dist/globe.gl.min.js
- **Upstream:** https://github.com/vasturiano/globe.gl
- **License:** MIT (`LICENSE-globe.gl`)
- **Why vendored:** Removing the dependency on `unpkg.com` so the page works
  offline, behind strict network filters, and during CDN incidents.
- **Pinned:** yes. To upgrade, replace the file with a newer `@<version>` URL
  and update this note. Bundle includes Three.js inline (UMD build).

### Bundled dependencies

The UMD bundle inlines the following MIT-licensed dependencies from the
`globe.gl@2.46.2` package:

- `three` (`>=0.179 <1`)
- `three-globe` (`^2.45`)
- `three-render-objects` (`^1.41`)
- `kapsule` (`^1.16`)
- `accessor-fn` (`1`)
- `@tweenjs/tween.js` (`18 - 25`)

Each ships under MIT or compatible terms. License texts are available at
their upstream repositories and not duplicated here.
