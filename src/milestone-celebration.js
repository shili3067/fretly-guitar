export const milestoneCelebrated = 'fretly:milestone-celebrated';

export async function celebrateMilestone(hours) {
  if (await window.fretlyDesktop.claimMilestone(hours)) {
    window.dispatchEvent(new CustomEvent(milestoneCelebrated, { detail: hours }));
  }
}
