-- Up

INSERT INTO aid_flyer (id, locale, userId, category, title, content, link, expiresAt, approved)
VALUES
    (
        '01KGTJY1C0AT89CGQJ3W8DRG8W',
        'pl',
        (SELECT id FROM users WHERE usernameNorm = 'example'),
        'crowdfunding',
        'Loren Kamrat / Protect This Doll – Daj Jej Na Tranzycję',
        'Cześć mam na imię Loren, urodziłam się w 2002 roku, rozpoczęłam przyjmować hormony w 2023 roku, a pół roku później udało mi się zmienić imię w urzędzie. Dla każdego tranzycja to jest inna historia, inny zestaw doświadczeń, niemniej jest to droga wyboista – pełna wzlotów i upadków, euforii i frustracji. Dzięki, że to czytasz! A teraz proszę, dotrzyj do końca.',
        'https://zrzutka.pl/9hspdw',
        1778104800,
        1
    ),
    (
        '01KKQ97XC05MF7TYP915PF8EMW',
        'pl',
        (SELECT id FROM users WHERE usernameNorm = 'sybil'),
        'research',
        'Ankieta dla osób niebinarnych w Polsce',
        'Cześć! Nazywam się Alex i jestem studentką psychologii na Uniwersytecie Warszawskim. Obecnie prowadzę badania dotyczące doświadczeń osób niebinarnych w Polsce i ich wpływu na zdrowie psychiczne. Twoja anonimowa odpowiedź na tę ankietę pomoże mi lepiej zrozumieć te kwestie i przyczynić się do poprawy wsparcia dla społeczności niebinarnej.',
        'https://forms.gle/abcd1234efgh5678',
        1781474400,
        1
    ),
    (
        '01KNT44QR05BDESBF8WMMMG07B',
        'pl',
        (SELECT id FROM users WHERE usernameNorm = 'tess'),
        'research',
        'Badanie nad doświadczeniami osób transpłciowych w miejscu pracy',
        'Hej! Jestem Jordan, doktorantem na Uniwersytecie Jagiellońskim, i prowadzę badania nad doświadczeniami osób transpłciowych w miejscu pracy w Polsce. Celem mojego badania jest zrozumienie wyzwań, z jakimi borykają się osoby transpłciowe w środowisku zawodowym, oraz identyfikacja strategii, które mogą poprawić ich sytuację. Twoja anonimowa odpowiedź na tę ankietę będzie niezwykle cenna dla mojego badania.',
        'https://forms.gle/wxyz9876uvwx5432',
        1783634400,
        1
    ),
    (
        '01KQTG2PR040WNN6AY4PXKNS7D',
        'pl',
        (SELECT id FROM users WHERE usernameNorm = 'rony'),
        'bulletin',
        'Poszukiwane osoby wolontariackie do pomocy przy organizacji wydarzenia LGBTQ+',
        'Cześć! Organizujemy wydarzenie wspierające społeczność LGBTQ+ w naszym mieście i szukamy wolontariuszy, którzy pomogą nam w różnych zadaniach, takich jak rejestracja uczestników, koordynacja działań podczas wydarzenia oraz pomoc logistyczna. Jeśli jesteś zainteresowany/a wsparciem nas i spędzeniem czasu w świetnym towarzystwie, prosimy o kontakt!',
        'mailto:foobar@example.com',
        1785880800,
        1
    );

INSERT INTO aid_flyer_reaction (id, flyerId, userId, type, comment)
VALUES
    -- crowdfunding: known, gave, suspicious
    (
        '01KQZMW4R0C1JWYH25T5R4K5B6',
        '01KGTJY1C0AT89CGQJ3W8DRG8W',
        (SELECT id FROM users WHERE usernameNorm = 'kafka'),
        'known',
        NULL
    ),
    (
        '01KQZMW4R14PQTTPK12AATZA27',
        '01KGTJY1C0AT89CGQJ3W8DRG8W',
        (SELECT id FROM users WHERE usernameNorm = 'sybil'),
        'gave',
        NULL
    ),
    (
        '01KQZMW4R26K3HAW6AFKNQ8B4V',
        '01KGTJY1C0AT89CGQJ3W8DRG8W',
        (SELECT id FROM users WHERE usernameNorm = 'andrea'),
        'suspicious',
        'stated reason'
    ),
    -- research: filled (one per flyer)
    (
        '01KV42C5R0EJ228D137SFCYNEJ',
        '01KKQ97XC05MF7TYP915PF8EMW',
        (SELECT id FROM users WHERE usernameNorm = 'tess'),
        'filled',
        NULL
    ),
    (
        '01KX4EA4R006A5D9RYJHVKM9TP',
        '01KNT44QR05BDESBF8WMMMG07B',
        (SELECT id FROM users WHERE usernameNorm = 'archie'),
        'filled',
        NULL
    ),
    -- bulletin: like
    (
        '01KZ7CMTR040D34VJXT48FS0KM',
        '01KQTG2PR040WNN6AY4PXKNS7D',
        (SELECT id FROM users WHERE usernameNorm = 'szymon'),
        'like',
        NULL
    ),
    (
        '01KZ7CMTR1E58EAVDGA4DFK085',
        '01KQTG2PR040WNN6AY4PXKNS7D',
        (SELECT id FROM users WHERE usernameNorm = 'kafka'),
        'like',
        NULL
    );

-- Down
