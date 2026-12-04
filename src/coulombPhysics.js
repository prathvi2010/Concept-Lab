const COULOMB_MN = 8.9875517923; // k converted for μC, m and mN.

export function coulombForce({ left, right, distance }) {
  return COULOMB_MN * left * right / distance ** 2;
}

export function forceDirection(signedForce) {
  return signedForce > 0 ? 'Repulsion' : signedForce < 0 ? 'Attraction' : 'Zero force';
}
