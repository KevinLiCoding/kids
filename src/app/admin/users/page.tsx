'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface User {
  id: number
  username: string
  email: string
  nickname: string
  role: string
  created_at: string
  updated_at: string
}

export default function AdminUsersPage() {
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [users, setUsers] = useState<User[]>([])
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
      fetchUsers()
    }
  }, [isAdmin])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (res.ok) {
        const data = await res.json()
        setUsers(data.users || [])
      } else {
        console.error('获取用户列表失败')
      }
    } catch (error) {
      console.error('获取用户列表失败:', error)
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
                <Link href="/admin/users" className="nav-link active">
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
            <h1>用户管理</h1>
            <p>管理系统用户</p>
          </div>

          {message && (
            <div className="message success">
              {message}
            </div>
          )}

          {loading ? (
            <div className="loading">加载中...</div>
          ) : (
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>用户名</th>
                    <th>昵称</th>
                    <th>邮箱</th>
                    <th>角色</th>
                    <th>注册时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(userItem => (
                    <tr key={userItem.id}>
                      <td>{userItem.id}</td>
                      <td>{userItem.username}</td>
                      <td>{userItem.nickname || userItem.username}</td>
                      <td>{userItem.email}</td>
                      <td>
                        <span className={`role-badge ${userItem.role === 'admin' ? 'admin' : 'user'}`}>
                          {userItem.role === 'admin' ? '管理员' : '普通用户'}
                        </span>
                      </td>
                      <td>{new Date(userItem.created_at).toLocaleString()}</td>
                      <td className="actions">
                        <button className="btn btn-secondary">
                          编辑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {users.length === 0 && (
                <div className="empty-state">
                  <p>暂无用户</p>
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
        .users-table-container {
          background: white;
          border-radius: 0.75rem;
          box-shadow: var(--shadow-sm);
          overflow: hidden;
        }
        .users-table {
          width: 100%;
          border-collapse: collapse;
        }
        .users-table th,
        .users-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid var(--border-color);
        }
        .users-table th {
          background: #f9fafb;
          font-weight: 600;
          color: var(--text-primary);
        }
        .users-table tr:hover {
          background: #f9fafb;
        }
        .role-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 500;
        }
        .role-badge.admin {
          background: #dbeafe;
          color: #1e40af;
        }
        .role-badge.user {
          background: #f3f4f6;
          color: #374151;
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
