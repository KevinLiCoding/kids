'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Problem {
  id: number
  title: string
  difficulty: string
  category: string
  solve_count: number
  submit_count: number
}

export default function ProblemsPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [problems, setProblems] = useState<Problem[]>([])  
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('全部')
  const [difficulty, setDifficulty] = useState('')
  const [search, setSearch] = useState('')

  const categories = ['全部', 'Scratch', 'Python', 'C++', 'JavaScript', '算法基础']
  const difficulties = ['', '简单', '中等', '困难']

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
    fetchProblems()
  }, [category, difficulty])

  const fetchProblems = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (category !== '全部') params.append('category', category)
      if (difficulty) params.append('difficulty', difficulty)
      if (search) params.append('search', search)

      const res = await fetch(`/api/problems?${params}`)
      const data = await res.json()
      setProblems(data.problems || [])
    } catch (error) {
      console.error('获取题目失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchProblems()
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
            <Link href="/problems" className="nav-link active">题库</Link>
            <Link href="/solutions" className="nav-link">题解</Link>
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
              <button className="btn btn-secondary" onClick={() => router.push('/login')}>登录</button>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="page-header">
          <h1 className="page-title">题目题库</h1>
          <button className="btn btn-primary" onClick={() => router.push('/problems/new')}>
            + 提交题目
          </button>
        </div>

        <div className="filter-bar">
          <div className="search-box">
            <input
              type="text"
              className="input"
              placeholder="搜索题目..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn btn-primary" onClick={handleSearch}>搜索</button>
          </div>

          <div className="filter-group">
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              className="select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="">所有难度</option>
              {difficulties.filter(d => d).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <div className="problem-table">
            <div className="table-header">
              <span className="col-title">题目</span>
              <span className="col-difficulty">难度</span>
              <span className="col-category">分类</span>
              <span className="col-count">通过人数</span>
              <span className="col-action">操作</span>
            </div>
            {problems.map(problem => (
              <div key={problem.id} className="table-row">
                <span className="col-title">
                  <Link href={`/problems/${problem.id}`}>{problem.title}</Link>
                </span>
                <span className="col-difficulty">
                  <span className={`tag tag-${problem.difficulty}`}>{problem.difficulty}</span>
                </span>
                <span className="col-category">
                  <span className="category-tag">{problem.category}</span>
                </span>
                <span className="col-count">{problem.solve_count} / {problem.submit_count}</span>
                <span className="col-action">
                  <Link href={`/problems/${problem.id}`} className="link-btn">查看</Link>
                </span>
              </div>
            ))}
          </div>
        )}

        {problems.length === 0 && !loading && (
          <div className="empty-state">
            <p>暂无题目</p>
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
          transition: color 0.2s;
        }
        .nav-link:hover, .nav-link.active {
          color: var(--primary-color);
        }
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
        .filter-group { display: flex; gap: 0.5rem; }
        .select {
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
          font-size: 1rem;
          background: white;
          cursor: pointer;
        }
        .problem-table {
          background: white;
          border-radius: 0.75rem;
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }
        .table-header, .table-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
          padding: 1rem 1.5rem;
          align-items: center;
        }
        .table-header {
          background: #f9fafb;
          font-weight: 600;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }
        .table-row {
          border-bottom: 1px solid var(--border-color);
          transition: background 0.2s;
        }
        .table-row:hover { background: #f9fafb; }
        .table-row:last-child { border-bottom: none; }
        .tag {
          padding: 0.25rem 0.75rem;
          border-radius: 1rem;
          font-size: 0.75rem;
          font-weight: 500;
        }
        .tag-简单 { background: #d1fae5; color: #065f46; }
        .tag-中等 { background: #fef3c7; color: #92400e; }
        .tag-困难 { background: #fee2e2; color: #991b1b; }
        .category-tag {
          padding: 0.25rem 0.75rem;
          background: #e0e7ff;
          color: var(--primary-color);
          border-radius: 1rem;
          font-size: 0.75rem;
        }
        .col-title a {
          color: var(--text-primary);
          font-weight: 500;
        }
        .col-title a:hover { color: var(--primary-color); }
        .link-btn {
          color: var(--primary-color);
          font-weight: 500;
        }
        .link-btn:hover { text-decoration: underline; }
        .loading, .empty-state {
          text-align: center;
          padding: 3rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}