import { defineConfig, Options } from 'orval';

const common: Partial<Options['output']> = {
  mode: 'single',
  client: 'zod',
  prettier: true,
};

export default defineConfig({
  sport: {
    input: '../contracts/sport-api.yaml',
    output: {
      target: './src/sport/dto/schemas.ts',
      schemas: './src/match/dto/objects',
      ...common,
    },
  },
});
