import { QS } from '../stores/state.js';
import { Prof } from '../components/profile/profile.js';

export const qadd = (k, n = 1) => { QS[k] += n; Prof.log(k, n); };
