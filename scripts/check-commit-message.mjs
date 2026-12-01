const message = process.argv[2]?.trim() ?? '';
const conventionalCommit =
  /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: .+$/;

if (!conventionalCommit.test(message.split('\n')[0] ?? '')) {
  console.error('Usa Conventional Commits, por ejemplo: feat(upload): agrega drag and drop');
  process.exit(1);
}
