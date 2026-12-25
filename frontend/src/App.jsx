
import { useEffect, useState, useRef, useCallback } from 'react'
import { Network } from 'vis-network'
import { DataSet } from 'vis-data'
import {
  Users,
  Search,
  Lightbulb,
  GitCompareArrows,
  Play,
  Pause,
  RotateCcw,
  Network as NetworkIcon,
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  Zap
} from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api'

const departmentColors = {
  'Computer Science': {
    background: '#2563EB',
    border: '#60A5FA'
  },
  Business: {
    background: '#D97706',
    border: '#FBBF24'
  },
  Design: {
    background: '#0891B2',
    border: '#22D3EE'
  },
  Music: {
    background: '#64748B',
    border: '#94A3B8'
  }
}

const algorithms = [
  { value: 'bfs', label: 'BFS' },
  { value: 'dfs', label: 'DFS' },
  { value: 'ucs', label: 'UCS' },
  { value: 'astar', label: 'A*' },
  { value: 'gbfs', label: 'GBFS' }
]

const speedOptions = {
  1: 1400,
  2: 1000,
  3: 700,
  4: 400,
  5: 200
}

function App() {
  const networkContainer = useRef(null)
  const networkInstance = useRef(null)
  const nodeDataRef = useRef(null)
  const edgeDataRef = useRef(null)
  const animationTimer = useRef(null)

  const [people, setPeople] = useState([])
  const [friendships, setFriendships] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [startPerson, setStartPerson] = useState('')
  const [goalPerson, setGoalPerson] = useState('')
  const [algorithm, setAlgorithm] = useState('bfs')

  const [searchResult, setSearchResult] = useState(null)
  const [searchError, setSearchError] = useState('')
  const [searching, setSearching] = useState(false)

  const [animationIndex, setAnimationIndex] = useState(-1)
  const [animationPlaying, setAnimationPlaying] = useState(false)
  const [animationSpeed, setAnimationSpeed] = useState(3)

  const [comparison, setComparison] = useState(null)
  const [comparing, setComparing] = useState(false)
  const [compareError, setCompareError] = useState('')

  const [groups, setGroups] = useState(null)
  const [groupsError, setGroupsError] = useState('')
  const [loadingGroups, setLoadingGroups] = useState(false)

  const [suggestionPerson, setSuggestionPerson] = useState('')
  const [suggestions, setSuggestions] = useState(null)
  const [suggestionError, setSuggestionError] = useState('')
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)

  const [personA, setPersonA] = useState('')
  const [personB, setPersonB] = useState('')
  const [introduction, setIntroduction] = useState(null)
  const [introductionError, setIntroductionError] = useState('')
  const [loadingIntroduction, setLoadingIntroduction] = useState(false)

  const [friendA, setFriendA] = useState('')
  const [friendB, setFriendB] = useState('')
  const [closeness, setCloseness] = useState(5)
  const [friendshipMessage, setFriendshipMessage] = useState('')
  const [friendshipError, setFriendshipError] = useState('')
  const [savingFriendship, setSavingFriendship] = useState(false)

  // Get a person's name using their ID.
  const personName = id =>
    people.find(person => person.id === id)?.name || id

  // Load the friendship network from Flask.
  const loadGraph = useCallback(async () => {
    const response = await fetch(`${API}/graph`)

    if (!response.ok) {
      throw new Error('Failed to load friendship network')
    }

    const data = await response.json()

    setPeople(data.people)
    setFriendships(data.friendships)
  }, [])

  useEffect(() => {
    loadGraph()
      .catch(error => setError(error.message))
      .finally(() => setLoading(false))
  }, [loadGraph])

  // Clear timers and destroy the graph when leaving the page.
  useEffect(() => {
    return () => {
      if (animationTimer.current) {
        clearTimeout(animationTimer.current)
      }

      if (networkInstance.current) {
        networkInstance.current.destroy()
        networkInstance.current = null
      }
    }
  }, [])

  // Build the interactive friendship graph.
  useEffect(() => {
    if (!networkContainer.current || people.length === 0) {
      return
    }

    if (networkInstance.current) {
      networkInstance.current.destroy()
      networkInstance.current = null
    }

    const nodes = new DataSet(
      people.map(person => {
        const department =
          departmentColors[person.department] || {
            background: '#64748B',
            border: '#94A3B8'
          }

        return {
          id: person.id,
          label: person.name,
          title: `${person.name} - ${person.department}`,
          shape: 'dot',
          size: 18,

          color: {
            background: department.background,
            border: department.border,
            highlight: {
              background: '#8B5CF6',
              border: '#EC4899'
            },
            hover: {
              background: '#A78BFA',
              border: '#EC4899'
            }
          },

          borderWidth: 2,
          borderWidthSelected: 4,

          shadow: {
            enabled: true,
            color: 'rgba(139, 92, 246, 0.30)',
            size: 12,
            x: 0,
            y: 0
          },

          font: {
            color: '#F1F0FF',
            size: 14,
            face: 'Inter'
          }
        }
      })
    )

    const edges = new DataSet(
      friendships.map(friendship => {
        const isNew = friendship.isNew === true

        return {
          id: [friendship.a, friendship.b].sort().join('--'),
          from: friendship.a,
          to: friendship.b,
          label: String(friendship.closeness),

          width: isNew
            ? 3 + friendship.closeness * 0.35
            : 1 + friendship.closeness * 0.25,

          color: isNew
            ? '#34D399'
            : 'rgba(167, 139, 250, 0.45)',

          font: {
            color: isNew ? '#34D399' : '#A5A3C7',
            size: 10,
            face: 'Inter',
            bold: isNew,
            strokeWidth: 0
          },

          shadow: isNew
            ? {
                enabled: true,
                color: 'rgba(52, 211, 153, 0.35)',
                size: 10
              }
            : false
        }
      })
    )

    nodeDataRef.current = nodes
    edgeDataRef.current = edges

    const options = {
      autoResize: true,

      nodes: {
        borderWidth: 2,
        chosen: true
      },

      edges: {
        smooth: {
          type: 'continuous'
        },
        selectionWidth: 3,
        hoverWidth: 2
      },

      physics: {
        stabilization: {
          iterations: 150
        },
        barnesHut: {
          gravitationalConstant: -3000,
          springLength: 120,
          springConstant: 0.04
        }
      },

      interaction: {
        hover: true,
        tooltipDelay: 200,
        navigationButtons: true,
        keyboard: true
      }
    }

    networkInstance.current = new Network(
      networkContainer.current,
      { nodes, edges },
      options
    )

    return () => {
      if (networkInstance.current) {
        networkInstance.current.destroy()
        networkInstance.current = null
      }

      nodeDataRef.current = null
      edgeDataRef.current = null
    }
  }, [people, friendships])

  // Restore the original graph appearance.
  const resetGraph = useCallback(() => {
    setAnimationPlaying(false)
    setAnimationIndex(-1)

    if (animationTimer.current) {
      clearTimeout(animationTimer.current)
      animationTimer.current = null
    }

    const nodes = nodeDataRef.current
    const edges = edgeDataRef.current

    if (!nodes || !edges) return

    nodes.update(
      people.map(person => {
        const department =
          departmentColors[person.department] || {
            background: '#64748B',
            border: '#94A3B8'
          }

        return {
          id: person.id,
          color: {
            background: department.background,
            border: department.border
          },
          borderWidth: 2,
          shadow: {
            enabled: true,
            color: 'rgba(139, 92, 246, 0.30)',
            size: 12
          }
        }
      })
    )

    edges.update(
      friendships.map(friendship => {
        const isNew = friendship.isNew === true

        return {
          id: [friendship.a, friendship.b].sort().join('--'),
          color: isNew
            ? '#34D399'
            : 'rgba(167, 139, 250, 0.45)',
          width: isNew
            ? 3 + friendship.closeness * 0.35
            : 1 + friendship.closeness * 0.25,
          shadow: isNew
            ? {
                enabled: true,
                color: 'rgba(52, 211, 153, 0.35)',
                size: 10
              }
            : false
        }
      })
    )
  }, [people, friendships])

  // Highlight the currently visible part of the search path.
  useEffect(() => {
    if (!searchResult?.found || !searchResult.path?.length) {
      return
    }

    const nodes = nodeDataRef.current
    const edges = edgeDataRef.current

    if (!nodes || !edges) return

    if (animationIndex === -1) {
      resetGraph()
      return
    }

    const path = searchResult.path
    const visiblePath = path.slice(0, animationIndex + 1)

    const startId = path[0]
    const destinationId = path[path.length - 1]

    const visibleSet = new Set(visiblePath)

    nodes.update(
      people.map(person => {
        const department =
          departmentColors[person.department] || {
            background: '#64748B',
            border: '#94A3B8'
          }

        const isStart = person.id === startId
        const isDestination = person.id === destinationId
        const isVisible = visibleSet.has(person.id)

        if (isStart) {
          return {
            id: person.id,
            color: {
              background: department.background,
              border: '#8B5CF6'
            },
            borderWidth: 5,
            shadow: {
              enabled: true,
              color: 'rgba(139, 92, 246, 0.9)',
              size: 25
            }
          }
        }

        if (isDestination && isVisible) {
          return {
            id: person.id,
            color: {
              background: department.background,
              border: '#EC4899'
            },
            borderWidth: 5,
            shadow: {
              enabled: true,
              color: 'rgba(236, 72, 153, 0.9)',
              size: 25
            }
          }
        }

        if (isVisible) {
          return {
            id: person.id,
            color: {
              background: '#FFB547',
              border: '#FFD28A'
            },
            borderWidth: 4,
            shadow: {
              enabled: true,
              color: 'rgba(255, 181, 71, 0.85)',
              size: 22
            }
          }
        }

        return {
          id: person.id,
          color: {
            background: 'rgba(100, 116, 139, 0.25)',
            border: 'rgba(148, 163, 184, 0.25)'
          },
          borderWidth: 1,
          shadow: false
        }
      })
    )

    edges.update(
      friendships.map(friendship => {
        const edgeId = [friendship.a, friendship.b].sort().join('--')

        const firstIndex = visiblePath.indexOf(friendship.a)
        const secondIndex = visiblePath.indexOf(friendship.b)

        const isPathEdge =
          firstIndex !== -1 &&
          secondIndex !== -1 &&
          Math.abs(firstIndex - secondIndex) === 1

        if (isPathEdge) {
          return {
            id: edgeId,
            color: {
              color: '#8B5CF6',
              highlight: '#EC4899',
              hover: '#EC4899',
              inherit: false
            },
            width: 6,
            shadow: {
              enabled: true,
              color: 'rgba(236, 72, 153, 0.9)',
              size: 20
            }
          }
        }

        return {
          id: edgeId,
          color: 'rgba(167, 139, 250, 0.12)',
          width: 1,
          shadow: false
        }
      })
    )
  }, [
    animationIndex,
    searchResult,
    people,
    friendships,
    resetGraph
  ])

  // Automatically advance the path animation.
  useEffect(() => {
    if (!animationPlaying || !searchResult?.found) {
      return
    }

    const pathLength = searchResult.path?.length || 0

    if (animationIndex >= pathLength - 1) {
      setAnimationPlaying(false)
      return
    }

    animationTimer.current = setTimeout(() => {
      setAnimationIndex(previous => previous + 1)
    }, speedOptions[animationSpeed] || 700)

    return () => {
      if (animationTimer.current) {
        clearTimeout(animationTimer.current)
        animationTimer.current = null
      }
    }
  }, [
    animationPlaying,
    animationIndex,
    animationSpeed,
    searchResult
  ])

  // Run the selected search algorithm.
  const findConnection = async () => {
    if (!startPerson || !goalPerson) {
      setSearchError('Please select both people.')
      return
    }

    if (startPerson === goalPerson) {
      setSearchError('Please select two different people.')
      return
    }

    setSearching(true)
    setSearchError('')
    setSearchResult(null)
    setComparison(null)
    setCompareError('')

    resetGraph()

    try {
      const response = await fetch(
        `${API}/search?start=${encodeURIComponent(startPerson)}&goal=${encodeURIComponent(goalPerson)}&algorithm=${encodeURIComponent(algorithm)}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Search failed')
      }

      setSearchResult(data)

      if (data.found && data.path?.length) {
        setAnimationIndex(0)
      }
    } catch (error) {
      setSearchError(error.message)
    } finally {
      setSearching(false)
    }
  }

  // Compare all five algorithms.
  const compareAlgorithms = async () => {
    if (!startPerson || !goalPerson) {
      setCompareError('Please select both people.')
      return
    }

    if (startPerson === goalPerson) {
      setCompareError('Please select two different people.')
      return
    }

    setComparing(true)
    setCompareError('')
    setComparison(null)

    try {
      const response = await fetch(
        `${API}/compare?start=${encodeURIComponent(startPerson)}&goal=${encodeURIComponent(goalPerson)}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Comparison failed')
      }

      setComparison(data.comparisons)
    } catch (error) {
      setCompareError(error.message)
    } finally {
      setComparing(false)
    }
  }

  // Load connected groups.
  const loadGroups = async () => {
    setLoadingGroups(true)
    setGroupsError('')
    setGroups(null)

    try {
      const response = await fetch(`${API}/groups`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load groups')
      }

      setGroups(data)
    } catch (error) {
      setGroupsError(error.message)
    } finally {
      setLoadingGroups(false)
    }
  }

  // Load friend suggestions.
  const loadSuggestions = async () => {
    if (!suggestionPerson) {
      setSuggestionError('Please select a person.')
      setSuggestions(null)
      return
    }

    setLoadingSuggestions(true)
    setSuggestionError('')
    setSuggestions(null)

    try {
      const response = await fetch(
        `${API}/suggestions?person_id=${encodeURIComponent(suggestionPerson)}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load suggestions')
      }

      setSuggestions(data)
    } catch (error) {
      setSuggestionError(error.message)
    } finally {
      setLoadingSuggestions(false)
    }
  }

  // Find mutual friends and possible introductions.
  const findIntroduction = async () => {
    if (!personA || !personB) {
      setIntroductionError('Please select both people.')
      setIntroduction(null)
      return
    }

    if (personA === personB) {
      setIntroductionError('Please select two different people.')
      setIntroduction(null)
      return
    }

    setLoadingIntroduction(true)
    setIntroductionError('')
    setIntroduction(null)

    try {
      const response = await fetch(
        `${API}/introduce?person_a=${encodeURIComponent(personA)}&person_b=${encodeURIComponent(personB)}`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to find mutual friends')
      }

      setIntroduction(data)
    } catch (error) {
      setIntroductionError(error.message)
    } finally {
      setLoadingIntroduction(false)
    }
  }

  // Add a friendship.
  const addFriendship = async () => {
    if (!friendA || !friendB) {
      setFriendshipError('Please select both people.')
      setFriendshipMessage('')
      return
    }

    if (friendA === friendB) {
      setFriendshipError('A person cannot be friends with themselves.')
      setFriendshipMessage('')
      return
    }

    setSavingFriendship(true)
    setFriendshipError('')
    setFriendshipMessage('')

    try {
      const response = await fetch(`${API}/friendships`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          a: friendA,
          b: friendB,
          closeness: Number(closeness)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add friendship')
      }

      await loadGraph()
      setFriendshipMessage('Friendship added successfully!')
    } catch (error) {
      setFriendshipError(error.message)
    } finally {
      setSavingFriendship(false)
    }
  }

  // Remove a friendship.
  const removeFriendship = async () => {
    if (!friendA || !friendB) {
      setFriendshipError('Please select both people.')
      setFriendshipMessage('')
      return
    }

    if (friendA === friendB) {
      setFriendshipError('Please select two different people.')
      setFriendshipMessage('')
      return
    }

    setSavingFriendship(true)
    setFriendshipError('')
    setFriendshipMessage('')

    try {
      const response = await fetch(`${API}/friendships`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          a: friendA,
          b: friendB
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to remove friendship')
      }

      await loadGraph()
      setFriendshipMessage('Friendship removed successfully!')
    } catch (error) {
      setFriendshipError(error.message)
    } finally {
      setSavingFriendship(false)
    }
  }

  // Start the path animation.
  const playAnimation = () => {
    if (!searchResult?.found || !searchResult.path?.length) return

    if (animationIndex >= searchResult.path.length - 1) {
      setAnimationIndex(0)
    } else if (animationIndex === -1) {
      setAnimationIndex(0)
    }

    setAnimationPlaying(true)
  }

  const pauseAnimation = () => {
    setAnimationPlaying(false)
  }

  const resetAnimation = () => {
    resetGraph()
  }

  const animationProgress =
    searchResult?.found && animationIndex >= 0
      ? ((animationIndex + 1) / searchResult.path.length) * 100
      : 0

  return (
    <div className="relative isolate min-h-screen overflow-hidden px-4 py-5 text-[#F1F0FF] sm:px-6 lg:px-8">

      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="background-glow violet-glow" />
        <div className="background-glow pink-glow" />
      </div>

      {/* Header */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-5 border-b border-violet-400/20 pb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 p-3 shadow-lg shadow-violet-500/30">
            <Users size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Friend Finder
            </h1>
            <p className="text-xs text-[#A5A3C7]">
              Discover connections. Explore your network.
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap gap-2 text-sm">
          <a href="#explore" className="rounded-lg px-4 py-2 text-violet-300 hover:bg-white/10">
            Explore
          </a>
          <a href="#suggestions" className="rounded-lg px-4 py-2 text-[#A5A3C7] hover:bg-white/10">
            Suggestions
          </a>
          <a href="#compare" className="rounded-lg px-4 py-2 text-[#A5A3C7] hover:bg-white/10">
            Compare
          </a>
          <a href="#about" className="rounded-lg px-4 py-2 text-[#A5A3C7] hover:bg-white/10">
            About
          </a>
        </nav>
      </header>

      {/* Statistics */}
      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A5A3C7]">Total People</p>
              <h2 className="mt-2 text-3xl font-bold">
                {loading ? '...' : people.length}
              </h2>
            </div>
            <Users size={30} className="text-violet-400" />
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A5A3C7]">Friendship Connections</p>
              <h2 className="mt-2 text-3xl font-bold">
                {friendships.length}
              </h2>
            </div>
            <NetworkIcon size={30} className="text-pink-400" />
          </div>
        </div>
      </section>

      {/* Main dashboard */}
      <main
        id="explore"
        className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)_320px]"
      >

        {/* Left panel */}
        <aside className="glass-card p-5">
          <div className="mb-5 flex items-center gap-2">
            <Search size={20} className="text-violet-400" />
            <h2 className="text-lg font-semibold">Find a Connection</h2>
          </div>

          <label className="mb-2 block text-sm text-[#A5A3C7]">
            Starting Person
          </label>

          <select
            value={startPerson}
            onChange={e => setStartPerson(e.target.value)}
            className="mb-4 w-full rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-sm text-white outline-none focus:border-violet-400"
          >
            <option value="">Select starting person</option>
            {people.map(person => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>

          <label className="mb-2 block text-sm text-[#A5A3C7]">
            Target Person
          </label>

          <select
            value={goalPerson}
            onChange={e => setGoalPerson(e.target.value)}
            className="mb-5 w-full rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-sm text-white outline-none focus:border-violet-400"
          >
            <option value="">Select target person</option>
            {people.map(person => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>

          <label className="mb-3 block text-sm text-[#A5A3C7]">
            Search Algorithm
          </label>

          <div className="grid grid-cols-2 gap-2">
            {algorithms.map(item => (
              <button
                key={item.value}
                onClick={() => setAlgorithm(item.value)}
                className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  algorithm === item.value
                    ? 'border-violet-400 bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-lg shadow-violet-500/20'
                    : 'border-violet-400/20 bg-white/5 text-[#A5A3C7] hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            onClick={findConnection}
            disabled={searching || loading}
            className="gradient-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            <Search size={18} />
            {searching ? 'Searching...' : 'Run Search'}
          </button>

          <button
            onClick={compareAlgorithms}
            disabled={comparing || loading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/30 bg-violet-500/10 py-3 font-semibold text-violet-300 hover:bg-violet-500/20 disabled:opacity-50"
          >
            <GitCompareArrows size={18} />
            {comparing ? 'Comparing...' : 'Compare Algorithms'}
          </button>

          <button
            onClick={loadGroups}
            disabled={loadingGroups}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-pink-400/30 bg-pink-500/10 py-3 font-semibold text-pink-300 hover:bg-pink-500/20 disabled:opacity-50"
          >
            <Users size={18} />
            {loadingGroups ? 'Loading...' : 'Find Connected Groups'}
          </button>

          {searchError && (
            <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {searchError}
            </p>
          )}

          {error && (
            <p className="mt-4 text-sm text-red-300">
              Backend error: {error}
            </p>
          )}
        </aside>

        {/* Centre: network */}
        <section className="glass-card min-w-0 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Friendship Network</h2>
              <p className="mt-1 text-sm text-[#A5A3C7]">
                Explore people and their connections.
              </p>
            </div>

            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
              ● Network Active
            </span>
          </div>

          {/* Graph legend */}
          <div className="mb-4 flex flex-wrap gap-4 text-xs text-[#A5A3C7]">
            <span><span className="mr-1 text-violet-400">●</span> Start</span>
            <span><span className="mr-1 text-pink-400">●</span> Destination</span>
            <span><span className="mr-1 text-amber-400">●</span> Path</span>
            <span><span className="mr-1 text-emerald-400">●</span> New friendship</span>
          </div>

          {/* Graph */}
          {loading ? (
            <div className="flex h-[60vh] min-h-[450px] items-center justify-center rounded-xl border border-violet-400/20 bg-[#080B1C]/80 text-[#A5A3C7]">
              Loading friendship network...
            </div>
          ) : error ? (
            <div className="flex h-[60vh] min-h-[450px] items-center justify-center rounded-xl border border-red-400/20 bg-[#080B1C]/80 p-5 text-center text-red-300">
              Could not load the network. Make sure the Flask backend is running.
            </div>
          ) : (
            <div
              ref={networkContainer}
              className="h-[60vh] min-h-[450px] w-full rounded-xl border border-violet-400/20 bg-[#080B1C]/80"
            />
          )}

          {/* Path animation */}
          <div className="mt-4 rounded-xl border border-violet-400/20 bg-white/5 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Zap size={17} className="text-amber-400" />
                Path Animation
              </h3>

              <span className="text-xs text-[#A5A3C7]">
                {searchResult?.found && animationIndex >= 0
                  ? `Step ${animationIndex + 1} of ${searchResult.path.length}`
                  : 'Run a successful search first'}
              </span>
            </div>

            <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-300"
                style={{ width: `${animationProgress}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={playAnimation}
                disabled={!searchResult?.found || animationPlaying}
                className="gradient-button flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-40"
              >
                <Play size={16} />
                Play
              </button>

              <button
                onClick={pauseAnimation}
                disabled={!animationPlaying}
                className="flex items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300 disabled:opacity-40"
              >
                <Pause size={16} />
                Pause
              </button>

              <button
                onClick={resetAnimation}
                disabled={!searchResult?.found}
                className="flex items-center gap-2 rounded-lg border border-pink-400/30 bg-pink-500/10 px-4 py-2 text-sm text-pink-300 disabled:opacity-40"
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <div className="ml-auto flex items-center gap-2">
                <label htmlFor="animation-speed" className="text-xs text-[#A5A3C7]">
                  Speed
                </label>

                <input
                  id="animation-speed"
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={animationSpeed}
                  onChange={e => setAnimationSpeed(Number(e.target.value))}
                  className="w-24 accent-violet-500"
                />

                <span className="w-12 text-xs text-violet-300">
                  {['Slowest', 'Slow', 'Normal', 'Fast', 'Fastest'][animationSpeed - 1]}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-[#A5A3C7]">
            Drag nodes and zoom to explore the network.
          </p>
        </section>

        {/* Right panel: results */}
        <aside className="glass-card p-5">
          <div className="mb-5 flex items-center gap-2">
            <Sparkles size={20} className="text-pink-400" />
            <h2 className="text-lg font-semibold">Search Results</h2>
          </div>

          {!searchResult && (
            <div className="rounded-xl border border-violet-400/15 bg-white/5 p-5 text-center">
              <Search size={30} className="mx-auto mb-3 text-violet-400" />
              <p className="font-medium">No search yet</p>
              <p className="mt-2 text-sm text-[#A5A3C7]">
                Choose two people and run an algorithm to discover their connection.
              </p>
            </div>
          )}

          {searchResult && (
            <>
              <div className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4">
                <p className="text-xs text-[#A5A3C7]">Search Status</p>
                <p className={`mt-1 text-lg font-bold ${
                  searchResult.found ? 'text-emerald-300' : 'text-amber-300'
                }`}>
                  {searchResult.found ? 'Connection Found' : 'No Connection Found'}
                </p>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-violet-400/15 bg-white/5 p-3">
                  <p className="text-xs text-[#A5A3C7]">Algorithm</p>
                  <p className="mt-1 font-semibold uppercase">
                    {searchResult.algorithm || algorithm}
                  </p>
                </div>

                <div className="rounded-xl border border-violet-400/15 bg-white/5 p-3">
                  <p className="text-xs text-[#A5A3C7]">Total Cost</p>
                  <p className="mt-1 text-xl font-bold">
                    {searchResult.found ? searchResult.cost : 'N/A'}
                  </p>
                </div>

                <div className="rounded-xl border border-violet-400/15 bg-white/5 p-3">
                  <p className="text-xs text-[#A5A3C7]">Hops</p>
                  <p className="mt-1 text-xl font-bold">
                    {searchResult.found ? searchResult.hops : 'N/A'}
                  </p>
                </div>

                <div className="rounded-xl border border-violet-400/15 bg-white/5 p-3">
                  <p className="text-xs text-[#A5A3C7]">Nodes Visited</p>
                  <p className="mt-1 text-xl font-bold">
                    {searchResult.nodes_visited ?? 'N/A'}
                  </p>
                </div>
              </div>

              {searchResult.found && (
                <div>
                  <h3 className="mb-3 text-sm font-semibold">
                    Connection Path
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    {searchResult.path.map((personId, index) => (
                      <div key={`${personId}-${index}`} className="flex items-center gap-2">
                        <span className="rounded-lg border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-sm">
                          {personName(personId)}
                        </span>

                        {index < searchResult.path.length - 1 && (
                          <ArrowRight size={15} className="text-pink-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </aside>
      </main>

      {/* Algorithm comparison */}
      <section id="compare" className="glass-card mt-8 scroll-mt-6 p-5">
        <div className="mb-4 flex items-center gap-2">
          <GitCompareArrows size={20} className="text-violet-400" />
          <h2 className="text-xl font-semibold">Algorithm Comparison</h2>
        </div>

        {compareError && (
          <p className="mb-3 text-sm text-red-300">{compareError}</p>
        )}

        {comparing && (
          <p className="text-sm text-[#A5A3C7]">Comparing algorithms...</p>
        )}

        {!comparison && !comparing && (
          <p className="text-sm text-[#A5A3C7]">
            Select two people and choose Compare Algorithms to see how all five searches perform.
          </p>
        )}

        {comparison && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[450px] text-left text-sm">
              <thead className="text-[#A5A3C7]">
                <tr className="border-b border-violet-400/20">
                  <th className="p-3">Algorithm</th>
                  <th className="p-3">Found</th>
                  <th className="p-3">Cost</th>
                  <th className="p-3">Hops</th>
                  <th className="p-3">Nodes Visited</th>
                </tr>
              </thead>

              <tbody>
                {Object.entries(comparison).map(([name, result]) => (
                  <tr key={name} className="border-b border-white/5">
                    <td className="p-3 font-semibold uppercase">{name}</td>
                    <td className={`p-3 ${result.found ? 'text-emerald-300' : 'text-amber-300'}`}>
                      {result.found ? 'Yes' : 'No'}
                    </td>
                    <td className="p-3">
                      {result.found ? result.cost : 'N/A'}
                    </td>
                    <td className="p-3">
                      {result.found ? result.hops : 'N/A'}
                    </td>
                    <td className="p-3">{result.nodes_visited}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Additional features */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* Connected groups */}
        <section className="glass-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Users size={20} className="text-violet-400" />
            <h2 className="text-xl font-semibold">Connected Groups</h2>
          </div>

          {groupsError && (
            <p className="text-sm text-red-300">{groupsError}</p>
          )}

          {loadingGroups && (
            <p className="text-sm text-[#A5A3C7]">Loading connected groups...</p>
          )}

          {groups && (
            <>
              <p className="mb-4 text-sm text-[#A5A3C7]">
                Found {groups.groups.length} groups.
                Nodes visited: {groups.nodes_visited}
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {groups.groups.map((group, index) => (
                  <div key={index} className="rounded-xl border border-violet-400/20 bg-white/5 p-4">
                    <h3 className="mb-3 font-semibold text-violet-300">
                      Group {index + 1} ({group.length} people)
                    </h3>

                    <div className="flex flex-wrap gap-2">
                      {group.map(personId => (
                        <span key={personId} className="rounded-full bg-violet-500/15 px-3 py-1 text-xs text-violet-200">
                          {personName(personId)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {!groups && !groupsError && !loadingGroups && (
            <p className="text-sm text-[#A5A3C7]">
              Run Find Connected Groups to see separate friendship groups.
            </p>
          )}
        </section>

        {/* Friend suggestions */}
        <section id="suggestions" className="glass-card scroll-mt-6 p-5">
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb size={20} className="text-pink-400" />
            <h2 className="text-xl font-semibold">Friend Suggestions</h2>
          </div>

          <p className="mb-4 text-sm text-[#A5A3C7]">
            Discover potential friends through mutual connections.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={suggestionPerson}
              onChange={e => setSuggestionPerson(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-white"
            >
              <option value="">Select a person</option>
              {people.map(person => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>

            <button
              onClick={loadSuggestions}
              disabled={loadingSuggestions}
              className="gradient-button rounded-xl px-5 py-3 font-semibold disabled:opacity-50"
            >
              {loadingSuggestions ? 'Finding...' : 'Find Suggestions'}
            </button>
          </div>

          {suggestionError && (
            <p className="mt-3 text-sm text-red-300">{suggestionError}</p>
          )}

          {suggestions && (
            <div className="mt-5">
              <h3 className="mb-3 font-semibold">
                Suggested Friends ({suggestions.suggestions.length})
              </h3>

              {suggestions.suggestions.length === 0 ? (
                <p className="text-sm text-[#A5A3C7]">No suggestions found.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {suggestions.suggestions.map(item => (
                    <div key={item.person.id} className="rounded-xl border border-violet-400/20 bg-white/5 p-4">
                      <h4 className="font-semibold">{item.person.name}</h4>
                      <p className="mt-1 text-sm text-pink-300">
                        {item.person.department}
                      </p>
                      <p className="mt-3 text-xs text-[#A5A3C7]">
                        {item.mutual_count} mutual friend(s)
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.mutual_friends.map(friendId => (
                          <span key={friendId} className="rounded-full bg-violet-500/15 px-2 py-1 text-xs text-violet-200">
                            {personName(friendId)}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Mutual friends */}
        <section className="glass-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <GitCompareArrows size={20} className="text-violet-400" />
            <h2 className="text-xl font-semibold">Mutual Friends & Introductions</h2>
          </div>

          <p className="mb-4 text-sm text-[#A5A3C7]">
            Find people who can introduce two individuals.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={personA}
              onChange={e => setPersonA(e.target.value)}
              className="w-full rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-white"
            >
              <option value="">Select first person</option>
              {people.map(person => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>

            <select
              value={personB}
              onChange={e => setPersonB(e.target.value)}
              className="w-full rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-white"
            >
              <option value="">Select second person</option>
              {people.map(person => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={findIntroduction}
            disabled={loadingIntroduction}
            className="gradient-button mt-4 w-full rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            {loadingIntroduction ? 'Checking...' : 'Find Mutual Friends'}
          </button>

          {introductionError && (
            <p className="mt-3 text-sm text-red-300">{introductionError}</p>
          )}

          {introduction && (
            <div className="mt-5 rounded-xl border border-violet-400/20 bg-white/5 p-4">
              <h3 className="mb-3 font-semibold">Introduction Results</h3>

              <p className="text-sm text-[#A5A3C7]">
                Mutual friends found:{' '}
                <strong className="text-white">
                  {introduction.mutual_count}
                </strong>
              </p>

              <p className={`mt-3 font-semibold ${
                introduction.can_introduce
                  ? 'text-emerald-300'
                  : 'text-amber-300'
              }`}>
                {introduction.can_introduce
                  ? 'Introduction possible!'
                  : 'No mutual friends available for an introduction.'}
              </p>

              {introduction.mutual_friends.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {introduction.mutual_friends.map(friend => (
                    <span key={friend.id} className="rounded-lg bg-violet-500/15 px-3 py-2 text-sm">
                      {friend.name}
                      <span className="ml-2 text-xs text-pink-300">
                        {friend.department}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Manage friendships */}
        <section className="glass-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Plus size={20} className="text-emerald-400" />
            <h2 className="text-xl font-semibold">Manage Friendships</h2>
          </div>

          <p className="mb-4 text-sm text-[#A5A3C7]">
            Add or remove connections in your network.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={friendA}
              onChange={e => setFriendA(e.target.value)}
              className="w-full rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-white"
            >
              <option value="">Select first person</option>
              {people.map(person => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>

            <select
              value={friendB}
              onChange={e => setFriendB(e.target.value)}
              className="w-full rounded-xl border border-violet-400/20 bg-[#11152F] p-3 text-white"
            >
              <option value="">Select second person</option>
              {people.map(person => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm text-[#A5A3C7]">
              Friendship Closeness: {closeness}/10
            </label>

            <input
              type="range"
              min="1"
              max="10"
              value={closeness}
              onChange={e => setCloseness(Number(e.target.value))}
              className="w-full accent-violet-500"
            />

            <div className="flex justify-between text-xs text-[#A5A3C7]">
              <span>Less Close</span>
              <span>Very Close</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={addFriendship}
              disabled={savingFriendship}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/15 py-3 font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <Plus size={17} />
              Add Friendship
            </button>

            <button
              onClick={removeFriendship}
              disabled={savingFriendship}
              className="flex items-center justify-center gap-2 rounded-xl bg-pink-500/15 py-3 font-semibold text-pink-300 hover:bg-pink-500/25 disabled:opacity-50"
            >
              <Trash2 size={17} />
              Remove Friendship
            </button>
          </div>

          {savingFriendship && (
            <p className="mt-3 text-sm text-[#A5A3C7]">Processing...</p>
          )}

          {friendshipMessage && (
            <p className="mt-3 text-sm text-emerald-300">
              {friendshipMessage}
            </p>
          )}

          {friendshipError && (
            <p className="mt-3 text-sm text-red-300">
              {friendshipError}
            </p>
          )}
        </section>
      </div>

      {/* People directory */}
      <section className="glass-card mt-8 p-5">
        <div className="mb-5 flex items-center gap-2">
          <Users size={21} className="text-violet-400" />
          <h2 className="text-xl font-semibold">People in the Network</h2>
        </div>

        {loading && (
          <p className="text-[#A5A3C7]">Loading people...</p>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {people.map(person => (
              <div
                key={person.id}
                className="rounded-xl border border-violet-400/15 bg-white/5 p-4 transition hover:-translate-y-1 hover:border-violet-400/40 hover:bg-white/10"
              >
                <h3 className="font-semibold">{person.name}</h3>
                <p className="mt-1 text-sm text-pink-300">
                  {person.department}
                </p>
                <p className="mt-2 text-xs text-[#A5A3C7]">
                  {person.id}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* About */}
      <footer id="about" className="mt-8 border-t border-violet-400/20 py-8 text-center">
        <div className="mb-2 flex items-center justify-center gap-2 text-violet-300">
          <NetworkIcon size={18} />
          <span className="font-semibold">Friend Finder</span>
        </div>

        <p className="text-sm text-[#A5A3C7]">
          Explore friendship networks and discover meaningful connections.
        </p>

        <p className="mt-2 text-xs text-[#777594]">
          Powered by BFS, DFS, UCS, Greedy Best-First Search and A*.
        </p>

        <p className="mt-4 text-xs text-[#777594]">
          React · Flask · Python · Vis Network
        </p>
      </footer>
    </div>
  )
}

export default App
