import { Event, day, month, dayYear, EventLevel, Day } from '#shared/calendar/helpers.ts';
import type { MiastamaszerujaceEvent } from '#shared/calendar/helpers.ts';

const loadMiastaMaszerujace = async (year: number): Promise<Event[]> => {
    let miastamaszerujaceEvents;
    try {
        miastamaszerujaceEvents = (await import(`../../../calendar/pl/miastamaszerujace-${year}.json`)).default;
    } catch (error) {
        console.warn(`cannot load miastamaszerujace-${year}.json`);
        return [];
    }
    return miastamaszerujaceEvents.map((e: MiastamaszerujaceEvent) => {
        return new Event(
            e.link ? `{#link to=|${e.link}|}${e.name}{/link}` : e.name,
            'LGBTQ',
            e.date.month,
            dayYear(e.date.day, e.date.year),
            EventLevel.Day,
        );
    });
};

export default [
    // --- months ---
    new Event(
        '{#link to=|/spis|}Niebinarny Spis Powszechny{/link}',
        'Nonbinary',
        2,
        month,
        EventLevel.Month,
        ['nonbinary'],
        null,
        null,
        (year) => [2021, 2022, 2023, 2024, 2025, 2028].includes(year),
    ),
    new Event(
        '{#link to=|https://transcember.zaimki.pl|}Transcember – miesiąc świadomości zdrowia osób transpłciowych{/link}',
        '_Transcember',
        12,
        month,
        EventLevel.Month,
        [],
        null,
        null,
        (year) => year === 2024,
    ),
    new Event('Miesiąc Historii LGBTQ+ (UK/Węgry/Niderlandy)', 'Progress Pride', 2, month, EventLevel.Month),
    new Event('Miesiąc Historii LGBTQ+ (USA/Kanada/Australia)', 'Progress Pride', 10, month, EventLevel.Month),
    new Event('Miesiąc Historii LGBTQ+ (Kuba/Niemcy)', 'Progress Pride', 5, month, EventLevel.Month),
    new Event('Miesiąc Historii LGBTQ+ (Włochy)', 'Progress Pride', 4, month, EventLevel.Month),
    new Event('Miesiąc Historii LGBTQ+ (Finlandia)', 'Progress Pride', 11, month, EventLevel.Month),

    // --- static date ---
    new Event('Tęczowa Noc', null, 8, day(7), EventLevel.Day),
    new Event('Rocznica Dekryminalizacji Homoseksualności w Polsce (1932)', { type: 'flag', name: '_law', class: 'invertible' }, 9, day(1), EventLevel.Day, ['homosexual', 'gay']),
    new Event('Rocznica Rozpoczęcia Akcji „Hiacynt” (1985)', null, 11, day(15), EventLevel.Day, ['homophobia']),
    new Event('{#link to=|https://www.facebook.com/429249150318/posts/10164869405325319|}Polski Dzień Osób Niebinarnych{/link}', 'Nonbinary', 3, day(9), EventLevel.Day, ['nonbinary']),
    new Event('Dzień Pamięci Milo Mazurkiewicz', '_black-ribbon', 5, day(6), EventLevel.Day, ['transgender', 'nonbinary']),
    new Event('{#link to=|https://www.instagram.com/p/CY_mGaGo9sm/|}Dzień Dziabka{/link}', 'Nonbinary', 1, day(23), EventLevel.Day, ['nonbinary']),
    new Event('Dzień Harveya Milka (USA)', null, 5, day(22), EventLevel.Day),
    new Event('Dzień Różowego Trójkąta (Kanada)', null, 2, day(14), EventLevel.Day),
    new Event('Dzień Pamięci {#link to=|https://pl.wikipedia.org/wiki/Matthew_Shepard|}Matthew Sheparda{/link}', '_black-ribbon', 10, day(12), EventLevel.Day),
    new Event('Dzień Pamięci {#link to=|https://pl.wikipedia.org/wiki/Marielle_Franco|}Marielle Franco{/link} (Brazylia)', '_black-ribbon', 3, day(14), EventLevel.Day),
    new Event('Dzień Świadomości nt. Osób o {#link to=|/terminologia#two%20spirit|}Dwóch Duszach{/link} (USA)', 'Two Spirit_', 7, day(11), EventLevel.Day, ['two spirit']),
    new Event('Dzień Świadomości nt. Osób o {#link to=|/terminologia#two%20spirit|}Dwóch Duszach{/link} (Kanada)', 'Two Spirit_', 3, day(21), EventLevel.Day, ['two spirit']),
    new Event('Dzień Świadomości nt. Zaginionych i Zamordowanych Rdzennych Kobiet, Dziewczyn i Osób o {#link to=|/terminologia#two%20spirit|}Dwóch Duszach{/link} (USA/Kanada)', 'Two Spirit_', 5, day(5), EventLevel.Day, ['two spirit']),
    new Event('Dzień Świadomości nt. Zaburzeń Dysocjacyjnych Tożsamości', '_plurality', 3, day(5), EventLevel.Day),
    new Event('{#link to=|https://worldngoday.org/|}Światowy Dzień Organizacji Pozarządowych{/link}', { type: 'flag', name: '_law', class: 'invertible' }, 2, day(27), EventLevel.Day),

    // --- one-off events ---

    // marsze 2021
    new Event('{#link to=|https://www.facebook.com/events/494846264855467|}Parada Równości 2021 (Warszawa){/link}', 'LGBTQ', 6, dayYear(19, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/488657855710176|}10. Marsz Równości w Łodzi // #DajcieŻyć{/link}', 'LGBTQ', 6, dayYear(26, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/410978689971744|}Marsz Równości / Poznań Pride Week 2021{/link}', 'LGBTQ', 7, dayYear(3, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/268787238127715|}Krakowski Marsz Równości{/link}', 'LGBTQ', 8, dayYear(14, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/3014862102117309|}III Marsz Równości w Częstochowie{/link}', 'LGBTQ', 8, dayYear(21, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/2452153495099319|}VI Trójmiejski Marsz Równości{/link}', 'LGBTQ', 8, dayYear(21, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/899343277314079|}I Marsz Równości w Pile{/link}', 'LGBTQ', 8, dayYear(28, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/836510793718521|}IV Marsz Równości w Zielonej Górze{/link}', 'LGBTQ', 8, dayYear(29, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/201952825229094|}II Marsz Równości w Koszalinie - łączy nas miłość!{/link}', 'LGBTQ', 9, dayYear(4, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/=342009100868673|}2. Frankfurt Słubice Pride{/link}', 'LGBTQ', 9, dayYear(5, 2021), EventLevel.Day),
    new Event('Katowicki Marsz Równości', 'LGBTQ', 9, dayYear(11, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/245026010553901|}3. Szczeciński Marsz Równości{/link}', 'LGBTQ', 9, dayYear(18, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/567277200983253|}I Bielski Marsz Równości{/link}', 'LGBTQ', 9, dayYear(19, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/579750703021865|}III Marsz Równości w Opolu{/link}', 'LGBTQ', 9, dayYear(25, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1593757500834654|}13. Wrocławski Marsz Równości{/link}', 'LGBTQ', 10, dayYear(2, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1066052000600920|}II Marsz Równości w Białymstoku{/link}', 'LGBTQ', 10, dayYear(9, 2021), EventLevel.Day),
    new Event('{#link to=|http://marszlublin.pl/|}III Marsz Równości w Lublinie{/link}', 'LGBTQ', 10, dayYear(23, 2021), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1549709465370766|}I Wodzisławski Marsz Równości{/link}', 'LGBTQ', 10, dayYear(16, 2021), EventLevel.Day),

    // marsze 2022
    new Event('{#link to=|https://www.facebook.com/events/272344485002292|}14. Wrocławski Marsz Równości{/link}', 'LGBTQ', 6, dayYear(11, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/778731303070898|}VII Trójmiejski Marsz Równości{/link}', 'LGBTQ', 5, dayYear(28, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/620469522712842|}3. Marsz Równości w Koszalinie{/link}', 'LGBTQ', 4, dayYear(2, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/MarszRownosciGniezno|}II Marsz Równości w Gnieźnie{/link}', 'LGBTQ', 5, dayYear(7, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1010798579854725/|}11. Marsz Równości w Łodzi{/link}', 'LGBTQ', 5, dayYear(14, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/queerowymaj/|}Krakowski Marsz Równości{/link}', 'LGBTQ', 5, dayYear(21, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/634419277601853|}I Marsz Równości w Sanoku{/link}', 'LGBTQ', 6, dayYear(4, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/4701525936612004|}V Marsz Równości w Zielonej Górze{/link}', 'LGBTQ', 6, dayYear(4, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/670481497600736|}Parada Równości 2022{/link} (Warszawa)', 'LGBTQ', 6, dayYear(25, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1014397512828851/|}Marsz Równości w Poznaniu{/link}', 'LGBTQ', 7, dayYear(2, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/queerce|}Marsz Równości w Kielcach{/link}', 'LGBTQ', 7, dayYear(9, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1593099004379743|}IV Marsz Równości w Opolu{/link}', 'LGBTQ', 9, dayYear(10, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/698107478207024|}3. Marsz Równości na Woodstocku{/link} (Czaplinek)', 'LGBTQ', 8, dayYear(5, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/521102249311233|}Szczeciński Marsz Równości{/link}', 'LGBTQ', 7, dayYear(30, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/413636720098790/|}I Marsz Równości w Miliczu{/link}', 'LGBTQ', 5, dayYear(22, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1462034324230653/|}1. Transgraniczny Marsz Równości Gryfino-Mescherin{/link}', 'LGBTQ', 5, dayYear(22, 2022), EventLevel.Day),
    new Event('Marsz Równości {#link to=|https://www.facebook.com/frankfurt.slubice.PRIDE/|}Słubice-Frankfurt-Pride{/link}', 'LGBTQ', 9, dayYear(4, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/Bielski-Marsz-R%C3%B3wno%C5%9Bci-108906844819983/|}II Bielski Marsz Równości{/link}', 'LGBTQ', 7, dayYear(3, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/590427705709339/|}II Marsz Równości w Pile{/link}', 'LGBTQ', 8, dayYear(27, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/429088502078211/|}IV Marsz Równości w Toruniu{/link}', 'LGBTQ', 9, dayYear(17, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/marszrownosciwkatowicach/|}6. Marsz Równości w Katowicach{/link}', 'LGBTQ', 9, dayYear(3, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/815945746043394/|}Marsz Równości w Pruszkowie{/link}', 'LGBTQ', 7, dayYear(10, 2022), EventLevel.Day),
    new Event('Dzień Pamięci {#link to=|https://pl.wikipedia.org/wiki/Zamach_w_Oslo_(2022)|}Zamachu w Oslo{/link}', '_black-ribbon', 6, day(25), EventLevel.Day),
    new Event('Dzień Pamięci {#link to=|https://en.wikipedia.org/wiki/2022_Bratislava_shooting|}Zamachu w Bratysławie{/link}', '_black-ribbon', 10, day(12), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/marsz.rownosci.rzeszow/|}Marsz Równości w Rzeszowi{/link}', 'LGBTQ', 9, dayYear(10, 2022), EventLevel.Day),
    new Event('{#link to=|https://www.facebook.com/events/1062699238014633|}IV Marsz Równości w Częstochowie{/link}', 'LGBTQ', 7, dayYear(16, 2022), EventLevel.Day),

    // marsze 2023
    ...await loadMiastaMaszerujace(2023),

    // marsze i eventy 2024
    ...await loadMiastaMaszerujace(2024),

    new Event('{#link to=|https://www.facebook.com/events/977716850062577|}Parada Równości w Warszawie{/link} (kolektyw Praga Równości)', 'LGBTQ', 6, dayYear(8, 2024), EventLevel.Day),
    // already included in miastamaszerujace
    // new Event('{#link to=|https://www.paradarownosci.pl'}Parada Równości w Warszawie{/link} (Fundacja Wolontariat Równości)', 'LGBTQ', 6, dayYear(15, 2024), EventLevel.Day),
    // new Event('Parada Równości w Warszawie', 'LGBTQ', 6, dayYear(22, 2024), EventLevel.Day),

    new Event('{#link to=|https://dzientrans.pl/|}Drugi Ogólnopolski Dzień Widoczności Osób Transpłciowych{/link}', 'Transgender', 4, dayYear(13, 2024), EventLevel.Day),

    // marsze i eventy 2025
    ...await loadMiastaMaszerujace(2025),
    new Event('{#link to=|https://www.paradarownosci.pl/|}Parada Równości w Warszawie{/link}', 'LGBTQ', 6, dayYear(14, 2025), EventLevel.Day),

    // marsze i eventy 2026
    // ...await loadMiastaMaszerujace(2026),

    // --- dynamic date ---

    // last Friday of October
    new Event('{#link to=|https://pl.wikipedia.org/wiki/T%C4%99czowy_Pi%C4%85tek|}Tęczowy Piątek{/link}', 'LGBTQ', 10, function* (monthDays) {
        let lastFriday: Day | null = null;
        for (const d of monthDays) {
            if (d.dayOfWeek === 5) {
                lastFriday = d;
            }
        }
        yield lastFriday!;
    }, EventLevel.Day),

    // last Friday of August
    new Event('Fioletowy Piątek (Australia)', null, 8, function* (monthDays) {
        let lastFriday: Day | null = null;
        for (const d of monthDays) {
            if (d.dayOfWeek === 5) {
                lastFriday = d;
            }
        }
        yield lastFriday!;
    }, EventLevel.Day),

    // last Friday of February
    new Event('Fioletowy Piątek (UK)', null, 2, function* (monthDays) {
        let lastFriday: Day | null = null;
        for (const d of monthDays) {
            if (d.dayOfWeek === 5) {
                lastFriday = d;
            }
        }
        yield lastFriday!;
    }, EventLevel.Day),

    // second Friday of December
    new Event('Fioletowy Piątek (Niderlandy)', null, 12, function* (monthDays) {
        let fridays = 0;
        for (const d of monthDays) {
            if (d.dayOfWeek === 5) {
                fridays++;
                if (fridays === 2) {
                    yield d;
                    return;
                }
            }
        }
    }, EventLevel.Day),

    // Sep 24 - Oct 1
    new Event('{#link to=|https://www.facebook.com/voicecelebration/|}Tydzień Głosu Osób Queerowych w Iranie{/link}', 'Progress Pride', 9, function* (monthDays) {
        let lastDay: Day | null = null;
        for (const d of monthDays) {
            if (d.day >= 24) {
                yield d;
            }
            lastDay = d;
        }
        yield new Day(lastDay!.year, 10, 1);
    }, EventLevel.Week),
];
