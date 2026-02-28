# Rekomendacja Rady w sprawie pytania o płeć w formularzach

:imprint{published='2020-01-24' :authors='["@andrea", "@szymon"]'}

:translations{:v='{"en": "/forms", "de": "/formulare"}'}

Formularze, czy to online czy papierowe, najczęściej są bardzo nieprzyjazne osobom niebinarnym.
Narzucają nam wybór, w którym żadna opcja nie jest prawdą. Mężczyzna czy kobieta? Pan czy Pani?

Poniżej prezentujemy najważniejsze, naszym zdaniem, punkty, które warto brać pod uwagę projektując formularze.

## Pytaj tylko o to, czego serio potrzebujesz

Na pytanie „co by można poprawić w formularzach pytających o płeć?”
chyba najczęstszą odpowiedzią wśród osób niebinarnych jest „żeby wcale nie pytały”.

Zastanów się, czy aby na pewno musisz znać czyjąś płeć.
Jeśli zbierasz dane do wysyłki zamówienia, to czy osoba kurierska będzie miała problemy z dostarczeniem paczki
tylko dlatego, że jest zaadresowana „Ariel Nowak” zamiast „_Pan_ Ariel Nowak”?
Czy twój newsletter tak bardzo ucierpi, jeśli zamiast „Szanowna Pani Kowalska” zacznie się od „Szanowni Klienci”?

A jeśli chcesz znać płeć osób klienckich tylko po to, by wykorzystywać te dane do
kampanii marketingowych utrwalających szkodliwe stereotypy na temat płci
i wciskających ludziom [niepotrzebnie zgenderyzowane produkty](https://www.reddit.com/r/pointlesslygendered),
to nawet nie czytaj dalej – skoro masz gdzieś inkluzywność, to po co tracić czas?

## Informuj, dlaczego potrzebujesz znać płeć

Binarne osoby cispłciowe nie traktują informacji o swojej płci jako czegoś osobistego czy poufnego.
Za ujawnienie się nie grozi im ostracyzm społeczny, strata pracy, problemy w szkole…
Natomiast osoby transpłciowe często muszą być bardzo ostrożne, komu i jak mówią o swojej tożsamości.

Dlatego warto wyjaśnić w formularzu, dlaczego te poufne dane są ci potrzebne.
Może w twoim badaniu naukowym warto zbadać korelację między płcią osób respondenckich a niektórymi zmiennymi?
Może chodzi o służbę zdrowia i musisz dostosować dawki leków do gospodarki hormonalnej danej osoby?
To są dobre i ważne powody, by pytać – ale warto wyjaśnić osobom respondenckim, czemu musisz im wejść w prywatność.

## Zastanów się, o co właściwie pytasz…

…i czy dla osób wypełniających formularz jest to jasne.

Co masz na myśli, pytając o „płeć”?

Tożsamość płciową?

 - kobieca, męska, na spektrum niebinarności
 - cis/transpłciowość (czy ta zmienna na pewno jest istotna w badaniu?)
 - nie każda osoba niebinarna utożsamia się z pojęciem transpłciowości
 - osoby niebinarne to nie jest jednorodna grupa

Płeć prawną?

 - M/F/X (niektóre kraje mają trzecie oznaczenie; w różnym stopniu dostępne dla różnych osób)
 - nie każda osoba trans zmienia oznaczenie płci w dokumentach,
   mimo że funkcjonuje na co dzień jako osoba innej płci niż jej przypisano

Płeć metrykalną? (tę oznaczoną przy urodzeniu)

Zestaw wielu cech fizycznych, które często wrzuca się pod parasol „płci biologicznej”?

 - chromosomy (jest duuużo więcej opcji niż kariotyp 46 XX i 46 XY)
 - gonady (jądra, jajniki, gonady o utkaniu mieszanym, jeden jajnik i jedno jądro, dysgenezja gonad, …)
 - wewnętrzne narządy (jajowody, nasieniowody, macica, …)
 - zewnętrzne genitalia
 - trzeciorzędowe cechy płciowe (biust, zarost na twarzy, wysokość głosu, jabłko Adama, …)

Fajne źródło [tutaj](http://avant.edu.pl/wp-content/uploads/R_Zieminska_Teoria_feministyczna_a_niebinarne_pojecie_plci.pdf).
Więcej na ten temat piszemy też w poście: [Ile jest płci?](/blog/ile-jest-płci) 

Pamiętaj też, że **płeć ≠ zaimki**. Jeśli chcesz wiedzieć, jak się do kogoś zwracać, to spytaj… jak się najlepiej zwracać – a nie o płeć.
Osoby trans często są pytane o płeć w bardzo negatywny sposób, implikujący wręcz niezdrową ciekawość „ale co masz w gaciach?”.
Dlatego **jeśli jest możliwość uniknięcia tego pytania w ogóle, milej jest po prostu spytać o zaimki, nie płeć**.

## Podstawy

<div class="forms-grid">
    <figure>
        <div class="card">
              <div class="card-header bg-danger text-white">
                  ✘ Źle
              </div>
              <div class="card-body">
                  <fieldset class="p-2">
                      <label><strong>Płeć:</strong></label>
                      <div class="form-check">
                          <label class="form-check-label">
                              <input type="radio" class="form-check-input" name="optionsRadios1" value="option1">
                              Mężczyzna
                          </label>
                      </div>
                      <div class="form-check">
                          <label class="form-check-label">
                              <input type="radio" class="form-check-input" name="optionsRadios1" value="option1">
                              Kobieta
                          </label>
                      </div>
                  </fieldset>
              </div>
          </div>
        <figcaption>Nie wszystkie osoby, które będą wypełniały twój formularz to mężczyźni i kobiety.</figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Źle
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios2" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios2" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios2" value="option1">
                            Trans
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            „Trans” to nie określenie „trzeciej płci”.
            „Trans” oznacza wyłącznie niezgodność płci z metryką przypisaną przy urodzeniu – nie mówi nic o tym, jaka ta płeć naprawdę jest.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Źle
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Trans mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Trans kobieta
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Trans kobiety są kobietami, trans mężczyźni są mężczyznami.
            Nie formułujmy pytań tak, jakby nie byli.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Słabo
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios4" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios4" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios4" value="option1">
                            Inna
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Wychodząc z binarności, nie popadajmy w trynarność.
            Osoby niebinarne to bardzo różnorodna grupa, nie wrzucajmy ich do jednego wora.
            Wielu ludzi myśli o nas jako o „trzeciej płci”, jak o zwartej masie,
            i nakłada na to patriarchalne role płciowe, oczekując od nas androgyniczności, jakieś konkretnej prezencji itp.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Słabo
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios5" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios5" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios5" value="option1">
                            Wolę nie odpowiadać
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Wiele osób niebinarnych, jeśli mogą się w danej sytuacji bezpiecznie wyoutować,
            <em>chciałoby</em> odpowiedzieć na to pytanie. Chcemy być widoczne, brane pod uwagę,
            chcemy by o nas pamiętano.
            Opcję „wolę nie odpowiadać” warto dodać, ale <em>oprócz</em>, a nie <em>zamiast</em> faktycznych płci.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Dobrze
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Osoba niebinarna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Żadna z powyższych:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Wolę nie odpowiadać
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Płeć jest skomplikowana. Ilu byśmy opcji spod parasola niebinarności nie wymieniły, nie obejmiemy ich wszystkich.
            Możesz wymienić kilka „najpopularniejszych” tożsamości
            (queer, apłciowość, płynnopłciowość, demidziewczę, demichłopię, …),
            albo zebrać je wszystkie pod hasłem „osoba niebinarna”,
            ale w każdym przypadku dodaj pole wolnego tekstu (najlepiej podpisane „Żadna z powyższych” lub bez etykietki).
            Takie dane będą musiały być ręcznie przejrzane przed wyciąganiem z nich wniosków,
            ale też powinno ich być względnie mało.
        </figcaption>
    </figure>
</div>

## O krok dalej

<div class="forms-grid">
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Jeszcze lepiej
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Osoba niebinarna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Żadna z powyższych:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Niektóre osoby mogą chcieć zaznaczyć więcej niż jedną opcję.
            Jeśli nie skomplikuje ci to za bardzo analizy danych, rozważ umożliwienie im takiej opcji
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Jeszcze lepiej
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Osoba niebinarna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Żadna z powyższych:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Utarło się, że mężczyźni i rodzaj męski są zawsze wymieniane jako pierwsze,
            kobiety po nich, a wszystko, co nie pasuje do binarnego modelu można wcisnać gdzieś na koniec.
            Jeśli nie chcesz faworyzować żadnej opcji (i przy okazji uniknąć tendencyjności odpowiedzi),
            możesz przetasować opcje odpowiedzi w niestandardowej kolejności
            albo sprawić, by z każdym odświeżeniem strony pokazywały się w innej, losowej kolejności. 
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Najlepiej
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Płeć:</strong></label>
                    <p><small>
                        <i class="fal fa-info-circle"></i>
                        Potrzebujemy znać Twoją tożsamość płciową, by móc zbadać zależność między płcią osób respondenckich
                        a badanymi zmiennymi.
                    </small></p>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            Kobieta
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            Osoba niebinarna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            Mężczyzna
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Sprecyzuj, co rozumiesz przez „płeć” i wyjaśnij, dlaczego chcesz ją znać.
        </figcaption>
    </figure>
</div>

## A co z zaimkami?

Mniej więcej to samo. Nie zakładaj, że są tylko dwie opcje. Pytaj konkretnie i bez wnikania w czyjąś prywatność.
Dopuść opcję wolnego tekstu. Wymieszaj kolejność.

Warto też dodać przykłady użycia zaimków.
No i nie obrazimy się, jeśli przy okazji zlinkujesz też do zaimki.pl
– staramy się tworzyć dobre źródło informacji na temat neutralnego języka,
może to pomóc osobom respondenckim zapoznać się z tematem.

<div class="forms-grid">
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Dobrze
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Zwrot grzecznościowy:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Państwo
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Pani
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Panu
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Pan
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Pań
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            per „Ty”
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Żaden z powyższych:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Dobrze
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Jak mamy się do Ciebie zwracać?</strong></label>
                    <p><small>
                        <i class="fal fa-info-circle"></i>
                        Więcej informacji znajdziesz na stronie
                        <a href="https://zaimki.pl" target="_blank" rel="noopener" style="text-decoration: underline; white-space: nowrap">zaimki.pl</a>
                    </small></p>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            ono/jego <small class="text-muted">(np. zrobiłoś, poszłoś)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            on/jego <small class="text-muted">(np. zrobiłeś, poszedłeś)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            onu/jenu <small class="text-muted">(np. zrobiłuś, poszłuś)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            ona/jej <small class="text-muted">(np. zrobiłaś, poszłaś)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            oni/ich <small class="text-muted">(np. zrobiliście, poszliście)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            Żadna z powyższych:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
    </figure>
</div>

::prose-alert{variant='info'}
  :prose-icon{v='info-circle'} Polecamy również [pracę dyplomową Magdaleny Daniec](https://zaimki.pl/docs/pl/Praca%20Magisterska%20Magdalena%20Daniec.pdf) na ten temat.
::
