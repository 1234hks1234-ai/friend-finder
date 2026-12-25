
import heapq
from collections import deque
from itertools import count


def calculate_heuristic(graph, goal):
    """
    Calculate the minimum number of hops from every node
    to the goal using BFS.
    """
    distances = {goal: 0}
    queue = deque([goal])

    while queue:
        current = queue.popleft()

        for neighbour in graph.neighbours(current):
            if neighbour not in distances:
                distances[neighbour] = distances[current] + 1
                queue.append(neighbour)

    return distances


def astar(graph, start, goal):
    heuristic = calculate_heuristic(graph, goal)

    counter = count()

    # Priority queue: (f score, tie-breaker, actual cost, path)
    priority_queue = [
        (heuristic.get(start, float("inf")), next(counter), 0, [start])
    ]

    best_cost = {start: 0}

    nodes_visited = 0
    steps = []

    while priority_queue:
        _, _, current_cost, path = heapq.heappop(priority_queue)
        current = path[-1]

        # Ignore outdated entries
        if current_cost > best_cost[current]:
            continue

        nodes_visited += 1
        steps.append({
            "node": current,
            "kind": "visit"
        })

        if current == goal:
            return {
                "algorithm": "A*",
                "start": start,
                "goal": goal,
                "found": True,
                "path": path,
                "cost": current_cost,
                "hops": len(path) - 1,
                "nodes_visited": nodes_visited,
                "steps": steps
            }

        for neighbour in graph.neighbours(current):
            new_cost = current_cost + graph.cost(current, neighbour)

            if new_cost < best_cost.get(neighbour, float("inf")):
                best_cost[neighbour] = new_cost

                new_path = path + [neighbour]
                f_score = new_cost + heuristic.get(neighbour, float("inf"))

                heapq.heappush(
                    priority_queue,
                    (f_score, next(counter), new_cost, new_path)
                )

    return {
        "algorithm": "A*",
        "start": start,
        "goal": goal,
        "found": False,
        "path": [],
        "cost": None,
        "hops": None,
        "nodes_visited": nodes_visited,
        "steps": steps
    }
