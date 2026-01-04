import { defineConfig, Options } from 'orval';

const common: Partial<Options['output']> = {
  mode: 'single',
  client: 'zod',
  prettier: true,
};

export default defineConfig({
  sport: {
    input: '../contracts/match-api.yaml',
    output: {
      target: './src/match/dto/schemas.ts',
      schemas: './src/match/dto/objects',
      ...common,
    },
  },
});
