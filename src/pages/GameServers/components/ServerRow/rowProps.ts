import type { ListedServer } from '../../../../services/types/server.types';
import type { ServerRowProps } from './ServerRow';

export const rowProps = (server: ListedServer): ServerRowProps => ({
    id: server.id,
    rank: server.rank || 0,
    name: server.name || 'Unknown Server',
    players: `${server.players || 0}/${server.maxPlayers || 0}`,
    address: `${server.ip}:${server.gamePort}`,
    country: server.country,
    graphData: server.hourlyOnline || [],
    notCounted: server.notCounted,
});
