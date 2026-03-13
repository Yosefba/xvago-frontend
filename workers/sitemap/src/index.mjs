import { handleSitemapRequest } from './handler.mjs'

const sitemapWorker = {
  async fetch(request, env, ctx) {
    return handleSitemapRequest(request, env, ctx)
  },
}

export default sitemapWorker
