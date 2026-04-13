'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Solution {
  id: number
  problem_id: number
  user_id: number
  title: string
  username: string
  nickname: string
  problem_title: string
  language: string
  likes_count: number
  views_count: number
  is_accepted: number
  created_at: string
  updated_at: string
}

interface Stats {
  problemsCount: number
  solutionsCount: number
  usersCount: number
  pendingSolutions: number
  acceptedSolutions: number
}

export default function AdminPage() {
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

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
      fetchStats()
    }
  }, [isAdmin])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })
      
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      } else {
        console.error('获取统计数据失败')
      }
    } catch (error) {
      console.error('获取统计数据失败:', error)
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
                <Link href="/admin" className="nav-link active">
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
                <Link href="/admin/problems" className="nav-link">
                  🎯 题目管理
                </Link>
              </li>
            </ul>
          </nav>
        </aside>

        <main className="admin-content">
          <div className="admin-header">
            <h1>管理仪表盘</h1>
            <p>欢迎回来，{user.nickname || user.username}</p>
          </div>

          {loading ? (
            <div className="loading">加载中...</div>
          ) : (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-content">
                  <div className="stat-number">{stats?.problemsCount || 0}</div>
                  <div className="stat-label">题目数量</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💡</div>
                <div className="stat-content">
                  <div className="stat-number">{stats?.solutionsCount || 0}</div>
                  <div className="stat-label">题解数量</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <div className="stat-number">{stats?.usersCount || 0}</div>
                  <div className="stat-label">用户数量</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <div className="stat-number">{stats?.pendingSolutions || 0}</div>
                  <div className="stat-label">待审核题解</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <div className="stat-number">{stats?.acceptedSolutions || 0}</div>
                  <div className="stat-label">已通过题解</div>
                </div>
              </div>
            </div>
          )}

          <div className="admin-actions">
            <Link href="/admin/solutions" className="btn btn-primary">
              管理题解
            </Link>
            <Link href="/admin/users" className="btn btn-secondary">
              管理用户
            </Link>
          </div>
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
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .stat-card {
          background: white;
          border-radius: 0.75rem;
          padding: 1.5rem;
          box-shadow: var(--shadow-sm);
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .stat-icon {
          font-size: 2rem;
          width: 50px;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 0.5rem;
        }
        .stat-content {
          flex: 1;
        }
        .stat-number {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .stat-label {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }
        .admin-actions {
          display: flex;
          gap: 1rem;
        }
        .loading {
          text-align: center;
          padding: 3rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}
