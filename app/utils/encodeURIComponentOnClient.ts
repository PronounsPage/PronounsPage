export default import.meta.client ? encodeURIComponent : (component: string) => component;
