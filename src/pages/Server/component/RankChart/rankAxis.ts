// From the best rank of the period to the worst one, with some room on both sides.
// Rank 1 is the limit, so a server that is always first has its line at the top.
// Every bound and tick is a whole number
export function rankAxis(ranks: number[]): { domain: [number, number]; ticks: number[] } {
    const best = Math.min(...ranks);
    const worst = Math.max(...ranks);
    const room = Math.max(1, Math.ceil((worst - best) * 0.1));
    const top = Math.max(1, best - room);
    const bottom = worst + room;

    const rough = (bottom - top) / 5;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = Math.max(1, [1, 2, 5, 10].find((m) => m * power >= rough)! * power);
    const ticks = top === 1 && step > 1 ? [1] : [];
    for (let tick = Math.ceil(top / step) * step; tick <= bottom; tick += step) ticks.push(tick);
    return { domain: [top, bottom], ticks };
}
