import 'dotenv/config'

import { z } from 'zod'

const configSchema = z.object({
  AZURE_OPENAI_ENDPOINT: z.url(),
  AZURE_OPENAI_API_KEY: z.string().min(1),
  AZURE_OPENAI_API_VERSION: z.string().min(1),
  AZURE_OPENAI_DEPLOYMENT: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(3000),
})

export const config = configSchema.parse(process.env)
