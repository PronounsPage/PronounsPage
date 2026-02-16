---
current: 'spis-2025/general/stats.json'
---

# Niebinarny Spis Powszechny 2025 – skrócony raport

:imprint{published='2025-06-29' :authors='["@andrea", "@szymon", "@tymk"]'}

![](/img/pl/census/spis-2025.png){.hero.d-none}

Ponieważ raporty z kolejnych edycji *Niebinarnego Spisu Powszechnego* stają się coraz bardziej obszerne,
postanowiłośmy przygotować także skróconą wersję prezentującą skrót najważniejszych wyników.
Po szczegółowe omówienie całości, wraz z wykresami porównującymi poszczególne podgrupy i zmiany na przestrzeni lat,
zapraszamy [**tutaj**](/blog/spis-2025).

:table-of-contents{:toc='toc'}

---

## Demografia

Próba: :json-stat{filename='spis-2025/general/stats.json' item='size'} osób.
Średnia wieku wynosi :json-stat{filename='spis-2025/general/stats.json' item='ageStats.avg'} lat,
mediana to :json-stat{filename='spis-2025/general/stats.json' item='ageStats.median'} lat,
a odchylenie standardowe wynosi :json-stat{filename='spis-2025/general/stats.json' item='ageStats.std'}.
:json-stat{filename='spis-2025/general/stats.json' item='ageStats.under_30'}% osób jest przed trzydziestką,
a :json-stat{filename='spis-2025/general/stats.json' item='ageStats.adults'}% to osoby pełnoletnie.

:graph{source='/docs/pl/spis-2025/general/age'}

## Nazewnictwo

### „Rodzaj nijaki” czy „rodzaj neutralny”?

W naszym materiałach [promujemy](/rodzaj-neutralny) nazwę „rodzaj neutralny” zamiast „rodzaj nijaki” ze względu na negatywne
konotacje „nijakości”. Zanim osoby badane zetknęły się z tą nazwą w dalszej części formularza, były pytane o preferowaną
przez nie nazwę dla form typu *byłom*, *byłoś*, *(ono) było*. W przeciwieństwie do formularzy z lat poprzednich,
w tegorocznym można było wybrać więcej niż jedną opcję.

:json-stat{filename='spis-2025/general/stats.json' item='neuter.rodzaj neutralny'}% osób opowiedziało się za „rodzajem neutralnym”.
Jedynie :json-stat{filename='spis-2025/general/stats.json' item='neuter.rodzaj nijaki'}% woli „rodzaj nijaki”.
Mniej popularne odpowiedzi: „rodzaj niebinarny” – :json-stat{filename='spis-2025/general/stats.json' item='neuter.rodzaj niebinarny'}%
i „rodzaj łosiowy” (od końcówki drugiej osoby – *-łoś*) – :json-stat{filename='spis-2025/general/stats.json' item='neuter.rodzaj łosiowy'}%.
:json-stat{filename='spis-2025/general/stats.json' item='neuter.nie mam zdania'}% osób nie miało w tej kwestii zdania.

:graph{source='/docs/pl/spis-2025/general/neuter'}

## Używane formy

Zaznaczamy, że osoby respondenckie były pytanie o to, jak *chcą* mówić i jak *chcą* by się do nich zwracać – nawet jeśli nie jest to (obecnie) możliwe.
W dalszej części formularza pytałośmy też o powody nieużywania niestandardowych form w życiu.

::prose-alert{variant='info' .small}
:prose-icon{v='info-circle'} We wszystkich poniższych pytaniach możliwe było zaznaczenie więcej niż jednej odpowiedzi – dlatego wartości sumują się do <span class="text-nowrap">ponad stu procent</span>.
::

### Rodzaj gramatyczny używany w mowie

:graph{source='/docs/pl/spis-2025/general/pronounGroups'}

Najpopularniejszą formą ze wszystkich jest rodzaj męski - :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj męski'}% odpowiedzi.

Najpopularniejszą alternatywą dla form męskich i żeńskich jest rodzaj neutralny - :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj neutralny'}% odpowiedzi.

W tym roku rodzaj neutralny zajął drugie miejsce, po raz pierwszy tak zdecydowanie wyprzedzając jedną ze standardowych form, czyli rodzaj
żeński, który znalazł się na miejscu trzecim (:json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj żeński'}% odpowiedzi).

Pełen rozkład odpowiedzi wygląda następująco:

- Formy standardowe:
 - Rodzaj męski (*byłem zmęczony*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj męski'}%
 - Rodzaj żeński (*byłam zmęczona*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj żeński'}%
- Formy niestandardowe, ale systemowe:
 - Rodzaj neutralny (*byłom zmęczone*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj neutralny'}%
 - Liczba mnoga, rodzaj męskoosobowy (*byliśmy zmęczeni*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj męskoosobowy'}%
 - Liczba mnoga, rodzaj niemęskoosobowy (*byłyśmy zmęczone*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj niemęskoosobowy'}%
- Formy niestandardowe, neologiczne:
 - [Rodzaj postpłciowy / dukaizmy](/onu) (*byłum zmęczonu*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%
 - [Liczba mnoga, rodzaj neutralny](/ona/ich) (*byłośmy zmęczone*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj neutralny'}%
 - [Liczba mnoga, rodzaj postpłciowy / mnogie dukaizmy](/ony) (*byłuśmy zmęczone*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.liczba mnoga, rodzaj postpłciowy'}%
- Unikanie form nacechowanych płciowo (*dopadło mnie zmęcznie*) – :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.unikanie form nacechowanych płciowo'}%

:json-stat{filename='spis-2025/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}% osób używa *wyłącznie* standardowych form (męskiej i/lub żeńskiej).
:json-stat{filename='spis-2025/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% – *wyłącznie* jednej lub kilku niestandardowych form.

### Zaimki używane w piśmie

::prose-alert{variant='info' .small}
:prose-icon{v='info-circle'} Przez „zaimki” rozumiemy tutaj <a href="/pytania#zaimki" target="_blank">skrót myślowy</a> obejmujący również korespondujące z nimi inne formy gramatyczne.
::

:graph{source='/docs/pl/spis-2025/general/pronouns'}

To pytanie oferowało więcej opcji do wyboru niż poprzednie. Uwzględniono różne warianty zaimków korespondującyh z jednym
rodzajem gramatycznym - standardowe [ono/jego](/ono/jego), ale też [ono/jej](/ono/jej) czy [ono/jeno](/ono/jeno) dla
rodzaju neutralnego, czy różne warianty pojedynczych dukaizmów (przegląd tych form można znaleźć w zakładce
[Zaimki](/zaimki) w naszym serwisie). Zamiast „unikania form nacechowanych płciowo”
dostępne były różne niewymawialne formy graficzne, np. z [iksem](/onx) czy znakiem [æ](/onæ).

Najpopularniejszą formą ze wszystkich jest rodzaj męski - :json-stat{filename='spis-2025/general/stats.json' item='pronouns.on/jego'}% odpowiedzi.

Najpopularniejszą alternatywą dla form męskich i żeńskich jest rodzaj neutralny. Przynajmniej jeden zestaw zaimków
korespondujących z rodzajem neutralnym wybrało :json-stat{filename='spis-2025/general/stats.json' item='pronounsAggr.łącznie: neutralne'}% osób.
Zdecydowanie najczęściej wybierano standardowe [ono/jego](/ono/jego) (:json-stat{filename='spis-2025/general/stats.json' item='pronouns.ono/jego'}%)

Łączna popularność rodzaju neutralnego przewyższa popularność rodzaju żeńskiego (:json-stat{filename='spis-2025/general/stats.json' item='pronouns.ona/jej'}%).

W zaprezentowanym niżej rozkładzie odpowiedzi wartości dla rodzaju neutralnego, dukaizmów i form graficznych podano zbiorczo.

- Formy standardowe:
 - Rodzaj męski (*on jest fajny, lubię jego zwierzątko*) – :json-stat{filename='spis-2025/general/stats.json' item='pronouns.on/jego'}%
 - Rodzaj żeński (*ona jest fajna, lubię jej zwierzątko*) – :json-stat{filename='spis-2025/general/stats.json' item='pronouns.ona/jej'}%
- Formy niestandardowe, ale systemowe\*:
 - Rodzaj neutralny (np. *ono jest fajne, lubię jego zwierzątko*) (łącznie) – :json-stat{filename='spis-2025/general/stats.json' item='pronounsAggr.łącznie: neutralne'}%
 - Liczba mnoga, rodzaj męskoosobowy (*oni są fajni, lubię ich zwierzątko*) – :json-stat{filename='spis-2025/general/stats.json' item='pronouns.oni/ich'}%
 - Liczba mnoga, rodzaj niemęskoosobowy (*one są fajne, lubię ich zwierzątko*) – :json-stat{filename='spis-2025/general/stats.json' item='pronouns.one/ich'}%
- Formy niestandardowe, neologiczne:
 - [Rodzaj postpłciowy / dukaizmy](/onu) (np. *onu jest fajnu, lubię jenu zwierzątko*) (łącznie) – :json-stat{filename='spis-2025/general/stats.json' item='pronounsAggr.łącznie: postpłciowe'}%
 - [Liczba mnoga, rodzaj neutralny](/ona/ich) (*ona są fajne, lubię ich zwierzątko*) – :json-stat{filename='spis-2025/general/stats.json' item='pronouns.ona/ich'}%
 - [Liczba mnoga, rodzaj postpłciowy / mnogie dukaizmy](/ony) (*ony są fajne, lubię ich zwierzątko*) – :json-stat{filename='spis-2025/general/stats.json' item='pronouns.ony/ich'}%
- Formy graficzne (np. *onx jest fajnx, lubię jex zwierzątko*) (łącznie) – :json-stat{filename='spis-2025/general/stats.json' item='pronounsAggr.łącznie: graficzne'}%

:json-stat{filename='spis-2025/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}% osób używa w piśmie *wyłącznie* standardowych form (męskiej i/lub żeńskiej).
:json-stat{filename='spis-2025/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% – *wyłącznie* jednej lub kilku niestandardowych form (z wyłączeniem graficznych).

\* Sam rodzaj neutralny jest formą systemową, ale alternatywne zestawy zaimków - już nie.

### Formy rzeczownikowe

:graph{source='/docs/pl/spis-2025/general/nouns'}

Najchętniej wybieraną w tym roku opcją są [osobatywy](/osobatywy). Po raz pierwszy od początku badania wyprzedziły formy męskie.
Ponadto, w żadnym innym pytaniu nt. form używanych w języku polskim żadna z odpowiedzi nie uzyskała tak wysokiego wyniku
od początku badania. Innymi słowy - w żadnej innej kwestii osoby badane nie były dotąd aż tak zgodne.

Pełen rozkład wyników wygląda następująco:

- Maskulatywy (np. *autor*) – :json-stat{filename='spis-2025/general/stats.json' item='nouns.maskulatywy'}%
- Feminatywy (np.*autorka*) – :json-stat{filename='spis-2025/general/stats.json' item='nouns.feminatywy'}%
- [Neutratywy](/neutratywy) (np. *autorze*) – :json-stat{filename='spis-2025/general/stats.json' item='nouns.neutratywy'}%
- [Dukatywy](/dukatywy) (np. *autoru*) – :json-stat{filename='spis-2025/general/stats.json' item='nouns.dukatywy'}%
- [Iksatywy](/iksatywy) (np. *autorx*) – :json-stat{filename='spis-2025/general/stats.json' item='nouns.iksatywy'}%
- [Osobatywy](/osobatywy) (np. *osoba autorska*) – :json-stat{filename='spis-2025/general/stats.json' item='nouns.osobatywy'}%


### Formy grzecznościowe

:graph{source='/docs/pl/spis-2025/general/honorifics'}

:json-stat{filename='spis-2025/general/stats.json' item='honorifics.„per ty”'}% wybrało rezygnację z form grzecznościowych, czyli mówienie
na „ty” także w oficjalnych sytuacjach, co było zdecydowanie najpopularniejszą odpowiedzią. Niemniej, jedynie
:json-stat{filename='spis-2025/general/stats.json' item='honorifics.łącznie: wyłącznie ty'}% zaznaczyło *wyłącznie* tę odpowiedź.

Spośród faktycznych form grzecznościowych, najczęściej wybierano *państwo* z uzgodnieniem w liczbie mnogiej
(np. „czy chcą państwo usiąść?” jako zwrot do pojedynczej osoby) - tak odpowiedziało
:json-stat{filename='spis-2025/general/stats.json' item='honorifics.państwo (l\. mn\.)'}% osób respondenckich. 

Pełen rozkład wyników wygląda następująco:

- mówienie na „ty” („czy chcesz usiąść?”) - :json-stat{filename='spis-2025/general/stats.json' item='honorifics.„per ty”'}% 
- standardowe/systemowe formy grzecznościowe:
 - *pan* („czy chce pan usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.pan'}%
 - *pani* („czy chce pani usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.pani'}%
 - *państwo*, l.poj. („czy chce państwo usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.państwo (l\. poj\.)'}%
 - *państwo*, l.mn. („czy chcą państwo usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.państwo (l\. mn\.)'}%
- mówienie na „wy” („czy chcecie usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.„per wy”'}%
- neologiczne formy grzecznościowe:
 - *pań* („czy chce pań usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.pań'}%
 - *panu* („czy chce panu usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.panu'}%
 - *pano* („czy chce pano usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.pano'}%
- *osoba* („czy chce osoba usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.osoba'}%
- *człowiek* („czy chce człowiek usiąść?”) – :json-stat{filename='spis-2025/general/stats.json' item='honorifics.człowiek'}%

### „Konsekwentność” liczby mnogiej

Osoby, które w pytaniu o mowę zaznaczyły, że użwyają przynajmniej jednej z form mnogich zapytałośmy o szczegóły ich użycia.

Po pierwsze, czy „konsekwentnie” chcą stosowania form mnogich także w tych wyrażeniach, które nie są nacechowane
rodzajowo (np. czasowniki w czasie teraźniejszym: *jesteś*, *mówisz* czy *jesteście*, *mówicie*?):

- :json-stat{filename='spis-2025/general/stats.json' item='pluralNonGendered.nie'}% woli w tych przypadkach liczbę pojedynczą.
- :json-stat{filename='spis-2025/general/stats.json' item='pluralNonGendered.tak'}% chce użycia form mnogich we wszystkich przypadkach.
- :json-stat{filename='spis-2025/general/stats.json' item='pluralNonGendered.wymiennie / bez różnicy / nie mam zdania'}% nie ma preferencji.

Po drugie, czy „konsekwentnie” chcą być określane rzeczownikami w liczbnie mnogiej (np. *nauczyciele*, *pracownice*)
czy też w pojedynczej (np. *nauczyciel*, *pracownica*):
- :json-stat{filename='spis-2025/general/stats.json' item='pluralNouns.nie'}% chce być określane rzeczownikami w liczbnie pojedynczej.
- :json-stat{filename='spis-2025/general/stats.json' item='pluralNouns.tak'}% – rzeczownikami w liczbie mnogiej.
- :json-stat{filename='spis-2025/general/stats.json' item='pluralNouns.wymiennie / bez różnicy / nie mam zdania'}% nie ma preferencji.

:graph{source='/docs/pl/spis-2025/general/pluralNonGendered'}

:graph{source='/docs/pl/spis-2025/general/pluralNouns'}

### Zaimki w języku angielskim

:graph{source='/docs/pl/spis-2025/general/english'}

Pięć najpopularniejszych odpowiedzi:

- *they/them* (łącznie\*) - :json-stat{filename='spis-2025/general/stats.json' item='english.łącznie: they'}%
- *he/him* – :json-stat{filename='spis-2025/general/stats.json' item='english.he/him'}%
- *she/her* – :json-stat{filename='spis-2025/general/stats.json' item='english.she/her'}%
- *it/its* – :json-stat{filename='spis-2025/general/stats.json' item='english.it/its'}%
- *[xe/xem](https://https://en.pronouns.page/xe)* – :json-stat{filename='spis-2025/general/stats.json' item='english.xe/xem'}%

:json-stat{filename='spis-2025/general/stats.json' item='english.nie mam preferencji po angielsku'}% nie ma preferencji co do angielskich zaimków.
3% [nie chce by określac je jakimikolwiek trzecioosobowymi zaimkami](https://en.pronouns.page/no-pronouns).

Przynajmniej jeden neozaimek (neologizm w rodzaju *xe/xem* czy *fae/faer*) wybrało :json-stat{filename='spis-2025/general/stats.json' item='english.łącznie: neozaimki'}% osób.

\* Zaimek *they* może przyjmować dwie formy zwrotne (*themselves* lub *themself*). Wersje z obiema formami były osobnymi odpowiedziami.
Zdecydowanie częściej wybierano wariant z *themself* (:json-stat{filename='spis-2025/general/stats.json' item='english.they/them/themself'}%) niż
z *themselves* (:json-stat{filename='spis-2025/general/stats.json' item='english.they/them/themselves'}%).

## Motywacje

### Powody nieużywania form niebinarnych

Przypomnijmy, że pytania w *Spisie* dotyczą tego, jak osoby *chcą* mówić o sobie i być określane, nawet jeśli nie (zawsze) jest to możliwe.
Zapytałośmy je, co sprawia, że nie mogą używać niestandardowych form.

:json-stat{filename='spis-2025/general/stats.json' item='obstacles.nie chcę, pasują mi normatywne, binarne formy'}% odpowiedziało, że po prostu pasują im
normatywne binarne formy. :json-stat{filename='spis-2025/general/stats.json' item='obstacles.nic, używam takich form'}% – że używa form niestandardowych
bez przeszkód.

Wśród powodów nieużywania form niestandardowych najczęściej wybierano:
„męczy mnie tłumaczenie tematu, nie chcę ściągać uwagi na temat mojej płci” (:json-stat{filename='spis-2025/general/stats.json' item='obstacles.męczy mnie tłumaczenie tematu, nie chcę ściągać uwagi na temat mojej płci'}%),
„strach przed transfobią/enbyfobią” (:json-stat{filename='spis-2025/general/stats.json' item='obstacles.strach przed transfobią/enbyfobią'}%) oraz
„nie chcę sprawiać innym problemu, robić zamieszania” (:json-stat{filename='spis-2025/general/stats.json' item='obstacles.nie chcę innym sprawiać problemów, robić zamieszania'}%).

:graph{source='/docs/pl/spis-2025/general/obstacles'}

### Powody wyboru form

Wśród powodów wyboru konkretnych form dominowały przyczyny „wewnętrzne”.

Najczęściej odpowiadano, że decydował „komfort, poczucie dopasowania, vibe” wybranych form (:json-stat{filename='spis-2025/general/stats.json' item='reasons.komfort, poczucie dopasowania, vibe'}%).
Na drugim miejscu znalazła się łatwość ich użycia (:json-stat{filename='spis-2025/general/stats.json' item='reasons.łatwość użycia'}%), a
na trzecim - euforia płciowa, którą osoba respondencka czerpie z ich używania (:json-stat{filename='spis-2025/general/stats.json' item='reasons.używanie tych form daje mi euforię płciową'}%).

Spośród przyczyn „zewnętrznych” najczęściej powoływano się na presję otoczenia (:json-stat{filename='spis-2025/general/stats.json' item='reasons.presja otoczenia'}%),
inspirację osobą z otoczenia (:json-stat{filename='spis-2025/general/stats.json' item='reasons.inspiracja osobą z mojego otoczenia'}%)
oraz popularność danej formy (:json-stat{filename='spis-2025/general/stats.json' item='reasons.popularność danej formy'}%).

:graph{source='/docs/pl/spis-2025/general/reasons'}

## Imiona

### Wybór imienia

To pytanie dotyczyło związku między imionami, których osoby respondenckie używają, a tymi, które nadali im rodzice.

:json-stat{filename='spis-2025/general/stats.json' item='namesAggr.łącznie: nadane'}% osób używa jakiejś wersji imienia nadanego przez rodziców:
- :json-stat{filename='spis-2025/general/stats.json' item='names.nic, używam imienia nadanego mi przez rodziców'}% – bez żadnych zmian;
- :json-stat{filename='spis-2025/general/stats.json' item='names.jest neutralną/unisex formą imienia nadanego mi przez rodziców'}% – w wersji neutralnej płciowo;
- :json-stat{filename='spis-2025/general/stats.json' item='names.jest formą przeciwnej płci binarnej imienia nadanego mi przez rodziców'}% – w wersji kojarzonej z płcią „przeciwną” do przypisanej.

:json-stat{filename='spis-2025/general/stats.json' item='namesAggr.łącznie: wybrane'}% osób wybrało całkiem nowe imię:
- :json-stat{filename='spis-2025/general/stats.json' item='names.wybrał_m neutralne/unisex imię niezwiązane z tym nadanym mi przez rodziców'}% – neutralne płciowo;
- :json-stat{filename='spis-2025/general/stats.json' item='names.wybrał_m nacechowane binarnie imię niezwiązane z tym nadanym mi przez rodziców'}% – nacechowane binarnie;
- :json-stat{filename='spis-2025/general/stats.json' item='names.wybrał_m na imię rzeczownik, który tradycyjnie nie był używany jako imię'}% – rzeczownik tradycyjnie nieużywany jako imię.

<!-- TODO remove hardcoding -->
Łącznie, 67,9% osób respondenckich posługuje się imieniem innym niż nadane, a
:json-stat{filename='spis-2025/general/stats.json' item='names.nic, używam imienia nadanego mi przez rodziców'}% pozostało przy nadanym bez żadnych zmian.

Pozostałe 4,4% nie zaznaczyło żadnej z odpowiedzi, a jedynie dopisało własną – najczęściej, że używa kilku imion,
posługuje się nazwiskiem albo, że jeszcze nie jest pewnie jakiego imienia chce używać.

:graph{source='/docs/pl/spis-2025/general/names'}

### Upłciowienie imienia

To pytanie dotyczyło nacechowania rodzajowego używanych przez osoby respondenckie imion (w oderwaniu od tego czy i jak są związane z nadanymi).

:json-stat{filename='spis-2025/general/stats.json' item='namesGender.żeńskie'}% używa imion nacechowanych żeńsko,
a :json-stat{filename='spis-2025/general/stats.json' item='namesGender.męskie'}% - męsko, co łącznie daje 54,6% imion nacechowanych rodzajowo. <!-- TODO remove hardcoding -->
:json-stat{filename='spis-2025/general/stats.json' item='namesGender.neutralne płciowo'}% osób używa imion neutralnych płciowo.

:graph{source='/docs/pl/spis-2025/general/namesGender'}

### Odmiana imienia

W tym pytaniu poprosiłośmy osoby respondenckie o opisanie, jakich końcówek używają/chcą by inne osoby używały, odmieniając ich imię: męskich
(np. Jan**em**, Ew**em**, Aleks**em**), żeńskich (np. Jan**ą**, Ew**ą**, Aleks**ą**), zgodnych z [rodzajem postpłciowym/dukaizmami](/onu) (np. Jan**um**, Ew**um**, Aleks**um**),
innych lub żadnych (tzn. imię pozostaje nieodmienne).

Imiona nacechowane rodzajowo w zdecydowanej większości odmieniane są zgodnie z nacechowaniem: męskie - męsko (:json-stat{filename='spis-2025/name_m/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla męskich imion'}%), a żeńskie - żeńsko (:json-stat{filename='spis-2025/name_f/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla imion kończących się na -a'}%).

Imiona neutralne płciowo najczęściej pozostają nieodmienne (:json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Nie'}%), choć
w blisko jednej czwartej przypadków otrzymują końcówki męskie (:json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla męskich imion'}%).

Pełen rozkład odpowiedzi prezentuje poniższa tabela.

Pozostałe 0,4% (w przypadku imion męskich i żeńskich) oraz 1,4% (w przypadku imion neutralnych) osób nie zaznaczyło żadnej opcji,
a jedynie dodało dopisek. Wśród dopisków najczęściej pojawiała się informacja, że dana osoba używa więcej niż jednego wzoru odmiany.

|                    | Odmiana męska                                                                                          | Odmiana żeńska                                                                                                      | Odmiana postpłciowa                                                                                                      | Inna odmiana                                                                                                                           | Bez odmiany                                             |
|--------------------|--------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------|
| **Imię żeńskie**   | :json-stat{filename='spis-2025/name_f/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla męskich imion'}% | :json-stat{filename='spis-2025/name_f/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla imion kończących się na -a'}% | :json-stat{filename='spis-2025/name_f/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla rodzaju postpłciowego/dukaizmów'}% | :json-stat{filename='spis-2025/name_f/stats.json' item='namesDeclension.Tak, w inny sposób (wpisz w komentarzu odmianę imienia lub same końcówki wg wzoru)'}% | :json-stat{filename='spis-2025/name_f/stats.json' item='namesDeclension.Nie'}% |
| **Imię męskie**    | :json-stat{filename='spis-2025/name_m/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla męskich imion'}% | :json-stat{filename='spis-2025/name_m/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla imion kończących się na -a'}% | :json-stat{filename='spis-2025/name_m/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla rodzaju postpłciowego/dukaizmów'}% | :json-stat{filename='spis-2025/name_m/stats.json' item='namesDeclension.Tak, w inny sposób (wpisz w komentarzu odmianę imienia lub same końcówki wg wzoru)'}% | :json-stat{filename='spis-2025/name_m/stats.json' item='namesDeclension.Nie'}% |
| **Imię neutralne** | :json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla męskich imion'}% | :json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla imion kończących się na -a'}% | :json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Tak, z użyciem końcówek typowych dla rodzaju postpłciowego/dukaizmów'}% | :json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Tak, w inny sposób (wpisz w komentarzu odmianę imienia lub same końcówki wg wzoru)'}% | :json-stat{filename='spis-2025/name_n/stats.json' item='namesDeclension.Nie'}% |

## Język neutralny płciowo

### Opisywanie grup mieszanych

Pytanie dotyczyło tego, jak osoby badane [mówią o mieszanych płciowo grupach](/grupy).

- Normatywnych form męskoosobowocyh (*oni zrobili*) używa :json-stat{filename='spis-2025/general/stats.json' item='groups.rodzaj męskoosobowy'}%.
- Form niemęskooosobowych/żeńskoosobowych (*one zrobiły*) używa :json-stat{filename='spis-2025/general/stats.json' item='groups.rodzaj niemęskoosobowy / żeńskoosobowy'}%.
- [Neologicznej liczby mnogiej w rodzaju neutralnym](/ona/ich) (*ona zrobiły*) używa :json-stat{filename='spis-2025/general/stats.json' item='groups.rodzaj neutralny w liczbie mnogiej'}%.
- [Neologicznych mnogich dukaizmów](/ony) (*ony zrobiły*) używa :json-stat{filename='spis-2025/general/stats.json' item='groups.rodzaj postpłciowy w liczbie mnogiej'}%.
- [Neologicznych form z zaimkiem *onie*](/onie) (*onie zrobiły*) używa :json-stat{filename='spis-2025/general/stats.json' item='groups.neozaimek „onie”'}%.

:graph{source='/docs/pl/spis-2025/general/groups'}

## Etykietki

### Etykietki opisujące płeć

5 najpopularniejszych odpowiedzi to terminy parasolowe, z których aż 4 to warianty terminu
*nonbinary/niebinarność* (angielski skrótkowiec *nb* pochodzi od słowa *nonbinary*, a *enby* to jego fonetyczny zapis):

- *nonbinary* – :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.nonbinary'}%
- *niebinarn_* – :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.niebinarn_'}%
- *queer* – :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.queer'}%
- *enby* – :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.enby'}%
- *nb* – :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.nb'}%

Najpopularniejsze terminy bardziej szczegółowo opisujące doświadczenie płci to
*agender* (:json-stat{filename='spis-2025/general/stats.json' item='labelsGender.agender'}%)
i *genderfluid* (:json-stat{filename='spis-2025/general/stats.json' item='labelsGender.genderfluid'}%).

:json-stat{filename='spis-2025/general/stats.json' item='labelsGender.łącznie: trans*'}% badanych określiło
się jako osoby transpłciowe, tj. wybrało przynajmniej jedną etykietkę z cząstką *trans-*.

:json-stat{filename='spis-2025/general/stats.json' item='labelsGender.łącznie: binarne'}%
badanych osób wybrało „binarnie nacechowane” określenia (*kobieta*, *kobiec_*, *mężczyzna* i/lub *męsk_*).

Częściej wybierano terminy anglojęzyczne niż ich polskie odpowiedniki.

:graph{source='/docs/pl/spis-2025/general/labelsGender'}

| Angielska etykietka | %                    | Polska etykietka        | %                                                                         | Polska etykietka    | %            |
| ------------------- | -----                | ----------------------- |---------------------------------------------------------------------------| ------------------- | ----         |
| nonbinary           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.nonbinary'}%          | niebinarn\_             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.niebinarn_'}%             |                     |                 |
| enby                | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.enby'}%               | niebinie                | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.niebinie'}%                |                     |                 |
| agender             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.agender'}%            | apłciow\_               | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.apłciow_'}%               | agenderow\_         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.agenderow_'}%  |
| bigender            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.bigender'}%           | bipłciow\_              | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.bipłciow_'}%              |bigenderow\_            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.bigenderow_'}% | 
| queer               | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.queer'}%              | kłir                    | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.kłir'}%                    |                     |                 |
| androgyne           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.androgyne'}%          | androgyniczn\_          | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.androgyniczn_'}%          |                     |                 |
| aporagender         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.aporagender'}%        | aporapłciow\_           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.aporapłciow_'}%           | aporagenderow\_     | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.aporagenderow_'}%  |
| autygender          | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.autygender'}%         | autypłciow\_            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.autypłciow_'}%            | autygenderow\_      | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.autygenderow_'}%  |
| demigender          | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demigender'}%         | demipłciow\_            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demipłciow_'}%            | demigenderow\_      | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demigenderow_'}%  |
| demigirl            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demigirl'}%           | demidziewczę            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demidziewczę'}%            |                     |                 |
| demiboy             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demiboy'}%            | demichłopię             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.demichłopię'}%             |                     |                 |
| maverique           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.maverique'}%          | maweryczn\_             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.maweryczn_'}%             |                     |                 |
| xenogender          | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.xenogender'}%         | ksenopłciow\_           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.ksenopłciow_'}%           | ksenogenderow\_     | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.ksenogenderow_'}%  |
| neutrois            | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.neutrois'}%           | neutralnopłciow\_       | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.neutralnopłciow_'}%       | neutralnogenderow\_ | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.neutralnogenderow_'}%  |
| genderqueer         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.genderqueer'}%        | nienormatywn\_ płciowo  | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.nienormatywn_ płciowo'}%  |                     |                 |
| pangender           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.pangender'}%          | panpłciow\_             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.panpłciow_'}%             | pangenderow\_       | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.pangenderow_'}%  |
| genderfluid         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.genderfluid'}%        | płynnopłciow\_          | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.płynnopłciow_'}%          | płynnogenderow\_    | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.płynnogenderow_'}%  |
| genderflux          | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.genderflux'}%         | zmiennopłciow\_         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.zmiennopłciow_'}%         | zmiennogenderow\_   | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.zmiennogenderow_'}%  |
| gender questioning  | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.gender questioning'}% | rozważając\_ swoją płeć | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.rozważając_ swoją płeć'}% |                     |                 |
| transfeminine       | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transfeminine'}%      | transkobiec\_           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transkobiec_'}%           | trans kobieta       | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.trans kobieta'}%  |
| transmasculine      | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transmasculine'}%     | transmęsk\_             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transmęsk_'}%             | trans mężczyzna     | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.trans mężczyzna'}%  |
| transgender         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transgender'}%        | transpłciow\_           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transpłciow_'}%           | transgenderow\_     | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transgenderow_'}%  |
| trans               | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.trans'}%              |                         |                                                                           |                     |                                               |
| transneutral        | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transneutral'}%       | transneutraln\_         | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.transneutraln_'}%         |                     |                 |
| trigender           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.trigender'}%          | tripłciow\_             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.tripłciow_'}%             | trigenderow\_       | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.trigenderow_'}%  |
|                     |                                                                      | kobiec\_                | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.kobiec_'}%                | kobieta             | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.kobieta'}%  |
|                     |                                                                      | męsk\_                  | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.męsk_'}%                  | mężczyzna           | :json-stat{filename='spis-2025/general/stats.json' item='labelsGender.mężczyzna'}%  |

### Etykietki opisujące seksualność

Najczęściej wybierano określenie *queer* – :json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.queer'}%.

:json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.łącznie: mspec'}% osób określiło się jako odczuwające pociąg do więcej
niż jednej płci, najczęściej - jako *biseksualne* (:json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.biseksualn_'}%).

:json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.łącznie: aspec'}% osób umieściło się na spektrum aseksualności.
Najczęściej określały się po prostu jako *aseksualne* (:json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.aseksualn_'}%).

Jako *homoseksualne* określiło się :json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.homoseksualn_'}% osób,
a jako *heteroseksualne* – :json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.heteroseksualn_'}%.

:json-stat{filename='spis-2025/general/stats.json' item='labelsSexuality.bez etykiety'}% osób podało, że nie etykietuje swojej orientacji seksualnej.

:graph{source='/docs/pl/spis-2025/general/labelsSexuality'}

### Etykietki opisujące romantyczność

:json-stat{filename='spis-2025/general/stats.json' item='labelsAttractionSplit.tak'}% badanych osób podało,
że rozdziela orientację seksualną od romantycznej. Spośród nich:

Najwięcej określiło swoją orientację romantyczną jako _queer_ – :json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.queer'}%

:json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.łącznie: mspec'}% osób zadeklarowało pociąg romantyczny do więcej niż
jednej płci. Najczęściej określały się jako *panromantyczne* (:json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.panromantyczn_'}%).

:json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.łącznie: aspec'}% umieściło się na spektrum [aromantyczności](/terminologia?filter=aromantyczność).
Najczęściej określały się po prostu jako *aromantyczne* (:json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.aromantyczn_'}%).

Jako *homoromantyczne* określiło się :json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.homoromantyczn_'}% osób,
a jako *heteroromantyczne* – :json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.heteroromantyczn_'}%.

:json-stat{filename='spis-2025/general/stats.json' item='labelsRomantic.bez etykiety'}% podało, że choć rozdziela orientację seksualną od romantycznej,
to nie etykietuje tej drugiej.

:graph{source='/docs/pl/spis-2025/general/labelsRomantic'}

## Proces tranzycji

:json-stat{filename='spis-2025/general/stats.json' item='transtionAnswered.tak'}% osób respondenckich zdecydowało się odpowiedzieć na pytania o proces tranzycji.

Z podziałem na podgrupy było to: :json-stat{filename='spis-2025/agab_f/stats.json' item='size_transition_subset_percent'}% osób AFAB
i :json-stat{filename='spis-2025/agab_m/stats.json' item='size_transition_subset_percent'}% osób AMAB;
:json-stat{filename='spis-2025/location_poland/stats.json' item='size_transition_subset_percent'}% osób mieszkających w Polsce
i :json-stat{filename='spis-2025/location_abroad/stats.json' item='size_transition_subset_percent'}% osób mieszkających za granicą;
:json-stat{filename='spis-2025/younger/stats.json' item='size_transition_subset_percent'}% osób przed 25. rokiem życia
i :json-stat{filename='spis-2025/older/stats.json' item='size_transition_subset_percent'}% osób 25+.
Liczby te sugerują, że demografia tej sekcji jest zbliżona do ogólnej.

Poniższa tabela prezentuje przekrój wyników z podziałem na odpowiedzi o sentymencie pozytywnym, neutralnym i negatywnym.
W [pełnej wersji raportu](/blog/spis-2025#proces-tranzycji) bardziej szczegółowo omawiamy odpowiedzi na konkretne pytania.

Termin *tranzycja społeczna* odnosi się do zmian takich jak inny sposób ubierania się, (nie)korzystanie z makijażu,
zmiana fryzury, a także używanie nowego imienia i rodzaju gramatycznego oraz do informowania bliskich i osób w pracy/szkole nt. swojej tożsamości płciowej.
W tym kontekście, *detranzycja* oznacza powrót do stanu sprzed tranzycji (np. do dawnego imienia czy rodzaju gramatycznego zgodnego z płcią przypisaną).

Pytając o zmianę imienia w sekcji dot. tranzycji prawnej, odnosiłośmy się do jego *formalnej* zmiany.

Tranzycja medyczna niewymagająca pomocy lekarskiej obejmuje takie zabiegi jak depilacja, trening głosu
czy noszenie specjalnej odzieży: [binderów](/terminologia?filter=binder),
[packerów](terminologia?filter=packer) lub [gaffów](https://en.wikipedia.org/wiki/Gaff_(clothing)).
*Detranzycja* oznacza w tym kontekście rezygnację z wyżej wymieionych zabiegów.

Osoby transpłciowe mogą poddać się [feminizującej](https://tranzycja.pl/krok-po-kroku/feminizujaca-terapia-hormonalna)
lub [maskulinizującej](https://tranzycja.pl/krok-po-kroku/maskulinizujaca-terapia-hormonalna) terapii hormonalnej.
Termin *microdosing* odnosi się w tym kontekście do przyjmowania niższych niż standardowe dawek hormonów,
a *detranzycja* - do zaprzestania z ich przyjmowania (w niektórych przypadkach osoby robią tak po osiągnięciu
pożądanych efektów - część efektów terapii hormonalnej jest stała i nie cofa się po jej odstawieniu).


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
                    <th>
                        już przeszł_m proces
                        <br><small class="text-muted">/ przechodzę, we wszystkich obszarach życia</small>
                        <br><small class="text-muted">/ przeszł_m już wszystkie zabiegi, które chcę przejść</small>
                    </th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.przechodzę, we wszystkich obszarach życia' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.już przeszł_m proces' optional}%</td>
                    <td>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.już przeszł_m proces zmiany na drugi znacznik binarny' optional}%
                        <br><small class="text-muted">na znacznik binarny</small><br>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.już przeszł_m proces zmiany na opcję neutraną' optional}%
                        <br><small class="text-muted">na opcję neutralną</small>
                    </td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.już przeszł_m proces' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.przeszł_m już wszystkie zabiegi, które chcę przejść' optional}%</td>
                </tr>
                <tr class="accent-success">
                    <th>
                        jestem w trakcie
                        <br><small class="text-muted">/ w części miejsc tak, w części nie</small>
                        <br><small class="text-muted">/ przeszł_m część z zabiegów, które chcę przejść</small>
                    </th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.w części miejsc tak, w części nie' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.jestem w trakcie' optional}%</td>
                    <td>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.jestem w trakcie procesu zmiany na drugi znacznik binarny' optional}%
                        <br><small class="text-muted">na znacznik binarny</small><br>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.jestem w trakcie procesu zmiany na opcję neutraną' optional}%
                        <br><small class="text-muted">na opcję neutralną</small>
                    </td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.tak' optional}%</td>
                    <td>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.przyjmuję hormony' optional}%
                        <br>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.stosuję microdosing' optional}%
                        <br><small class="text-muted">microdosing</small>
                    </td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.przeszł_m część z zabiegów, które chcę przejść' optional}%</td>
                </tr>
                <tr class="accent-success">
                    <th>zamierzam zacząć / przejść w przyszłości</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.zamierzam przejść w przyszłości' optional}%</td>
                    <td>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.zamierzam przejść w przyszłości, na znacznik binarny' optional}%
                        <br><small class="text-muted">na znacznik binarny</small><br>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.zamierzam przejść w przyszłości, tylko jeśli w Polsce będzie dostępna opcja neutralna' optional}%
                        <br><small class="text-muted">jeśli będzie opcja neutralna</small><br>
                        :json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.zamierzam przejść w przyszłości, tylko jeśli w Polsce będzie możliwe usunięcie znacznika' optional}%
                        <br><small class="text-muted">jeśli bez znacznika</small>
                    </td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.zamierzam zacząć w przyszłości' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.zamierzam przejść w przyszłości' optional}%</td>
                </tr>
                <tr class="accent-warning">
                    <th>jeszcze nie wiem</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.jeszcze nie wiem' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.jeszcze nie wiem' optional}%</td>
                </tr>
                <tr class="accent-warning">
                    <th>nie chcę odpowiadać</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.nie chcę odpowiadać' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.nie chcę odpowiadać' optional}%</td>
                </tr>
                <tr class="accent-danger">
                    <th>nie zamierzam</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.nie zamierzam' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.nie zamierzam' optional}%</td>
                </tr>
                <tr class="accent-danger">
                    <th>przechodzę / przeszł_m detranzycję</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocial.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionName.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarker.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysical.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonal.przechodzę/przeszł_m detranzycję' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgical.przechodzę/przeszł_m detranzycję' optional}%</td>
                </tr>
            </tbody>
            <tfoot>
                <tr class="table-success">
                    <th>Ogólnie pozytywne</th>
                    <td><strong>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocialSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2025/general/stats.json' item='transitionNameSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarkerSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysicalSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonalSentiment.positive' optional}%</strong></td>
                    <td><strong>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgicalSentiment.positive' optional}%</strong></td>
                </tr>
                <tr class="table-warning">
                    <th>Ogólnie neutralne</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocialSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionNameSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarkerSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysicalSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonalSentiment.neutral' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgicalSentiment.neutral' optional}%</td>
                </tr>
                <tr class="table-danger">
                    <th>Ogólnie negatywne</th>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSocialSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionNameSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionMarkerSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionPhysicalSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionHormonalSentiment.negative' optional}%</td>
                    <td>:json-stat{filename='spis-2025/general/stats.json' item='transitionSurgicalSentiment.negative' optional}%</td>
                </tr>
            </tfoot>
        </table>
    </div>
</div>


## Porównanie z poprzednimi edycjami

Forma                        | 2021                                                                  | 2022                                                                                 | 2023                                                                                 | 2024                                                                                 | 2025                                                                                 |
-----------------------------|-----------------------------------------------------------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|
[Rodzaj neutralny](/ono)     | :json-stat{filename='spis-2021/general/stats.json' item='pronounGroups.rodzaj neutralny'}%   | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  | :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj neutralny'}%                  |                 
[Rodzaj postpłciowy](/onu)   | :json-stat{filename='spis-2021/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}% | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                | :json-stat{filename='spis-2025/general/stats.json' item='pronounGroups.rodzaj postpłciowy'}%                |               
Wyłącznie formy binarne      | 53.6%                                                                 | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    | :json-stat{filename='spis-2025/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie binarne'}%    |   
Wyłącznie formy niebinarne   | 8.4%                                                                  | :json-stat{filename='spis-2022/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% | :json-stat{filename='spis-2023/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% | :json-stat{filename='spis-2024/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% | :json-stat{filename='spis-2025/general/stats.json' item='pronounGroupsAggr.łącznie: wyłącznie niebinarne'}% |
[Neutratywy](/neutratywy)    | :json-stat{filename='spis-2021/general/stats.json' item='nouns.neutratywy'}%                 | :json-stat{filename='spis-2022/general/stats.json' item='nouns.neutratywy'}%                                | :json-stat{filename='spis-2023/general/stats.json' item='nouns.neutratywy'}%                                | :json-stat{filename='spis-2024/general/stats.json' item='nouns.neutratywy'}%                                | :json-stat{filename='spis-2025/general/stats.json' item='nouns.neutratywy'}%                                |                               
[Osobatywy](/osobatywy)      | :json-stat{filename='spis-2021/general/stats.json' item='nouns.osobatywy'}%                  | :json-stat{filename='spis-2022/general/stats.json' item='nouns.osobatywy'}%                                 | :json-stat{filename='spis-2023/general/stats.json' item='nouns.osobatywy'}%                                 | :json-stat{filename='spis-2024/general/stats.json' item='nouns.osobatywy'}%                                 | :json-stat{filename='spis-2025/general/stats.json' item='nouns.osobatywy'}%                                 |

{graph=/docs/pl/spis-2025/year_by_year}

## Ogólne wnioski

Wyniki naszego badania pokazują przede wszystkim **ogromną różnorodność** społeczności osób niebinarnych:
choć statystycznie jesteśmy młode, to istnieją niebinia w każdym wieku;
choć klaruje się standard niebinarnego języka, to używamy również wielu innych form, bardzo często też tych binarnych;
nazywamy swoją płeć i orientację seksualną i romantyczną na wiele różnych sposobów;
część z nas nazywa się osobami trans, część nie; część używa imienia nadanego, część wybiera własne…
Nie jesteśmy monolitem – nasza piękna i bogata różnorodność jest naszą siłą. 

*Niebinarny Spis Powszechny* maluje obraz społeczności, która swoją tożsamość dokładnie analizuje
i nieustannie odkrywa, która przy wyborze używanego języka kieruje się bardziej czynnikami wewnętrznymi niż zewnętrznymi –
ale też **boi się odrzucenia** ze strony społeczeństwa i **stara się nie prowokować** otoczenia, często kosztem własnego szczęścia.
Nie przepadamy za formalnościami, w bezpiecznych przestrzeniach chętnie rozmawiamy o naszej tożsamości i procesie tranzycji,
a by się opisać, wciąż chętniej sięgamy po zapożyczenia z angielskiego niż ich spolszczenia.

Dane zebrane w badaniu zwracają też uwagę na **kwestie ważne dla społeczności**:
jak ułatwienie procesu tranzycji prawnej i medycznej, udostępnienie trzeciej opcji znacznika płci,
czy zastąpienie nazwy „rodzaj nijaki” przez „rodzaj neutralny”.

Spośród tegorocznych wyników szczególnie zainteresowała nas **popularność rodzaju neutralnego, która
w mowie po raz pierwszy przekroczyła 50%, a zarówno w mowie jak i piśmie zdecydowanie przerosła popularność jednej ze standardowych form, czyli rodzaju żeńskiego.**
Innym interesującym wynikiem jest to, że **spośród form rzeczownikowych najchętniej wybierano w tym roku [osobatywy](/osobatywy),
którymi chciałoby być określane niemal 3/4 badanych osób. Jest to interesujące o tyle, że w żadnej innej kwestii dotyczącej języka polskiego
osoby respondenckie nie były aż tak zgodne.**

Przez pięć lat znacząco spadł odsetek osób korzystających _wyłącznie_ ze standardowych męskich i/lub żeńskich form,
a wzrósł - osób, którym odpowiadają _wyłącznie_ formy niestandardowe, wśród których zdecydowany prym wiedzie rodzaj neutralny.
Jednocześnie, choć popularność zgodnych z rodzajem neutralnym [neutratywów](/neutratywy) jest w tym roku najwyższa
w historii *Spisu*, to przez wszystkie edycje badania utrzymuje się mniej więcej na tym samym, względnie niskim
poziomie. Sugeruje to, że **osoby niebinarne poszukują form językowych innych niż męskie i żeńskie, ale możliwe bliskich standardowej polszczyźnie.**
Widzimy to też w przypadku form rzeczownikowych, gdzie półnormatywne osobatywy wygrywają z mało intuicyjnymi w tworzeniu
neutratywami, a także w przypadku form grzecznościowych, wśród których *państwo* zdecydowanie wygrywa z neologizmami.

## Nasze rekomendacje

Od początku naszej działalności, **naszą główną rekomendacją nt. zwracania się do osób niebinarnych jest po prostu mówienie (d)o nich tak, jak same sobie tego życzą.**
Jak wskazują nasze własne doświadczenia i wyniki *Spisu*, większość form używanych przez osoby niebinarne jest stosunkowo prosta w tworzeniu i użyciu,
a one same mają w sobie wyrozumiałość dla trudności i przypadkowych pomyłek osób ze swojego otoczenia. Mówiąc krótko:
jeśli zakładamy dobrą wolę po obu stronach, poprawna komunikacja nie powinna być większym problemem.

Ponieważ osoby niebinarne są bardzo różnorodną grupą, błędne by było oczekiwanie, że wszystkie będą mówić tak samo - choćby używać tego samego
rodzaju gramatycznego. Jednocześnie, **z ciekawością obserswujemy kształtowanie się standardu *niebinarnej polszczyzny***, a co za tym idzie,
możemy pokusić się o wskazanie form, które mogą stanowić „domyślną” alternatywę dla tych męskich i żeńskich. To może być przydatne
dla osób pisarskich, dziennikarskich i tłumaczących, a także dla samej społeczności osób niebinarnych.

**Najpowszechniejszą alternatywą dla rodzaju męskiego i żeńskiego jest bezsprzecznie rodzaj neutralny (nazywany właśnie „neutralnym”, a nie „nijakim”).**
Warto włączyć pierwszo- i drugoosobowe zwroty w rodzaju neutralnym do programu nauczania języka polskiego jako obcego
oraz uwzględnić je w polskich gramatykach jako, owszem, wciąż rzadkie w perspektywie całej polskojęzycznej społeczności, ale już nie wyłącznie „potencjalne”.

**Jeśli chodzi o formy rzeczownikowe, najbezpieczniejszym sposobem określania nieznajomych osób niebinarnych będą osobatywy.**
Choć niezmiennie zachęcamy osoby dziennikarskie, pisarskie i tłumaczące do korzystania z neutratywów, to zaznaczamy, że mimo popularności
rodzaju neutralnego, same osoby niebinarne nie używają ich często. Neutratywy jednak mają tę zaletę, że są zgodne z czasownikami
i przymiotnikami w rodzaju neutralnym (łatwiej napisać „znane pisarze ogłosiło” niż przeskakiwać między „ogłosiło” połączonym
z nazwiskiem a „ogłosiła”, którego wymaga gramatycznie żeńska „znana osoba pisarska”). Im więcej wystąpień neutratywów w literaturze
i prasie, tym większe osłuchanie z nimi. W ramach inspiracji polecamy zajrzenie do przygotowanego przez nas
[słownika proponowanych form neutratywnych](/neutratywy) i/lub kontaktu z nami; chętnie doradzimy i pomożemy przy redakcji tekstu.

**Jeśli w danej sytuacji czy tekście niemożliwa jest po prostu rezygnacja ze zwrotów grzecznościowych, najpopularniejszą alternywą dla
form *pan* i *pani* jest *państwo* z uzgodnieniem mnogim („czy chcą państwo...”) lub pojedynczym („czy chce państwo...”).**
Warto dodać formę *państwo* do formularzy czy automatycznych generatorów mejli. Można też skorzystać z niej, zwracając się
do nieznajomej osoby niebinarnej w oficjalnej sytuacji, np. w formalnym mejlu/liście. Z naszych doświadczeń wynika, że nawet
jeśli dana osoba ostatecznie poprosi o użycie jakiejś innej formy (np. jakiegoś neologizmu, którejś z form binarnych, czy choćby
zwrotu na „wy”), to doceni nasze starania w miejsce zakładania, że forma *pan* czy *pani* będzie lepsza na podstawie
„bardziej męskiego/kobiecego” wyglądu czy brzmienia nazwiska.

## Kolejna edycja

Ze względu na to, jak nowy i szybko rozwijający się jest język osób niebinarnych, zależy nam na tym, by badać go regularnie.
W pierwszych latach Spisu zmiany w danych następowały bardzo dynamicznie, natomiast teraz sytuacja zdaje się być stabilna.
Z roku na rok rośnie liczba pytań, które zadajemy, rośnie rozmiar raportu ze Spisu, a tym samym ilość czasu i pracy,
którą musimy w niego włożyć. Osoby respondenckie również zdają się być nieco zmęczone wypełnianiem badania,
sądząc po istotnym spadku liczby odpowiedzi w porównaniu do poprzednich lat.

Dlatego Niebinarny Spis Powszechny przechodzi teraz w tryb trzyletni.
Kolejna edycja odbędzie się w **lutym 2028**.

[Pod tym linkiem](/spis) możesz zapisać się na **mailową przypominajkę** 😉

A my w międzyczasie będziemy pracować nad polsko- i anglojęzycznym podsumowaniem wyników z pięciu lat badań.

## Cytowanie

Jeśli cytujesz gdzieś nasz raport, prosimy [skontaktuj się z nami](/kontakt) i daj znać, gdzie i jak 😉

{details=Jak cytować?}

- **MLA**: Vos, Andrea, Szymon Misiek i Tymoteusz Lisowski. 2025. „Niebinarny Spis Powszechny 2025 – skrócony raport.” _Zaimki.pl_. Kolektyw „Rada Języka Neutralnego.” \[publikacja internetowa] https://zaimki.pl/blog/spis-2025
- **APA**: Vos, Andrea, Szymon Misiek i Tymoteusz Lisowski. (2025) „Niebinarny Spis Powszechny 2025 – skrócony raport.” _Zaimki.pl_. Kolektyw „Rada Języka Neutralnego.” https://zaimki.pl/blog/spis-2025
- **Chicago**: Vos, Andrea, Szymon Misiek i Tymoteusz Lisowski. „Niebinarny Spis Powszechny 2025 – skrócony raport.” _Zaimki.pl_, Kolektyw „Rada Języka Neutralnego”, 2025, https://zaimki.pl/blog/spis-2025

{/details}
