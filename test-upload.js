import fetch from 'node-fetch';
import fs from 'fs';
import FormData from 'form-data';

const port = process.env.PORT || 3000;
const url = `http://localhost:${port}/api/parse-resume`;

const file = fs.createReadStream('./test-resume.pdf');
const form = new FormData();
form.append('resume', file);

console.log(`Sending request to ${url}...`);

try {
    const res = await fetch(url, {
        method: 'POST',
        body: form,
    });
    console.log('Status:', res.status);
    const json = await res.json();
    console.log('Response:', json);
} catch (err) {
    console.error('Fetch error:', err.message);
}
