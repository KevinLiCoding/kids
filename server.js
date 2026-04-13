const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const express = require('express')
const cors = require('cors')
const path = require('path')

// 初始化 Next.js
const dev = process.env.NODE_ENV !== 'production'
const app = next({ dev })
const handle = app.getRequestHandler()

// 初始化 Express
const server = express()
server.use(cors())
server.use(express.json())

// 加载后端 API 路由
const db = require('./server/database.js')

// 用户认证中间件
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const jwt = require('jsonwebtoken') || {
  sign: () => 'mock-token',
  verify: (token, secret, callback) => callback(null, { id: 1, username: 'admin' })
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    req.user = null
    return next()
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      req.user = null
    } else {
      req.user = user
    }
    next()
  })
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: '请先登录' })
  }

  const user = db.findUser({ id: req.user.id })
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: '权限不足' })
  }

  next()
}

// API 路由
server.get('/api/problems', (req, res) => {
  try {
    const problems = db.findProblems({})
    res.json({ problems })
  } catch (error) {
    res.status(500).json({ error: '获取题目列表失败' })
  }
})

server.get('/api/problems/:id', (req, res) => {
  try {
    const problem = db.findProblem(req.params.id)
    if (!problem) {
      return res.status(404).json({ error: '题目不存在' })
    }
    res.json(problem)
  } catch (error) {
    res.status(500).json({ error: '获取题目详情失败' })
  }
})

server.get('/api/solutions', (req, res) => {
  try {
    const { problemId, userId, language, page = 1, limit = 20 } = req.query
    let solutions = db.findSolutions({ problemId, userId, language })
    
    // 只返回已通过的题解
    solutions = solutions.filter(s => s.is_accepted === 1)
    
    solutions = solutions.map(s => {
      const user = db.findUser({ id: s.user_id })
      const problem = s.problem_id ? db.findProblem(s.problem_id) : null
      return {
        ...s,
        username: user?.username || '未知',
        nickname: user?.nickname || user?.username || '未知',
        problem_title: problem?.title
      }
    })

    res.json({ solutions })
  } catch (error) {
    res.status(500).json({ error: '获取题解列表失败' })
  }
})

server.get('/api/solutions/:id', (req, res) => {
  try {
    const solution = db.findSolution(req.params.id)
    if (!solution) {
      return res.status(404).json({ error: '题解不存在' })
    }

    const user = db.findUser({ id: solution.user_id })
    const problem = solution.problem_id ? db.findProblem(solution.problem_id) : null

    res.json({
      ...solution,
      username: user?.username || '未知',
      nickname: user?.nickname || user?.username || '未知',
      problem_title: problem?.title
    })
  } catch (error) {
    res.status(500).json({ error: '获取题解详情失败' })
  }
})

server.post('/api/solutions', authenticateToken, (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: '请先登录' })
    }

    const { problem_id, title, content, language, code } = req.body

    const solutionData = {
      user_id: req.user.id,
      title,
      content,
      language,
      code
    }

    if (problem_id) {
      const problem = db.findProblem(problem_id)
      if (!problem) {
        return res.status(404).json({ error: '题目不存在' })
      }
      solutionData.problem_id = Number(problem_id)
    }

    const solution = db.createSolution(solutionData)

    res.json({ id: solution.id, message: '题解发布成功' })
  } catch (error) {
    res.status(500).json({ error: '发布题解失败' })
  }
})

server.post('/api/login', (req, res) => {
  try {
    const { username, password } = req.body
    const user = db.findUser({ username })

    if (!user || user.password !== password) {
      return res.status(401).json({ error: '用户名或密码错误' })
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ error: '登录失败' })
  }
})

server.post('/api/register', (req, res) => {
  try {
    const { username, password, nickname } = req.body

    const existingUser = db.findUser({ username })
    if (existingUser) {
      return res.status(400).json({ error: '用户名已存在' })
    }

    const user = db.createUser({ username, password, nickname })
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ error: '注册失败' })
  }
})

// 管理员路由
server.get('/api/admin/solutions', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status, language, page = 1, limit = 20 } = req.query
    let solutions = db.findSolutions({ language })

    if (status) {
      solutions = solutions.filter(s => s.is_accepted === Number(status))
    }

    solutions = solutions.map(s => {
      const user = db.findUser({ id: s.user_id })
      const problem = db.findProblem(s.problem_id)
      return {
        ...s,
        username: user?.username || '未知',
        nickname: user?.nickname || user?.username || '未知',
        problem_title: problem?.title || '未知题目'
      }
    })

    res.json({ solutions })
  } catch (error) {
    res.status(500).json({ error: '获取题解列表失败' })
  }
})

server.put('/api/admin/solutions/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    console.log('更新题解状态:', req.params.id, req.body)
    const { is_accepted } = req.body
    const solution = db.findSolution(req.params.id)

    if (!solution) {
      console.log('题解不存在:', req.params.id)
      return res.status(404).json({ error: '题解不存在' })
    }

    const success = db.updateSolution(req.params.id, { is_accepted: Number(is_accepted) })
    
    if (!success) {
      console.log('更新失败:', req.params.id)
      return res.status(404).json({ error: '题解不存在' })
    }

    console.log('更新成功:', req.params.id)
    res.json({ message: '题解状态更新成功' })
  } catch (error) {
    console.error('更新题解状态失败:', error)
    res.status(500).json({ error: '更新题解状态失败' })
  }
})

server.delete('/api/admin/solutions/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const id = req.params.id
    const solution = db.findSolution(id)

    if (!solution) {
      return res.status(404).json({ error: '题解不存在' })
    }

    const success = db.deleteSolution(id)
    if (!success) {
      return res.status(404).json({ error: '题解不存在' })
    }

    res.json({ message: '题解删除成功' })
  } catch (error) {
    console.error('删除题解错误:', error)
    res.status(500).json({ error: '删除题解失败' })
  }
})

server.post('/api/admin/solutions/batch', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { ids, action, status } = req.body

    if (!ids || !Array.isArray(ids)) {
      return res.status(400).json({ error: '请提供题解 ID 列表' })
    }

    if (action === 'update') {
      ids.forEach(id => {
        db.updateSolution(id, { is_accepted: Number(status) })
      })
      return res.json({ message: '批量更新成功' })
    } else if (action === 'delete') {
      ids.forEach(id => {
        db.deleteSolution(id)
      })
      return res.json({ message: '批量删除成功' })
    }

    res.status(400).json({ error: '无效的操作' })
  } catch (error) {
    res.status(500).json({ error: '批量操作失败' })
  }
})

server.get('/api/admin/stats', authenticateToken, requireAdmin, (req, res) => {
  try {
    const stats = db.getStats()
    const pendingSolutions = db.findSolutions({}).filter(s => s.is_accepted === 0).length
    const acceptedSolutions = db.findSolutions({}).filter(s => s.is_accepted === 1).length

    res.json({
      ...stats,
      pendingSolutions,
      acceptedSolutions
    })
  } catch (error) {
    res.status(500).json({ error: '获取统计数据失败' })
  }
})

// Next.js 请求处理
server.all('*', (req, res) => {
  return handle(req, res)
})

// 启动服务器
const PORT = process.env.PORT || 3000

app.prepare().then(() => {
  server.listen(PORT, (err) => {
    if (err) throw err
    console.log(`> Ready on http://localhost:${PORT}`)
  })
})
