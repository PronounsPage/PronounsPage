<template>
    <div>
        <div v-if="$route.query.error" class="container pt-md-4">
            <div class="alert alert-danger">
                <Icon v="heart-broken" />
                <T>user.login.oauthError</T>
            </div>
        </div>
        <Homepage v-if="$config.header" />
        <SelectVersion v-else />
    </div>
</template>

<script>
import Homepage from '../routes/homepage.vue';
import SelectVersion from '../routes/select.vue';

export default {
    components: { Homepage, SelectVersion },
};
</script>
