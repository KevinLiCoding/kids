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

export default function AdminSolutionsPage() {
  const [user, setUser] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [solutions, setSolutions] = useState<Solution[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [selectedSolutions, setSelectedSolutions] = useState<number[]>([])
  const [message, setMessage] = useState('')

  const languages = ['', 'Python', 'JavaScript', 'C++', 'Scratch', 'Java']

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
      fetchSolutions()
    }
  }, [isAdmin, selectedStatus, selectedLanguage])

  const fetchSolutions = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (selectedStatus) params.append('status', selectedStatus)
      if (selectedLanguage) params.append('language', selectedLanguage)

      const res = await fetch(`/api/admin/solutions?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (res.ok) {
        const data = await res.json()
        setSolutions(data.solutions || [])
      } else {
        console.error('获取题解列表失败')
      }
    } catch (error) {
      console.error('获取题解列表失败:', error)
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

  const handleStatusChange = async (id: number, status: number) => {
    try {
      const res = await fetch(`/api/admin/solutions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ is_accepted: status }),
      })

      if (res.ok) {
        setMessage('题解状态更新成功')
        fetchSolutions()
        setTimeout(() => setMessage(''), 2000)
      } else {
        setMessage('更新失败')
        setTimeout(() => setMessage(''), 2000)
      }
    } catch (error) {
      console.error('更新题解状态失败:', error)
      setMessage('更新失败')
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个题解吗？')) return

    try {
      const res = await fetch(`/api/admin/solutions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      })

      if (res.ok) {
        setMessage('题解删除成功')
        fetchSolutions()
        setTimeout(() => setMessage(''), 2000)
      } else {
        setMessage('删除失败')
        setTimeout(() => setMessage(''), 2000)
      }
    } catch (error) {
      console.error('删除题解失败:', error)
      setMessage('删除失败')
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const handleBatchAction = async (action: string, status?: number) => {
    if (selectedSolutions.length === 0) {
      setMessage('请选择要操作的题解')
      setTimeout(() => setMessage(''), 2000)
      return
    }

    try {
      const res = await fetch('/api/admin/solutions/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          ids: selectedSolutions,
          action,
          status,
        }),
      })

      if (res.ok) {
        setMessage('批量操作成功')
        setSelectedSolutions([])
        fetchSolutions()
        setTimeout(() => setMessage(''), 2000)
      } else {
        setMessage('批量操作失败')
        setTimeout(() => setMessage(''), 2000)
      }
    } catch (error) {
      console.error('批量操作失败:', error)
      setMessage('批量操作失败')
      setTimeout(() => setMessage(''), 2000)
    }
  }

  const toggleSolutionSelection = (id: number) => {
    setSelectedSolutions(prev => 
      prev.includes(id) 
        ? prev.filter(s => s !== id) 
        : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedSolutions.length === solutions.length) {
      setSelectedSolutions([])
    } else {
      setSelectedSolutions(solutions.map(s => s.id))
    }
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
                <Link href="/admin/solutions" className="nav-link active">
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
            <h1>题解管理</h1>
            <p>管理和审核用户发布的题解</p>
          </div>

          {message && (
            <div className="message success">
              {message}
            </div>
          )}

          <div className="filter-bar">
            <select
              className="select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">所有状态</option>
              <option value="0">待审核</option>
              <option value="1">已通过</option>
            </select>

            <select
              className="select"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              <option value="">所有语言</option>
              {languages.filter(l => l).map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>

            <div className="batch-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => handleBatchAction('update', 1)}
                disabled={selectedSolutions.length === 0}
              >
                批量通过
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => handleBatchAction('update', 0)}
                disabled={selectedSolutions.length === 0}
              >
                批量拒绝
              </button>
              <button 
                className="btn btn-danger"
                onClick={() => handleBatchAction('delete')}
                disabled={selectedSolutions.length === 0}
              >
                批量删除
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading">加载中...</div>
          ) : (
            <div className="solutions-table-container">
              <table className="solutions-table">
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        checked={selectedSolutions.length === solutions.length && solutions.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th>ID</th>
                    <th>题解标题</th>
                    <th>题目</th>
                    <th>作者</th>
                    <th>语言</th>
                    <th>状态</th>
                    <th>点赞</th>
                    <th>浏览</th>
                    <th>发布时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {solutions.map(solution => (
                    <tr key={solution.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedSolutions.includes(solution.id)}
                          onChange={() => toggleSolutionSelection(solution.id)}
                        />
                      </td>
                      <td>{solution.id}</td>
                      <td>
                        <Link href={`/solutions/${solution.id}`} className="solution-title">
                          {solution.title}
                        </Link>
                      </td>
                      <td>
                        <Link href={`/problems/${solution.problem_id}`} className="problem-link">
                          {solution.problem_title}
                        </Link>
                      </td>
                      <td>{solution.nickname || solution.username}</td>
                      <td>{solution.language}</td>
                      <td>
                        <span className={`status-badge ${solution.is_accepted === 1 ? 'accepted' : 'pending'}`}>
                          {solution.is_accepted === 1 ? '已通过' : '待审核'}
                        </span>
                      </td>
                      <td>{solution.likes_count || 0}</td>
                      <td>{solution.views_count || 0}</td>
                      <td>{new Date(solution.created_at).toLocaleString()}</td>
                      <td className="actions">
                        <button
                          className={`btn ${solution.is_accepted === 1 ? 'btn-secondary' : 'btn-primary'}`}
                          onClick={() => handleStatusChange(solution.id, solution.is_accepted === 1 ? 0 : 1)}
                        >
                          {solution.is_accepted === 1 ? '拒绝' : '通过'}
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(solution.id)}
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {solutions.length === 0 && (
                <div className="empty-state">
                  <p>暂无题解</p>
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
        .filter-bar {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          align-items: center;
        }
        .select {
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-color);
          border-radius: 0.5rem;
          font-size: 1rem;
          background: white;
          cursor: pointer;
        }
        .batch-actions {
          display: flex;
          gap: 0.5rem;
        }
        .btn-danger {
          background: #ef4444;
          color: white;
        }
        .btn-danger:hover {
          background: #dc2626;
        }
        .solutions-table-container {
          background: white;
          border-radius: 0.75rem;
          box-shadow: var(--shadow-sm);
          overflow: hidden;
        }
        .solutions-table {
          width: 100%;
          border-collapse: collapse;
        }
        .solutions-table th,
        .solutions-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid var(--border-color);
        }
        .solutions-table th {
          background: #f9fafb;
          font-weight: 600;
          color: var(--text-primary);
        }
        .solutions-table tr:hover {
          background: #f9fafb;
        }
        .solution-title {
          color: var(--primary-color);
          font-weight: 500;
        }
        .problem-link {
          color: var(--text-secondary);
          font-size: 0.875rem;
        }
        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 500;
        }
        .status-badge.pending {
          background: #fef3c7;
          color: #92400e;
        }
        .status-badge.accepted {
          background: #d1fae5;
          color: #065f46;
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
