// load this module before other modules which require these global variables
import { loadSuml } from './loader.js';

global.config = loadSuml('config');
global.translations = loadSuml('translations');
