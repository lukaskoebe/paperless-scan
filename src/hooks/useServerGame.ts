import { useCallback } from "react";
import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createGameFn, playLetterFn, getGameFn } from "../lib/game-server";
import type { GameOptions, Game, Play, LetterCallback } from "./useGame";

export async function waitForGameAvailable(
  gameId: string,
  queryClient: QueryClient
) {
  queryClient.prefetchQuery({
    queryKey: ["game", gameId],
    queryFn: () => getGameFn({ data: { gameId } }),
  });
}

export default function useServerGame(
  gameId: string,
  setCurrentGameId: (gameId: string) => void,
  options: GameOptions
): Game & { gameId: string } {
  const queryClient = useQueryClient();

  // Create new game mutation
  const createGameMutation = useMutation({
    mutationFn: createGameFn,
    onSuccess: (data) => {
      setCurrentGameId(data.gameId);
    },
  });

  // Play letter mutation
  const playLetterMutation = useMutation({
    mutationFn: playLetterFn,
    onSuccess: (game) => {
      queryClient.setQueryData(["game", gameId], game);
    },
  });

  // Get current game state
  const gameQuery = useQuery({
    queryKey: ["game", gameId],
    queryFn: () => getGameFn({ data: { gameId: gameId } }),
  });

  const resetGame = useCallback(() => {
    createGameMutation.mutate({ data: options });
  }, [options, createGameMutation]);

  const onLetter: LetterCallback = useCallback(
    (letter: string) => {
      playLetterMutation.mutate({
        data: {
          gameId: gameId,
          letter,
        },
      });
    },
    [gameId, playLetterMutation]
  );

  const isLoading = gameQuery.isLoading && !gameQuery.isRefetching;

  return {
    resetGame,
    onLetter,
    isLoading: isLoading || false,
    remainingTries: gameQuery.data?.remainingTries || options.maxTries,
    playedLetters: gameQuery.data?.playedLetters || {},
    revealedWord: gameQuery.data?.revealedWord || [],
    play: (gameQuery.data?.play || "START") as Play,
    gameId: gameId,
  };
}
