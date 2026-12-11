export function groupBySource(leads) {
    const result = {};
    leads.forEach(lead => {
        if (!result[lead.source]) result[lead.source] = [];
        result[lead.source].push(lead);
    });
    return result;
}
export function countByStatus(leads) {
    return leads.reduce((counts, lead) => {
        counts[lead.status] = (counts[lead.status] || 0) + 1;
        return counts;
    }, {});
}
export function newestFirst(leads) {
    return [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export function findByEmail(leads, email) {
    return leads.find(lead => lead.email.toLowerCase() === email.toLowerCase());
}
export function uniqueSources(leads) {
    return [...new Set(leads.map(lead => lead.source))];
}
export function filterByStatus(leads, status) {
    return leads.filter(lead => lead.status === status);
}
export function searchByName(leads, name) {
    return leads.filter(lead => lead.name.toLowerCase().includes(name.toLowerCase()));
}
export function getNames(leads) {
    return leads.map(lead => lead.name);
}
export function hasEmail(leads, email) {
    return leads.some(lead => lead.email.toLowerCase() === email.toLowerCase());
}
export function countBySource(leads, source) {
    return leads.filter(lead => lead.source === source).length;
}
