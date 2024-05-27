<template>
    <div id="map" :class="isDark ? 'dark' : ''"></div>
</template>


<script lang="ts">
import dark from '../plugins/dark.ts';
import walsLanguages from '~/assets/languages.csv';
import locales from '../locale/locales.ts';
import { clearUrl } from '~/src/helpers.ts';
import type { LocaleDescription } from '../locale/locales.ts';
import type { GridLayerOptions } from 'leaflet/index.d.ts';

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
    async mounted() {
        const { default: L } = await import('leaflet');
        await this.$loadScript(
            'tinyworldmap',
            'https://tinyworldmap.com/dist/v3/tiny-world-borders.js',
        );

        const map = L.map('map', {
            attributionControl: false,
            worldCopyJump: true,
            center: window.innerWidth < MOBILE_BREAKPOINT ? [45, 15] : [40, 65],
            zoom: 3,
            minZoom: 2,
            maxZoom: 5,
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
                circle.on('click', () => {
                    window.open(locale.url);
                });
            }
        }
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
}
</style>
