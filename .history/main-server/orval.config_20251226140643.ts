import { defineConfig, Options } from 'orval';

const common: Partial<Options['output']> = {
  mode: 'single',
  client: 'zod',
  prettier: true,
};

export default defineConfig({
  map: {
    input: '../contracts/map-api.yaml',
    output: {
      target: './src/map/dto/schemas.ts',
      schemas: './src/map/dto/objects',
      ...common,
    },
  },
  course: {
    input: '../contracts/course-api.yaml',
    output: {
      target: './src/course/dto/schemas.ts',
      schemas: './src/course/dto/objects',
      ...common,
    },
  },

  learn: {
    input: '../contracts/learn-api.yaml',
    output: {
      target: './src/learn/dto/schemas.ts',
      schemas: './src/learn/dto/objects',
      ...common,
    },
  },

  test: {
    input: '../contracts/test-api.yaml',
    output: {
      target: './src/test/dto/schemas.ts',
      schemas: './src/test/dto/objects',
      ...common,
    },
  },
  project: {
    input: '../contracts/project-api.yaml',
    output: {
      target: './src/project/dto/schemas.ts',
      schemas: './src/project/dto/objects',
      ...common,
    },
  },
});
