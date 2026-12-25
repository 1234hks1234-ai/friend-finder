
from collections import deque


def bfs(graph, start, goal):
    queue = deque([[start]])
    visited = {start}
    nodes_visited = 0
    steps = []

    while queue:
        path = queue.popleft()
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
                "algorithm": "BFS",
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
                queue.append(path + [neighbour])

    return {
        "algorithm": "BFS",
        "start": start,
        "goal": goal,
        "found": False,
        "path": [],
        "cost": None,
        "hops": None,
        "nodes_visited": nodes_visited,
        "steps": steps
    }
