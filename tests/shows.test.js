const {test}=require('node:test');
const assert=require('node:assert/strict');
const {michiganDate,validDate,upcomingShows,venueUrl}=require('../shows.js');
test('keeps today and future shows in order, excluding invalid and past dates',()=>{
    const input=[{date:'2027-02-03',venue:'Later'},{date:'2026-12-13',venue:'Past'},{date:'2026-12-14',venue:'Today'},{date:'2026-02-30',venue:'Invalid'},{date:'2027-02-01',venue:'Soon'}];
    assert.deepEqual(upcomingShows(input,'2026-12-14').map(x=>x.venue),['Today','Soon','Later']);
    assert.deepEqual(upcomingShows([],'2026-12-14'),[]);
    assert.equal(validDate('2026-02-30'),false);
});
test('uses Michigan date even around UTC midnight',()=>{
    assert.equal(michiganDate(new Date('2026-12-15T03:00:00Z')),'2026-12-14');
    assert.equal(michiganDate(new Date('2026-07-15T05:00:00Z')),'2026-07-15');
});
test('accepts only web URLs',()=>{
    assert.equal(venueUrl('javascript:alert(1)'),null);
    assert.equal(venueUrl('https://example.com'),'https://example.com/');
});
