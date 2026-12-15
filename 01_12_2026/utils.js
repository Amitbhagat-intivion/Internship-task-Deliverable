// Collect all leads from the same source under one key.
export function groupBySource(leads) {
    const result = {};
    leads.forEach(lead => {
        if (!result[lead.source]) result[lead.source] = [];
        result[lead.source].push(lead);
    });
    return result;
}

// Count leads at each stage, starting a new count for each status.
export function countByStatus(leads) {
    return leads.reduce((counts, lead) => {
        counts[lead.status] = (counts[lead.status] || 0) + 1;
        return counts;
    }, {});
}

// YYYY-MM-DD dates sort alphabetically. Sort a copy to preserve the input order.
export function newestFirst(leads) {
    return [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Return the first matching lead, ignoring the case of the email address.
export function findByEmail(leads, email) {
    return leads.find(lead => lead.email.toLowerCase() === email.toLowerCase());
}

// A Set removes repeated sources while preserving their first appearance.
export function uniqueSources(leads) {
    return [...new Set(leads.map(lead => lead.source))];
}

// Keep only leads whose status matches the supplied value exactly.
export function filterByStatus(leads, status) {
    return leads.filter(lead => lead.status === status);
}

// A search can match part of a name in any letter case.
export function searchByName(leads, name) {
    return leads.filter(lead => lead.name.toLowerCase().includes(name.toLowerCase()));
}

// Keep the original order and include one name per lead, even when names repeat.
export function getNames(leads) {
    return leads.map(lead => lead.name);
}

// Stop at the first match when the caller only needs to know whether the email exists.
export function hasEmail(leads, email) {
    return leads.some(lead => lead.email.toLowerCase() === email.toLowerCase());
}

// Count leads for a single source, returning zero if none match.
export function countBySource(leads, source) {
    return leads.filter(lead => lead.source === source).length;
}
