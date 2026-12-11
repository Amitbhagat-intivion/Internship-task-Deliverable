console.log('Start');
setTimeout(() => console.log('Timer'), 0);
Promise.resolve().then(() => console.log('Promise'));
console.log('End');

// Retry an async function when it fails.
async function retry(fn, attempts = 3) {
    for (let i = 1; i <= attempts; i++) {
        try {
            return await fn();
        } catch (error) {
            console.log('Attempt ' + i + ' failed');
            if (i === attempts) throw error;
        }
    }
}

let count = 0;
function fakeRequest() {
    count++;
    if (count < 3) return Promise.reject(new Error('Request failed'));
    return Promise.resolve('Request successful');
}

function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Timeout')), ms);
        promise.then(value => {
            clearTimeout(timer);
            resolve(value);
        }).catch(error => {
            clearTimeout(timer);
            reject(error);
        });
    });
}

function fakeApi(name) {
    return new Promise(resolve => {
        setTimeout(() => resolve(name), 1000);
    });
}

async function run() {
    try {
        console.log(await retry(fakeRequest));
        console.time('Sequential');
        console.log(await fakeApi('API 1'));
        console.log(await fakeApi('API 2'));
        console.log(await fakeApi('API 3'));
        console.timeEnd('Sequential');

        console.time('Parallel');
        console.log(await Promise.all([fakeApi('API 1'), fakeApi('API 2'), fakeApi('API 3')]));
        console.timeEnd('Parallel');

        console.log(await Promise.allSettled([Promise.resolve('OK'), Promise.reject('Failed')]));
        console.log(await withTimeout(fakeApi('Slow API'), 500));
    } catch (error) {
        console.log(error.message);
    }
}
run();
