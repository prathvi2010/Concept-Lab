function trialKey(userId) {
  return `conceptlab:projectile-trial:${userId ?? 'guest'}`;
}

function validAngle(angle) {
  return Number.isInteger(angle) && angle >= 5 && angle <= 85;
}

export function readProjectileTrial(userId) {
  try {
    const trial = JSON.parse(window.localStorage.getItem(trialKey(userId)));
    if (validAngle(trial?.angle) && (trial.previousAngle === undefined || validAngle(trial.previousAngle))) {
      return trial;
    }
  } catch {
    // A blocked storage feature should not prevent users from opening the lab.
  }
  return null;
}

export function saveProjectileTrial(userId, trial) {
  try {
    window.localStorage.setItem(trialKey(userId), JSON.stringify(trial));
  } catch {
    // The experiment still works if this browser cannot save progress.
  }
}
