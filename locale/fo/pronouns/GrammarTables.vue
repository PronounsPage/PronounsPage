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
                        <th>Hvørfall</th>
                        <th>Hvønnfall</th>
                        <th>Hvørjumfall</th>
                        <th>Hvørsfall</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><PronounsMorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_nominative" :counter="counter" /></td>
                        <td><PronounsMorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_accusative" :counter="counter" /></td>
                        <td><PronounsMorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_dative" :counter="counter" /></td>
                        <td><PronounsMorphemeWithPronunciation :pronoun="selectedPronoun" morpheme="pronoun_genitive" :counter="counter" /></td>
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
