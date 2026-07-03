const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'DASHBOARD_URL'];

function validateEnv() {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

export default validateEnv;