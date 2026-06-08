---
censusGroups:
    location_fo: 'Fólk sum búgva í Føroyum'
    location_dk: 'Fólk sum búgva í Danmark'
    location_abroad: 'Fólk sum búgva uttanlands, men ikki í Danmark'
    agab_f: 'Fólk tilskilað kvinna við føðing'
    agab_m: 'Fólk tilskilað maður við føðing'
    younger: 'Yngri bólkurin'
    older: 'Eldri bólkurin'
censusComparisons:
    by_location: 'Býti eftir bústað'
    by_agab: 'Býti eftir føðikyn'
    by_age: 'Býti eftir aldur'
    by_name: 'Býti eftir navnakyn'
current: 'spurnakanning-2026/general/stats.json'
---

# Ikki-binera spurnakanningin - Frágreiðing

:imprint{published='2025-06-29' :authors='["@sigmundur", "@shariati"]'}

![](/img/pl/census/spis-2025.png){.hero.d-none}

Í ---MÁNAÐA--- gjørdu vit tann *fyrsta ikki-binera spurnakanningina* fyri at kanna hvussu ikki-biner fólk tosa á føroyskum. Vit fyngu **:json-stat{:filename='current' item='size'} svar!** (aftaná at vit hava filtrera øll út sum ikki lósu at spurnakanningin var bert fyri ikki-biner fólk). :json-stat{:filename='current' item='size'} svar er ikki so heilt nógv, men fyri at vera tann fyrsta av sínum slag í Føroyum, halda vit enn at tað er væl klára. Vit kunnu síggja nakrar greiðar niðurstøður í úrslitinum, men sjálvandi við tann fyrivarni at úrslitini ikki eru heilt umboðandi allir um øll ikki-binerir føroyingar. Úrslitini vísa hvat hesi :json-stat{:filename='current' item='size'} sum svaraðu spurnakanningina halda.

**Stóra tøkk fyri til øll sum luttóku í spurnakanningini og øll sum deildu spurnnakanningina við onnur.**

Niðanfyri er okkara frágreiðing av úrslitini.

:table-of-contents{:toc='toc'}

---

## Demografi

Vit greinaðu dátaði eftir fleiri undirbólkum. Vit vóru áhugaði í um vit kundu síggja nøkur samband viðvíkjandi hvar fólk búðu (í Føroyum, Í Danmark ella arðastaðnis), føðikyn og eisini aldur. Aldurin er roknað við 2026 - føðiár hjá luttakara.

Vit hava býtt aldur upp í fýra bólkar, 16–20 ár, 21–25 ár, 26–30 ár, 31–35 ár, tí annars vóru bólkarnir ov smáðir og tískil vandi fyri at eyðkenna luttakarar. Vit hava eisini víðari býtt hesi upp í tey ið eru yvur 25 ár og tey sum eru undir.

Sjálvt um vit hava spurt um føðikyn, so vilja vit leggja dent á at tað kann vera sera problematiskt, og enbyfobiskt, at býta ikki-biner fólk upp eftir føðikyn. Ikki-biner fólk eru ikki-biner líkamikið hvat kyn bleiv tilskilað teimum við føðing! Hóast hetta, so halda vit at vit hava góðar orsøkir at spyrja um føðikyn, tí tað loyvir okkum at síggja hvussu nógv t.d. brúka fornøvn sum samsvarar við hvat samfelagið forvantar út frá teirra føðikyn, hvussu nógv brúka “mótsatt” fornøvn og hvussu nógv brúka onnur fornøvn. Spurningurin um føðikyn var sjálvandi valfríður.

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/age'}

::

::census-details{:groups='censusGroups'}

Úrskurður: :json-stat{filename='spurnakanning-2026/%group%/stats.json' item='size'} fólk.
Miðalaldurin er :json-stat{filename='spurnakanning-2026/%group%/stats.json' item='ageStats.avg'} ár,
medianurin er :json-stat{filename='spurnakanning-2026/%group%/stats.json' item='ageStats.median'} ár,
og standardfrávikið er :json-stat{filename='spurnakanning-2026/%group%/stats.json' item='ageStats.std'}.
:json-stat{filename='spurnakanning-2026/%group%/stats.json' item='ageStats.under_30'}% fólk undir 30,
og :json-stat{filename='spurnakanning-2026/%group%/stats.json' item='ageStats.adults'}% eru vaksin.

::

Vit vita ikki hvussu væl umboðandi úrslitini eru av øllum føroyskt talandi ikki-binerum fólkum (øll kenna jú ikki til fornøvn.fo), men aldursbýti samsvarar væl við [úrslitini](https://www.gendercensus.com/results/2025-worldwide/#meta) av tann enska spurnakanningina ["Gendur Census"](https://www.gendercensus.com/): tað eru mest ung fólk sum identifisera seg sum ikki-biner.

### Búsitandi

Næstan allir luttakararnar (:json-stat{:filename='current' item='location.í Føroyum'}%) búgva í Føroyum. Síðani :json-stat{:filename='current' item='location.í Danmark'}% í Danmark og :json-stat{:filename='current' item='location.uttanlands, men ikki í Danmark'}% uttanlands, men ikki í Danmark.

### Føðikyn

Ein yvurraskandi stórur partur av luttakararnum fyngu tilskilað kvinna við føðing (:json-stat{:filename='current' item='agab.kvinna'}%). Bert :json-stat{:filename='current' item='agab.maður'}% fyngu tilskilað maður við føðing og :json-stat{:filename='current' item='agab.annað (í landi har tað er møguligt)'}% annað (í landi har tað er møguligt).

### Løgfrøðiligt kyn (Question: this is not included in the report generation, why?)

Úrslitini her minna nógv um føðikyn, tó við eitt sindur meira sum hava annað løgfrøðiligt kyn enn kvinna ella maður.

- Annað: \:json-stat{:filename='current' item='legalGender.annað (í landi har tað er møguligt)'}%
- Kvinna: \:json-stat{:filename='current' item='legalGender.kvinna'}%
- Maður: \:json-stat{:filename='current' item='legalGender.maður'}%

## Fornøvn

::prose-alert{variant='info' .small}
:prose-icon{v='info-circle'} Í fylgjandi spurningunum var tað møguligt at velja meira enn eitt svar, og tí teljast prosentini upp í meira enn <span class="text-nowrap">eitt hundrað prosent</span>.
::

Vit vita væl at kynsnevtral fornøvn so sum tey/teirra er torført hjá fleiri at brúka (meira um [grundgevingar ímóti at brúka kynsnevtral fornøvn](#grundgevingar-ímótir-at-brúka-kynsnevtral-persónsfornøvn)) og tí er tað ei heldur yvurraskandi at ein stórur partur av ikki-biner fólk brúka biner fornøvn: :json-stat{:filename='spurnakanning-2026/agab_f/stats.json' item='pronounsAggr.samanlagt: binert'}% fyri fólk við kvinna sum føðikyn og :json-stat{:filename='spurnakanning-2026/agab_m/stats.json' item='pronounsAggr.samanlagt: binert'}% fyri fólk við maður sum føðikyn.

Tó brúka bara :json-stat{:filename=current item='pronounsAggr.samanlagt: bert binert'}% **altíð** biner fornøvn. :json-stat{:filename=current item='pronounsAggr.samanlagt: binert skiftandi'}% skifta millum hann/hansara og hon/hennara. **Heili :json-stat{:filename=current item='pronounsAggr.samanlagt: nevtralt'}% brúka neutral fornøvn!**

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/pronouns'}

::

Her er áhugavert at :json-stat{:filename='spurnakanning-2026/agab_m/stats.json' item='pronouns.tey/teirra - samsvarsbent í hvørkikyni í fleirtali'}% av AMAB brúka tey/teirra samsvarsbent í hvørkikyni í fleirtali men bara :json-stat{:filename='spurnakanning-2026/agab_f/stats.json' item='pronouns.tey/teirra - samsvarsbent í hvørkikyni í fleirtali'}% av AFAB. Hetta kann hugsast at vera orsakað av at bendingar í hvørkikyn í fleirtali er líka sum kvennkyn í eintali.

Yvirskipað so síggja vit at ikki-biner tilskilað kvinna við føðing hava ikki nøkur fornøvn tey dáma betur sum ein bólkur, meðan ein stórur partur av tey sum fyngu tilskilað maður við føðing dáma tey/teirra, samsvarsbent í hvørkikyni í fleirtali.

### Fornøvn á enskum

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/english'}

::

## Málfrøðiligt kyn

Tá vit gjørdu spurnakanningina samstarvaðu vit við málfrøðingar. Tey vildu eisini gjarna spyrja um hvørji kyn ikki-biner vilja at onnur skulu brúka, tá tey snakka beinleiðis við seg og hvørji kyn tey brúka um seg sjálvi.

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/gramGender'}

::

Her er kvennkyn tað mest brúka (:json-stat{:filename=current item='gramGender.kvennkyn'}%). Men aftur her, um vit býta eftir føðikyn, so brúka øll tilskilað maður við føðing kvennkyn, men bert :json-stat{:filename='spurnakanning-2026/agab_f/stats.json' item='gramGender.kvennkyn'}% av tey tilskilað kvinna við føðing.

## Systkin

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/sibling'}

::

## Foreldur

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/parent'}

::

## Forforeldur

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/grandparent'}

::

## Grundgevingar

### Grundgevingar ímótir at brúka kynsneutral persónsfornøvn

Í *spurnakanningini* spyrja vit luttakararnar hvussu tey *vilja* at fólk skulu umtala seg, sjálvt um tað ikki (altíð) er møguligt. Í hesum spurninginum var møguligt at velja fleiri møguleikar, so prosentini teljast ikki upp í 100%.

Umleið ein tíggjindapartur (:json-stat{:filename='current' item='obstacles.eg vil ikki brúka tílík fornøvn\. Eg havi tað fínt við normativum binerum fornøvnum'}%) siga seg hava tað fínt við normativum binerum fornøvnum. Men samstundis siga eisini bert **:json-stat{:filename='current' item='obstacles.einki, eg brúki tílík fornøvn'}% at tey ongar forðingar hava og tískil brúka kynsnevtral persónsfornøvn.**

Í millum allar ymsu forðringarnar fyri ikki at brúka kynsnevtral fornøvn, eru tað 4 orsøkir sum stinga út. **Tann mest vanligi er tann mest vanligi grundgevingin at tey vilja ikki alla tíðina greiða frá ella tosa um sítt kyn; soleiðis svaraðu meir enn helvtin av lutakkararnar (:json-stat{:filename='current' item='obstacles.eg orki ikki at greiða frá fornøvnunum alla tíðina; eg vil ikki alla tíðina tosa um mítt kyn'}%).** Her er okkara vón at Fornøvn.fo kann hjálpa við at gera tað lættari, um ikki óneygut, at greiða frá síni fornøvn.

Tann næst mest vanliga orsøkin er at fólk høvdu ikki brúkt tey fornøvnini alíkavæl (:json-stat{:filename='current' item='obstacles.fólkini rundan um meg høvdu ikki brúkt tey allíkavæl'}%).
Trið og fjórð mest vanligu orsøkinar eru óttan fyri stigmatisering grundað á at samfelagið heldur tað vera "skeivt" at tosa soleiðis (:json-stat{:filename='current' item='obstacles.eg óttist stigmatisering orsakað av, at tað er "skeivt" at tosa soleiðis á føroyskum'}%) og at tey óttast fyri transfobi/enbyfobi (:json-stat{:filename='current' item='obstacles.eg óttist fyri transfobi/enbyfobi'}%).

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/obstacles'}

::

### Grundgevingar fyri at brúka kynsneutral persónsfornøvn

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/reasons'}

::

## Nøvn

### Kyn navnið vanliga verður fatað sum

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/namesGender'}

::

samanlagt: binert - :json-stat{:filename='current' item='namesGenderAggr.samanlagt: binert'}%

### Valdað navn

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/names'}

::

- Givið: :json-stat{:filename='current' item='namesAggr.samanlagt: givið'}%
- Valt:  :json-stat{:filename='current' item='namesAggr.samanlagt: valt'}%

## Samleikamerkir

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/labelsGender'}

::

## Kynsskifti

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionAnswered'}

::

### Sosialt kynsskifti

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionSocial'}

::

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

\:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionSocialSentiment'}

::

### Løgfrøðliga navnabroyting

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionName'}

::

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

\:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionNameSentiment'}

::

### Løgfrøðiligt kynsskifti

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionMarker'}

::

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

\:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionMarkerSentiment'}

::

### Ikki-læknafrøðiligt kropsligt kynsskifti

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionPhysical'}

::

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

\:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionPhysicalSentiment'}

::

### Læknafrøðiligt kynsskifti við hormonviðgerð

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionHormonal'}

::

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

\:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionHormonalSentiment'}

::

### Læknafrøðiligt kynsskifti við skurðviðgerðum

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionSurgical'}

::

::census-details{:groups='censusComparisons' :keys='["by_location", "by_agab", "by_age"]' wide}

\:graph{source='/docs/fo/spurnakanning-2026/%group%/transitionSurgicalSentiment'}

::
