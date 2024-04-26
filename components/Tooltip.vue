<template>
    <span
        ref="reference"
        :title="text"
        :aria-label="text"
        @mouseenter="show"
        @mouseleave="hide"
        @touchstart="visible ? hide() : show()"
    ><slot></slot><span
        v-if="visible"
        ref="floating"
        class="tooltip-content bg-dark text-white px-2 py-1 rounded"
        :style="floatingStyles"
    >{{ text }}<span ref="arrow" class="tooltip-arrow bg-dark text-white" :style="arrowStyles"></span></span></span>
</template>

<script lang="ts">
import Vue from 'vue';
import { arrow, autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
import type { ComputePositionReturn } from '@floating-ui/dom';
import type { CSSProperties } from 'vue/types/jsx';

const getDPR = (element: Element): number => {
    if (typeof window === 'undefined') {
        return 1;
    }
    const win = element.ownerDocument.defaultView || window;
    return win.devicePixelRatio || 1;
};

const roundByDPR = (element: Element, value: number): number => {
    const dpr = getDPR(element);
    return Math.round(value * dpr) / dpr;
};

const remToPx = (valueInRem: number): number => {
    return valueInRem * parseFloat(getComputedStyle(document.documentElement).fontSize);
};

interface TooltipData {
    visible: boolean;
    position: ComputePositionReturn | null;
    cleanup: (() => void) | null;
}

interface TooltipRefs {
    reference: HTMLSpanElement | undefined;
    floating: HTMLSpanElement | undefined;
    arrow: HTMLSpanElement | undefined;
}

export default Vue.extend({
    props: {
        text: { required: true, type: String },
    },
    data(): TooltipData {
        return {
            visible: false,
            position: null,
            cleanup: null,
        };
    },
    computed: {
        $tRefs(): TooltipRefs {
            return this.$refs as unknown as TooltipRefs;
        },
        floatingStyles(): CSSProperties | undefined {
            if (!this.position || !this.$tRefs.floating) {
                return;
            }
            const xVal = roundByDPR(this.$tRefs.floating, this.position.x);
            const yVal = roundByDPR(this.$tRefs.floating, this.position.y);
            return {
                transform: `translate(${xVal}px, ${yVal}px)`,
                ...getDPR(this.$tRefs.floating) >= 1.5 && {
                    willChange: 'transform',
                },
            };
        },
        arrowStyles(): CSSProperties | undefined {
            if (!this.position) {
                return;
            }

            const arrowData = this.position.middlewareData.arrow;

            const staticSite = {
                top: 'bottom',
                right: 'left',
                bottom: 'top',
                left: 'right',
            }[this.position.placement.split('-')[0]]!;

            return {
                left: typeof arrowData?.x === 'number' ? `${arrowData.x}px` : '',
                top: typeof arrowData?.y === 'number' ? `${arrowData.y}px` : '',
                [staticSite]: '-0.25rem',
            };
        },
    },
    beforeDestroy() {
        this.hide();
    },
    methods: {
        async show() {
            this.visible = true;
            // floating element will be rendered on next tick
            await this.$nextTick();
            if (!this.$tRefs.reference || !this.$tRefs.floating) {
                return;
            }
            // remove title from reference element to prevent a double tooltip
            this.$tRefs.reference.removeAttribute('title');
            this.cleanup = autoUpdate(this.$tRefs.reference, this.$tRefs.floating, () => this.update());
        },
        hide() {
            this.visible = false;
            if (this.cleanup) {
                this.cleanup();
                this.cleanup = null;
            }
        },
        async update() {
            if (!this.$tRefs.reference || !this.$tRefs.floating || !this.$tRefs.arrow) {
                return;
            }
            this.position = await computePosition(this.$tRefs.reference, this.$tRefs.floating, {
                middleware: [offset(remToPx(0.25)), flip(), shift(), arrow({ element: this.$tRefs.arrow })],
                placement: 'top',
            });
        },
    },

});
</script>

<style lang="scss">
.tooltip-content {
    position: absolute;
    top: 0;
    left: 0;
    font-weight: normal;
    font-style: normal;
    font-size: .85rem;
}
.tooltip-arrow {
    position: absolute;
    width: 0.5rem;
    height: 0.5rem;
    transform: rotate(45deg);
}
</style>
