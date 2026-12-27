import 'dotenv/config';

const required = ['BASE_URL', 'API_URL', 'USER_EMAIL', 'USER_PASSWORD'];
for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Environment variable: ${name} is missing`);
  }
}

export const env = {
  baseURL: process.env.BASE_URL,
  apiURL: process.env.API_URL,
  userEmail: process.env.USER_EMAIL,
  userPassword: process.env.USER_PASSWORD,
};
