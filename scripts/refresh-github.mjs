// Run with Node 24 to refresh the public snapshot used by the homepage.
import { writeFile } from 'node:fs/promises'
const user = 'synzcode'
async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'synz-portfolio' } })
  if (!r.ok) throw new Error(url + ' returned ' + r.status)
  return r.text()
}
const [html, account, activity] = await Promise.all([
  get('https://github.com/users/' + user + '/contributions'),
  get('https://api.github.com/users/' + user),
  get('https://api.github.com/users/' + user + '/events/public'),
])
const { public_repos: repos, followers, login, name } = JSON.parse(account)
const events = JSON.parse(activity)
  .filter((e) => ['PushEvent', 'WatchEvent', 'ForkEvent', 'PullRequestEvent'].includes(e.type))
  .slice(0, 6)
  .map((e) => ({ id: e.id, repo: e.repo.name, kind: e.type, date: e.created_at.slice(0, 10) }))
const days = {}
for (const [, date, level, n] of html.matchAll(
  /data-date="([\d-]+)"[^>]*data-level="(\d)"[^>]*><\/td>\s*<tool-tip [^>]+>(No|[\d,]+) contribution/g,
)) {
  days[date] = [n === 'No' ? 0 : Number(n.replaceAll(',', '')), Number(level)]
}
const dates = Object.keys(days).sort()
const expected = html.match(/([\d,]+)\s+contributions?\s+in the last year/i)?.[1]
if (
  dates.length < 360 ||
  dates.length > 373 ||
  dates.reduce((s, d) => s + days[d][0], 0) !== Number(expected?.replaceAll(',', ''))
)
  throw Error('Unexpected calendar format or contribution total. Keeping previous snapshot.')
await writeFile(
  new URL('../src/bento/bento-data.json', import.meta.url),
  JSON.stringify(
    {
      login,
      name,
      repos,
      followers,
      events,
      days: Object.fromEntries(dates.map((d) => [d, days[d]])),
    },
    null,
    1,
  ) + '\n',
)
console.log(login, dates.at(-1), expected)
