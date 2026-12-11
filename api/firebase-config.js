// Vercel serverless function. These are public Firebase Web App settings,
// not Firebase service-account credentials.
export default function handler(request, response) {
    const config = {
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        projectId: process.env.FIREBASE_PROJECT_ID,
        appId: process.env.FIREBASE_APP_ID
    };
    const missing = Object.entries(config).filter(([, value]) => !value).map(([key]) => key);
    response.setHeader("Cache-Control", "no-store");
    if (missing.length) {
        return response.status(500).json({ error: "Firebase configuration is incomplete.", missing });
    }
    return response.status(200).json(config);
}
