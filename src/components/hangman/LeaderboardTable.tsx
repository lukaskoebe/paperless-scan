import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type LeaderboardUser = {
  id: string;
  name: string;
  totalGames: number;
  wonGames: number;
  lostGames: number;
  winRate: number;
  avgRemainingTries: number;
  score: number;
  lastGame: Date | null;
};

type LeaderboardTableProps = {
  users: LeaderboardUser[];
  currentUserId?: string;
};

export default function LeaderboardTable({
  users,
  currentUserId,
}: LeaderboardTableProps) {
  const formatDate = (date: Date | null) => {
    if (!date) return "Never";
    return date.toLocaleDateString();
  };

  const getRankBadgeVariant = (rank: number) => {
    if (rank === 1) return "default"; // Gold
    if (rank === 2) return "secondary"; // Silver
    if (rank === 3) return "outline"; // Bronze
    return "secondary";
  };

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return "";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          🏆 Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {users.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No completed games yet. Be the first to finish a game!
            </div>
          ) : (
            users.map((user, index) => {
              const rank = index + 1;
              const isCurrentUser = user.id === currentUserId;

              return (
                <div
                  key={user.id}
                  className={`border rounded-lg p-3 sm:p-4 transition-all duration-200 ${
                    isCurrentUser
                      ? "border-blue-500 bg-blue-50 shadow-md"
                      : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                  }`}
                >
                  {/* Mobile Layout */}
                  <div className="sm:hidden">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={getRankBadgeVariant(rank)}
                          className="text-sm px-2 py-1"
                        >
                          {getRankEmoji(rank)} #{rank}
                        </Badge>
                        {isCurrentUser && (
                          <Badge variant="outline" className="text-xs">
                            YOU
                          </Badge>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">
                          {user.score} pts
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <h3
                        className={`font-semibold text-lg ${
                          isCurrentUser ? "text-blue-700" : ""
                        }`}
                      >
                        {user.name}
                      </h3>
                      <div className="text-sm text-gray-500">
                        {user.winRate}% win rate
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-gray-50 rounded p-2 text-center">
                        <div className="font-medium">{user.totalGames}</div>
                        <div className="text-xs text-gray-500">Games</div>
                      </div>
                      <div className="bg-green-50 rounded p-2 text-center">
                        <div className="font-medium text-green-600">
                          {user.wonGames}
                        </div>
                        <div className="text-xs text-gray-500">Won</div>
                      </div>
                      <div className="bg-red-50 rounded p-2 text-center">
                        <div className="font-medium text-red-600">
                          {user.lostGames}
                        </div>
                        <div className="text-xs text-gray-500">Lost</div>
                      </div>
                      <div className="bg-orange-50 rounded p-2 text-center">
                        <div className="font-medium text-orange-600">
                          {user.avgRemainingTries}
                        </div>
                        <div className="text-xs text-gray-500">Avg. Lives</div>
                      </div>
                    </div>

                    <div className="mt-2 text-xs text-gray-400 text-center">
                      Last played: {formatDate(user.lastGame)}
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden sm:block">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={getRankBadgeVariant(rank)}
                            className="text-lg px-3 py-1"
                          >
                            {getRankEmoji(rank)} #{rank}
                          </Badge>
                          {isCurrentUser && (
                            <Badge variant="outline" className="text-xs">
                              YOU
                            </Badge>
                          )}
                        </div>

                        <div>
                          <h3
                            className={`font-semibold ${
                              isCurrentUser ? "text-blue-700" : ""
                            }`}
                          >
                            {user.name}
                          </h3>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-bold text-lg">
                          {user.score} pts
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.winRate}% win rate
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-medium">{user.totalGames}</div>
                        <div className="text-gray-500">Total Games</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-green-600">
                          {user.wonGames}
                        </div>
                        <div className="text-gray-500">Won</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium text-red-600">
                          {user.lostGames}
                        </div>
                        <div className="text-gray-500">Lost</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">
                          {user.avgRemainingTries}
                        </div>
                        <div className="text-gray-500">Avg. Lives Left</div>
                      </div>
                    </div>

                    <div className="mt-2 text-xs text-gray-400 text-center">
                      Last played: {formatDate(user.lastGame)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
