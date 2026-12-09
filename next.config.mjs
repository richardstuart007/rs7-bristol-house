const config = {
  transpilePackages: ['rs7-shared'],
  serverExternalPackages: ['pg', '@neondatabase/serverless'],
  logging: {
    fetches: { fullUrl: false }
  }
}

export default config
