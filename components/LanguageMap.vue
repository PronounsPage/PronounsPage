<template>
    <div>
        <div id="map" :class="isDark ? 'dark' : ''"></div>
        <div v-for="polygon in polygons">
            {{ JSON.stringify(polygon) }}
        </div>
    </div>
</template>


<script lang="ts">
import type { PropType } from 'vue';
import dark from '../plugins/dark.ts';
import walsLanguages from '~/assets/languages.csv';
import polygonsByLocale from '~/assets/map.json';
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
    props: {
        highlightedLocale: { default: null, type: String as PropType<string | null> },
    },
    data() {
        return {
            polygons: {} as Record<string, L.Polygon[]>,
        };
    },
    watch: {
        highlightedLocale() {
            for (const [locale, polygons] of Object.entries(this.polygons)) {
                for (const polygon of polygons) {
                    polygon.setStyle({ fillOpacity: locale === this.highlightedLocale ? 1 : 0.2 });
                }
            }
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
            center: [47, 10],
            zoom: 4,
            minZoom: 2,
            maxZoom: 7,
            maxBounds: [[-75, Number.NEGATIVE_INFINITY], [85, Number.POSITIVE_INFINITY]],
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

        for (const [locale, polygons] of Object.entries(polygonsByLocale)) {
            const polygonActors = polygons.map((polygon) => {
                return L.polygon(polygon, {
                    color: '#971064',
                    weight: 1,
                    fill: true,
                    // fillColor: `hsl(${index * 360 / Object.values(polygonsByLocale).length}deg, 100%, 50%)`,
                    fillColor: '#c71585',
                    fillOpacity: 0.2,
                    fillRule: 'evenodd',
                }).addTo(map);
            });
            this.polygons[locale] = polygonActors;
        }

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

        for (const walsLanguage of walsLanguages) {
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
                circle.on('mouseover', () => {
                    this.$emit('update', locale.code);
                });
                circle.on('mouseout', () => {
                    this.$emit('update', null);
                });
                circle.on('click', () => {
                    window.open(locale.url);
                });
            }
        }
        // this.update();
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
