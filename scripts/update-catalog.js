const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { isDeepStrictEqual } = require('node:util');
const { runInNewContext } = require('node:vm');

const catalogPath = 'vehicle-catalog.js';
const branch = 'automation/update-vehicle-catalog';
const baseBranch = process.env.GITHUB_REF_NAME;
const repository = process.env.GITHUB_REPOSITORY;
const pulls = `repos/${repository}/pulls`;
const ci = `repos/${repository}/actions/workflows/ci.yml`;

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function api(endpoint, method, fields) {
  const args = Object.entries(fields).flatMap(([name, value]) => ['-f', `${name}=${value}`]);
  return execFileSync('gh', ['api', endpoint, '--method', method, ...args], { encoding: 'utf8' });
}

function readCatalog(script) {
  return structuredClone(runInNewContext(`${script}\nglobalThis.EVChargeTimeCatalog`));
}

function sameVehicles(first, second) {
  const byId = (left, right) => left.id.localeCompare(right.id);
  return isDeepStrictEqual(first.vehicles.toSorted(byId), second.vehicles.toSorted(byId));
}

function pushCatalog(title, previousHead) {
  git('add', '--', catalogPath);
  const tree = git('write-tree');
  // Start with the current main tree and keep the previous bot tip in the history.
  const parents = ['-p', 'HEAD'];
  if (previousHead && git('merge-base', 'HEAD', previousHead) !== previousHead) {
    parents.push('-p', previousHead);
  }
  const head = git(
    '-c', 'user.name=github-actions[bot]',
    '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit-tree', tree, ...parents, '-m', title
  );
  git(
    '-c', 'credential.helper=',
    '-c', 'credential.helper=!gh auth git-credential',
    'push', 'origin', `${head}:refs/heads/${branch}`
  );
  return head;
}

function updateCatalog() {
  if (!repository || !baseBranch) {
    throw new Error('GITHUB_REPOSITORY and GITHUB_REF_NAME are required.');
  }

  const latest = readCatalog(readFileSync(catalogPath, 'utf8'));
  const current = readCatalog(git('show', `HEAD:${catalogPath}`));
  if (sameVehicles(latest, current)) {
    console.log('The vehicle catalog is already up to date.');
    return;
  }

  const previousHead = git('branch', '--remotes', '--list', `origin/${branch}`, '--format=%(objectname)');
  const previous = previousHead && readCatalog(git('show', `${previousHead}:${catalogPath}`));
  const sameAsPrevious = previous && sameVehicles(latest, previous);
  const version = sameAsPrevious ? previous.sourceVersion : latest.sourceVersion;
  const title = `Update vehicle catalog to OpenEV Data ${version}`;
  const release = `https://github.com/open-ev-data/open-ev-data-dataset/releases/tag/${encodeURIComponent(version)}`;
  const body = `Regenerates the vehicle catalog with OpenEV Data [${version}](${release}).`;
  const head = sameAsPrevious ? previousHead : pushCatalog(title, previousHead);

  const owner = repository.split('/')[0];
  const [pr] = JSON.parse(api(pulls, 'GET', {
    state: 'open', base: baseBranch, head: `${owner}:${branch}`,
  }));
  if (!pr) {
    api(pulls, 'POST', { base: baseBranch, head: branch, title, body });
  } else if (pr.title !== title || pr.body !== body) {
    api(`${pulls}/${pr.number}`, 'PATCH', { title, body });
  }

  // Pull requests created with GITHUB_TOKEN can require approval to run CI.
  const { workflow_runs: runs } = JSON.parse(api(`${ci}/runs`, 'GET', {
    branch, event: 'workflow_dispatch', head_sha: head,
  }));
  if (!runs.some(run => run.conclusion === null || run.conclusion === 'success')) {
    api(`${ci}/dispatches`, 'POST', { ref: branch });
  }
  console.log(`${title} (${head}).`);
}

updateCatalog();
