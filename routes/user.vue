<template>
    <Page>
        <h2>
            <Icon v="user"/>
            <T>user.headerLong</T>
        </h2>

        <Account v-if="$user()"/>
        <MfaValidation v-else-if="preToken"/>
        <Login v-else/>

        <!-- <Separator icon="users"/> -->
        <AccountSwitch class="my-5" helper :minimumCount="$user() ? 0 : 1"/>
    </Page>
</template>

<script>
    import { head } from "../src/helpers.js";
    import {mapState} from "vuex";

    export default {
        computed: {
            ...mapState([
                'preToken',
            ]),
        },
        head() {
            return head({
                title: this.$t('user.headerLong'),
            });
        },
    }
</script>
