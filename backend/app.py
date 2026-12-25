
from flask import Flask, jsonify, request
from flask_cors import CORS

from graph import Graph

from algorithms.bfs import bfs
from algorithms.dfs import dfs, find_connected_groups
from algorithms.ucs import ucs
from algorithms.astar import astar
from algorithms.gbfs import gbfs



app = Flask(__name__)
CORS(app)

# Load the real friendship graph
graph = Graph()


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "message": "Hello from Flask! Friend Finder backend is working."
    })


@app.route('/api/graph', methods=['GET'])
def get_graph():
    return jsonify({
        "people": graph.people,
        "friendships": graph.friendships
    })


@app.route('/api/search', methods=['GET'])
def search():
    start = request.args.get('start')
    goal = request.args.get('goal')
    algorithm = request.args.get('algorithm', 'bfs').lower()

    if not start or not goal:
        return jsonify({
            "error": "Both start and goal are required."
        }), 400

    people_ids = {person["id"] for person in graph.people}

    if start not in people_ids or goal not in people_ids:
        return jsonify({
            "error": "Invalid start or goal person ID."
        }), 404

    algorithms = {
    "bfs": bfs,
    "dfs": dfs,
    "ucs": ucs,
    "astar": astar,
    "gbfs": gbfs
    }

    if algorithm not in algorithms:
        return jsonify({
          "error": "Invalid algorithm. Choose bfs, dfs, ucs, astar, or gbfs."  
        }), 400

    result = algorithms[algorithm](graph, start, goal)

    return jsonify(result)


@app.route('/api/compare', methods=['GET'])
def compare():
    start = request.args.get('start')
    goal = request.args.get('goal')

    if not start or not goal:
        return jsonify({
            "error": "Both start and goal are required."
        }), 400

    people_ids = {person["id"] for person in graph.people}

    if start not in people_ids or goal not in people_ids:
        return jsonify({
            "error": "Invalid start or goal person ID."
        }), 404

    results = {
        "bfs": bfs(graph, start, goal),
        "ucs": ucs(graph, start, goal),
        "astar": astar(graph, start, goal),
        "gbfs": gbfs(graph, start, goal)
    }

    return jsonify({
        "start": start,
        "goal": goal,
        "comparisons": results
    })


@app.route('/api/groups', methods=['GET'])
def get_groups():
    result = find_connected_groups(graph)
    return jsonify(result)

@app.route('/api/suggestions', methods=['GET'])
def suggestions():
    person_id = request.args.get('person_id')

    if not person_id:
        return jsonify({
            "error": "person_id is required."
        }), 400

    people_ids = {person["id"] for person in graph.people}

    if person_id not in people_ids:
        return jsonify({
            "error": "Invalid person ID."
        }), 404

    suggestions_list = []

    existing_friends = set(graph.neighbours(person_id).keys())

    for person in graph.people:
        candidate_id = person["id"]

        if candidate_id == person_id or candidate_id in existing_friends:
            continue

        mutual = graph.mutual_friends(person_id, candidate_id)

        if mutual:
            suggestions_list.append({
                "person": person,
                "mutual_friends": list(mutual),
                "mutual_count": len(mutual)
            })

    suggestions_list.sort(
        key=lambda item: item["mutual_count"],
        reverse=True
    )

    return jsonify({
        "person_id": person_id,
        "suggestions": suggestions_list
    })

@app.route('/api/introduce', methods=['GET'])
def introduce():
    person_a = request.args.get('person_a')
    person_b = request.args.get('person_b')

    if not person_a or not person_b:
        return jsonify({
            "error": "Both person_a and person_b are required."
        }), 400

    people_ids = {person["id"] for person in graph.people}

    if person_a not in people_ids or person_b not in people_ids:
        return jsonify({
            "error": "Invalid person ID."
        }), 404

    if person_a == person_b:
        return jsonify({
            "error": "Please select two different people."
        }), 400

    mutual = graph.mutual_friends(person_a, person_b)

    mutual_list = []

    for friend_id in mutual:
        friend = next(
            person for person in graph.people
            if person["id"] == friend_id
        )
        mutual_list.append(friend)

    return jsonify({
        "person_a": person_a,
        "person_b": person_b,
        "can_introduce": len(mutual_list) > 0,
        "mutual_friends": mutual_list,
        "mutual_count": len(mutual_list)
    })

@app.route('/api/friendships', methods=['POST'])
def add_friendship():
    data = request.get_json()

    if not data:
        return jsonify({
            "error": "JSON data is required."
        }), 400

    a = data.get("a")
    b = data.get("b")
    closeness = data.get("closeness")

    if not a or not b or closeness is None:
        return jsonify({
            "error": "a, b, and closeness are required."
        }), 400

    if not isinstance(closeness, int) or isinstance(closeness, bool) or not 1 <= closeness <= 10:
        return jsonify({
            "error": "Closeness must be an integer between 1 and 10."
        }), 400

    if a not in graph.adjacency or b not in graph.adjacency:
        return jsonify({
            "error": "Invalid person ID."
        }), 404

    if a == b:
        return jsonify({
            "error": "A person cannot be friends with themselves."
        }), 400

    if b in graph.neighbours(a):
        return jsonify({
            "error": "Friendship already exists."
        }), 409

    graph.add_friendship(a, b, closeness)

    return jsonify({
        "message": "Friendship added successfully.",
        "friendship": {
            "a": a,
            "b": b,
            "closeness": closeness
        }
    }), 201


@app.route('/api/friendships', methods=['DELETE'])
def delete_friendship():
    data = request.get_json()

    if not data:
        return jsonify({
            "error": "JSON data is required."
        }), 400

    a = data.get("a")
    b = data.get("b")

    if not a or not b:
        return jsonify({
            "error": "Both a and b are required."
        }), 400

    if a not in graph.adjacency or b not in graph.adjacency:
        return jsonify({
            "error": "Invalid person ID."
        }), 404

    if not graph.remove_friendship(a, b):
        return jsonify({
            "error": "Friendship does not exist."
        }), 404

    return jsonify({
        "message": "Friendship removed successfully.",
        "a": a,
        "b": b
    })


if __name__ == '__main__':
    app.run(debug=True, port=5000)
