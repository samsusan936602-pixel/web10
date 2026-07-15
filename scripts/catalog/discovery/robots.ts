export type RobotsRule = {
  allow: boolean;
  path: string;
};

export type RobotsPolicy = {
  rules: RobotsRule[];
  crawlDelayMs: number | null;
  sitemapUrls: string[];
};

type RobotsGroup = {
  userAgents: string[];
  rules: RobotsRule[];
  crawlDelayMs: number | null;
  hasDirectives: boolean;
};

function newGroup(): RobotsGroup {
  return {
    userAgents: [],
    rules: [],
    crawlDelayMs: null,
    hasDirectives: false,
  };
}

export function parseRobots(text: string, userAgent: string): RobotsPolicy {
  const groups: RobotsGroup[] = [];
  const sitemapUrls: string[] = [];
  let group = newGroup();

  for (const rawLine of text.split(/\r?\n/gu)) {
    const line = rawLine.replace(/\s*#.*$/u, "").trim();
    if (!line) continue;

    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const field = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (field === "sitemap") {
      if (value) sitemapUrls.push(value);
      continue;
    }

    if (field === "user-agent") {
      if (group.hasDirectives) {
        groups.push(group);
        group = newGroup();
      }
      if (value) group.userAgents.push(value.toLowerCase());
      continue;
    }

    if (group.userAgents.length === 0) continue;
    if (field === "allow" || field === "disallow") {
      group.hasDirectives = true;
      if (field === "allow" || value !== "") {
        group.rules.push({ allow: field === "allow", path: value });
      }
      continue;
    }

    if (field === "crawl-delay") {
      group.hasDirectives = true;
      const seconds = Number(value);
      if (Number.isFinite(seconds) && seconds >= 0) {
        group.crawlDelayMs = Math.ceil(seconds * 1_000);
      }
    }
  }

  if (group.userAgents.length > 0) groups.push(group);

  const normalizedAgent = userAgent.toLowerCase();
  const matches = groups.flatMap((candidate) =>
    candidate.userAgents
      .filter((agent) => agent === "*" || normalizedAgent.includes(agent))
      .map((agent) => ({
        candidate,
        specificity: agent === "*" ? 0 : agent.length,
      })),
  );
  const specificity = Math.max(
    -1,
    ...matches.map((match) => match.specificity),
  );
  const selected = matches
    .filter((match) => match.specificity === specificity)
    .map((match) => match.candidate);

  return {
    rules: selected.flatMap((candidate) => candidate.rules),
    crawlDelayMs: selected.reduce<number | null>((largest, candidate) => {
      if (candidate.crawlDelayMs === null) return largest;
      return Math.max(largest ?? 0, candidate.crawlDelayMs);
    }, null),
    sitemapUrls: [...new Set(sitemapUrls)].sort(),
  };
}

function robotsRuleMatches(rule: RobotsRule, url: URL) {
  if (rule.path === "") return false;
  const target = rule.path.includes("?")
    ? `${url.pathname}${url.search}`
    : url.pathname;
  const terminal = rule.path.endsWith("$");
  const rawPattern = terminal ? rule.path.slice(0, -1) : rule.path;
  const escaped = rawPattern
    .replace(/[.+?^${}()|[\]\\]/gu, "\\$&")
    .replaceAll("*", ".*");
  const expression = new RegExp(`^${escaped}${terminal ? "$" : ""}`, "u");

  return expression.test(target);
}

export function isAllowedByRobots(policy: RobotsPolicy, url: URL) {
  const matchingRules = policy.rules
    .filter((rule) => robotsRuleMatches(rule, url))
    .map((rule) => ({
      ...rule,
      // `*` is part of the rule path and therefore contributes one octet.
      // A terminal `$` only anchors the match and contributes no path octet.
      specificity: new TextEncoder().encode(rule.path.replace(/\$$/u, ""))
        .length,
    }));

  if (matchingRules.length === 0) return true;
  const longest = Math.max(...matchingRules.map((rule) => rule.specificity));

  return matchingRules.some(
    (rule) => rule.specificity === longest && rule.allow,
  );
}
