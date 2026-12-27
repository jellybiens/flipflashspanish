// Only there to try the player with. Not one of the tunes to choose from.
// A part is an instrument and its notes: 'D5:1' lasts one beat, '-:1' is a rest.
const arp = (a, b, c) => `${a}:.5 ${b}:.5 ${c}:.5 ${b}:.5 `.repeat(2);
export const TEST_TUNE = {
  id: 'TEST', name: 'Test tune', bpm: 112, beats: 32,
  parts: [
    { o: { w: 'tri', a: 0.025, r: 0.06, vib: [5, 0.006] }, v: 0.3, hold: 0.95, dec: 1.4, notes: 'D5:1 F5:.5 E5:.5 D5:1 A4:1 C5:1 E5:.5 D5:.5 C5:1 G4:1 A4:.5 B4:.5 C5:.5 D5:.5 E5:1 C5:1 D5:2 A4:1 -:1 F5:1 A5:.5 G5:.5 F5:1 D5:1 E5:1 G5:.5 F5:.5 E5:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 G4:1 A4:1 D5:3 -:1' },
    { o: { duty: 0.2, lp: [2200, 700] }, v: 0.1, hold: 2.2, dec: 0.22, notes: arp('D4', 'F4', 'A4') + arp('C4', 'E4', 'G4') + arp('A3', 'C4', 'E4') + arp('D4', 'F4', 'A4') + arp('D4', 'F4', 'A4') + arp('C4', 'E4', 'G4') + arp('G3', 'B3', 'D4') + arp('D4', 'F4', 'A4') },
    { o: { w: 'tri' }, v: 0.24, hold: 1, dec: 0.5, notes: 'D3:2 A2:2 C3:2 G2:2 A2:2 E3:2 D3:2 A2:2 D3:2 F3:2 C3:2 G2:2 G2:2 A2:2 D3:2 D3:2' },
  ],
  drums: { v: 0.22, bar: 4, low: [0, 2.5], high: [1, 3] },
};
