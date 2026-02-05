<template>
    <details class="border mb-3">
        <summary class="bg-light p-3">
            <MDCSlot unwrap="p" />
        </summary>
        <div class="border-top p-3 bg-white">
            <slot name="content"></slot>
        </div>
    </details>
</template>
