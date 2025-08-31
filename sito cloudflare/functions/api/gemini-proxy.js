// functions/api/gemini-proxy.js

// Cloudflare Pages Functions non usano `require`. Invece, usano `import`.
import { GoogleGenerativeAI } from '@google/generative-ai';

// Il gestore della richiesta è la funzione `onRequest`
export const onRequest = async (context) => {
  // Solo le richieste POST sono permesse
  if (context.request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  // Estrai il prompt dal corpo della richiesta
  const body = await context.request.json();
  const prompt = body.prompt;

  // Recupera la chiave API in modo sicuro dalle variabili d'ambiente di Cloudflare
  const apiKey = context.env.GEMINI_API_KEY;

  if (!apiKey) {
    return new Response('API key non configurata.', { status: 500 });
  }

  try {
    // Inizializza l'API con la chiave
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-preview-05-20" });

    // Genera il contenuto
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Restituisce la risposta al client
    return new Response(JSON.stringify({ text }), {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error("Errore della funzione Cloudflare:", error);
    return new Response(JSON.stringify({ error: "Errore interno del server" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
