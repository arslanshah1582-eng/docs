import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import { AzureOpenAI } from 'openai'
import { z } from 'zod'

import { config } from './config.js'

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['system', 'user', 'assistant']),
        content: z.string().min(1),
      }),
    )
    .min(1),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().positive().optional(),
})

const client = new AzureOpenAI({
  endpoint: config.AZURE_OPENAI_ENDPOINT,
  apiKey: config.AZURE_OPENAI_API_KEY,
  apiVersion: config.AZURE_OPENAI_API_VERSION,
})

export const app = express()

app.use(helmet())
app.use(express.json({ limit: '1mb' }))

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.post('/v1/chat', async (request, response, next) => {
  const parsed = chatRequestSchema.safeParse(request.body)

  if (!parsed.success) {
    response.status(400).json({
      error: 'Invalid request',
      details: parsed.error.flatten(),
    })
    return
  }

  try {
    const completion = await client.chat.completions.create({
      model: config.AZURE_OPENAI_DEPLOYMENT,
      messages: parsed.data.messages,
      temperature: parsed.data.temperature,
      max_completion_tokens: parsed.data.maxTokens,
    })

    response.json({
      id: completion.id,
      message: completion.choices[0]?.message,
      usage: completion.usage,
    })
  } catch (error) {
    next(error)
  }
})

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const status = typeof error === 'object' && error !== null && 'status' in error ? 502 : 500

  response.status(status).json({
    error: status === 502 ? 'Azure OpenAI request failed' : 'Internal server error',
  })
}

app.use(errorHandler)
