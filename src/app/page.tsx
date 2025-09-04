'use client'

import { useState, useEffect } from 'react'

// Simple types for our data
type Profile = {
  id: number
  name: string
  email: string
  bio: string
}

type Project = {
  id: number
  title: string
  description: string
  skills: string[]
}

type Skill = {
  id: number
  name: string
  level: string
  years_experience: number
}

export default function Home() {
  // State to store our data
  const [profile, setProfile] = useState<Profile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<{
    query: string;
    results: {
      projects: { count: number; data: Project[] };
      skills: { count: number; data: Skill[] };
    };
  } | null>(null)
  const [loading, setLoading] = useState(true)

  // API base URL - change this to your Django server URL
  const API_BASE = 'https://sakshiverma90.pythonanywhere.com/api'

  // Function to fetch data from our Django API
  const fetchData = async () => {
    try {
      setLoading(true)

      // Fetch profile data
      const profileResponse = await fetch(`${API_BASE}/profile/summary/`)
      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        setProfile(profileData)
      }

      // Fetch projects
      const projectsResponse = await fetch(`${API_BASE}/projects/`)
      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json()
        setProjects(projectsData.results || projectsData)
      }

      // Fetch top skills
      const skillsResponse = await fetch(`${API_BASE}/skills/top/`)
      if (skillsResponse.ok) {
        const skillsData = await skillsResponse.json()
        setSkills(skillsData.skills || [])
      }

    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Function to search
  const handleSearch = async () => {
    if (!searchTerm.trim()) return

    try {
      const response = await fetch(`${API_BASE}/search/?q=${encodeURIComponent(searchTerm)}`)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data)
      }
    } catch (error) {
      console.error('Error searching:', error)
    }
  }

  // Load data when component mounts
  useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Developer Profile Playground
          </h1>
          <p className="text-gray-600">
            A simple Next.js frontend connected to Django API
          </p>
        </header>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Search</h2>
          <div className="flex gap-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search projects, skills, or experience..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button
              onClick={handleSearch}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Search
            </button>
          </div>

          {/* Search Results */}
          {searchResults && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Search Results for &quot;{searchResults.query}&quot;</h3>

              {searchResults.results.projects.count > 0 && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Projects ({searchResults.results.projects.count})</h4>
                  <div className="space-y-2">
                    {searchResults.results.projects.data.map((project: Project) => (
                      <div key={project.id} className="p-3 bg-gray-50 rounded">
                        <div className="font-medium">{project.title}</div>
                        <div className="text-sm text-gray-600">{project.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.results.skills.count > 0 && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Skills ({searchResults.results.skills.count})</h4>
                  <div className="flex flex-wrap gap-2">
                    {searchResults.results.skills.data.map((skill: Skill) => (
                      <span key={skill.id} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {skill.name} ({skill.level})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Section */}
        {profile && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Profile</h2>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-gray-700">Name: </span>
                <span>{profile.name}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Email: </span>
                <span>{profile.email}</span>
              </div>
              {profile.bio && (
                <div>
                  <span className="font-medium text-gray-700">Bio: </span>
                  <span>{profile.bio}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Skills Section */}
        {skills.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Top Skills</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {skills.map((skill) => (
                <div key={skill.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="font-medium text-lg">{skill.name}</div>
                  <div className="text-sm text-gray-600">Level: {skill.level}</div>
                  <div className="text-sm text-gray-600">Experience: {skill.years_experience} years</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects Section */}
        {projects.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Projects</h2>
            <div className="space-y-6">
              {projects.map((project) => (
                <div key={project.id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="text-xl font-medium mb-2">{project.title}</h3>
                  <p className="text-gray-600 mb-3">{project.description}</p>
                  {project.skills && project.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {project.skills.map((skill, index) => (
                        <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* API Status */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4">API Status</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Django API: Connected</span>
            </div>
            <div className="text-sm text-gray-600">
              API Base URL: {API_BASE}
            </div>
            <div className="text-sm text-gray-600">
              Health Check: <a href={`${API_BASE}/health/`} target="_blank" className="text-blue-500 hover:underline">
                {API_BASE}/health/
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
