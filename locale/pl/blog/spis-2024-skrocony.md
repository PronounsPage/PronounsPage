---
current: 'spis-2024/general/stats.json'
---
# Niebinarny Spis Powszechny 2024 – skrócony raport

:imprint{published='2024-04-15' :authors='["@szymon", "@andrea", "@tess"]'}

![](/img/pl/census/spis-2024.png){.hero.d-none}

Ponieważ raporty z kolejnych edycji Niebinarnego Spisu Powszechnego stają się coraz bardziej obszerne,
w tym roku postanowiłośmy przygotować także skróconą wersję prezentującą skrót najważniejszych wyników.
Po szczegółowe omówienie całości, wraz z wykresami porównującymi poszczególne podgrupy i zmiany na przestrzeni lat,
zapraszamy [**tutaj**](/blog/spis-2024).

:table-of-contents{:toc='toc'}

---

## Demografia

Próba: :json-stat{filename='spis-2024/general/stats.json' item='size'} osób.
Średnia wieku wynosi :json-stat{filename='spis-2024/general/stats.json' item='ageStats.avg'} lat,
mediana to :json-stat{filename='spis-2024/general/stats.json' item='ageStats.median'} lat,
a odchylenie standardowe wynosi :json-stat{filename='spis-2024/general/stats.json' item='ageStats.std'}.
:json-stat{filename='spis-2024/general/stats.json' item='ageStats.under_30'}% osób jest przed trzydziestką,
a :json-stat{filename='spis-2024/general/stats.json' item='ageStats.adults'}% to osoby pełnoletnie.

:graph{source='/docs/pl/spis-2024/general/age'}

## Nazewnictwo

### „Rodzaj nijaki” czy „rodzaj neutralny”?

W naszym materiałach [promujemy](/rodzaj-neutralny) nazwę „rodzaj neutralny” zamiast „rodzaj nijaki” ze względu na negatywne
konotacje „nijakości”. Zanim osoby badane zetknęły się z tą nazwą w dalszej częśći formularza, były pytane o preferowaną
przez nie nazwę dla form typu *byłom*, *byłoś*, *(ono) było*.

:json-stat{filename='spis-2024/general/stats.json' item='neuter.rodzaj neutralny'}% osób opowiedziało się za „rodzajem neutralnym”.
Jedynie :json-stat{filename='spis-2024/general/stats.json' item='neuter.rodzaj nijaki'}% woli „rodzaj nijaki”.
Dużo mniej popularne były odpowiedzi zaczerpnięte z zeszłorocznych dopisków: „rodzaj niebinarny” – :json-stat{filename='spis-2024/general/stats.json' item='neuter.rodzaj niebinarny'}%
i „rodzaj łosiowy” (od końcówki drugiej osoby – *-łoś*) – :json-stat{filename='spis-2024/general/stats.json' item='neuter.rodzaj łosiowy'}%.
:json-stat{filename='spis-2024/general/stats.json' item='neuter.nie mam zdania'}% osób nie miało w tej kwestii zdania.
Pozostałe 0,5% nie wybrało żadnej z odpowiedzi, a jedynie dodało komentarz.

:graph{source='/docs/pl/spis-2024/general/neuter'}

## Używane formy

Zaznaczamy, że osoby respondenckie były pytanie o to, jak *chcą* mówić i jak *chcą* by się do nich zwracać – nawet jeśli nie jest to (obecnie) możliwe.
W dalszej części formularza pytałośmy też o powody nieużywania niestandardowych form w życiu.

::prose-alert{variant='info' .small}
:prose-icon{v='info-circle'} We wszystkich poniższych pytaniach możliwe było zaznaczenie więcej niż jednej odpowiedzi – dlatego wartości sumują się do <span class="text-nowrap">ponad stu procent</span>.
::

### Rodzaj gramatyczny używany w mowie

:graph{source='/docs/pl/spis-2024/general/pronounGroups'}

- Rodzaj męski (*byłem zmęczony*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj męski'}%
- Rodzaj żeński (*byłam zmęczona*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj żeński'}%
- Rodzaj neutralny (*byłom zmęczone*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj neutralny'}%
- [Rodzaj postpłciowy / dukaizmy](/onu) (*byłum zmęczonu*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%
- Liczba mnoga, rodzaj męskoosobowy (*byliśmy zmęczeni*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj męskoosobowy'}%
- Liczba mnoga, rodzaj niemęskoosobowy (*byłyśmy zmęczone*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj niemęskoosobowy'}%
- [Liczba mnoga, rodzaj neutralny](/ona/ich) (*byłośmy zmęczone*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj neutralny'}%
- [Liczba mnoga, rodzaj postpłciowy / mnogie dukaizmy](/ony) (*byłuśmy zmęczone*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj postpłciowy'}%
- Unikanie form nacechowanych płciowo (*dopadło mnie zmęcznie*) – :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.unikanie form nacechowanych płciowo'}%

:json-stat{filename='spis-2024/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}% osób używa *wyłącznie* standardowych form (męskiej i/lub żeńskiej).
:json-stat{filename='spis-2024/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% – *wyłącznie* jednej lub kilku niestandardowych form.

### Zaimki używane w piśmie

::prose-alert{variant='info' .small}
:prose-icon{v='info-circle'} Przez „zaimki” rozumiemy tutaj <a href="/pytania#zaimki" target="_blank">skrót myślowy</a> obejmujący również korespondujące z nimi inne formy gramatyczne.
::

:graph{source='/docs/pl/spis-2024/general/pronouns'}

To pytanie oferowało więcej opcji do wyboru niż poprzednie: uwzględniono różne warianty zaimków korespondujących z jednym rodzajem
(np. [ono/jej](/ono/jej) i [ono/jejgo](/ono/jejgo) z rodzajem neutralnym czy różne warianty pojedynczych dukaizmów).
Zamiast opcji „unikanie form nacechowanych płciowo” dostępne były różne niewymawialne formy graficzne (np. [iksy](/onx)).

wartości dla rodzaju neutralnego, pojedynczych dukaizmów i form graficznych podano zbiorczo (tzn. tyle procent osób wybrało
co najmniej jedną formę z danej kategorii).

- Rodzaj męski (*on jest fajny, lubię jego zwierzątko*) – :json-stat{filename='spis-2024/general/stats.json' item='pronouns.on/jego'}%
- Rodzaj żeński (*ona jest fajna, lubię jej zwierzątko*) – :json-stat{filename='spis-2024/general/stats.json' item='pronouns.ona/jej'}%
- Rodzaj neutralny (np. *ono jest fajne, lubię jego zwierzątko*) (łącznie) – :json-stat{filename='spis-2024/general/stats.json' item='pronounsAggr.łącznie: neutralne'}%
- [Rodzaj postpłciowy / dukaizmy](/onu) (np. *onu jest fajnu, lubię jenu zwierzątko*) (łącznie) – :json-stat{filename='spis-2024/general/stats.json' item='pronounsAggr.łącznie: postpłciowe'}%
- Liczba mnoga, rodzaj męskoosobowy (*oni są fajni, lubię ich zwierzątko*) – :json-stat{filename='spis-2024/general/stats.json' item='pronouns.oni/ich'}%
- Liczba mnoga, rodzaj niemęskoosobowy (*one są fajne, lubię ich zwierzątko*) – :json-stat{filename='spis-2024/general/stats.json' item='pronouns.one/ich'}%
- [Liczba mnoga, rodzaj neutralny](/ona/ich) (*ona są fajne, lubię ich zwierzątko*) – :json-stat{filename='spis-2024/general/stats.json' item='pronouns.ona/ich'}%
- [Liczba mnoga, rodzaj postpłciowy / mnogie dukaizmy](/ony) (*ony są fajne, lubię ich zwierzątko*) – :json-stat{filename='spis-2024/general/stats.json' item='pronouns.ony/ich'}%
- Formy graficzne (np. *onx jest fajnx, lubię jex zwierzątko*) (łącznie) – :json-stat{filename='spis-2024/general/stats.json' item='pronounsAggr.łącznie: graficzne'}%

<!--
:json-stat{filename='spis-2024/general/stats.json' item='pronounAggr.łącznie: wyłącznie binarne'}% osób używa *wyłącznie* standardowych form (męskiej i/lub żeńskiej).
:json-stat{filename='spis-2024/general/stats.json' item='pronounAggr.łącznie: wyłącznie niebinarne'}% – *wyłącznie* jednej lub kilku niestandardowych form (z wyłączeniem graficznych).
-->

### Formy rzeczownikowe

:graph{source='/docs/pl/spis-2024/general/nouns'}

- Maskulatywy (np. *autor*) – :json-stat{filename='spis-2024/general/stats.json' item='nouns.maskulatywy'}%
- Feminatywy (np.*autorka*) – :json-stat{filename='spis-2024/general/stats.json' item='nouns.feminatywy'}%
- [Neutratywy](/neutratywy) (np. *autorze*) – :json-stat{filename='spis-2024/general/stats.json' item='nouns.neutratywy'}%
- [Dukatywy](/dukatywy) (np. *autoru*) – :json-stat{filename='spis-2024/general/stats.json' item='nouns.dukatywy'}%
- [Iksatywy](/iksatywy) (np. *autorx*) – :json-stat{filename='spis-2024/general/stats.json' item='nouns.iksatywy'}%
- [Osobatywy](/osobatywy) (np. *osoba autorska*) – :json-stat{filename='spis-2024/general/stats.json' item='nouns.osobatywy'}%


### Formy grzecznościowe

:graph{source='/docs/pl/spis-2024/general/honorifics'}

Zdecydowanie najpopularniejszą odpowiedzią było **na „ty”**, jednak tylko
:json-stat{filename='spis-2024/general/stats.json' item='honorifics.łącznie: wyłącznie ty'}%
zaznaczyło *wyłącznie* tę odpowiedź.

- „per ty” (*czy chcesz usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.„per ty”'}%
- „per wy” (*czy chcecie usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.„per wy”'}%
- pan (*czy chce pan usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.pan'}%
- pani (*czy chce pani usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.pani'}%
- państwo, l.poj. (*czy chce państwo usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.państwo (l\. poj\.)'}%
- państwo, l.mn. (*czy chcą państwo usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.państwo (l\. mn\.)'}%
- pań (*czy chce pań usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.pań'}%
- panu (*czy chce panu usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.panu'}%
- pano (*czy chce pano usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.pano'}%
- osoba (*czy chce osoba usiąść?*) – :json-stat{filename='spis-2024/general/stats.json' item='honorifics.osoba'}%

### „Konsekwentność” liczby mnogiej

Osoby, które w pytaniu o mowę zaznaczyły, że użwyają przynajmniej jednej z form mnogich zapytałośmy o szczegóły ich użycia.

Po pierwsze, czy „konsekwentnie” chcą stosowania form mnogich także w tych wyrażeniach, które nie są nacechowane
płciowo (np. czasowniki w czasie teraźniejszym – *jesteś*, *mówisz*).

:json-stat{filename='spis-2024/general/stats.json' item='pluralNonGendered.nie'}% woli w tych przypadkach liczbę pojedynczą.
:json-stat{filename='spis-2024/general/stats.json' item='pluralNonGendered.tak'}% chce użycia form mnogich we wszystkich przypadkach.
:json-stat{filename='spis-2024/general/stats.json' item='pluralNonGendered.wymiennie / bez różnicy / nie mam zdania'}% nie ma preferencji.

Po drugie, czy „konsekwentnie” chcą być określane rzeczownikami w liczbnie mnogiej (np. *nauczyciele*, *pracownice*)
czy też w pojedynczej (np. *nauczyciel*, *pracownica*).

:json-stat{filename='spis-2024/general/stats.json' item='pluralNouns.nie'}% chce być określane rzeczownikami w liczbnie pojedynczej.
:json-stat{filename='spis-2024/general/stats.json' item='pluralNouns.tak'}% – rzeczownikami w liczbie mnogiej.
:json-stat{filename='spis-2024/general/stats.json' item='pluralNouns.wymiennie / bez różnicy / nie mam zdania'}% nie ma preferencji.

:graph{source='/docs/pl/spis-2024/general/pluralNonGendered'}

:graph{source='/docs/pl/spis-2024/general/pluralNouns'}

### Zaimki w języku angielskim

:graph{source='/docs/pl/spis-2024/general/english'}

Pięć najpopularniejszych opcji:
- *they/them* – :json-stat{filename='spis-2024/general/stats.json' item='english.łącznie: they'}%
- *he/him* – :json-stat{filename='spis-2024/general/stats.json' item='english.he/him'}%
- *she/her* – :json-stat{filename='spis-2024/general/stats.json' item='english.she/her'}%
- *it/its* – :json-stat{filename='spis-2024/general/stats.json' item='english.it/its'}%
- *xe/xem* – :json-stat{filename='spis-2024/general/stats.json' item='english.xe/xem'}%

## Motywacje

### Powody nieużywania form niebinarnych

Przypomnijmy, że pytania w Spisie dotyczą tego, jak osoby *chcą* mówić o sobie i być określane, nawet jeśli nie (zawsze) jest to możliwe.
Zapytałośmy je, co sprawia, że nie mogą używać niestandardowych form.

:json-stat{filename='spis-2024/general/stats.json' item='obstacles.nie chcę, pasują mi normatywne, binarne formy'}% odpowiedziało, że po prostu pasują im
normatywne binarne formy. :json-stat{filename='spis-2024/general/stats.json' item='obstacles.nic, używam takich form'}% – że używa form niestandardowych
bez przeszkód.

Wśród powodów nieużywania form niestandardowych najczęściej wybierano:
„męczy mnie tłumaczenie tematu, nie chcę ściągać uwagi na temat mojej płci” (:json-stat{filename='spis-2024/general/stats.json' item='obstacles.męczy mnie tłumaczenie tematu, nie chcę ściągać uwagi na temat mojej płci'}%),
„strach przed transfobią/enbyfobią” (:json-stat{filename='spis-2024/general/stats.json' item='obstacles.strach przed transfobią/enbyfobią'}%) oraz
„nie chcę sprawiać innym problemu, robić zamieszania” (:json-stat{filename='spis-2024/general/stats.json' item='obstacles.nie chcę innym sprawiać problemów, robić zamieszania'}%).

:graph{source='/docs/pl/spis-2024/general/obstacles'}

### Powody wyboru form

Wśród powodów wyboru konkretnych form dominowały przyczyny „wewnętrzne”.

Najczęściej odpowiadano, że decydował „komfort, poczucie dopasowania, vibe” danej formy (:json-stat{filename='spis-2024/general/stats.json' item='reasons.komfort, poczucie dopasowania, vibe'}%).
W dalszej kolejności: „używanie tych form daje mi euforię płciową” (:json-stat{filename='spis-2024/general/stats.json' item='reasons.używanie tych form daje mi euforię płciową'}%)
oraz „łatwość użycia” (:json-stat{filename='spis-2024/general/stats.json' item='reasons.łatwość użycia'}%)
i „przyzwyczajenie” (:json-stat{filename='spis-2024/general/stats.json' item='reasons.przyzwyczajenie'}%).

:graph{source='/docs/pl/spis-2024/general/reasons'}

### Wybór imienia

:json-stat{filename='spis-2024/general/stats.json' item='namesAggr.łącznie: nadane'}% osób używa w jakiejś formie imienia nadanego przez rodziców.
Najwięcej – :json-stat{filename='spis-2024/general/stats.json' item='names.nic, używam imienia nadanego mi przez rodziców'}% – bez żadnych zmian;
:json-stat{filename='spis-2024/general/stats.json' item='names.jest neutralną/unisex formą imienia nadanego mi przez rodziców'}% używa jego wersji neutralnej płciowo,
a :json-stat{filename='spis-2024/general/stats.json' item='names.jest formą przeciwnej płci binarnej imienia nadanego mi przez rodziców'}% – wersji
kojarzonej z płcią „przeciwną” do przypisanej.

:json-stat{filename='spis-2024/general/stats.json' item='namesAggr.łącznie: wybrane'}% wybrało inne imię.
:json-stat{filename='spis-2024/general/stats.json' item='names.wybrał_m neutralne/unisex imię niezwiązane z tym nadanym mi przez rodziców'}%
deklaruje, że jest to imię niewskazujące na płeć; 
:json-stat{filename='spis-2024/general/stats.json' item='names.wybrał_m nacechowane binarnie imię niezwiązane z tym nadanym mi przez rodziców'}% – że
jest to imię nacechowane binarnie, a
:json-stat{filename='spis-2024/general/stats.json' item='names.wybrał_m na imię rzeczownik, który tradycyjnie nie był używany jako imię'}% – że
jest to rzeczywnik nieużywany tradycyjnie jako imię

Pozostałe 4,4% nie zaznaczyło żadnej z odpowiedzi, a jedynie dopisało własną – najczęściej, że używa kilku imion,
posługuje się nazwiskiem albo, że jeszcze nie jest pewnie jakiego imienia chce używać.

:graph{source='/docs/pl/spis-2024/general/names'}

## Język neutralny płciowo

### Opisywanie grup mieszanych

Pytanie dotyczyło tego, jak osoby badane [mówią o mieszanych płciowo grupach](/grupy).

- Normatywnych form męskoosobowocyh (*oni zrobili*) używa :json-stat{filename='spis-2024/general/stats.json' item='groups.rodzaj męskoosobowy'}%.
- Form niemęskooosobowych/żeńskoosobowych (*one zrobiły*) używa :json-stat{filename='spis-2024/general/stats.json' item='groups.rodzaj niemęskoosobowy / żeńskoosobowy'}%.
- [Neologicznej liczby mnogiej w rodzaju neutralnym](/ona/ich) (*ona zrobiły*) używa :json-stat{filename='spis-2024/general/stats.json' item='groups.rodzaj neutralny w liczbie mnogiej'}%.
- [Neologicznych mnogich dukaizmów](/ony) (*ony zrobiły*) używa :json-stat{filename='spis-2024/general/stats.json' item='groups.rodzaj postpłciowy w liczbie mnogiej'}%.
- [Neologicznych form z zaimkiem *onie*](/onie) (*onie zrobiły*) używa :json-stat{filename='spis-2024/general/stats.json' item='groups.neozaimek „onie”'}%.

:graph{source='/docs/pl/spis-2024/general/groups'}

## Etykietki

### Etykietki opisujące płeć

5 najpopularniejszych odpowiedzi to terminy parasolowe:

- *nonbinary* – :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.nonbinary'}%
- *niebinarn_* – :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.niebinarn_'}%
- *enby* – :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.enby'}%
- *queer* – :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.queer'}%
- *osoba* – :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.osoba'}%

Najpopularniejsze terminy bardziej szczegółowo opisujące doświadczenie płci to
*agender* (:json-stat{filename='spis-2024/general/stats.json' item='labelsGender.agender'}%)
i *genderfluid* (:json-stat{filename='spis-2024/general/stats.json' item='labelsGender.genderfluid'}%).

:json-stat{filename='spis-2024/general/stats.json' item='labelsGender.łącznie: trans*'}% badanych określiło
się jako osoby transpłciowe, tj. wybrało przynajmniej jedną etykietkę z cząstką *trans-*.

:json-stat{filename='spis-2024/general/stats.json' item='labelsGender.łącznie: binarne'}%
badanych osób wybrało „binarnie nacechowane” określenia (*kobieta*, *kobiec_*, *mężczyzna* i/lub *męsk_*).

Częściej wybierano terminy anglojęzyczne niż ich polskie odpowiedniki.

:graph{source='/docs/pl/spis-2024/general/labelsGender'}

| Angielska etykietka | %                    | Polska etykietka        | %                                                                         | Polska etykietka    | %            |
| ------------------- | -----                | ----------------------- |---------------------------------------------------------------------------| ------------------- | ----         |
| nonbinary           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.nonbinary'}%          | niebinarn\_             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.niebinarn_'}%             |                     |                 |
| enby                | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.enby'}%               | niebinie                | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.niebinie'}%                |                     |                 |
| agender             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.agender'}%            | apłciow\_               | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.apłciow_'}%               | agenderow\_         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.agenderow_'}%  |
| bigender            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.bigender'}%           | bipłciow\_              | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.bipłciow_'}%              |bigenderow\_            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.bigenderow_'}% | 
| queer               | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.queer'}%              | kłir                    | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.kłir'}%                    |                     |                 |
| androgyne           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.androgyne'}%          | androgyniczn\_          | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.androgyniczn_'}%          |                     |                 |
| aporagender         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.aporagender'}%        | aporapłciow\_           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.aporapłciow_'}%           | aporagenderow\_     | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.aporagenderow_'}%  |
| autygender          | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.autygender'}%         | autypłciow\_            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.autypłciow_'}%            | autygenderow\_      | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.autygenderow_'}%  |
| demigender          | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demigender'}%         | demipłciow\_            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demipłciow_'}%            | demigenderow\_      | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demigenderow_'}%  |
| demigirl            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demigirl'}%           | demidziewczę            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demidziewczę'}%            |                     |                 |
| demiboy             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demiboy'}%            | demichłopię             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.demichłopię'}%             |                     |                 |
| maverique           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.maverique'}%          | maweryczn\_             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.maweryczn_'}%             |                     |                 |
| xenogender          | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.xenogender'}%         | ksenopłciow\_           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.ksenopłciow_'}%           | ksenogenderow\_     | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.ksenogenderow_'}%  |
| neutrois            | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.neutrois'}%           | neutralnopłciow\_       | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.neutralnopłciow_'}%       | neutralnogenderow\_ | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.neutralnogenderow_'}%  |
| genderqueer         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.genderqueer'}%        | nienormatywn\_ płciowo  | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.nienormatywn_ płciowo'}%  |                     |                 |
| pangender           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.pangender'}%          | panpłciow\_             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.panpłciow_'}%             | pangenderow\_       | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.pangenderow_'}%  |
| genderfluid         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.genderfluid'}%        | płynnopłciow\_          | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.płynnopłciow_'}%          | płynnogenderow\_    | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.płynnogenderow_'}%  |
| genderflux          | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.genderflux'}%         | zmiennopłciow\_         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.zmiennopłciow_'}%         | zmiennogenderow\_   | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.zmiennogenderow_'}%  |
| gender questioning  | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.gender questioning'}% | rozważając\_ swoją płeć | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.rozważając_ swoją płeć'}% |                     |                 |
| transfeminine       | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transfeminine'}%      | transkobiec\_           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transkobiec_'}%           | trans kobieta       | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.trans kobieta'}%  |
| transmasculine      | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transmasculine'}%     | transmęsk\_             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transmęsk_'}%             | trans mężczyzna     | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.trans mężczyzna'}%  |
| transgender         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transgender'}%        | transpłciow\_           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transpłciow_'}%           | transgenderow\_     | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transgenderow_'}%  |
| trans               | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.trans'}%              |                         |                                                                           |                     |                                               |
| transneutral        | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transneutral'}%       | transneutraln\_         | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.transneutraln_'}%         |                     |                 |
| trigender           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.trigender'}%          | tripłciow\_             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.tripłciow_'}%             | trigenderow\_       | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.trigenderow_'}%  |
|                     |                                                                      | kobiec\_                | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.kobiec_'}%                | kobieta             | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.kobieta'}%  |
|                     |                                                                      | męsk\_                  | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.męsk_'}%                  | mężczyzna           | :json-stat{filename='spis-2024/general/stats.json' item='labelsGender.mężczyzna'}%  |

### Etykietki opisujące seksualność

Najczęściej wybierano określenie *queer* – :json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.queer'}%.

Drugą najliczniejszą grupą były osoby czujące pociąg do więcej niż jednej płci – :json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.łącznie: mspec'}%
W tej grupie najczęściej wybierano etykietkę *biseksualn_* (:json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.biseksualn_'}%).

Trzecią najliczniejszą grupą były osoby na spektrum aseksualności – :json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.łącznie: aspec'}%.
W tej grupie najczęściej wybierano etykietkę *aseksualn_* (:json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.aseksualn_'}%).

Jako *homoseksualne* określiło się :json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.homoseksualn_'}% osób,
a jako *heteroseksualne* – :json-stat{filename='spis-2024/general/stats.json' item='labelsSexuality.heteroseksualn_'}%.

:graph{source='/docs/pl/spis-2024/general/labelsSexuality'}

### Etykietki opisujące romantyczność

:json-stat{filename='spis-2024/general/stats.json' item='labelsAttractionSplit.tak'}% badanych osób podało,
że rozdziela orientację seksualną od romantycznej. Spośród nich:

Najwięcej osób określiło swoją orientację romantyczną jako queer – :json-stat{filename='spis-2024/general/stats.json' item='labelsRomantic.queer'}%

Drugą najliczniejszą grupą były osoby czujące pociąg romantyczny do więcej niż jednej płci – :json-stat{filename='spis-2024/general/stats.json' item='labelsRomantic.łącznie: mspec'}%.
W tej grupie najcześćiej wybierano określenie *panromantyczn_* (:json-stat{filename='spis-2024/general/stats.json' item='labelsRomantic.panromantyczn_'}%).

Trzecią najliczniejszą grupą były osoby na spektrum aromantyczności – 18,90%.
W tej grupie najcześćiej wybierano określenie *aromantyczn_* (:json-stat{filename='spis-2024/general/stats.json' item='labelsRomantic.aromantyczn_'}%).

Jako *homoromantyczne* określiło się :json-stat{filename='spis-2024/general/stats.json' item='labelsRomantic.homoromantyczn_'}% osób,
a jako *heteroromantyczne* – :json-stat{filename='spis-2024/general/stats.json' item='labelsRomantic.heteroromantyczn_'}%.

:graph{source='/docs/pl/spis-2024/general/labelsRomantic'}

## Proces tranzycji

W tym roku zdecydowałośmy się wyjść naprzeciw licznym prośbom, by rozszerzyć ankietę o kwestie pozajęzykowe – mianowicie
kilka nieobowiązkowych pytań dotyczących procesu tranzycji. 
:json-stat{filename='spis-2024/general/stats.json' item='transtionAnswered.tak'}% osób respondenckich zdecydowało się z tej możliwości skorzystać.
Te :json-stat{filename='spis-2024/general/stats.json' item='transtionAnswered.tak'}% przekłada się na :json-stat{filename='spis-2024/general/stats.json' item='size_transition'} osób –
i właśnie do tej grupa będzie stanowić punkt odniesienia w analizie wszystkich pytań dotyczących tranzycji.

Niestety, pierwszy raz to też okazja do nauki: powinnośmy były poświęcić więcej uwagi konstruowaniu pytań,
ponieważ w trakcie przeglądania dopisków okazało się, że wkradły się nam dwa błędy spowodowane tym,
że do każdego z pytań użyłośmy niemal tych samych opcji wyboru, mimo że niektóre rodzaje tranzycji wymagałyby
raczej bardziej rozbudowanych opcji. Dane, które zebrałośmy, wciąż mogą być użyteczne, nawet jeśli nie są do końca jasne,
dlatego zdecydowałośmy się je opublikować z następującymi zastrzeżeniami:
 
- W pytaniu o tranzycję hormonalną znaczenie opcji „już przeszł_m proces” nie jest do końca jasne,
  ponieważ hormony przeważnie bierze się przez całe życie. Zdecydowanie lepszym sformułowaniem byłoby na przykład
  „już osiągnęł_m zamierzane efekty” – co lepiej oddaje znaczenie, jakie chciałośmy, by ta opcja miała.
  Niestety, nie jesteśmy w stanie zagwarantować, że właśnie tak została ona odebrana przez osoby respondenckie, 
  dlatego wartość może być zaniżona.
- W pytaniu o tranzycję prawną w zakresie znacznika płci sprawę komplikuje fakt, że w Polsce
  jedynymi dostępnymi opcjami są K i M – i choć wiele osób niebinarnych jak najbardziej może chcieć zmienić
  swój znacznik na jeden z tych dwóch, nawet jeśli byłaby dostępna trzecia opcja
  (np. ze względu na przykład na bliższe identyfikowanie się z daną binarną płcią albo chcąc uniknąć potencjalnej dyskryminacji),
  to jednak na przykład pod opcją „nie zamierzam przechodzić zmiany” kryją sytuacje, których rozróżnienie
  jest bardzo istotne: niektóre spośród osób, które zaznaczyły tę opcję, nie zamierzają zmiany znacznika przechodzić wcale,
  podczas gdy inne rozważyłyby tę możliwość, gdyby był dla nich dostępny znacznik X lub N.

Przepraszamy za niedociągnięcia, obiecujemy je poprawić w przyszłej edycji – i prosimy brać odpowiednią poprawkę na poniższe wyniki.

### Wnioski ogólne dotyczące tranzycji

Poszczególne elementy tranzycji cieszą się różną popularnością wśród społeczności osób niebinarnych i poszukujących.
Dla ułatwienia opisu badań podzieliłośmy odpowiedzi odpowiedzi na grupy: negatywną
(„nie zamierzam przechodzić tranzycji”, „przechodzę/przeszł_m detranzycję”),
neutralną („jeszcze nie wiem”, „nie chcę odpowiadać”)
oraz pozytywną („jestem w trakcie”, „już przeszł_m proces”, „zamierzam zacząć w przyszłości”, „stosuję microdosing”, „w części miejsc tak, w części nie”).

<div class="wide-escape">
    <div class="table-responsive">
        <table class="table table-striped table-balanced">
            <thead>
                <tr>
                    <th rowspan="2"></th>
                    <th rowspan="2">tranzycja społeczna</th>
                    <th colspan="2">tranzycja prawna</th>
                    <th colspan="3">tranzycja medyczna</th>
                </tr>
                <tr>
                    <th>zmiana imienia</th>
                    <th>zmiana znacznika płci</th>
                    <th>niewymagająca pomocy lekarskiej</th>
                    <th>terapia hormonalna</th>
                    <th>interwencje chirurgiczne</th>
                </tr>
            </thead>
            <tbody>
                <tr class="accent-success">
                    <th>już przeszł_m proces</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.już przeszł_m proces' optional}%</td>
                </tr>
                <tr class="accent-success">
                    <th>jestem w trakcie</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.jestem w trakcie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.jestem w trakcie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.jestem w trakcie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.jestem w trakcie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.jestem w trakcie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.jestem w trakcie' optional}%</td>
                </tr>
                <tr class="accent-success">
                    <th>stosuję microdosing</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.stosuję microdosing' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.stosuję microdosing' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.stosuję microdosing' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.stosuję microdosing' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.stosuję microdosing' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.stosuję microdosing' optional}%</td>
                </tr>
                <tr class="accent-success">
                    <th>w części miejsc tak, w części nie</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.w części miejsc tak, w części nie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.w części miejsc tak, w części nie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.w części miejsc tak, w części nie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.w części miejsc tak, w części nie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.w części miejsc tak, w części nie' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.w części miejsc tak, w części nie' optional}%</td>
                </tr>
                <tr class="accent-success">
                    <th>zamierzam zacząć w przyszłości</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.zamierzam zacząć w przyszłości' optional}%</td>
                </tr>
                <tr class="accent-warning">
                    <th>jeszcze nie wiem</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.jeszcze nie wiem' optional}%</td>
                </tr>
                <tr class="accent-warning">
                    <th>nie chcę odpowiadać</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.nie chcę odpowiadać' optional}%</td>
                </tr>
                <tr class="accent-danger">
                    <th>nie zamierzam</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.nie zamierzam' optional}%</td>
                </tr>
                <tr class="accent-danger">
                    <th>przechodzę/przeszł_m detranzycję</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocial.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionName.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarker.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysical.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonal.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgical.przechodzę/przeszł_m detranzycję' optional}%</td>
                </tr>
            </tbody>
            <tfoot>
                <tr class="table-success">
                    <th>Ogólnie pozytywne</th>
                    <td><strong>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocialSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2024/general/stats.json' item='transitionNameSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarkerSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysicalSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonalSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgicalSentiment.positive' optional}%</strong></td>
                </tr>
                <tr class="table-warning">
                    <th>Ogólnie neutralne</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocialSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionNameSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarkerSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysicalSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonalSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgicalSentiment.neutral' optional}%</td>
                </tr>
                <tr class="table-danger">
                    <th>Ogólnie negatywne</th>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSocialSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionNameSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionMarkerSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysicalSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonalSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgicalSentiment.negative' optional}%</td>
                </tr>
            </tfoot>
        </table>
    </div>
</div>

Zdecydowanie najpopularniejsza okazała się tranzycja społeczna – 
odpowiedzi pozytywne to aż :json-stat{filename='spis-2024/general/stats.json' item='transitionSocialSentiment.positive'}%
w zestawieniu z zaledwie :json-stat{filename='spis-2024/general/stats.json' item='transitionSocialSentiment.negative'}% negatywnych.
Popularnością cieszy się też tranzycja medyczna niewymagająca pomocy lekarskiej:
:json-stat{filename='spis-2024/general/stats.json' item='transitionPhysicalSentiment.positive'}% odpowiedzi pozytywnych
w porównaniu z :json-stat{filename='spis-2024/general/stats.json' item='transitionPhysicalSentiment.negative'}% odpowiedzi negatywnych.

Niemal połowa osób respondenckich (:json-stat{filename='spis-2024/general/stats.json' item='transitionNameSentiment.positive'}%)
dała pozytywną odpowiedź na pytanie o tranzycję prawną w zakresie zmiany imienia,
przy :json-stat{filename='spis-2024/general/stats.json' item='transitionNameSentiment.negative'}% odpowiedzi negatywnych.
Podobnie wygląda zainteresowanie tranzycją medyczną w zakresie chirurgii
(:json-stat{filename='spis-2024/general/stats.json' item='transitionSurgicalSentiment.positive'}% odpowiedzi pozytywnych
i :json-stat{filename='spis-2024/general/stats.json' item='transitionSurgicalSentiment.negative'}% negatywnych)
oraz hormonalnej terapii zastępczej
(:json-stat{filename='spis-2024/general/stats.json' item='transitionHormonalSentiment.positive'}% odpowiedzi pozytywnych
i :json-stat{filename='spis-2024/general/stats.json' item='transitionHormonalSentiment.negative'}% negatywnych)

Najmniej popularna okazała się tranzycja prawna polegająca na zmianie znacznika płci:
:json-stat{filename='spis-2024/general/stats.json' item='transitionMarkerSentiment.negative'}% odpowiedzi pozytywnych
w porównaniu do :json-stat{filename='spis-2024/general/stats.json' item='transitionMarkerSentiment.negative'}% negatywnych –
jednocześnie ten wynik może być zafałszowany ze względu na nieprecyzyjnie sformułowane pytanie.
Osoby, które wybrały „nie zamierzam” mogły kierować się brakiem prawnej możliwości zmiany znacznika płci na X lub N w Polsce,
ponieważ nie są zainteresowane zmianą znacznika na ten oznaczający inną płeć binarną.

### Tranzycja społeczna

> Tranzycja społeczna obejmuje zmiany takie jak zmiana sposobu ubierania się, noszenie makijażu,
> używanie nowych imion i zaimków, a także informowanie rodziny, bliskich czy miejsca nauki/pracy
> o swojej tożsamości płciowej.

:graph{source='/docs/pl/spis-2024/general/transitionSocial'}

### Tranzycja prawna: zmiana imienia

:graph{source='/docs/pl/spis-2024/general/transitionName'}

### Tranzycja prawna: znacznik płci

:graph{source='/docs/pl/spis-2024/general/transitionMarker'}

### Tranzycja medyczna: niewymagająca pomocy lekarskiej

> To pytanie obejmuje zmiany takie jak depilacja, ćwiczenie głosu, noszenie binderów, packerów…

:graph{source='/docs/pl/spis-2024/general/transitionPhysical'}

### Tranzycja medyczna: terapia hormonalna

:graph{source='/docs/pl/spis-2024/general/transitionHormonal'}

### Tranzycja medyczna: interwencje chirurgiczne

:graph{source='/docs/pl/spis-2024/general/transitionSurgical'}

## Porównanie z poprzednimi edycjami

Forma                        | 2021                                                                  | 2022                                                                                 | 2023                                                                                 | 2024                                                                                 |
-----------------------------|-----------------------------------------------------------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|
[Rodzaj neutralny](/ono)     | :json-stat{filename='spis-2021/general/stats.json' item='pronounGroups.rodzaj neutralny'}%   | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  |                 
[Rodzaj postpłciowy](/onu)   | :json-stat{filename='spis-2021/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}% | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                |               
Wyłącznie formy binarne      | 53.6%                                                                 | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    |   
Wyłącznie formy niebinarne   | 8.4%                                                                  | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% |
[Neutratywy](/neutratywy)    | :json-stat{filename='spis-2021/general/stats.json' item='nouns.neutratywy'}%                 | :json-stat{filename='spis-2022/general/stats.json' item='nouns.neutratywy'}%                                | :json-stat{filename='spis-2023/general/stats.json' item='nouns.neutratywy'}%                                | :json-stat{filename='spis-2024/general/stats.json' item='nouns.neutratywy'}%                                |                               

## Ogólne wnioski

Wyniki naszego badania pokazują przede wszystkim **ogromną różnorodność** społeczności osób niebinarnych:
choć statystycznie jesteśmy młode, to istnieją niebinia w każdym wieku;
choć klaruje się standard niebinarnego języka, to używamy również wielu innych form, bardzo często też tych binarnych;
nazywamy swoją płeć i orientację seksualną i romantyczną na wiele różnych sposobów;
część z nas nazywa się osobami trans, część nie; część używa imienia nadanego, część wybiera własne…
Nie jesteśmy monolitem – nasza piękna i bogata różnorodność jest naszą siłą. 

Dane z Niebinarnego Spisu Powszechnego malują obraz społeczności, która swoją tożsamość dokładnie analizuje
i nieustannie odkrywa, która przy wyborze używanego języka kieruje się bardziej czynnikami wewnętrznymi niż zewnętrznymi –
ale też **boi się odrzucenia** ze strony społeczeństwa i **stara się nie prowokować** otoczenia, często kosztem własnego szczęścia.
Nie przepadamy za formalnościami, w bezpiecznych przestrzeniach chętnie rozmawiamy o naszej tożsamości i procesie tranzycji,
a by się opisać, wciąż chętniej sięgamy po zapożyczenia z angielskiego niż ich spolszczenia.

Dane z Niebinarnego Spisu Powszechnego zwracają też uwagę na **kwestie ważne dla społeczności**:
jak ułatwienie procesu tranzycji prawnej i medycznej, udostępnienie trzeciej opcji znacznika płci,
czy zastąpienie nazwy „rodzaj nijaki” przez „rodzaj neutralny”.

Porównując wyniki [pierwszego](/spis-2021), [drugiego](/spis-2022) i [trzeciego](/spis-2023) spisu,
można zaobserować bardzo **zdecydowany zwrot w stronę nienormatywnych form językowych**:
znacznie wzrosła liczba osób wybierających rodzaj neutralny i znacznie spadła liczba tych,
które wybierają jedynie formy męskie i żeńskie. Mamy nadzieję, że nasza działalność choć trochę przyczyniła się
do odważniejszego wyrażania swojej tożsamości przez osoby niebinarne i częstszego sięgania po formy, które odpowiadają
ich potrzebom. Obecnie trendy te zdają się stabilizować, zmiany są mniej drastyczne niż na początku badania.

Bardzo nas cieszy **rosnąca popularność form rodzaju neutralnego** oraz fakt, że coraz więcej osób niebinarnych decyduje się
na **odważniejsze używanie form niebinarnych**.
Co ciekawe, temu trendowi nie towarzyszy podobny wzrost popularności neutratywów; 
ta od początku utrzymuje się na poziomie kilkunastu procent, z niewielkimi wahaniami.
Jesteśmy bardzo ciekawe, jak sytuacja będzie rozwijać się w przyszłości. Coraz więcej osób deklaruje,
że używa (lub chciałoby używać) _wyłącznie_ niestandardowych, „niebinarnych” form.

Popularność form rodzaju neutralnego może być sygnałem dla osób pisarskich, tłumaczących i dziennikarskich, by nie
obawiały się ich używać w swoich tekstach (niemniej, ze względu na potencjalnie przykre skojarzenia warto wyjaśnić
tę kwestię we wstępie czy przypisie, choćby odwołując się do naszego badania).

W przypadku form rzeczownikowych, najbezpieczniejsze wydają się osobatywy, zwłaszcza jeśli nie mamy możliwości zapytać
danej osoby, jak o niej mówić/pisać lub też nie mamy pewności, jak utworzyć neutratyw od danego słowa. Jako kolektyw
niezmiennie zachęcamy do używania neutratywów, choć zaznaczamy, że – póki co – same osoby niebinarne nie sięgają po nie tak często.

## Kolejna edycja!

Następny Niebinarny Spis Powszechny odbędzie się **w lutym 2025**.

[Pod tym linkiem](/spis) możesz zapisać się na **mailową przypominajkę** 😉

## Cytowanie

Jeśli cytujesz gdzieś nasz raport, prosimy [skontaktuj się z nami](/kontakt) i daj znać, gdzie i jak 😉

::prose-details
Jak cytować?

#content
- **MLA**: Misiek, Szymon, Andrea Vos i Anna Tess Gołębiowska-Kmieciak. 2024. „Niebinarny Spis Powszechny 2024 – skrócony raport.” _Zaimki.pl_. Kolektyw „Rada Języka Neutralnego.” \[publikacja internetowa] https://zaimki.pl/blog/spis-2024
- **APA**: Misiek. Szymon, Andrea Vos i Anna Tess Gołębiowska-Kmieciak (2024) „Niebinarny Spis Powszechny 2024 – skrócony raport.” _Zaimki.pl_. Kolektyw „Rada Języka Neutralnego.” https://zaimki.pl/blog/spis-2024
- **Chicago**: Misiek, Szymon, Andrea Vos i Anna Tess Gołębiowska-Kmieciak. „Niebinarny Spis Powszechny 2024 – skrócony raport.” _Zaimki.pl_, Kolektyw „Rada Języka Neutralnego”, 2024, https://zaimki.pl/blog/spis-2024
::
