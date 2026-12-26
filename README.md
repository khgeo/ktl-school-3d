# វិទ្យាល័យ ហ៊ុន សែន កំពង់ត្រឡាច 3D

3D model and location maps of Hun Sen Kampong Tralach High School, Ou Ruessei commune, Kampong Tralach district, Kampong Chhnang province, Cambodia.

**Live site:** https://khgeo.github.io/ktl-school-3d/
**Location map:** https://khgeo.github.io/ktl-school-3d/#map

![The campus in 3D](docs/main.jpg)

## What is inside
- **Campus in 3D:** orbit, walk, tour, day / sunset / night, Khmer and English. Click a building to change its storeys, then download the GLB.
- **3D location map:** the school between Phnom Penh (52 km by road) and Kampong Chhnang town (38 km by road), with a drive along each route.
- **Base map:** the page opens with the drone image on Esri satellite imagery. The **i** button shows the date and resolution of the images. No key is needed.

![Location map](docs/location.jpg)

## Paper maps (A3, PDF)
| Map | ខ្មែរ | English |
|---|---|---|
| Location and routes, 1:250 000 | [PDF](maps/location-map-km.pdf) | [PDF](maps/location-map-en.pdf) |
| Campus, 1:1 500 | [PDF](maps/campus-map-km.pdf) | [PDF](maps/campus-map-en.pdf) |

## Data
- Drone orthophoto, 25 March 2025, 6.3 cm per pixel (reduced here to about 7 cm). WGS 84 / UTM 48N, EPSG:32648.
- Roads, rivers and lakes: © OpenStreetMap contributors (ODbL), from [cambodia-3d](https://github.com/khgeo/cambodia-3d).
- Administrative boundaries 2024: from [cambodia-atlas](https://github.com/khgeo/cambodia-atlas).
- Road distances follow the OSM network from Wat Phnom and from central Kampong Chhnang to the school gate.
- Fonts: Moul and Kantumruy Pro (SIL Open Font License).

## Still to be checked by the school
Checked against school photos: Building E, the office, old office, gate, front fence, flagpole, statues, toilets, water towers, parking and rest pavilion. Still estimates: the names of the other buildings, the number of storeys of the east and south-west blocks, the emblem, the position of the reading-girl statue, and tree heights.

## Files
- `school.js` buildings, grounds and trees
- `location.js` 3D location map
- `basemap.js` satellite base maps
- `models/KTL_High_School_3D.glb` the whole campus, in metres
- `tools/` Python scripts that made the data and the paper maps

Run it locally with `python3 -m http.server`, then open http://localhost:8000
