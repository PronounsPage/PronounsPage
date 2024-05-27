<template>
    <div>
        <div id="map" :class="isDark ? 'dark' : ''"></div>
        {{ JSON.stringify(polygons) }}
    </div>
</template>


<script lang="ts">
import dark from '../plugins/dark.ts';
import walsLanguages from '~/assets/languages.csv';
import polygons from '~/assets/shapes.json';
import newMexicoPolygon from '~/assets/de.json';
import locales from '../locale/locales.ts';
import { clearUrl } from '~/src/helpers.ts';
import type { LocaleDescription } from '../locale/locales.ts';
import type { GridLayerOptions, LatLng } from 'leaflet/index.d.ts';

const MOBILE_BREAKPOINT = 992;


const localesByWalsCode = locales.reduce((acc, language) => {
    if (language.walsCode && language.published) {
        acc[language.walsCode] = language;
    }
    return acc;
}, {} as Record<string, LocaleDescription>);

declare module 'leaflet' {
    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace GridLayer {
        class TinyWorld extends GridLayer {
            constructor(options?: GridLayerOptions & { render: unknown });
        }
    }
}

export default dark.extend({
    data() {
        return {
            inputCurve: null as any,
            curve: null as any,
            controls: [],
            polygons: newMexicoPolygon,
        };
    },
    watch: {
        polygons() {
            this.update();
        },
    },
    methods: {
        update() {
            const inputPath = [];
            const polygonPath = [];
            for (const polygon of this.polygons) {
                if (polygon.length >= 1) {
                    inputPath.push('M', polygon[0]);
                }
                for (let i = 1; i < polygon.length; i++) {
                    inputPath.push('L', polygon[i]);
                }
                inputPath.push('Z');
                /*const middleOf = (a: [number, number], b: [number, number]) => {
                    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
                };

                if (polygon.length >= 3) {
                    polygonPath.push('M', middleOf(polygon[0], polygon[1]));
                    polygonPath.push('Q', polygon[1], middleOf(polygon[1], polygon[2]));

                    for (let i = 2; i < polygon.length - 1; i++) {
                        polygonPath.push('T', middleOf(polygon[i], polygon[i + 1]));
                    }

                    polygonPath.push('T', middleOf(polygon[polygon.length - 1], polygon[0]));
                    polygonPath.push('T', middleOf(polygon[0], polygon[1]));
                }*/
            }
            // this.inputCurve.setPath(inputPath);
            this.curve.setPath(inputPath);
        },
    },
    async mounted() {
        const { default: L } = await import('leaflet');
        await import ('@elfalem/leaflet-curve');
        await this.$loadScript(
            'tinyworldmap',
            'https://tinyworldmap.com/dist/v3/tiny-world-borders.js',
        );
        const toPoint = (latlng: LatLng): [number, number] => {
            return [Math.round(latlng.lat * 10) / 10, Math.round(latlng.lng * 10) / 10];
        };

        const map = L.map('map', {
            attributionControl: false,
            worldCopyJump: true,
            center: [50, 12.8],
            zoom: 6,
            minZoom: 2,
            maxZoom: 6,
            maxBounds: [[-75, Number.NEGATIVE_INFINITY], [85, Number.POSITIVE_INFINITY]],
        });

        map.addEventListener('click', (event) => {
            this.polygons[this.polygons.length - 1].push(toPoint(event.latlng));
        });

        window.addEventListener('keydown', (event) => {
            switch (event.key) {
                case 'Enter':
                    this.polygons.push([]);
                    return false;
                case 'Backspace':
                    this.polygons[this.polygons.length - 1].pop();
                    event.preventDefault();
                    return false;
            }
        });

        L.control.attribution({ position: 'bottomright' })
            .addAttribution('&copy; <a href="https://doi.org/10.5281/zenodo.7385533" target="_blank" title="Dryer, Matthew S. & Haspelmath, Martin (eds.) 2013. The World Atlas of Language Structures Online. Leipzig: Max Planck Institute for Evolutionary Anthropology.">WALS</a>')
            .addAttribution('<a href="https://wals.info" target="_blank">wals.info</a>')
            .addTo(map);

        new L.GridLayer.TinyWorld({
            render: {
                country_borders: {
                    style: {
                        strokeStyle: 'rgba(0, 0, 0, 0)',
                    },
                },
                country_labels: {
                    options: { minZoom: 10 },
                },
                lakes: {
                    style: {
                        strokeStyle: 'rgba(0, 0, 0, 0)',
                    },
                },
            },
        }).addTo(map);

        this.inputCurve = L.curve([], {
            color: '#ffffff',
            opacity: 0.5,
        }).addTo(map);

        this.curve = L.curve([], {
            color: '#971064',
            fill: true,
            fillColor: '#c71585',
            fillOpacity: 0.5,
            fillRule: 'nonzero',
        }).addTo(map);

        /* for (let i = 0; i < this.polygons.length; i++) {
            for (let j = 0; j < this.polygons[i].length; j++) {
                const marker = L.marker(this.polygons[i][j], {
                    icon: L.divIcon({ className: 'fas fa-circle' }),
                    draggable: true,
                }).addTo(map);
                marker.on('drag', () => {
                    polygons[i][j] = toPoint(marker.getLatLng());
                    this.update();
                });
            }
        }*/

        /*for (const walsLanguage of walsLanguages) {
            if (!localesByWalsCode.hasOwnProperty(walsLanguage.id)) {
                continue;
            }
            const locale = localesByWalsCode[walsLanguage.id];

            for (const lonOffset of [-360, 0]) {
                const circle = L.circle([walsLanguage.latitude, walsLanguage.longitude + lonOffset], {
                    color: '#971064',
                    fillColor: '#c71585',
                    fillOpacity: 0.5,
                    radius: 300000 * Math.cos(walsLanguage.latitude * Math.PI / 180), // compensate for Mercator projection
                }).addTo(map);
                circle.bindTooltip(`<strong>${locale.name}</strong><br/>${clearUrl(locale.url)}`, { opacity: 1 });
                circle.on('click', () => {
                    window.open(locale.url);
                });
            }
        }*/
        this.update();
    },
});
</script>

<style lang="scss">
@import '~leaflet/dist/leaflet.css';

#map {
    height: 500px;
    z-index: 0;
    &.dark {
        .leaflet-layer,
        .leaflet-control-zoom-in,
        .leaflet-control-zoom-out,
        .leaflet-control-attribution {
            filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
            svg, img {
                filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
            }
        }
    }
}

.leaflet-container {
    font: inherit;
  cursor: crosshair;
}
</style>
