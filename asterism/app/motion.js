// motion.js - reduced motion in the places: the device's setting or the app's
// own (Profile), as everywhere else in the app. ?rm=1 asks for it in a test.
import { isReduced } from "../../motion.js";

export const prefersReducedMotion = () => new URLSearchParams(location.search).has("rm") || isReduced();
