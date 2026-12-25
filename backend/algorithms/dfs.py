
def dfs(graph, start, goal):
    visited = set()
    stack = [(start, [start])]
    nodes_visited = 0

    while stack:
        current, path = stack.pop()

        if current in visited:
            continue

        visited.add(current)
        nodes_visited += 1

        if current == goal:
            total_cost = sum(
                graph.cost(path[i], path[i + 1])
                for i in range(len(path) - 1)
            )

            return {
                "algorithm": "DFS",
                "found": True,
                "path": path,
                "cost": total_cost,
                "hops": len(path) - 1,
                "nodes_visited": nodes_visited
            }

        for neighbour in graph.neighbours(current):
            if neighbour not in visited:
                stack.append((neighbour, path + [neighbour]))

    return {
        "algorithm": "DFS",
        "found": False,
        "path": [],
        "cost": None,
        "hops": 0,
        "nodes_visited": nodes_visited
    }


def find_connected_groups(graph):
    visited = set()
    groups = []
    nodes_visited = 0
    steps = []

    for person in graph.adjacency:
        if person not in visited:
            stack = [person]
            visited.add(person)
            current_group = []

            while stack:
                current = stack.pop()
                nodes_visited += 1
                current_group.append(current)

                steps.append({
                    "node": current,
                    "kind": "visit"
                })

                for neighbour in graph.neighbours(current):
                    if neighbour not in visited:
                        visited.add(neighbour)
                        stack.append(neighbour)

            groups.append(current_group)

    return {
        "algorithm": "DFS",
        "found": True,
        "groups": groups,
        "nodes_visited": nodes_visited,
        "steps": steps
    }
