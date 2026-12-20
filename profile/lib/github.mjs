// Fetches the public data the cards need and reduces it to a small snapshot.
// Private repositories are never written to the snapshot.

const API = 'https://api.github.com/graphql';

async function graphql(token, query, variables = {}) {
  const response = await fetch(API, {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-cards' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json();
  if (!response.ok || json.errors) throw new Error('GitHub API: ' + JSON.stringify(json.errors ?? json));
  return json.data;
}

const USER_QUERY = `query($login:String!){
  user(login:$login){
    createdAt
    followers{totalCount}
    pullRequests{totalCount}
    merged: pullRequests(states:MERGED){totalCount}
    issues{totalCount}
    repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:100,orderBy:{field:PUSHED_AT,direction:DESC}){
      totalCount
      nodes{
        name description url homepageUrl stargazerCount forkCount pushedAt createdAt isArchived
        primaryLanguage{name color}
        languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}
      }
    }
    contributionsCollection{
      contributionYears
      totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions totalIssueContributions
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
    }
  }
}`;

function yearQuery(years) {
  const parts = years.map(
    (y) => `y${y}: contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}`,
  );
  return `query($login:String!){user(login:$login){${parts.join(' ')}}}`;
}

export async function fetchGitHub(login, token) {
  const { user } = await graphql(token, USER_QUERY, { login });
  const years = user.contributionsCollection.contributionYears;
  const yearly = (await graphql(token, yearQuery(years), { login })).user;

  const days = new Map();
  const perYear = {};
  for (const y of years) {
    const calendar = yearly['y' + y].contributionCalendar;
    perYear[y] = calendar.totalContributions;
    for (const week of calendar.weeks) for (const d of week.contributionDays) days.set(d.date, d.contributionCount);
  }

  const collection = user.contributionsCollection;
  return {
    fetchedAt: new Date().toISOString(),
    login,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    pullRequests: user.pullRequests.totalCount,
    mergedPullRequests: user.merged.totalCount,
    issues: user.issues.totalCount,
    publicRepos: user.repositories.totalCount,
    lastYear: {
      total: collection.contributionCalendar.totalContributions,
      commits: collection.totalCommitContributions,
      pullRequests: collection.totalPullRequestContributions,
      reviews: collection.totalPullRequestReviewContributions,
      issues: collection.totalIssueContributions,
      weeks: collection.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])),
    },
    perYear,
    days: [...days.entries()].sort(([a], [b]) => a.localeCompare(b)),
    repos: user.repositories.nodes.map((r) => ({
      name: r.name,
      description: r.description,
      url: r.url,
      homepage: r.homepageUrl || null,
      stars: r.stargazerCount,
      forks: r.forkCount,
      pushedAt: r.pushedAt,
      createdAt: r.createdAt,
      archived: r.isArchived,
      language: r.primaryLanguage?.name ?? null,
      languages: r.languages.edges.map((e) => [e.node.name, e.size, e.node.color]),
    })),
  };
}
