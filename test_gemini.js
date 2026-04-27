const CONFIG = {
    GEMINI_API_KEY: "AIzaSyANE3M42aTt55xDBrZax7adDGhN5aeIAWs"
};

async function testModel(version, model) {
    const API_URL = `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${CONFIG.GEMINI_API_KEY}`;
    console.log(`Testing ${version} with ${model}...`);
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Hi" }] }]
            })
        });
        const data = await response.json();
        if (response.ok) {
            console.log(`✅ Success with ${model} on ${version}`);
            return true;
        } else {
            console.log(`❌ Fail with ${model} on ${version}:`, data.error?.message);
            return false;
        }
    } catch (e) {
        console.log(`❌ Error with ${model} on ${version}:`, e.message);
        return false;
    }
}

// This would run in a browser or node with fetch
// Since I can't run this directly here and see output easily, I'll use run_command with node
