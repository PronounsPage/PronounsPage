<template>
    <section class="section-wide">
        <h3>
            <Icon v="people-carry" />
            <T>contact.contribute.header</T>
        </h3>
        <p>
            <T>contact.contribute.intro</T>
        </p>
        <div class="row small">
            <ContributeArea area="entries" icon="database" class="col-12 col-lg-4" />
            <ContributeArea area="translations" icon="language" class="col-12 col-lg-4" />
            <ContributeArea area="technical" icon="code-merge" class="col-12 col-lg-4" />
            <ContributeArea area="version" icon="globe-africa" class="col-12 col-lg-4" />
            <ContributeArea area="extend" icon="puzzle-piece" class="col-12 col-lg-4" />
            <ContributeArea area="content" icon="palette" class="col-12 col-lg-4" />
        </div>
    </section>
</template>
