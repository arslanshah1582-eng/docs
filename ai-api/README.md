# AI API

An Express API that sends chat requests to Azure OpenAI.

## Setup

```bash
cd ai-api
npm install
cp .env.example .env
npm start
```

Set `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_API_VERSION`, and `AZURE_OPENAI_DEPLOYMENT` in `.env`.

## Endpoints

- `GET /health`
- `POST /v1/chat`

Example:

```bash
curl http://localhost:3000/v1/chat \
  -H "content-type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```
