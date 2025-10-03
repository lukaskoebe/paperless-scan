import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type UserGame = {
  id: string;
  word: string;
  status: "WIN" | "LOSE" | "PLAYING" | "START";
  remainingTries: number;
  createdAt: string;
};

type UserStats = {
  id: string;
  name: string;
  email: string;
  totalGames: number;
  wonGames: number;
  lostGames: number;
  winRate: number;
  avgRemainingTries: number;
  score: number;
  recentGames: UserGame[];
  lastGame: Date | null;
};

type UserStatsCardProps = {
  stats: UserStats;
};

export default function UserStatsCard({ stats }: UserStatsCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusBadge = (status: "WIN" | "LOSE" | "PLAYING" | "START") => {
    if (status === "WIN") {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          WIN
        </Badge>
      );
    } else if (status === "LOSE") {
      return (
        <Badge className="bg-red-100 text-red-800 border-red-200">LOSE</Badge>
      );
    } else if (status === "PLAYING") {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
          PLAYING
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-100 text-gray-800 border-gray-200">
          START
        </Badge>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">
            📊 Your Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-blue-600">
                {stats.score}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">
                Total Score
              </div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold">
                {stats.totalGames}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">
                Games Played
              </div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-green-50 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-green-600">
                {stats.winRate}%
              </div>
              <div className="text-xs sm:text-sm text-gray-600">Win Rate</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-orange-50 rounded-lg">
              <div className="text-xl sm:text-2xl font-bold text-orange-600">
                {stats.avgRemainingTries}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">
                Avg. Lives Left
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="text-center p-3 border rounded-lg">
              <div className="text-lg font-semibold text-green-600">
                {stats.wonGames}
              </div>
              <div className="text-sm text-gray-600">Games Won</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-lg font-semibold text-red-600">
                {stats.lostGames}
              </div>
              <div className="text-sm text-gray-600">Games Lost</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Games */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">🎮 Recent Games</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentGames.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No completed games yet. Start playing to see your game history!
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentGames.map((game) => (
                <div
                  key={game.id}
                  className="flex  sm:items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors gap-2 sm:gap-3"
                >
                  <div className="flex items-center gap-3">
                    {getStatusBadge(game.status)}
                    <div>
                      <div className="font-medium text-sm sm:text-base">
                        "{game.word.toUpperCase()}"
                      </div>
                      <div className="text-xs sm:text-sm text-gray-500">
                        {formatDate(game.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-xs sm:text-sm font-medium">
                      {game.remainingTries}{" "}
                      {game.remainingTries === 1 ? "life" : "lives"} left
                    </div>
                    <div className="text-xs text-gray-500">
                      {game.status === "WIN" ? "Victory!" : "Game Over"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
