// Show dates are local Michigan dates, including the entire day of the show.
function michiganDate(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', {timeZone:'America/Detroit',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const p = Object.fromEntries(parts.map(({type,value})=>[type,value]));
    return p.year+'-'+p.month+'-'+p.day;
}
function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const d = new Date(value+'T00:00:00Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0,10) === value;
}
function upcomingShows(shows, today = michiganDate()) {
    if (!Array.isArray(shows)) throw new TypeError('Expected an array of shows');
    return shows.filter(s=>s && validDate(s.date) && s.date >= today && typeof s.venue === 'string' && s.venue.trim()).sort((a,b)=>a.date.localeCompare(b.date));
}
function venueUrl(value) {
    try { const url = new URL(value); return ['https:','http:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}
async function renderShows() {
    const empty = document.getElementById('shows-empty');
    const list = document.getElementById('show-list');
    try {
        const response = await fetch('shows.json',{cache:'no-cache'});
        if (!response.ok) throw new Error('Could not load dates');
        const shows = upcomingShows(await response.json());
        if (!shows.length) return;
        const fmt = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
        for (const show of shows) {
            const card = document.createElement('li');
            card.className='show-card';
            const date=document.createElement('time');
            date.dateTime=show.date;
            date.textContent=fmt.format(new Date(show.date+'T00:00:00Z'));
            const info=document.createElement('div');
            const link=venueUrl(show.url);
            const name=document.createElement(link?'a':'strong');
            name.textContent=show.venue;
            if(link) {name.href=link;name.target='_blank';name.rel='noopener noreferrer';}
            info.append(name);
            const description=document.createElement('p');
            description.textContent=[show.location,show.time,show.description].filter(v=>typeof v==='string' && v.trim()).join(' · ');
            if(description.textContent) info.append(description);
            card.append(date,info);list.append(card);
        }
        empty.hidden=true;list.hidden=false;
    } catch {
        empty.querySelector('strong').textContent='Show dates are temporarily unavailable.';
    }
}
if(typeof module !== 'undefined' && module.exports) module.exports={michiganDate,validDate,upcomingShows,venueUrl};
if(typeof document !== 'undefined') renderShows();
