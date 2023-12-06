<script>
    import spelling from "../plugins/spelling";
    import { escapeHtml } from '../src/helpers';
    import tinymarkdown from 'tinymarkdown';

    export default {
        mixins: [ spelling ],
        props: {
            text: { required: true },
            escape: { type: Boolean },
            markdown: { type: Boolean },
        },
        render(h) {
            let text = this.text || '';
            text = text.replace('<script', '');
            if (this.escape) {
                text = escapeHtml(text);
            }
            if (this.markdown) {
                text = tinymarkdown(text);
            }

            return h('span', {domProps: { innerHTML: this.handleSpelling(text) }});
        },
    }
</script>
