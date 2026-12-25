

from algorithms.ucs import ucs
from algorithms.astar import astar
class TinyGraph:
    """A small graph for testing search algorithms."""

    def __init__(self):
        self.adjacency = {
            "A": {"B": 1, "C": 10},
            "B": {"A": 1, "D": 10},
            "C": {"A": 10, "D": 10},
            "D": {"C": 10, "B": 10},
            "E": {"F": 5},
            "F": {"E": 5}
        }

    def neighbours(self, person_id):
        return self.adjacency[person_id]

    def cost(self, a, b):
        return 11 - self.adjacency[a][b]

    def mutual_friends(self, a, b):
        friends_a = set(self.adjacency[a].keys())
        friends_b = set(self.adjacency[b].keys())
        return friends_a.intersection(friends_b)


def test_bfs_finds_shortest_path():
    from algorithms.bfs import bfs

    graph = TinyGraph()
    result = bfs(graph, "A", "B")

    assert result["found"] is True
    assert result["path"] == ["A", "B"]
    assert result["hops"] == 1
    assert result["cost"] == 10


def test_bfs_returns_no_path_when_disconnected():
    from algorithms.bfs import bfs

    graph = TinyGraph()
    result = bfs(graph, "A", "E")

    assert result["found"] is False
    assert result["path"] == []
    assert result["cost"] is None
    assert result["hops"] is None

def test_dfs_finds_all_connected_groups():
    from algorithms.dfs import dfs

    graph = TinyGraph()
    result = dfs(graph)

    expected_groups = {
        frozenset({"A", "B", "C", "D"}),
        frozenset({"E", "F"})
    }

    actual_groups = {
        frozenset(group) for group in result["groups"]
    }

    assert actual_groups == expected_groups
    assert result["nodes_visited"] == 6

def test_ucs_finds_lowest_cost_path():
    from algorithms.ucs import ucs

    graph = TinyGraph()
    result = ucs(graph, "A", "B")

    assert result["found"] is True
    assert result["path"] == ["A", "C", "D", "B"]
    assert result["cost"] == 3
    assert result["hops"] == 3


def test_ucs_returns_no_path_when_disconnected():
    from algorithms.ucs import ucs

    graph = TinyGraph()
    result = ucs(graph, "A", "E")

    assert result["found"] is False
    assert result["path"] == []
    assert result["cost"] is None
    assert result["hops"] is None

def test_astar_finds_lowest_cost_path():
    from algorithms.astar import astar

    graph = TinyGraph()
    result = astar(graph, "A", "B")

    assert result["found"] is True
    assert result["path"] == ["A", "C", "D", "B"]
    assert result["cost"] == 3
    assert result["hops"] == 3
    assert result["nodes_visited"] == 4


def test_astar_returns_no_path_when_disconnected():
    from algorithms.astar import astar

    graph = TinyGraph()
    result = astar(graph, "A", "E")

    assert result["found"] is False
    assert result["path"] == []
    assert result["cost"] is None
    assert result["hops"] is None

def test_gbfs_finds_path_to_goal():
    from algorithms.gbfs import gbfs

    graph = TinyGraph()
    result = gbfs(graph, "A", "B")

    assert result["found"] is True
    assert result["path"] == ["A", "B"]
    assert result["cost"] == 10
    assert result["hops"] == 1


def test_gbfs_returns_no_path_when_disconnected():
    from algorithms.gbfs import gbfs

    graph = TinyGraph()
    result = gbfs(graph, "A", "E")

    assert result["found"] is False
    assert result["path"] == []
    assert result["cost"] is None
    assert result["hops"] is None

import random
from itertools import combinations
from graph import Graph


def test_ucs_and_astar_same_cost_on_20_real_pairs():
    graph = Graph()

    # Find the largest connected group in the real dataset
    all_people = set(graph.adjacency)
    components = []

    while all_people:
        start_person = next(iter(all_people))
        stack = [start_person]
        component = set()

        while stack:
            current = stack.pop()

            if current in component:
                continue

            component.add(current)

            for neighbour in graph.neighbours(current):
                if neighbour not in component:
                    stack.append(neighbour)

        components.append(component)
        all_people -= component

    largest_group = max(components, key=len)

    # Generate 20 reproducible, distinct pairs
    rng = random.Random(42)
    possible_pairs = list(combinations(sorted(largest_group), 2))
    selected_pairs = rng.sample(possible_pairs, 20)

    print("\nUCS vs A* — 20 real-data comparisons")

    for start, goal in selected_pairs:
        ucs_result = ucs(graph, start, goal)
        astar_result = astar(graph, start, goal)

        assert ucs_result["found"] is True
        assert astar_result["found"] is True

        assert ucs_result["cost"] == astar_result["cost"]

        print(
            f"{start} -> {goal} | "
            f"Cost: {ucs_result['cost']} | "
            f"UCS visited: {ucs_result['nodes_visited']} | "
            f"A* visited: {astar_result['nodes_visited']}"
        )
