'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Problem {
  id: number
  title: string
  description: string
  difficulty: string
  category: string
  solve_count: number
  submit_count: number
  created_at: string
  updated_at: string
}

export default function AdminProblemsPage() {
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [problems, setProblems] = useState<Problem[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // 检查用户登录状态
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr)
        setUser(parsedUser)
        setIsAdmin(parsedUser.role === 'admin')
      } catch (error) {
        console.error('解析用户信息失败:', error)
      }
    }
  }, [])

  useEffect(() => {
    if (isAdmin) {
      fetchProblems()
    }
  }, [isAdmin])

  const fetchProblems = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/problems')
      const data = await res.json()
      setProblems(data.problems || [])
    } catch (error) {
      console.error('获取题目列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setIsAdmin(false)
  }

  if (!user) {
    return (
      <div className="min-h-screen">
        <header className="header">
          <div className="container header-content">
            <Link href="/" className="logo">
              <span className="logo-icon">📚</span>
              少儿编程题解网
            </Link>
          </div>
        </header>
        <div className="container main-content">
          <div className="auth-required">
            <h2>请先登录</h2>
            <Link href="/login" className="btn btn-primary">去登录</Link>
          </div>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen">
        <header className="header">
          <div className="container header-content">
            <Link href="/" className="logo">
              <span className="logo-icon">📚</span>
              少儿编程题解网
            </Link>
            <div className="header-actions">
              <div className="user-menu">
                <span className="user-nickname">{user.nickname || user.username}</span>
                <button className="btn btn-secondary" onClick={handleLogout}>退出</button>
              </div>
            </div>
          </div>
        </header>
        <div className="container main-content">
          <div className="auth-required">
            <h2>权限不足</h2>
            <p>您没有管理员权限</p>
            <Link href="/" className="btn btn-primary">返回首页</Link>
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
          <div className="header-actions">
            <div className="user-menu">
              <span className="user-nickname">{user.nickname || user.username} (管理员)</span>
              <button className="btn btn-secondary" onClick={handleLogout}>退出</button>
            </div>
          </div>
        </div>
      </header>

      <div className="admin-container">
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            <h3>管理中心</h3>
            <ul>
              <li>
                <Link href="/admin" className="nav-link">
                  📊 仪表盘
                </Link>
              </li>
              <li>
                <Link href="/admin/solutions" className="nav-link">
                  📝 题解管理
                </Link>
              </li>
              <li>
                <Link href="/admin/users" className="nav-link">
                  👥 用户管理
                </Link>
              </li>
              <li>
                <Link href="/admin/problems" className="nav-link active">
                  🎯 题目管理
                </Link>
              </li>
            </ul>
          </nav>
        </aside>

        <main className="admin-content">
          <div className="admin-header">
            <h1>题目管理</h1>
            <p>管理系统题目</p>
          </div>

          {message && (
            <div className="message success">
              {message}
            </div>
          )}

          {loading ? (
            <div className="loading">加载中...</div>
          ) : (
            <div className="problems-table-container">
              <table className="problems-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>题目名称</th>
                    <th>难度</th>
                    <th>分类</th>
                    <th>解决数</th>
                    <th>提交数</th>
                    <th>发布时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.map(problem => (
                    <tr key={problem.id}>
                      <td>{problem.id}</td>
                      <td>
                        <Link href={`/problems/${problem.id}`} className="problem-title">
                          {problem.title}
                        </Link>
                      </td>
                      <td>
                        <span className={`difficulty-badge ${problem.difficulty}`}>
                          {problem.difficulty}
                        </span>
                      </td>
                      <td>{problem.category}</td>
                      <td>{problem.solve_count || 0}</td>
                      <td>{problem.submit_count || 0}</td>
                      <td>{new Date(problem.created_at).toLocaleString()}</td>
                      <td className="actions">
                        <button className="btn btn-secondary">
                          编辑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {problems.length === 0 && (
                <div className="empty-state">
                  <p>暂无题目</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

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
        .main-content {
          padding: 2rem 1rem;
          min-height: calc(100vh - 100px);
        }
        .auth-required {
          text-align: center;
          padding: 4rem 0;
        }
        .auth-required h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }
        .auth-required p {
          color: var(--text-secondary);
          margin-bottom: 2rem;
        }
        .admin-container {
          display: flex;
          min-height: calc(100vh - 64px);
        }
        .admin-sidebar {
          width: 240px;
          background: #f9fafb;
          border-right: 1px solid var(--border-color);
          padding: 1.5rem;
        }
        .admin-nav h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--text-primary);
        }
        .admin-nav ul {
          list-style: none;
        }
        .admin-nav li {
          margin-bottom: 0.5rem;
        }
        .nav-link {
          display: block;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          color: var(--text-secondary);
          transition: all 0.2s;
        }
        .nav-link:hover {
          background: rgba(59, 130, 246, 0.1);
          color: var(--primary-color);
        }
        .nav-link.active {
          background: var(--primary-color);
          color: white;
        }
        .admin-content {
          flex: 1;
          padding: 2rem;
        }
        .admin-header {
          margin-bottom: 2rem;
        }
        .admin-header h1 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }
        .admin-header p {
          color: var(--text-secondary);
        }
        .message {
          padding: 1rem;
          border-radius: 0.5rem;
          margin-bottom: 1rem;
        }
        .message.success {
          background: #d1fae5;
          color: #065f46;
        }
        .problems-table-container {
          background: white;
          border-radius: 0.75rem;
          box-shadow: var(--shadow-sm);
          overflow: hidden;
        }
        .problems-table {
          width: 100%;
          border-collapse: collapse;
        }
        .problems-table th,
        .problems-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid var(--border-color);
        }
        .problems-table th {
          background: #f9fafb;
          font-weight: 600;
          color: var(--text-primary);
        }
        .problems-table tr:hover {
          background: #f9fafb;
        }
        .problem-title {
          color: var(--primary-color);
          font-weight: 500;
        }
        .difficulty-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 500;
        }
        .difficulty-badge.简单 {
          background: #d1fae5;
          color: #065f46;
        }
        .difficulty-badge.中等 {
          background: #fef3c7;
          color: #92400e;
        }
        .difficulty-badge.困难 {
          background: #fee2e2;
          color: #991b1b;
        }
        .actions {
          display: flex;
          gap: 0.5rem;
        }
        .loading {
          text-align: center;
          padding: 3rem;
          color: var(--text-secondary);
        }
        .empty-state {
          text-align: center;
          padding: 4rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}
