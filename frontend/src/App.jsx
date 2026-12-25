import { useState } from "react";
import TechStack from "./components/TechStack";

function App() {
  // State variables
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [repos, setRepos] = useState([]);

  // Fetch GitHub profile and repositories
  async function fetchProfile() {
    setRepos([]);
    setProfile(null);

    const trimmedUsername = username.trim();

    // Input validation
    if (!trimmedUsername) {
      setError("Please enter a GitHub username");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // Fetch GitHub profile
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(trimmedUsername)}`
      );

      if (response.status === 404) {
        throw new Error("User not found");
      }

      if (!response.ok) {
        throw new Error("Unable to fetch profile");
      }

      const data = await response.json();

      setProfile(data);

      // Fetch GitHub repositories
      const reposResponse = await fetch(
        `https://api.github.com/users/${data.login}/repos?sort=updated&per_page=100`
      );

      if (!reposResponse.ok) {
        throw new Error("Unable to fetch repositories");
      }

      const reposData = await reposResponse.json();

      setRepos(reposData);

    } catch (err) {
      if (!navigator.onLine) {
        setError("You are offline. Check your internet connection.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  // Remove forked repositories
  const originalRepos = repos.filter(repo => !repo.fork);

  // Extract programming languages
  const languages = originalRepos.map(repo => repo.language);

  // Remove null values
  const validLanguages = languages.filter(lang => lang !== null);

  // Remove duplicate languages
  const skills = [...new Set(validLanguages)];

  // Count projects for each language
  const languageCount = {};

  validLanguages.forEach((lang) => {
    languageCount[lang] = (languageCount[lang] || 0) + 1;
  });

  return (
    <div>
      <h1>CareerSync</h1>
      <p>Build. Grow. Get Hired.</p>

      {/* Search Section */}

      <input
        type="text"
        placeholder="Enter GitHub username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <button
        onClick={fetchProfile}
        disabled={loading}
      >
        {loading ? "Searching..." : "Search"}
      </button>

      {/* Error Message */}

      {error && <p>{error}</p>}

      {/* GitHub Profile */}

      {profile && (
        <div>
          <h2>GitHub Profile</h2>

          <img
            src={profile.avatar_url}
            alt={`${profile.login}'s avatar`}
            width="100"
          />

          <h2>{profile.name || profile.login}</h2>

          <p>Bio: {profile.bio || "No bio available"}</p>

          <p>Username: {profile.login}</p>

          <p>
            Location: {profile.location || "Not provided"}
          </p>

          <p>Public Repositories: {profile.public_repos}</p>

          <p>Followers: {profile.followers}</p>

          <p>Following: {profile.following}</p>

          <p>
            Joined: {new Date(profile.created_at)
              .toLocaleDateString("en-IN")}
          </p>

          <a
            href={profile.html_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View GitHub Profile
          </a>

          <hr />
        </div>
      )}

      {/* Repository Statistics */}

      {repos.length > 0 && (
        <div>
          <h2>Repository Statistics</h2>

          <p>Total Repositories Loaded: {repos.length}</p>

          <p>Non-forked Projects: {originalRepos.length}</p>

          <p>
            Forked Projects: {repos.length - originalRepos.length}
          </p>

          <p>Unique Languages: {skills.length}</p>

          <hr />
        </div>
      )}

      {/* Language Analytics */}

      {skills.length > 0 && (
        <div>
          <h2>Detected Languages</h2>

          <ul>
            {skills.map((skill) => (
              <li key={skill}>
                <strong>{skill}</strong>

                <p>
                  Projects: {languageCount[skill]}
                </p>

                <p>
                  Percentage:{" "}
                  {(
                    (languageCount[skill] / validLanguages.length) * 100
                  ).toFixed(2)}%
                </p>
              </li>
            ))}
          </ul>

          <hr />
        </div>
      )}

      {/* Repository Details */}

      {repos.length > 0 && (
        <div>
          <h2>Repositories ({repos.length})</h2>

          <ul>
            {repos.map((repo) => (
              <li key={repo.id}>
                <h3>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {repo.name}
                  </a>
                </h3>

                <p>
                  Description:{" "}
                  {repo.description || "No description provided"}
                </p>

                <p>
                  Language: {repo.language || "Unknown"}
                </p>

                <p>Stars: {repo.stargazers_count}</p>

                <p>Forks: {repo.forks_count}</p>

                <p>
                  Created: {new Date(repo.created_at)
                    .toLocaleDateString("en-IN")}
                </p>

                <p>
                  Last Updated: {new Date(repo.updated_at)
                    .toLocaleDateString("en-IN")}
                </p>

                <p>
                  Type: {repo.fork ? "Forked" : "Non-forked"}
                </p>

                {/* Live Project Link */}

                {repo.homepage &&
                  /^https?:\/\//i.test(repo.homepage) && (
                    <a
                      href={repo.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live Project
                    </a>
                  )}

                {/* Technology Detection */}

                <TechStack repo={repo} />

                <hr />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* No Repositories Found */}

      {profile &&
        !loading &&
        !error &&
        repos.length === 0 && (
          <p>No public repositories found.</p>
        )}
    </div>
  );
}

export default App;