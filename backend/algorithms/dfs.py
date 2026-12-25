
def dfs(graph, start=None, goal=None):
    # Connected-groups mode
    if start is None and goal is None:
        visited = set()
        groups = []
        nodes_visited = 0
        steps = []

        for person in graph.adjacency:
            if person in visited:
                continue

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

    # Path-search mode
    if start is None or goal is None:
        raise ValueError("Both start and goal must be provided.")

    if start not in graph.adjacency or goal not in graph.adjacency:
        return {
            "algorithm": "DFS",
            "found": False,
            "path": [],
            "cost": None,
            "hops": None,
            "nodes_visited": 0,
            "steps": []
        }

    stack = [(start, [start])]
    visited = set()
    nodes_visited = 0
    steps = []

    while stack:
        current, path = stack.pop()

        if current in visited:
            continue

        visited.add(current)
        nodes_visited += 1

        steps.append({
            "node": current,
            "kind": "visit"
        })

        if current == goal:
            cost = sum(
                graph.cost(path[i], path[i + 1])
                for i in range(len(path) - 1)
            )

            return {
                "algorithm": "DFS",
                "found": True,
                "path": path,
                "cost": cost,
                "hops": len(path) - 1,
                "nodes_visited": nodes_visited,
                "steps": steps
            }

        for neighbour in reversed(list(graph.neighbours(current))):
            if neighbour not in visited:
                stack.append((neighbour, path + [neighbour]))

    return {
        "algorithm": "DFS",
        "found": False,
        "path": [],
        "cost": None,
        "hops": None,
        "nodes_visited": nodes_visited,
        "steps": steps
    }
def find_connected_groups(graph):
    return dfs(graph)
