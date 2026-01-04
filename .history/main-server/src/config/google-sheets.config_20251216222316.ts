import { registerAs } from '@nestjs/config';

export  registerAs('google', () => ({
  google: {
    privateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
  },
}));
