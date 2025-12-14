import { defineConfig } from 'orval';

export default defineConfig({
  ned: {
    input: {
      target: 'https://api.ned.nl/v1/docs.json?spec_version=3',
    },
    output: {
      mode: 'tags-split',
      target: './src/api/ned.ts',
      client: 'react-query',
      httpClient: 'fetch',
      baseUrl: 'https://api.ned.nl',
      override: {
        mutator: {
          path: './src/lib/fetcher.ts',
          name: 'customFetcher',
        },
        query: {
          useQuery: true,
        },
      },
    },
  },
});
