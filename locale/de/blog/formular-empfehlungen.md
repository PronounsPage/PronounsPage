# Empfehlungen bei der Abfrage von Geschlecht in Formularen

:imprint{published='2026-02-28' :authors='["@pixunil", "@andrea", "@szymon"]' :translators='["@pixunil"]'}

:translations{:v='{"en": "/blog/forms-recommendation", "pl": "/formularze"}'}

![](/img/de/blog/formular-empfehlungen.png){.hero.d-none}

Einer der vielen Ärgernissen in einem nichtbinären Leben ist… Formulare ausfüllen.
Egal ob online oder auf dem Papier, sie sind häufig sehr unfreundlich zu nichtbinären Menschen –
so wie sie uns häufig dazu zwingen, eine Entscheidung zu treffen, wenn alle verfügbaren Optionen nicht wirklich zutreffen.
Bist du ein Mann oder eine Frau? Hr. oder Fr.?

Wenn du ein Formular entwirfst und dabei unserer Community einen Dienst erweisen möchtest,
gibt es hier ein paar Punkte, die wir dabei für wichtig erachten.

## Frage nur nach dem, was wirklich benötigt wird

Wenn wir herumfragten „Wie können Formulare verbessert werden, die nach dem Geschlecht fragen?“,
ist die häufigste Antwort unter nichtbinären Menschen: „Wenn sie danach erst gar nicht fragen.“

Überlege, was du _wirklich_ wissen möchtest.
Wenn du die Empfangsadresse für einen Warenversand abfragst,
wird der Lieferdienst tatsächlich Probleme bei der Zustellung haben,
nur weil es an „Alex Müller“ statt „_Frau_ Alex Meyer“ adressiert ist?
Wird der Newsletter in seiner Qualität nur deshalb einbüßen, wenn er statt mit „Sehr geehrter Herr Krause“ mit
„Liebe Lesende“ beginnt?

Und wenn du das Geschlecht nur für Marketinggründe abfrägst um damit schädliche Genderstereotype zu verfestigen
und [unnötig gegenderte Produkte](https://www.reddit.com/r/pointlesslygendered) aufzudrängen,
dann kannst du auch genauso gut jetzt aufhören zu lesen – denn wenn du nicht über Inklusivität interessierst,
weshalb die Zeit vergeuden?

## Erkläre, weshalb du das Geschlecht wissen möchtest

Binäre cisgeschlechtliche Personen betrachten ihr Geschlecht meist nicht als eine persönliche oder vertrauliche Information.
Sich zu „outen“ bedroht sie nicht mit sozialem Ausschluss, Arbeitsplatzverlust, Probleme auf der Schule…
Im Gegensatz dazu müssen trans- und intergeschlechtliche Personen häufig sehr achtsam sein,
wem sie wann und wie über ihre Identität erzählen.

Daher ist es sehr ratsam im Formular zu beschreiben, _warum_ du diese vertraulichen Informationen wissen möchtest.
Möchtest du in einer wissenschaftlichen Studie die Korrelation zwischen Geschlecht und einer anderen bestimmten Variable untersuchen?
Möchtest du für die medizinische Versorgung wissen, wie du die Medikamentendosis auf die individuellen Hormonwerte abstimmst?
Das sind alles gute und wichtige Gründe nach dem Geschlecht zu fragen – aber gleichzeitig sollen die Ausfüllenden wissen,
weshalb du in deren Privatsphäre eingreifst.

## Überlege, was du tatsächlich erfragen möchtest…

…und ob dies für die ausfüllenden Personen deutlich wird.

Was meinst du mit „Geschlecht“?

Geschlechtsidentität?

 - weiblich, männlich, auf dem nichtbinären Spektrum
 - cis- oder transgeschlechtlich (ist diese Variable tatsächlich relevant?)
 - nicht jede nichtbinäre Person identifiziert sich auch als transgeschlechtlich
 - nichtbinäre Personen sind keine homogene Gruppe

Personenstandseintrag / rechtliches Geschlecht?

 - m/w/d/k.A. (in Deutschland gibt es drei mögliche Geschlechtsmarker, sowie die Option diesen zu streichen)
 - M/F/X (gerade im internationalen Kontext wie bei Reisepässen ist die sogenannte „dritte Option“ häufig X)
 - nicht alle trans* Personen ändern ihren Personenstandseintrag, auch wenn sie im Alltag nicht nach diesem auftreten

Zugewiesenes Geschlecht bei der Geburt / assigned gender at birth?

Physische Merkmale häufig zusammengemanscht unter „biologisches Geschlecht“?

 - Chromosomen (es gibt viiiel mehr Personen als 46 XX und 46 XY Karyotyp)
 - Keimdrüsen (Hoden, Eierstücke, Keimzellen mit gemischtem Gewebe, ein Eierstock und ein Hoden, Keimdrüsendysgenese / „Fehlentwicklung“, …)
 - interne Organe (Eileiter, Samenleiter, Gebärmutter, …)
 - externe Genitalien
 - tertiäre Geschlechtsmerkmale (Brüste, Gesichtsbehaarung, Stimmhöhe, Adamsapfel, …)

Gute Quellen (auf Polnisch) über dieses Thema gibt es [hier](http://avant.edu.pl/wp-content/uploads/R_Zieminska_Teoria_feministyczna_a_niebinarne_pojecie_plci.pdf)
und in diesem Post: [Wie viele Geschlechter gibt es?](https://zaimki.pl/blog/ile-jest-płci).

Merke dir auch, dass **Geschlecht ≠ Pronomen**. Wenn du wissen möchtest, wie du wen anreden möchtest, frage _danach_, und nicht nach ihrem Geschlecht.
Transgeschlechtliche Personen haben häufig negative Erfahrungen gemacht, wenn sich nach ihrem Geschlecht erkundigt wird,
wie durch eine implizierte, ungesunde Neugier „aber was ist in deiner Hose?“.
Deshalb ist es ratsam, **nach Möglichkeit auf die Frage komplett zu verzichten**.

## Die Grundlagen

<div class="forms-grid">
    <figure>
        <div class="card">
              <div class="card-header bg-danger text-white">
                  ✘ Falsch
              </div>
              <div class="card-body">
                  <fieldset class="p-2">
                      <label><strong>Geschlecht:</strong></label>
                      <div class="form-check">
                          <label class="form-check-label">
                              <input type="radio" class="form-check-input" name="optionsRadios1" value="option1">
                              Mann
                          </label>
                      </div>
                      <div class="form-check">
                          <label class="form-check-label">
                              <input type="radio" class="form-check-input" name="optionsRadios1" value="option1">
                              Frau
                          </label>
                      </div>
                  </fieldset>
              </div>
          </div>
        <figcaption>Nicht alle, die dein Formular ausfüllen ist ein Mann oder eine Frau.</figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Falsch
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios2" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios2" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios2" value="option1">
                            Trans*
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            „Trans*“ ist keine Bezeichnung für „drittes Geschlecht“.
            „Trans*“ meint nur dass das eigene Geschlecht nicht mit dem zugewiesenen bei Geburt übereinstimmt – das Wort sagt nichts darüber aus, was dieses Geschlecht eigentlich ist.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Falsch
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Transmann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios3" value="option1">
                            Transfrau
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Trans Frauen sind Frauen und trans Männer sind Männer.
            Oh, und trans* ist ein Adjektiv und wird dadurch nicht Teil eines zusammengesetzten Substantivs.
            Stelle Fragen nicht so, als wäre eins davon der Fall.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Geht so
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios4" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios4" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios4" value="option1">
                            Andere
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Wenn wir uns außerhalb der Binarität bewegen, lass uns bitte nicht gleich in eine Trinität fallen.
            Nichtbinäre Menschen sind eine sehr verschiedene Gruppe – bitte nicht einfach in einen Punkt zusammenmanschen.
            Viele begreifen uns als eine Art „drittes Geschlecht“, als einen Monolithen
            und erlegen uns patriarchale Geschlechtsrollen auf, verlangen von uns androgyn zu sein,
            bestimmtes Auftreten zu haben, etc.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Schlecht
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios5" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios5" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios5" value="option1">
                            Möchte ich nicht angeben
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Viele nichtbinäre Personen, wenn sie sich in der Situation sicher genug fühlen,
            <em>würden</em> diese Frage gerne genau beantworten. Wir wollen sichtbar sein,
            berücksichtigt und bemerkt werden.
            Die „Möchte ich nicht angeben“ Option ist an sich sinnvoll, aber nur <em>als Zusatz</em>,
            nicht <em>anstatt</em> spezifischen Geschlechtsangaben.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Gut
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            nichtbinäre Person
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Nichts von den oben genannten, sondern:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios6" value="option1">
                            Möchte ich nicht angeben
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Geschlecht ist kompliziert. Egal wie viele Optionen aus dem nichtbinären Spektrum wir auflisten,
            es werden welche fehlen.
            Du kannst einige „häufigere“ Identitäten (queer, ageschlechtlich, geschlechtsfluide, demigirl, demiboy, …)
            auflisten oder sie unter „nichtbinäre Person“ gruppieren,
            allerdings solltest du immer ein Freitextfeld
            (idealerweise bezeichnet mit „nichts von den oben genannten“ oder ohne Bezeichnung) hinzufügen.
            Solche Eintragungen müssen zwar manuell verarbeiten werden, bevor aus den Daten Konklusionen abgeleitet werden können,
            allerdings sollte es relativ wenige solcher Eintragungen geben.
        </figcaption>
    </figure>
</div>

## Ein Schritt weiter

<div class="forms-grid">
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Noch besser
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            nichtbinäre Person
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios7" value="option1">
                            Nichts von den oben genannten, sondern:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Einige Personen möchten mehr als nur eine Option anwählen.
            Wenn es deine Datenanalyse nicht zu sehr verkompliziert, ziehe in Betracht, dies zu erlauben.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Noch besser
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            nichtbinäre Person
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Mann
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios8" value="option1">
                            Nichts von den oben genannten, sondern:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Es ist zur Gewohnheit geworden, dass Männer und maskuline Formen immer zuerst gelistet werden,
            dann Frauen und dann alles was nicht in das binäre Modell passt, rutscht ans Ende.
            Wenn du keine Option bevorzugst (und gleichzeit Antworttendenz / response bias in deiner Studie vermeiden möchtest),
            kannst du die Antworten in einer nichtnormativen Reihenfolge vertauschen
            oder bei jedem Seitenaufruf zufällig anordnen.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ am Besten
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Geschlecht:</strong></label>
                    <p><small>
                        <i class="fal fa-info-circle"></i>
                        Wir möchten deine Geschlechtsidentität wissen, um den Zusammenhang zwischen dem Geschlecht
                        der Studienteilnehmenden und den betrachteten Variablen zu untersuchen.
                    </small></p>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            nichtbinäre Person
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="checkbox" class="form-check-input" name="optionsRadios9" value="option1">
                            Mann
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
            Erkläre was du mit „Geschlecht“ meinst und weshalb du dies wissen möchtest.
        </figcaption>
    </figure>
</div>

## Was ist bei Anreden und Pronomen zu beachten?

Nun… mehr oder weniger der gleiche Ratschlag.
Nehme nicht an, dass es nur zwei Optionen gibt. Frage spezifisch und ohne in die Privatsphäre einzudringen.
Erlaube eine Freitextantwort. Ändere die Reihenfolge ab.

Es ist ebenso gut, Beispiele zu geben.
Du kannst dabei natürlich auch auf pronomen.net verlinken
– wir versuchen eine gute Informationsquelle für neutrale Sprache zu entwickeln,
und es kann Teilnehmende helfen, sich mit dem Thema auseinanderzusetzen.

<div class="forms-grid">
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Falsch
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Anrede:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Herr
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Frau
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Divers
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
        <figcaption>
            Der Personenstandseintrag „divers“ ist ein Adjektiv und soll nicht als Anrede substantiviert werden.
            Diese Option schafft Unsicherheit, was dann tatsächlich in der Mail oder auf dem Umschlag steht,
            da dies unterschiedlich gehandhabt wird.
        </figcaption>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Gut
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Wie sollen wir dich ansprechen?</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            keine Anrede <small class="text-muted">(Guten Tag ‹Name›)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Frau <small class="text-muted">(Sehr geehrte Frau)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Herr <small class="text-muted">(Sehr geehrter Herr)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Dr. <small class="text-muted">(Sehr geehrte*r Dr. ‹Nachname›)</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            Nichts von den oben genannten, sondern:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-danger text-white">
                ✘ Falsch
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Pronomen:</strong></label>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            er
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            sie
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios10" value="option1">
                            es
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
    </figure>
    <figure>
        <div class="card">
            <div class="card-header bg-success text-white">
                ✔︎ Gut
            </div>
            <div class="card-body">
                <fieldset class="p-2">
                    <label><strong>Wie sollen wir dich ansprechen?</strong></label>
                    <p><small>
                        <i class="fal fa-info-circle"></i>
                        Mehr Informationen auf
                        <a href="https://pronomen.net/pronomen" target="_blank" rel="noopener" style="text-decoration: underline; white-space: nowrap">pronomen.net</a>
                    </small></p>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            keine Pronomen <small class="text-muted">(z.B., "‹Name› weiß Bescheid", "Ich bringe ‹Name› das")</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            dey/denen <small class="text-muted">(z.B., "Dey weiß Bescheid", "Ich bringe denen das")</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            er/ihm <small class="text-muted">(z.B., "Er weiß Bescheid", "Ich bringe ihm das")</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            sie/ihr <small class="text-muted">(z.B.., "Sie weiß Bescheid", "Ich bringe ihr das")</small>
                        </label>
                    </div>
                    <div class="form-check">
                        <label class="form-check-label">
                            <input type="radio" class="form-check-input" name="optionsRadios11" value="option1">
                            Nichts von den oben genannten, sondern:
                            <input type="text" class="form-control"/>
                        </label>
                    </div>
                </fieldset>
            </div>
        </div>
    </figure>
</div>

::prose-alert{variant='info'}
:prose-icon{v='info-circle'} Wir empfehlen auch [die Abschlussarbeit von Magdalena Daniec](/docs/pl/Praca%20Magisterska%20Magdalena%20Daniec.pdf) (auf Polnisch) über dieses Thema.
::
