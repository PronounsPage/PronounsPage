import fs from 'fs';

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
        }
        geometry: PolygonGeometry | MultiPolygonGeometry
    }[]
}

const getCountryCode = (code: string): [string, 0 | 1 | 2] => {
    if (code.length === 3) {
        return [code, 0];
    } else {
        const level = code.length === 5 ? 1 : 2;
        let countryCode;
        switch (code.slice(0, 2)) {
            case 'BE': countryCode = 'BEL';
                break;
            case 'CH': countryCode = 'CHE';
                break;
            default:
                throw new Error(`Unknown ${countryCode}`);
        }
        return [countryCode, level];
    }
};

class CoordinatesFetcher {
    adm0: Record<string, string> = {};
    adm1: Record<string, string> = {};
    adm2: Record<string, string> = {};
    coordinatesByCode: Record<string, [number, number][][]> = {};

    async getGeoJSONLink(code: string, level: number): Promise<string> {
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

    async fetchCoordinates(countryCode: string, level: 0 | 1 | 2 | 3) {
        const path = getFilePath(countryCode, level);
        if (!fs.existsSync(path)) {
            const response = await fetch(await this.getGeoJSONLink(countryCode, level));
            fs.writeFileSync(path, await response.text());
        }
        const data = JSON.parse(fs.readFileSync(path, 'utf-8')) as GeoJSONSubset;
        const entries = data.features.map((feature) => {
            switch (feature.geometry.type) {
                case 'Polygon':
                    if (feature.geometry.coordinates.length !== 1) {
                        process.stderr.write(`Assertion failed on ${feature.properties.shapeISO} (Polygon)\n`);
                    }
                    return [feature.properties.shapeISO, feature.geometry.coordinates] as const;
                case 'MultiPolygon':
                    if (feature.geometry.coordinates[0].length !== 1) {
                        process.stderr.write(`Assertion failed on ${feature.properties.shapeISO} (MultiPolygon)\n`);
                    }
                    return [feature.properties.shapeISO, feature.geometry.coordinates.flatMap((a) => a)] as const;
                default:
                    throw new Error(`Unknown type ${countryCode}`);
            }
        });
        for (const [code, coordinates] of entries) {
            this.coordinatesByCode[code] = coordinates;
        }
    }

    async getCoordinates(code: string): Promise<[number, number][][]> {
        if (!Object.hasOwn(this.coordinatesByCode, code)) {
            const [countryCode, level] = getCountryCode(code);
            await this.fetchCoordinates(countryCode, level);
        }
        return this.coordinatesByCode[code];
    }
}

const round = (value: number): number => {
    const granularity = 100;
    return Math.round(value * granularity) / granularity;
};

const transformCoordinate = (coordinate: [number, number]): [number, number] => {
    return [round(coordinate[1]), round(coordinate[0])];
};

const countCoordinates = (polygons: [number, number][][]): number => {
    return polygons.reduce((count, polygon) => count + polygon.length, 0);
};

const makePolygons = async (fetcher: CoordinatesFetcher, code: string): Promise<[number, number][][]> => {
    const original = await fetcher.getCoordinates(code);
    const transformed = original.map((polygon) => {
        return polygon.map(transformCoordinate).reduce((acc, cur) => {
            // process.stdout.write(`${JSON.stringify(acc[acc.length - 1])} ${JSON.stringify(cur)}\n`);
            if (acc.length >= 2 && (acc[acc.length - 2][0] === cur[0] && acc[acc.length - 1][0] === cur[0] || acc[acc.length - 2][1] === cur[1] && acc[acc.length - 1][1] === cur[1])) {
                acc.pop();
            }
            if (acc.length === 0 || acc[acc.length - 1][0] !== cur[0] || acc[acc.length - 1][1] !== cur[1]) {
                // process.stdout.write('push\n');
                acc.push(cur);
            }
            return acc;
        }, [] as [number, number][]);
    });
    process.stdout.write(`${code} has ${countCoordinates(original)} original and ${countCoordinates(transformed)} transformed coordinates\n`);
    return transformed;
};

const writePolygons = async (fetcher: CoordinatesFetcher, locale: string, codes: string[]): Promise<void> => {
    const result = await Promise.all(codes.map((code) => makePolygons(fetcher, code)));
    const polygons = result.flatMap((polygons) => polygons);
    fs.writeFileSync(`${__dirname}/../assets/${locale}.json`, JSON.stringify(polygons));
};

const main = async (): Promise<void> => {
    if (!fs.existsSync(`${__dirname}/../assets/geo/`)) {
        fs.mkdirSync(`${__dirname}/../assets/geo/`);
    }
    const fetcher = new CoordinatesFetcher();
    await fetcher.fetchCoordinates('BEL', 3);
    await writePolygons(fetcher, 'de', ['POL', 'AUT', 'BE-WLG', 'DEU', 'LIE', 'LUX', 'CH-AG', 'CH-AR', 'CH-AI', 'CH-BL', 'CH-BS', 'CH-BE', 'CH-FR', 'CH-GL', 'CH-GR', 'CH-LU', 'CH-NW', 'CH-OW', 'CH-SG', 'CH-SH', 'CH-SO', 'CH-SZ', 'CH-TG', 'CH-UR', 'CH-VS', 'CH-ZG', 'CH-ZH']);
};

await main();
