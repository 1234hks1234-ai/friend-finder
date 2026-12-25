
from graph import Graph

# Create graph object
g = Graph()

# Test 1: Amina (p01)
print("Amina's neighbours:")
print(g.neighbours("p01"))

# Test 2: Bilal (p02)
print("\nBilal's neighbours:")
print(g.neighbours("p02"))

# Test 3: Carla (p03)
print("\nCarla's neighbours:")
print(g.neighbours("p03"))

# Test friendship cost
print("\nCost between Amina and Bilal:")
print(g.cost("p01", "p02"))

# Test mutual friends
print("\nMutual friends of Amina and Bilal:")
print(g.mutual_friends("p01", "p02"))
