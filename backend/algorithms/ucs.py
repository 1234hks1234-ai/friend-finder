
import heapq
from itertools import count


def ucs(graph, start, goal):
    counter = count()

    # Priority queue: (total cost, tie-breaker, path)
    priority_queue = [(0, next(counter), [start])]

    # Cheapest known cost to reach each node
    best_cost = {start: 0}

    nodes_visited = 0
    steps = []

    while priority_queue:
        current_cost, _, path = heapq.heappop(priority_queue)
        current = path[-1]

        # Ignore outdated queue entries
        if current_cost > best_cost[current]:
            continue

        nodes_visited += 1
        steps.append({
            "node": current,
            "kind": "visit"
        })

        # Check the goal when it is removed from the queue
        if current == goal:
            return {
                "algorithm": "UCS",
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

                heapq.heappush(
                    priority_queue,
                    (new_cost, next(counter), new_path)
                )

    return {
        "algorithm": "UCS",
        "start": start,
        "goal": goal,
        "found": False,
        "path": [],
        "cost": None,
        "hops": None,
        "nodes_visited": nodes_visited,
        "steps": steps
    }
