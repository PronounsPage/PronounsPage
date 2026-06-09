import { LoadScriptError } from '#shared/errors.ts';

const awaitLoadedClass = (node: Element): Promise<void> => {
    return new Promise((resolve) => {
        if (node.classList.contains('loaded')) {
            resolve();
        } else {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    const target = mutation.target as Element;
                    if (target.classList.contains('loaded')) {
                        observer.disconnect();
                        resolve();
                    }
                });
            });

            observer.observe(node, { attributes: true, attributeFilter: ['class'] });
        }
    });
};

export const loadScript = (name: string, src: string, nonce: string | undefined = undefined, target: string | undefined = undefined): Promise<void> => {
    if (!import.meta.client) {
        return Promise.resolve();
    }

    const existingScriptNode = document.querySelector(`script.${name}-script`);
    if (existingScriptNode) {
        return awaitLoadedClass(existingScriptNode);
    }

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.setAttribute('src', src);
        script.async = true;
        if (nonce) {
            script.setAttribute('nonce', nonce);
        }
        script.classList.add(`${name}-script`);
        // script.crossOrigin = 'true'; TODO proper fix (adding it breaks publift)
        script.addEventListener('load', () => {
            script.classList.add('loaded');
            resolve();
        });
        script.addEventListener('error', (event) => {
            script.classList.add('loaded'); // not really loaded, but let's stop other calls from waiting forever, see !493
            reject(new LoadScriptError(name, src, typeof event === 'string' ? event : event.type));
        });

        let targetNode = target ? document.querySelector(target) : null;
        targetNode = targetNode || document.body;

        targetNode.appendChild(script);
    });
};

export const loadStylesheet = (name: string, src: string): Promise<void> => {
    if (!import.meta.client) {
        return Promise.resolve();
    }

    const existingLinkNode = document.querySelector(`link.${name}-stylesheet`);
    if (existingLinkNode) {
        return awaitLoadedClass(existingLinkNode);
    }

    return new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.setAttribute('rel', 'stylesheet');
        link.setAttribute('href', src);
        link.classList.add(`${name}-stylesheet`);
        link.crossOrigin = 'true';
        link.addEventListener('load', () => {
            link.classList.add('loaded');
            resolve();
        });
        link.addEventListener('error', (event) => {
            link.classList.add('loaded'); // not really loaded, but let's stop other calls from waiting forever, see !493
            reject(new LoadScriptError(name, src, typeof event === 'string' ? event : event.type));
        });
        document.body.appendChild(link);
    });
};
