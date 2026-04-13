'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

interface Problem {
  id: number
  title: string
  description: string
  difficulty: string
  category: string
  input_format: string
  output_format: string
  sample_input: string
  sample_output: string
  hint: string
  solve_count: number
  submit_count: number
  created_at: string
}

interface Solution {
  id: number
  title: string
  username: string
  nickname: string
  language: string
  likes_count: number
  views_count: number
  is_accepted: number
  created_at: string
}

export default function ProblemDetailPage() {
  const params = useParams()
  const [user, setUser] = useState<any>(null)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [loading, setLoading] = useState(true)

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
    if (params.id) {
      fetchProblem()
      fetchSolutions()
    }
  }, [params.id])

  const fetchProblem = async () => {
    try {
      const res = await fetch(`/api/problems/${params.id}`)
      const data = await res.json()
      setProblem(data)
    } catch (error) {
      console.error('获取题目失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSolutions = async () => {
    try {
      const res = await fetch(`/api/solutions?problemId=${params.id}`)
      const data = await res.json()
      setSolutions(data.solutions || [])
    } catch (error) {
      console.error('获取题解失败:', error)
    }
  }

  if (loading) {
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
                <button className="btn btn-secondary" onClick={() => window.location.href = '/login'}>登录</button>
              )}
            </div>
          </div>
        </header>
        <div className="container main-content">
          <div className="loading">加载中...</div>
        </div>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="min-h-screen">
        <div className="container main-content">
          <div className="empty-state">
            <p>题目不存在</p>
            <Link href="/problems" className="btn btn-primary">返回题库</Link>
          </div>
        </div>
      </div>
    )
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
              <button className="btn btn-secondary" onClick={() => window.location.href = '/login'}>登录</button>
            )}
          </div>
        </div>
      </header>

      <main className="container main-content">
        <div className="problem-header">
          <div className="breadcrumb">
            <Link href="/problems">题库</Link>
            <span> / </span>
            <span>{problem.title}</span>
          </div>
          <h1 className="problem-title">{problem.title}</h1>
          <div className="problem-meta">
            <span className={`tag tag-${problem.difficulty}`}>{problem.difficulty}</span>
            <span className="category-tag">{problem.category}</span>
            <span className="stat">👤 {problem.solve_count}人通过 / {problem.submit_count}人提交</span>
          </div>
        </div>

        <div className="problem-content">
          <section className="section">
            <h2>题目描述</h2>
            <p>{problem.description || '暂无描述'}</p>
          </section>

          {problem.input_format && (
            <section className="section">
              <h2>输入格式</h2>
              <p>{problem.input_format}</p>
            </section>
          )}

          {problem.output_format && (
            <section className="section">
              <h2>输出格式</h2>
              <p>{problem.output_format}</p>
            </section>
          )}

          {problem.sample_input && (
            <section className="section">
              <h2>样例输入</h2>
              <pre className="code-block">{problem.sample_input}</pre>
            </section>
          )}

          {problem.sample_output && (
            <section className="section">
              <h2>样例输出</h2>
              <pre className="code-block">{problem.sample_output}</pre>
            </section>
          )}

          {problem.hint && (
            <section className="section">
              <h2>提示</h2>
              <p>{problem.hint}</p>
            </section>
          )}
        </div>

        <div className="solutions-section">
          <div className="section-header">
            <h2>相关题解 ({solutions.length})</h2>
            <Link href={`/solutions/new?problemId=${problem.id}`} className="btn btn-primary">
              + 提交题解
            </Link>
          </div>

          {solutions.length > 0 ? (
            <div className="solutions-list">
              {solutions.map(solution => (
                <div key={solution.id} className="solution-card">
                  <div className="solution-info">
                    <Link href={`/solutions/${solution.id}`} className="solution-title">
                      {solution.title}
                      {solution.is_accepted === 1 && <span className="accepted-badge">✓ 通过</span>}
                    </Link>
                    <div className="solution-meta">
                      <span>👤 {solution.nickname || solution.username}</span>
                      <span>💻 {solution.language}</span>
                      <span>🕐 {new Date(solution.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="solution-stats">
                    <span>❤️ {solution.likes_count || 0}</span>
                    <span>👁 {solution.views_count}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>暂无题解，快来提交第一个题解吧！</p>
            </div>
          )}
        </div>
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
        .main-content { padding: 2rem 1rem; }
        .problem-header { margin-bottom: 2rem; }
        .breadcrumb { font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem; }
        .breadcrumb a { color: var(--primary-color); }
        .problem-title { font-size: 1.75rem; font-weight: 700; margin-bottom: 1rem; }
        .problem-meta { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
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
        .stat { color: var(--text-secondary); font-size: 0.875rem; }
        .problem-content {
          background: white;
          border-radius: 0.75rem;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          margin-bottom: 2rem;
        }
        .section { margin-bottom: 1.5rem; }
        .section:last-child { margin-bottom: 0; }
        .section h2 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: var(--text-primary);
        }
        .section p { color: var(--text-secondary); line-height: 1.8; }
        .code-block {
          background: #f3f4f6;
          padding: 1rem;
          border-radius: 0.5rem;
          font-family: monospace;
          font-size: 0.875rem;
          overflow-x: auto;
        }
        .solutions-section {
          background: white;
          border-radius: 0.75rem;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }
        .section-header h2 { font-size: 1.25rem; font-weight: 600; }
        .solutions-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .solution-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
          transition: all 0.2s;
        }
        .solution-card:hover {
          border-color: var(--primary-color);
          background: #f9fafb;
        }
        .solution-title {
          font-weight: 600;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .solution-title:hover { color: var(--primary-color); }
        .accepted-badge {
          font-size: 0.75rem;
          color: #10b981;
          font-weight: 500;
        }
        .solution-meta {
          display: flex;
          gap: 1rem;
          margin-top: 0.5rem;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }
        .solution-stats {
          display: flex;
          gap: 1rem;
          color: var(--text-secondary);
          font-size: 0.875rem;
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