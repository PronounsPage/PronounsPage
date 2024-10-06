<template>
    <section>
        <h2 class="h4">
            <Icon v="spell-check" />
            <T>pronouns.grammarTable</T><T>quotation.colon</T>
        </h2>

        <div class="table-responsive">
            <table class="table table-sm">
                <thead>
                    <tr>
                        <th>Nominativo</th>
                        <th>Dativo</th>
                        <th>Accusativo</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_n" :counter="counter" /></td>
                        <td><MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_d" :counter="counter" /></td>
                        <td><MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_a" :counter="counter" /></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="table-responsive">
            <table class="table table-sm">
                <thead>
                    <tr>
                        <th>Accordi finali (sing. / plur.)</th>
                        <th>Accordi per i possessivi di 1a pers. (sing. / plur.)</th>
                        <th>Accordi per i possessivi di 2a/3a pers. (sing. / plur.)</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="inflection" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_inflection" :counter="counter" />
                        </td>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="possessive_m" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_possessive_m" :counter="counter" />
                        </td>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="possessive" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_possessive" :counter="counter" />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="table-responsive">
            <table class="table table-sm">
                <thead>
                    <tr>
                        <th>Articolo determinativo sing. (come "il" / come "lo")</th>
                        <th>Articolo determinativo plur. (come "i" / come "gli")</th>
                        <th>Articolo indeterminativo (seguito da consonante / seguito da vocale o h muta)</th>
                        <th>Preposizioni articolate sing. (come "del" / come "dello")</th>
                        <th>Preposizioni articolate plur. (come "dei" / come "degli")</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="article" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="article_v" :counter="counter" />
                        </td>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_article" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_article_v" :counter="counter" />
                        </td>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="indefinite_article" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="indefinite_article_v" :counter="counter" />
                        </td>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="articled_preposition" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="articled_preposition_v" :counter="counter" />
                        </td>
                        <td>
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_articled_prep" :counter="counter" /> /
                            <MorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="plural_articled_prep_v" :counter="counter" />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
</template>

<script>
export default {
    props: {
        selectedPronoun: { required: true },
        counter: { required: true },
    },
};
</script>
