import { execSync } from 'child_process';

export default async function globalSetup() {
  execSync('npx prisma db push --accept-data-loss', {
    cwd: process.cwd(),
    stdio: 'inherit',
  });
  execSync('npm run db:seed', {
    cwd: process.cwd(),
    stdio: 'inherit',
  });
  execSync('npx tsx e2e/reset-fixtures.ts', {
    cwd: process.cwd(),
    stdio: 'inherit',
  });
}
