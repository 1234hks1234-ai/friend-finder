
import json


class Graph:

    def __init__(self, filename="data/people.json"):
        self.filename = filename

        with open(self.filename, "r", encoding="utf-8") as file:
            data = json.load(file)

        self.people = data["people"]
        self.friendships = data["friendships"]
        self.adjacency = {}

        # Create an empty neighbour list for every person
        for person in self.people:
            self.adjacency[person["id"]] = {}

        # Add friendships in both directions
        for friendship in self.friendships:
            a = friendship["a"]
            b = friendship["b"]
            closeness = friendship["closeness"]

            self.adjacency[a][b] = closeness
            self.adjacency[b][a] = closeness

    def save(self):
        data = {
            "people": self.people,
            "friendships": self.friendships
        }

        with open(self.filename, "w", encoding="utf-8") as file:
            json.dump(data, file, indent=4)

    def neighbours(self, id):
        return self.adjacency[id]

    def cost(self, a, b):
        return 11 - self.adjacency[a][b]

    def mutual_friends(self, a, b):
        friends_a = set(self.adjacency[a].keys())
        friends_b = set(self.adjacency[b].keys())

        return friends_a.intersection(friends_b)

    def add_friendship(self, a, b, closeness):
        if a not in self.adjacency or b not in self.adjacency:
            return False

        if a == b or b in self.adjacency[a]:
            return False

        self.adjacency[a][b] = closeness
        self.adjacency[b][a] = closeness

        self.friendships.append({
            "a": a,
            "b": b,
            "closeness": closeness,
            "isNew": True
        })

        self.save()
        return True

    def remove_friendship(self, a, b):
        if a not in self.adjacency or b not in self.adjacency:
            return False

        if b not in self.adjacency[a]:
            return False

        del self.adjacency[a][b]
        del self.adjacency[b][a]

        self.friendships = [
            friendship for friendship in self.friendships
            if not (
                (friendship["a"] == a and friendship["b"] == b)
                or
                (friendship["a"] == b and friendship["b"] == a)
            )
        ]

        self.save()
        return True
