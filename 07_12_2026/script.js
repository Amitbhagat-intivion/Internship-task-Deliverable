// Synchronous logs run first. The promise callback runs before the zero-delay timer.
console.log('Start');
setTimeout(() => console.log('Timer'), 0);
Promise.resolve().then(() => console.log('Promise'));
console.log('End');

// Return the first successful result or rethrow the error from the last attempt.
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

// Simulate two failed requests so the third attempt demonstrates recovery.
let count = 0;
function fakeRequest() {
    count++;
    if (count < 3) return Promise.reject(new Error('Request failed'));
    return Promise.resolve('Request successful');
}

// Reject if the deadline passes first. The original request can still finish later.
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

// Give each simulated API call the same delay to make the timing comparison clear.
function fakeApi(name) {
    return new Promise(resolve => {
        setTimeout(() => resolve(name), 1000);
    });
}

async function run() {
    try {
        console.log(await retry(fakeRequest));

        // Awaiting each call in turn adds their individual delays together.
        console.time('Sequential');
        console.log(await fakeApi('API 1'));
        console.log(await fakeApi('API 2'));
        console.log(await fakeApi('API 3'));
        console.timeEnd('Sequential');

        // Start all three calls together and collect results in the original order.
        console.time('Parallel');
        console.log(await Promise.all([fakeApi('API 1'), fakeApi('API 2'), fakeApi('API 3')]));
        console.timeEnd('Parallel');

        // allSettled reports both outcomes even when one promise rejects.
        console.log(await Promise.allSettled([Promise.resolve('OK'), Promise.reject('Failed')]));

        // The half-second deadline deliberately expires before the one-second response.
        console.log(await withTimeout(fakeApi('Slow API'), 500));
    } catch (error) {
        console.log(error.message);
    }
}
run();
