const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post('/prenotazioni', (req, res) => {
  const { nome, email, checkin, checkout, ospiti, stanza } = req.body;

  if (!nome || !email || !checkin || !checkout || !ospiti || !stanza) {
    return res.status(400).send('Compila tutti i campi richiesti.');
  }

  if (new Date(checkout) <= new Date(checkin)) {
    return res.status(400).send('Il check-out deve essere successivo al check-in.');
  }

  const safeNome = escapeHtml(nome);
  const safeStanza = escapeHtml(stanza);
  const safeCheckin = escapeHtml(checkin);
  const safeCheckout = escapeHtml(checkout);

  res.send(`
    <!doctype html>
    <html lang="it">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Prenotazione ricevuta</title>
        <style>
          body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #eef2f7; font-family: Arial, sans-serif; color: #1f2937; }
          main { width: min(90%, 520px); padding: 28px; border-radius: 12px; background: white; box-shadow: 0 8px 24px rgba(31, 41, 55, 0.12); }
          a { color: #2563eb; }
        </style>
      </head>
      <body>
        <main>
          <h1>Prenotazione ricevuta</h1>
          <p>Grazie, ${safeNome}. La richiesta per una stanza ${safeStanza} dal ${safeCheckin} al ${safeCheckout} è stata registrata.</p>
          <a href="/">Torna al form</a>
        </main>
      </body>
    </html>
  `);
});

app.listen(port, () => {
  console.log(`Server avviato su http://localhost:${port}`);
});