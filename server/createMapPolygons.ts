import fs from 'fs';

import polygonClipping from 'polygon-clipping';
import type { MultiPolygon, Polygon, Ring } from 'polygon-clipping';
import simplify from 'simplify-js';

const __dirname = new URL('.', import.meta.url).pathname;

const getFilePath = (code: string, level: number): string => {
    return `${__dirname}/../assets/geo/${code}-${level}.json`;
};

const getGeoJSONLinkByBoundaryISO = async (admLevel: 0 | 1 | 2 | 3): Promise<Record<string, string>> => {
    const fileName = `${__dirname}../assets/geo/ADM${admLevel}.json`;
    if (!fs.existsSync(fileName)) {
        const response = await fetch(`https://www.geoboundaries.org/api/current/gbOpen/ALL/ADM${admLevel}/`);
        fs.writeFileSync(fileName, await response.text());
    }
    const data = JSON.parse(fs.readFileSync(fileName, 'utf-8')) as { boundaryISO: string, simplifiedGeometryGeoJSON: string }[];
    return Object.fromEntries(data.map(({ boundaryISO, simplifiedGeometryGeoJSON }) => {
        return [boundaryISO, simplifiedGeometryGeoJSON];
    }));
};

interface PolygonGeometry {
    type: 'Polygon'
    coordinates: [number, number][][]
}

interface MultiPolygonGeometry {
    type: 'MultiPolygon'
    coordinates: [number, number][][][]
}

interface GeoJSONSubset {
    features: {
        properties: {
            shapeISO: string;
            shapeName: string;
        }
        geometry: PolygonGeometry | MultiPolygonGeometry
    }[]
}

const getLevel = (region: string): 0 | 1 | 2 => {
    if (region === 'ALL') {
        return 0;
    } else if (region.length === 3 || region.length === 5) {
        return 1;
    }
    return 2;
};

class CoordinatesFetcher {
    adm0: Record<string, string> = {};
    adm1: Record<string, string> = {};
    adm2: Record<string, string> = {};
    coordinatesByCode: Record<string, Record<string, MultiPolygon>> = {};
    coordinatesByName: Record<string, Record<string, MultiPolygon>> = {};

    async prime(codes: Record<string, Record<string, (string | { level: 0 | 1 | 2, name: string })[]>>) {
        const neededLevelsByCountryCode: Record<string, Set<0 | 1 | 2>> = {};
        for (const a of Object.values(codes)) {
            for (const [countryCode, regionCodes] of Object.entries(a)) {
                if (!Object.hasOwn(neededLevelsByCountryCode, countryCode)) {
                    neededLevelsByCountryCode[countryCode] = new Set();
                }
                for (const region of regionCodes) {
                    const level = typeof region === 'string' ? getLevel(region) : region.level;
                    neededLevelsByCountryCode[countryCode].add(level);
                }
            }
        }
        await Promise.all(Object.entries(neededLevelsByCountryCode).flatMap(([countryCode, levels]) => {
            return [...levels].map((level) => this.fetchCoordinates(countryCode, level));
        }));
    }

    async getGeoJSONLink(code: string, level: 0 | 1 | 2): Promise<string | undefined> {
        if (level === 0) {
            if (Object.keys(this.adm0).length === 0) {
                this.adm0 = await getGeoJSONLinkByBoundaryISO(0);
            }
            return this.adm0[code];
        } else if (level === 1) {
            if (Object.keys(this.adm1).length === 0) {
                this.adm1 = await getGeoJSONLinkByBoundaryISO(1);
            }
            return this.adm1[code];
        } else if (level === 2) {
            if (Object.keys(this.adm2).length === 0) {
                this.adm2 = await getGeoJSONLinkByBoundaryISO(2); // !
            }
            return this.adm2[code];
        }
    }

    async fetchCoordinates(countryCode: string, level: 0 | 1 | 2) {
        const path = getFilePath(countryCode, level);
        if (!fs.existsSync(path)) {
            const geoJSONLink = await this.getGeoJSONLink(countryCode, level);
            if (geoJSONLink === undefined) {
                throw new Error(`Cannot find link to ${countryCode} ${level}`);
            }
            process.stdout.write(`fetching ${geoJSONLink}\n`);
            const response = await fetch(geoJSONLink);
            await fs.promises.writeFile(path, await response.text());
        }
        const data = JSON.parse(await fs.promises.readFile(path, 'utf-8')) as GeoJSONSubset;
        const polygons = data.features.map((feature) => {
            let coordinates;
            switch (feature.geometry.type) {
                case 'Polygon':
                    coordinates = [feature.geometry.coordinates];
                    break;
                case 'MultiPolygon':
                    coordinates = feature.geometry.coordinates;
                    break;
                default:
                    throw new Error(`Unknown type ${countryCode}`);
            }
            return { coordinates, regionCode: feature.properties.shapeISO, name: feature.properties.shapeName } as const;
        });
        if (!Object.hasOwn(this.coordinatesByCode, countryCode)) {
            this.coordinatesByCode[countryCode] = {};
        }
        if (!Object.hasOwn(this.coordinatesByName, countryCode)) {
            this.coordinatesByName[countryCode] = {};
        }
        for (const { coordinates, regionCode, name } of polygons) {
            this.coordinatesByCode[countryCode][regionCode] = coordinates;
            this.coordinatesByName[countryCode][name] = coordinates;
        }
    }

    getCoordinates(countryCode: string, region: string | { level: number, name: string }): MultiPolygon {
        if (region === 'ALL') {
            region = countryCode;
        }
        let coordinates;
        if (typeof region === 'string') {
            coordinates = this.coordinatesByCode[countryCode][region];
        } else {
            coordinates = this.coordinatesByName[countryCode][region.name];
        }
        if (coordinates === undefined) {
            throw new Error(`Cannot find ${countryCode} ${region}`);
        }
        return coordinates;
    }
}

const round = (value: number): number => {
    // retain only three decimal digits to reduce payload size
    const granularity = 100;
    return Math.round(value * granularity) / granularity;
};

const transformCoordinate = (coordinate: [number, number]): [number, number] => {
    return [round(coordinate[1]), round(coordinate[0])];
};

/* const countCoordinates = (polygons: MultiPolygon): number => {
    return polygons.flatMap((polygon) => polygon).reduce((count, ring) => count + ring.length, 0);
};*/

const makePolygons = (fetcher: CoordinatesFetcher, countryCode: string, regionCode: string | { level: number, name: string }): MultiPolygon => {
    const original = fetcher.getCoordinates(countryCode, regionCode);
    const transformed = original.map((polygon) => {
        return polygon.map((ring) => ring.map(transformCoordinate));
        /* return polygon.map((ring) => {
            const transformed = ring.map(transformCoordinate).reduce((acc, cur) => {
                // process.stdout.write(`${JSON.stringify(acc[acc.length - 1])} ${JSON.stringify(cur)}\n`);
                if (acc.length >= 2 && (acc[acc.length - 2][0] === cur[0] && acc[acc.length - 1][0] === cur[0] || acc[acc.length - 2][1] === cur[1] && acc[acc.length - 1][1] === cur[1])) {
                    acc.pop();
                }
                if (acc.length === 0 || !pointEquals(acc[acc.length - 1], cur)) {
                    // process.stdout.write('push\n');
                    acc.push(cur);
                }
                return acc;
            }, [] as [number, number][]);
            if (transformed.length >= 2 && pointEquals(transformed[0], transformed[transformed.length - 1])) {
                transformed.pop();
            }
            return transformed;
        });*/
    });
    // process.stdout.write(`${countryCode} ${regionCode} has ${countCoordinates(original)} original and ${countCoordinates(transformed)} transformed coordinates\n`);
    return transformed;
};

/* const pointEquals = (pointA: [number, number] | undefined, pointB: [number, number] | undefined): boolean => {
    return pointA !== undefined && pointB !== undefined && pointA[0] === pointB[0] && pointA[1] === pointB[1];
};

const pointNear = (pointA: [number, number] | undefined, pointB: [number, number] | undefined): boolean => {
    const distance = 0.1;
    return pointA !== undefined && pointB !== undefined && Math.sqrt((pointA[0] - pointB[0]) ** 2 + (pointA[1] - pointB[1]) ** 2) <= distance;
};

const wrappingIndex = <T>(array: T[], index: number): T => {
    return array[(index % array.length + array.length) % array.length];
};

const tryMergePolygons = (polygonA: [number, number][], polygonB: [number, number][]): [number, number][] | undefined => {
    for (let i = 0; i < polygonA.length; i++) {
        for (let j = 0; j < polygonB.length; j++) {
            if (pointNear(polygonA[i], polygonB[j])) {
                if (pointNear(polygonA[i + 1], polygonB[j + 1])) {
                    console.log(`found a match forwards ${i} ${j}`);
                }
                if (pointNear(polygonA[i + 1], polygonB[j - 1])) {
                    console.log(`found a match backwards ${i} (of ${polygonA.length}) ${j} (of ${polygonB.length})`);
                    let k = 2;
                    while (pointNear(polygonA[i + k], wrappingIndex(polygonB, j - k)) && k < polygonA.length) {
                        k++;
                    }
                    console.log(`length ${k}`);
                    console.log(`neighbors A: ${JSON.stringify(polygonA.slice(i - 2, i + 1))} ${JSON.stringify(polygonB.slice(j, j + 3))}`);
                    console.log(`neighbors B: ${JSON.stringify(polygonB.slice(j - k + 2, j - k + 1))} ${JSON.stringify(polygonA.slice(i + k - 1, i + k + 2))}`);

                    console.log(polygonA.slice(0, i));
                    console.log(polygonB.slice(j, polygonB.length));
                    console.log(polygonB.slice(j - k + 5, j - k));
                    console.log(polygonA.slice(i + k - 1, i + k + 4));
                    return [
                        ...polygonA.slice(0, i),
                        ...polygonB.slice(j, polygonB.length),
                        ...polygonB.slice(0, j - k),
                        ...polygonA.slice(i + k - 1, polygonA.length),
                    ];
                }
            }
        }
    }
};*/

/* const mergePolygons = (polygons: MultiPolygon): MultiPolygon=> {
    return union(polygons);
    for (let i = 0; i < polygons.length; i++) {
        for (let j = i + 1; j < polygons.length; j++) {
            // console.log(`trying to merge ${i} ${j}`);
            const merged = tryMergePolygons(polygons[i], polygons[j]);
            if (merged) {
                console.log(`merged ${i} and ${j}`);
                polygons[i] = merged;
                polygons.splice(j, 1);
            }
        }
    }
    return polygons;
};

const tidyPolygon = (polygon: [number, number][]) => {
    for (let i = 0; i < polygon.length; i++) {
        for (let j = i + 1; j < polygon.length; j++) {
            if (pointEquals(polygon[i], polygon[j])) {
                if (pointEquals(polygon[i + 1], polygon[j + 1])) {
                    /* console.log(`found a tidy match forwards ${i} ${j}`);
                    let k = 2;
                    while (pointEquals(polygon[i + k], polygon[(j + k) % polygon.length]) && k < polygon.length) {
                        k++;
                    }
                    polygon.splice(j, k);
                    continue;*
                }
                if (pointEquals(polygon[i + 1], polygon[j - 1])) {
                    /* console.log(`found a tidy match backwards ${i} ${j}`);
                    let k = 2;
                    while (pointEquals(polygon[i + k], wrappingIndex(polygon, j + k)) && k < polygon.length) {
                        k++;
                    }
                    console.log(i, j, k, j - i);
                    console.log(polygon.slice(i - 3, i + 4));
                    console.log(polygon.slice(j - 3, j + 4));
                    // polygon.splice(j, k);
                    continue;*
                }
            }
        }
    }
    return polygon;
};
 */

const isLargeEnough = (ring: Ring): boolean => {
    const boundingBox = ring.reduce(({ minX, minY, maxX, maxY }, coordinate) => {
        return {
            minX: Math.min(minX, coordinate[0]),
            minY: Math.min(minY, coordinate[1]),
            maxX: Math.max(maxX, coordinate[0]),
            maxY: Math.max(maxY, coordinate[1]),
        };
    }, { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
    return (boundingBox.maxX - boundingBox.minX) * (boundingBox.maxY - boundingBox.minY) >= 0.025;
};

const simplifyPolygon = (multiPolygon: MultiPolygon): Polygon => {
    return multiPolygon
        .map((polygon) => polygon[0])
        .filter(isLargeEnough)
        .map((ring) => {
            const simplified = simplify(ring.map(([x, y]) => ({ x, y })), 0.05);
            return simplified.map(({ x, y }) => [x, y]);
        });
};

const writePolygons = async (fetcher: CoordinatesFetcher, locales: Record<string, Record<string, (string | { level: 0 | 1 | 2, name: string })[]>>): Promise<void> => {
    const entries = Object.entries(locales).map(([locale, codes]) => {
        const polygons = Object.entries(codes)
            .flatMap(([code, regions]) => regions.flatMap((region) => makePolygons(fetcher, code, region)));
        const rings = simplifyPolygon(polygonClipping.union(polygons));
        // polygons = polygonClipping.union(polygons).map(simplifyPolygon);
        return [locale, rings];
    });
    fs.writeFileSync(`${__dirname}/../assets/map.json`, JSON.stringify(Object.fromEntries(entries)));
};

const main = async (): Promise<void> => {
    if (!fs.existsSync(`${__dirname}/../assets/geo/`)) {
        fs.mkdirSync(`${__dirname}/../assets/geo/`);
    }
    const fetcher = new CoordinatesFetcher();
    const codes: Record<string, Record<string, (string | { level: 0 | 1 | 2, name: string })[]>> = {
        ar: {
            ARE: ['ALL'],
            BHR: ['ALL'],
            COM: ['ALL'],
            DJI: ['ALL'],
            DZA: ['ALL'],
            EGY: ['ALL'],
            IRQ: ['ALL'],
            ISR: ['ALL'],
            JOR: ['ALL'],
            KWT: ['ALL'],
            LBN: ['ALL'],
            LBY: ['ALL'],
            MAR: ['ALL'],
            MRT: ['ALL'],
            OMN: ['ALL'],
            PSE: ['ALL'],
            QAT: ['ALL'],
            SAU: ['ALL'],
            SDN: ['ALL'],
            SOM: ['ALL'],
            SYR: ['ALL'],
            TCD: ['ALL'],
            TUN: ['ALL'],
            YEM: ['ALL'],
        },
        de: {
            AUT: ['ALL'],
            BEL: ['BE-WLG'],
            DEU: ['ALL'],
            LIE: ['ALL'],
            LUX: ['ALL'],
            CHE: ['CH-AG', 'CH-AR', 'CH-AI', 'CH-BL', 'CH-BS', 'CH-BE', 'CH-FR', 'CH-GL', 'CH-GR', 'CH-LU', 'CH-NW', 'CH-OW', 'CH-SG', 'CH-SH', 'CH-SO', 'CH-SZ', 'CH-TG', 'CH-UR', 'CH-VS', 'CH-ZG', 'CH-ZH'],
        },
        en: {
            // TODO
            AUS: ['ALL'],
            CAN: ['ALL'],
            GBR: ['ALL'],
            IRL: ['ALL'],
            USA: ['ALL'],
        },
        es: {
            // TODO
            ESP: ['ALL'],
        },
        et: {
            EST: ['ALL'],
        },
        fr: {
            // TODO
            BEL: ['BRU', 'WAL'],
            CAN: ['ALL'],
            CHE: ['CH-BE', 'CH-FR', 'CH-GE', 'CH-JU', 'CH-NE', 'CH-VS', 'CH-VD'],
            FRA: ['ALL'],
            LUX: ['ALL'],
            TCD: ['ALL'],
        },
        ja: {
            JPN: ['ALL'],
            PLW: [{ level: 1, name: 'Angaur' }],
        },
        nl: {
            BEL: ['BRU', 'VLG'],
            NLD: ['ALL'],
            SUR: ['ALL'],
        },
        no: {
            NOR: ['ALL'],
        },
        pl: {
            POL: ['ALL'],
        },
        pt: {
            AGO: ['ALL'],
            BRA: ['ALL'],
            CHN: [{ level: 1, name: 'Macau Special Administrative Region' }],
            CPV: ['ALL'],
            GNB: ['ALL'],
            GNQ: ['ALL'],
            MOZ: ['ALL'],
            PRT: ['ALL'],
            STP: ['ALL'],
            TLS: ['ALL'],
        },
        ro: {
            MDA: ['ALL'],
            ROU: ['ALL'],
        },
        sv: {
            FIN: ['ALL'],
            SWE: ['ALL'],
        },
        ua: {
            // Moldova? Transnistria?
            UKR: ['ALL'],
        },
        vi: {
            VNM: ['ALL'],
        },
        zh: {
            CHN: [{ level: 0, name: 'China' }],
            // CXR: ['ALL'], Christmas Island
            SGP: ['ALL'],
            TWN: ['ALL'],
        },
    };
    await fetcher.prime(codes);
    await fetcher.fetchCoordinates('PLW', 1);
    await writePolygons(fetcher, codes);
};

await main();
