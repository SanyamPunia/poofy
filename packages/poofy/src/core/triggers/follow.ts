import { overTarget } from "./move";

/**
 * Stays live from the first move over the target until the pointer leaves,
 * through any pause. Followers run on it. Touch never starts it.
 */
export const follow = overTarget("follow");
