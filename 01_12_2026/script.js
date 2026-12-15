import { leads } from './data.js';
import * as utils from './utils.js';

// Run each helper on the same set of leads so the results are easy to compare.
const results = {
    groupBySource: utils.groupBySource(leads),
    countByStatus: utils.countByStatus(leads),
    newestFirst: utils.newestFirst(leads),
    findByEmail: utils.findByEmail(leads, 'rahul@example.com'),
    uniqueSources: utils.uniqueSources(leads),
    filterByStatus: utils.filterByStatus(leads, 'New'),
    searchByName: utils.searchByName(leads, 'priya'),
    getNames: utils.getNames(leads),
    hasEmail: utils.hasEmail(leads, 'amit@example.com'),
    countBySource: utils.countBySource(leads, 'Website')
};

// Keep the object available in the console and display formatted JSON on the page.
console.log(results);
document.getElementById('output').textContent = JSON.stringify(results, null, 2);
