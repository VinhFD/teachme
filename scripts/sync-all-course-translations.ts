import { syncAllCourseTranslations } from '../lib/course-translations/sync';

async function main() {
  console.log('Syncing course translations (en ↔ vi)...');
  const result = await syncAllCourseTranslations();
  console.log(
    `Done: ${result.succeeded}/${result.total} succeeded, ${result.failed} failed.`
  );
  if (result.errors.length > 0) {
    console.error('Errors:', result.errors.slice(0, 10));
  }
  process.exit(result.failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
