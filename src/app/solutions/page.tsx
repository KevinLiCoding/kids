'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Solution {
  id: number
  problem_id?: number
  title: string
  username: string
  nickname: string
  problem_title?: string
  language: string
  likes_count: number
  views_count: number
  is_accepted: number
  created_at: string
}

export default function SolutionsPage() {
  const [user, setUser] = useState<any>(null)
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [loading, setLoading] = useState(true)
  const [language, setLanguage] = useState('')
  const [search, setSearch] = useState('')

  const languages = ['', 'Python', 'JavaScript', 'C++', 'Scratch', 'Java']

  useEffect(() => {
    // 检查用户登录状态
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (error) {
        console.error('解析用户信息失败:', error)
      }
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  useEffect(() => {
    fetchSolutions()
  }, [language])

  const fetchSolutions = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (language) params.append('language', language)

      const res = await fetch(`/api/solutions?${params}`)
      const data = await res.json()
      setSolutions(data.solutions || [])
    } catch (error) {
      console.error('获取题解失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchSolutions()
  }

  return (
    <div className="min-h-screen">
      <header className="header">
        <div className="container header-content">
          <Link href="/" className="logo">
            <span className="logo-icon">📚</span>
            少儿编程题解网
          </Link>
          <nav className="nav">
            <Link href="/problems" className="nav-link">题库</Link>
            <Link href="/solutions" className="nav-link active">题解</Link>
            <Link href="/contest" className="nav-link">竞赛</Link>
            <Link href="/community" className="nav-link">社区</Link>
          </nav>
          <div className="header-actions">
            {user ? (
              <div className="user-menu">
                <span className="user-nickname">{user.nickname || user.username}</span>
                <button className="btn btn-secondary" onClick={handleLogout}>退出</button>
              </div>
            ) : (
              <button className="btn btn-secondary" onClick={() => window.location.href = '/login'}>登录</button>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="page-header">
          <h1 className="page-title">题解广场</h1>
          <Link href="/solutions/new" className="btn btn-primary">
            + 提交题解
          </Link>
        </div>

        <div className="filter-bar">
          <div className="search-box">
            <input
              type="text"
              className="input"
              placeholder="搜索题解..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn btn-primary" onClick={handleSearch}>搜索</button>
          </div>

          <select
            className="select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="">所有语言</option>
            {languages.filter(l => l).map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <div className="solution-grid">
            {solutions.map(solution => (
              <Link key={solution.id} href={`/solutions/${solution.id}`} className="solution-card">
                <div className="card-header">
                  <div className="card-title">
                    {solution.title}
                    {solution.is_accepted === 1 && <span className="accepted-badge">✓ 通过</span>}
                  </div>
                </div>
                <div className="card-problem">
                  {solution.problem_title && (
                    <span className="problem-link">📝 {solution.problem_title}</span>
                  )}
                </div>
                <div className="card-meta">
                  <span>👤 {solution.nickname || solution.username}</span>
                  <span>💻 {solution.language}</span>
                  <span>🕐 {new Date(solution.created_at).toLocaleDateString()}</span>
                </div>
                <div className="card-stats">
                  <span>❤️ {solution.likes_count || 0}</span>
                  <span>👁 {solution.views_count}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {solutions.length === 0 && !loading && (
          <div className="empty-state">
            <p>暂无题解</p>
          </div>
        )}
      </main>

      <style jsx>{`
        .header {
          background: white;
          box-shadow: var(--shadow-sm);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        .header-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--primary-color);
        }
        .logo-icon { font-size: 1.5rem; }
        .nav { display: flex; gap: 2rem; }
        .nav-link {
          color: var(--text-secondary);
          font-weight: 500;
        }
        .nav-link:hover, .nav-link.active { color: var(--primary-color); }
        .header-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
        }
        .user-menu {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .user-nickname {
          font-weight: 500;
          color: var(--text-primary);
        }
        .main-content { padding: 2rem 1rem; min-height: calc(100vh - 200px); }
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        .page-title { font-size: 1.75rem; font-weight: 700; }
        .filter-bar {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .search-box {
          display: flex;
          gap: 0.5rem;
          flex: 1;
          min-width: 300px;
        }
        .search-box .input { flex: 1; }
        .select {
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
          font-size: 1rem;
          background: white;
          cursor: pointer;
        }
        .solution-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1rem;
        }
        .solution-card {
          background: white;
          border-radius: 0.75rem;
          padding: 1.25rem;
          box-shadow: var(--shadow-sm);
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          text-decoration: none;
          color: inherit;
        }
        .solution-card:hover {
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }
        .card-title {
          font-weight: 600;
          font-size: 1.125rem;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .solution-card:hover .card-title {
          color: var(--primary-color);
        }
        .accepted-badge {
          font-size: 0.75rem;
          color: #10b981;
          font-weight: 500;
        }
        .card-problem {
          font-size: 0.875rem;
        }
        .problem-link { color: var(--primary-color); }
        .card-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
          flex-wrap: wrap;
        }
        .card-stats {
          display: flex;
          gap: 1rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
          padding-top: 0.5rem;
          border-top: 1px solid var(--border-color);
        }
        .loading, .empty-state {
          text-align: center;
          padding: 3rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}