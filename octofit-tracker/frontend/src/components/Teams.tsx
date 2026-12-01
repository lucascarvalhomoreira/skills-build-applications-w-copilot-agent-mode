import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<TeamsResponse>('/api/teams')
      .then((response) => {
        if (active) setTeams(response.teams);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load teams');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {loading && <p role="status">Loading teams...</p>}
        {!loading && error && <p role="alert">Unable to load teams: {error}</p>}
        {!loading && !error && teams.length === 0 && <p>No teams found.</p>}
        {!loading && !error && teams.length > 0 && (
          <ul>
            {teams.map((team, index) => (
              <li key={`${team.name}-${index}`}>
                {team.name}: {team.members.join(', ') || 'No members'}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
