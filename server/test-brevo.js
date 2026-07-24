// using native fetch
import "dotenv/config";

async function testBrevo() {
    const apiKey = process.env.BREVO_API_KEY;
    const testEmail = process.env.SMTP_USER;

    console.log("Testing Brevo API...");
    console.log("API Key found:", apiKey ? `Yes (Starts with ${apiKey.substring(0, 10)}...)` : "NO!");
    
    if (!apiKey) {
        console.error("Please add BREVO_API_KEY to your server/.env file first!");
        return;
    }

    if (apiKey.includes('"') || apiKey.includes("'")) {
        console.warn("WARNING: Your API key contains quotes. Remove the quotes in your .env file!");
    }

    const payload = {
        sender: { name: "Test Script", email: testEmail },
        to: [{ email: testEmail }],
        subject: "Brevo API Test Successful!",
        htmlContent: "<p>If you receive this, the Brevo API key is perfectly valid!</p>"
    };

    try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': apiKey.trim(),
                'content-type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            console.log("✅ SUCCESS! The API Key is perfectly valid and the email was accepted.");
            console.log("If this works locally, but fails on Render, it means you pasted the key wrong in Render!");
        } else {
            const error = await response.json();
            console.error("❌ FAILED! Brevo rejected the key. Error:", error);
        }
    } catch (e) {
        console.error("Network error:", e);
    }
}

testBrevo();
