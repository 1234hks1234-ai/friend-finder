
import heapq
from itertools import count


def calculate_heuristic(graph, current, goal):
    """
    More mutual friends means a lower heuristic value.
    The goal always has a heuristic value of zero.
    """
    if current == goal:
        return 0

    mutual_count = len(graph.mutual_friends(current, goal))

    return 1 / (1 + mutual_count)


def gbfs(graph, start, goal):
    counter = count()

    # Priority queue: (heuristic, tie-breaker, path)
    priority_queue = [
        (calculate_heuristic(graph, start, goal), next(counter), [start])
    ]

    visited = {start}
    nodes_visited = 0
    steps = []

    while priority_queue:
        _, _, path = heapq.heappop(priority_queue)
        current = path[-1]

        nodes_visited += 1
        steps.append({
            "node": current,
            "kind": "visit"
        })

        if current == goal:
            total_cost = 0

            for i in range(len(path) - 1):
                total_cost += graph.cost(path[i], path[i + 1])

            return {
                "algorithm": "GBFS",
                "start": start,
                "goal": goal,
                "found": True,
                "path": path,
                "cost": total_cost,
                "hops": len(path) - 1,
                "nodes_visited": nodes_visited,
                "steps": steps
            }

        for neighbour in graph.neighbours(current):
            if neighbour not in visited:
                visited.add(neighbour)

                heuristic = calculate_heuristic(
                    graph, neighbour, goal
                )

                heapq.heappush(
                    priority_queue,
                    (heuristic, next(counter), path + [neighbour])
                )

    return {
        "algorithm": "GBFS",
        "start": start,
        "goal": goal,
        "found": False,
        "path": [],
        "cost": None,
        "hops": None,
        "nodes_visited": nodes_visited,
        "steps": steps
    }
